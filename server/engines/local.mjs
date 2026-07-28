import { listKnowledgeFiles, readKnowledgeFile } from '../knowledge.mjs';

/**
 * Offline engine, used when no ANTHROPIC_API_KEY is configured.
 *
 * It is not a mock of the reasoning trace — it performs the work each stage
 * names and emits only the stages whose work actually ran:
 *
 *   reading_files -> it really reads the knowledge base off disk
 *   reasoning     -> it really scores and ranks passages against the question
 *   writing_answer / streaming -> it composes and streams the reply
 *
 * It never emits searching_knowledge, because it has no web access.
 */
export async function runLocalEngine({ message, context, emitter, send, signal }) {
  const files = await listKnowledgeFiles();

  const documents = [];
  for (const name of files) {
    const file = await readKnowledgeFile(name);
    if (!file.ok) continue;
    documents.push(file);
    emitter.stage('reading_files', file.name);
  }

  let passages = [];
  if (documents.length) {
    emitter.stage('reasoning');
    passages = rankPassages(documents, message).slice(0, 3);
  }

  const answer = composeAnswer({ message, context, passages, documents });

  emitter.stage('writing_answer');

  let firstTokenAt = null;
  for (const chunk of tokenise(answer)) {
    if (signal?.aborted) break;
    if (firstTokenAt === null) {
      firstTokenAt = emitter.elapsed;
      emitter.stage('streaming');
    }
    send('delta', { text: chunk });
    await sleep(12);
  }

  return {
    answer,
    thoughtMs: firstTokenAt ?? emitter.elapsed,
    refusal: null,
    usage: null,
    model: 'local-retrieval',
  };
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'to', 'of', 'in', 'on', 'for', 'with', 'as', 'at', 'by', 'from', 'that', 'this',
  'it', 'i', 'you', 'we', 'they', 'do', 'does', 'did', 'can', 'could', 'should',
  'would', 'will', 'what', 'how', 'why', 'when', 'me', 'my', 'your',
]);

function terms(text) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

/** Score every paragraph in the knowledge base against the question. */
function rankPassages(documents, question) {
  const queryTerms = terms(question);
  if (!queryTerms.length) return [];

  const scored = [];
  for (const doc of documents) {
    const paragraphs = doc.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    for (const paragraph of paragraphs) {
      const paragraphTerms = terms(paragraph);
      if (!paragraphTerms.length) continue;
      const bag = new Set(paragraphTerms);
      let score = 0;
      for (const term of queryTerms) if (bag.has(term)) score += 1;
      if (score > 0) {
        scored.push({
          source: doc.name,
          text: paragraph,
          score: score / Math.sqrt(paragraphTerms.length),
        });
      }
    }
  }

  return scored.sort((a, b) => b.score - a.score);
}

function composeAnswer({ message, context, passages, documents }) {
  const lines = [];

  if (passages.length) {
    lines.push(`Here is what the knowledge base says about that:`);
    lines.push('');
    for (const passage of passages) {
      lines.push(passage.text);
      lines.push('');
      lines.push(`*— ${passage.source}*`);
      lines.push('');
    }
  } else {
    lines.push(
      `I could not find anything about **${truncate(message, 80)}** in the ${documents.length} ` +
        `document${documents.length === 1 ? '' : 's'} connected to this workspace.`,
    );
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push(
    'This reply came from the offline retrieval engine — set `ANTHROPIC_API_KEY` ' +
      'to answer with Claude, which adds live web search and full reasoning.',
  );
  lines.push('');
  lines.push(
    `Analysis of your message: ${context.words} words, ${context.intent} intent, ` +
      `complexity ${context.complexity}.`,
  );

  return lines.join('\n');
}

/** Split into ChatGPT-sized chunks: words with their trailing whitespace. */
function tokenise(text) {
  return text.match(/\s*\S+|\s+/g) || [];
}

function truncate(text, max) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
