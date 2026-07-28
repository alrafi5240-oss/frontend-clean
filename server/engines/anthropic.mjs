import Anthropic from '@anthropic-ai/sdk';
import { readKnowledgeFile } from '../knowledge.mjs';

const MODEL = process.env.CX_MODEL || 'claude-opus-5';
const MAX_TOOL_ITERATIONS = 6;

const SYSTEM_PROMPT = `You are the CX Assistant, a customer-experience assistant.

Lead with the answer, then supporting detail. Keep responses focused and
concise — skip non-essential context and keep examples minimal. Use short
paragraphs; use Markdown for structure only when it genuinely helps.

You have a read_file tool over the workspace knowledge base. Use it when the
answer depends on what those documents actually say, rather than guessing.
When a question depends on information that changes over time, use web search.

Never claim to have searched or read something you did not.`;

/**
 * Streams a turn from the Claude API, emitting a reasoning stage at the exact
 * moment the corresponding work begins:
 *
 *   searching_knowledge -> a web_search server tool block opens
 *   reading_files       -> a read_file call is executed here, on this server
 *   reasoning           -> a thinking block opens
 *   writing_answer      -> the first text block opens
 *   streaming           -> the first text delta arrives
 *
 * No stage is emitted speculatively. If the model answers without searching,
 * no search stage is ever sent.
 */
export async function runAnthropicEngine({
  message,
  history,
  plan,
  knowledgeFiles,
  emitter,
  send,
  signal,
}) {
  const client = new Anthropic();

  const tools = [];
  if (plan.webSearch) {
    tools.push({ type: 'web_search_20260209', name: 'web_search', max_uses: 5 });
  }
  if (plan.fileAccess) {
    tools.push({
      name: 'read_file',
      description:
        'Read a file from the workspace knowledge base. Call this when the answer ' +
        'depends on what a document actually says.',
      input_schema: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: `Path of the file to read. Available files: ${knowledgeFiles.join(', ')}`,
          },
        },
        required: ['path'],
      },
    });
  }

  const messages = [
    ...history.map((turn) => ({ role: turn.role, content: turn.content })),
    { role: 'user', content: message },
  ];

  let answer = '';
  let firstTokenAt = null;
  let sawTextThisTurn = false;
  let refusal = null;
  let usage = null;

  // Claude Opus 5 can decline a request; server-side fallbacks re-run it on the
  // recommended model instead of surfacing the refusal. If the workspace has
  // not been granted that beta, drop it and continue unprotected rather than
  // failing every request.
  let useFallbacks = true;

  /** Stream one assistant turn, emitting stages and deltas as they arrive. */
  const streamTurn = async () => {
    const stream = client.beta.messages.stream(
      {
        model: MODEL,
        max_tokens: 64000,
        system: SYSTEM_PROMPT,
        thinking: { type: 'adaptive', display: 'summarized' },
        output_config: { effort: plan.effort },
        ...(useFallbacks
          ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }
          : {}),
        ...(tools.length ? { tools } : {}),
        messages,
      },
      { signal },
    );

    let textStarted = false;

    for await (const event of stream) {
      if (signal?.aborted) break;

      if (event.type === 'content_block_start') {
        const block = event.content_block;
        if (block.type === 'thinking') {
          emitter.stage('reasoning');
        } else if (block.type === 'server_tool_use' && block.name === 'web_search') {
          emitter.stage('searching_knowledge');
        } else if (block.type === 'text') {
          textStarted = true;
          emitter.stage('writing_answer');
          if (sawTextThisTurn) {
            // Text resumed after a tool call — keep the paragraph break.
            answer += '\n\n';
            send('delta', { text: '\n\n' });
          }
        }
        continue;
      }

      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        const text = event.delta.text;
        if (!text) continue;
        if (firstTokenAt === null) {
          firstTokenAt = emitter.elapsed;
          emitter.stage('streaming');
        }
        answer += text;
        send('delta', { text });
      }
    }

    if (textStarted) sawTextThisTurn = true;
    return stream.finalMessage();
  };

  for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration += 1) {
    if (signal?.aborted) break;

    let final;
    try {
      final = await streamTurn();
    } catch (error) {
      // Only safe to retry while nothing has been streamed to the client.
      if (useFallbacks && answer === '' && isUnsupportedFallback(error)) {
        console.warn('[anthropic] server-side fallbacks unavailable — continuing without them');
        useFallbacks = false;
        iteration -= 1;
        continue;
      }
      throw error;
    }

    if (signal?.aborted) break;

    usage = final.usage || usage;

    // Attach the real search query now that the tool input has fully arrived.
    for (const block of final.content) {
      if (block.type === 'server_tool_use' && block.name === 'web_search' && block.input?.query) {
        emitter.stage('searching_knowledge', block.input.query);
      }
    }

    if (final.stop_reason === 'refusal') {
      refusal = final.stop_details?.explanation ||
        'This request was declined by the safety system.';
      break;
    }

    if (final.stop_reason === 'pause_turn') {
      // A server-side tool loop hit its iteration cap — resend to resume.
      messages.push({ role: 'assistant', content: final.content });
      continue;
    }

    const toolUses = final.content.filter((block) => block.type === 'tool_use');
    if (!toolUses.length) break;

    messages.push({ role: 'assistant', content: final.content });

    const results = [];
    for (const call of toolUses) {
      if (call.name !== 'read_file') {
        results.push({
          type: 'tool_result',
          tool_use_id: call.id,
          content: `Unknown tool: ${call.name}`,
          is_error: true,
        });
        continue;
      }
      const file = await readKnowledgeFile(call.input?.path);
      // Emitted here, after the read actually happened.
      emitter.stage('reading_files', file.ok ? file.name : undefined);
      results.push({
        type: 'tool_result',
        tool_use_id: call.id,
        content: file.ok ? file.content : file.error,
        is_error: !file.ok,
      });
    }

    messages.push({ role: 'user', content: results });
  }

  return {
    answer,
    thoughtMs: firstTokenAt ?? emitter.elapsed,
    refusal,
    usage,
    model: MODEL,
  };
}

/** A 400 naming the fallback beta means the workspace cannot use it. */
function isUnsupportedFallback(error) {
  if (error?.status !== 400) return false;
  const message = String(error?.message || '');
  return /fallback/i.test(message) || /beta/i.test(message);
}
