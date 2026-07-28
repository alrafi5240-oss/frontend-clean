import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ActivityEmitter, analyseContext, buildPlan } from './pipeline.mjs';
import { listKnowledgeFiles } from './knowledge.mjs';
import { runAnthropicEngine } from './engines/anthropic.mjs';
import { runLocalEngine } from './engines/local.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, '..', 'dist');

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY_BYTES = 256 * 1024;
const MAX_HISTORY_TURNS = 20;

const hasApiKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders()).end();
    return;
  }

  if (url.pathname === '/api/health') {
    return json(res, 200, {
      ok: true,
      engine: hasApiKey ? 'claude' : 'local',
      knowledgeFiles: await listKnowledgeFiles(),
    });
  }

  if (url.pathname === '/api/feedback' && req.method === 'POST') {
    const body = await readJsonBody(req).catch(() => null);
    if (!body || !['up', 'down'].includes(body.vote)) {
      return json(res, 400, { error: 'vote must be "up" or "down"' });
    }
    console.log(`[feedback] ${body.vote} messageId=${body.messageId ?? 'unknown'}`);
    return json(res, 200, { ok: true });
  }

  if (url.pathname === '/api/chat' && req.method === 'POST') {
    return handleChat(req, res);
  }

  return serveStatic(url.pathname, res);
});

async function handleChat(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    return json(res, error.statusCode || 400, { error: error.message });
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) return json(res, 400, { error: 'message is required' });

  const history = Array.isArray(body.history)
    ? body.history
        .filter((turn) => (turn?.role === 'user' || turn?.role === 'assistant') &&
          typeof turn.content === 'string' && turn.content.trim())
        .slice(-MAX_HISTORY_TURNS)
        .map((turn) => ({ role: turn.role, content: turn.content }))
    : [];

  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
    ...corsHeaders(),
  });
  res.flushHeaders?.();

  const send = (event, data) => {
    if (res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const controller = new AbortController();
  req.on('close', () => controller.abort());

  const emitter = new ActivityEmitter(send);
  const heartbeat = setInterval(() => {
    if (!res.writableEnded) res.write(': keep-alive\n\n');
  }, 15000);

  try {
    send('start', { engine: hasApiKey ? 'claude' : 'local' });

    // 1. Understanding your request — the turn is parsed and normalised.
    emitter.stage('understanding');

    // 2. Analysing context — real signal extraction over the message + history.
    emitter.stage('analysing_context');
    const context = analyseContext({ message, history });

    // 3. Planning response — decide which capabilities this turn may use.
    emitter.stage('planning');
    const knowledgeFiles = await listKnowledgeFiles();
    const plan = buildPlan(context, { knowledgeFiles, allowWebSearch: hasApiKey });
    emitter.stage('planning', plan.summary);

    // 4-8. Stages from here are emitted by the engine, at the moment the work
    // they name actually starts. Optional stages may never be emitted.
    const engine = hasApiKey ? runAnthropicEngine : runLocalEngine;
    const result = await engine({
      message,
      history,
      context,
      plan,
      knowledgeFiles,
      emitter,
      send,
      signal: controller.signal,
    });

    if (controller.signal.aborted) return;

    if (result.refusal) {
      send('error', { message: result.refusal, kind: 'refusal' });
      return;
    }

    // 9. Complete.
    emitter.stage('complete');
    send('done', {
      thoughtMs: result.thoughtMs,
      totalMs: emitter.elapsed,
      trace: emitter.trace(),
      model: result.model,
      usage: result.usage,
      context,
      plan,
    });
  } catch (error) {
    if (!controller.signal.aborted) {
      console.error('[chat] failed:', error);
      send('error', { message: describeError(error) });
    }
  } finally {
    clearInterval(heartbeat);
    if (!res.writableEnded) res.end();
  }
}

function describeError(error) {
  if (error?.status === 401) return 'The API rejected the credentials. Check ANTHROPIC_API_KEY.';
  if (error?.status === 429) return 'Rate limited by the API. Try again in a moment.';
  if (error?.status >= 500) return 'The model provider is unavailable right now. Try again shortly.';
  return error?.message || 'Something went wrong while generating the response.';
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        const error = new Error('Request body too large');
        error.statusCode = 413;
        req.destroy();
        reject(error);
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function serveStatic(pathname, res) {
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const resolved = path.resolve(DIST, relative);
  if (resolved !== DIST && !resolved.startsWith(DIST + path.sep)) {
    return json(res, 403, { error: 'Forbidden' });
  }

  try {
    const info = await stat(resolved);
    if (!info.isFile()) throw new Error('not a file');
    res.writeHead(200, { 'content-type': MIME[path.extname(resolved)] || 'application/octet-stream' });
    createReadStream(resolved).pipe(res);
  } catch {
    // Single-page app fallback, and a clear message before the first build.
    try {
      await stat(path.join(DIST, 'index.html'));
      res.writeHead(200, { 'content-type': MIME['.html'] });
      createReadStream(path.join(DIST, 'index.html')).pipe(res);
    } catch {
      json(res, 404, { error: 'No build found. Run `npm run dev` or `npm run build`.' });
    }
  }
}

function json(res, status, payload) {
  const data = JSON.stringify(payload);
  res.writeHead(status, { 'content-type': MIME['.json'], ...corsHeaders() });
  res.end(data);
}

function corsHeaders() {
  return {
    'access-control-allow-origin': process.env.CX_ALLOW_ORIGIN || '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  };
}

server.listen(PORT, () => {
  console.log(`CX chat server on http://localhost:${PORT}`);
  console.log(`Engine: ${hasApiKey ? `Claude (${process.env.CX_MODEL || 'claude-opus-5'})` : 'local retrieval (no ANTHROPIC_API_KEY set)'}`);
});
