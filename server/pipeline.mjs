import { STAGES } from './stages.mjs';

/**
 * Emits reasoning stages over SSE.
 *
 * Rules enforced here (not in the UI):
 *   - a stage is only ever emitted when the work it names has actually started
 *   - a stage is emitted at most once per turn; re-emitting the same stage with
 *     a new `detail` updates it in place instead of restarting the animation
 *   - stages carry the elapsed time at which they started, so the client can
 *     render an accurate post-hoc trace
 */
export class ActivityEmitter {
  constructor(send, { startedAt = Date.now() } = {}) {
    this.send = send;
    this.startedAt = startedAt;
    this.seq = 0;
    this.emitted = new Map();
  }

  get elapsed() {
    return Date.now() - this.startedAt;
  }

  /** Emit a stage. Returns false when the stage was already emitted. */
  stage(id, detail) {
    const def = STAGES[id];
    if (!def) throw new Error(`Unknown stage: ${id}`);

    const known = this.emitted.get(id);
    if (known) {
      // Same stage, richer detail (e.g. a second file was read). Update in
      // place — the client keeps the current stage and swaps only the detail.
      if (detail && detail !== known.detail) {
        known.detail = detail;
        this.send('activity', {
          stage: id,
          label: def.label,
          detail,
          seq: known.seq,
          order: def.order,
          startedAt: known.startedAt,
          update: true,
        });
      }
      return false;
    }

    const record = {
      stage: id,
      label: def.label,
      detail: detail || null,
      seq: ++this.seq,
      order: def.order,
      startedAt: this.elapsed,
    };
    this.emitted.set(id, record);
    this.send('activity', record);
    return true;
  }

  /** The full ordered trace, with a duration per stage. */
  trace() {
    const records = [...this.emitted.values()].sort((a, b) => a.order - b.order);
    return records.map((record, i) => {
      const next = records[i + 1];
      const endedAt = next ? next.startedAt : this.elapsed;
      return {
        stage: record.stage,
        label: record.label,
        detail: record.detail,
        startedAt: record.startedAt,
        durationMs: Math.max(0, endedAt - record.startedAt),
      };
    });
  }
}

const TEMPORAL_HINTS = [
  'latest', 'newest', 'current', 'currently', 'today', 'yesterday', 'this week',
  'this month', 'this year', 'right now', 'recent', 'recently', 'news',
  'price', 'release', 'released', 'version', 'changelog', 'who won', 'score',
  'weather', 'stock', 'happening', 'update on', 'as of',
];

const SEARCH_REQUESTS = ['search', 'google', 'look up', 'look it up', 'find online', 'on the web'];

const CODE_HINTS = ['function', 'error', 'stack trace', 'compile', 'bug', 'refactor', 'api', 'typescript', 'javascript', 'python', 'sql', '```'];

const URL_RE = /https?:\/\/[^\s<>"')]+/gi;
const FILE_RE = /(?:^|[\s(@"'`])([\w./-]+\.(?:md|txt|json|js|jsx|ts|tsx|css|html|yml|yaml|csv))\b/gi;

/**
 * Real analysis of the incoming turn. Runs before the model is called and
 * produces the signals the planner acts on. This is the work the
 * "Analysing context" stage names.
 */
export function analyseContext({ message, history }) {
  const text = String(message || '');
  const lower = text.toLowerCase();

  const urls = [...new Set(text.match(URL_RE) || [])];

  const fileMentions = new Set();
  for (const match of text.matchAll(FILE_RE)) fileMentions.add(match[1]);

  const turns = history.length;
  const historyChars = history.reduce((n, m) => n + (m.content?.length || 0), 0);

  const temporal = TEMPORAL_HINTS.filter((hint) => lower.includes(hint));
  const explicitSearch = SEARCH_REQUESTS.some((hint) => lower.includes(hint));
  const codeSignals = CODE_HINTS.filter((hint) => lower.includes(hint));

  const words = lower.split(/\s+/).filter(Boolean);
  const isQuestion = text.includes('?') ||
    /^(what|why|how|when|where|who|which|can|could|should|is|are|does|do|did|will|would)\b/.test(lower);

  let intent = 'conversation';
  if (codeSignals.length) intent = 'technical';
  else if (isQuestion) intent = 'question';
  else if (words.length > 60) intent = 'long_form';

  const complexity = Math.min(
    1,
    words.length / 120 +
      (urls.length ? 0.2 : 0) +
      (fileMentions.size ? 0.2 : 0) +
      (codeSignals.length ? 0.2 : 0) +
      Math.min(turns, 10) / 40,
  );

  return {
    words: words.length,
    chars: text.length,
    turns,
    historyChars,
    urls,
    fileMentions: [...fileMentions],
    temporal,
    explicitSearch,
    codeSignals,
    intent,
    isQuestion,
    complexity: Number(complexity.toFixed(2)),
  };
}

/**
 * Turns the analysis into an execution plan: which capabilities this turn is
 * allowed to use, and how much effort to spend. This is the work the
 * "Planning response" stage names.
 *
 * Note that a capability being *allowed* never causes its stage to be emitted —
 * the stage is only emitted if the capability is actually exercised.
 */
export function buildPlan(context, { knowledgeFiles = [], allowWebSearch = true } = {}) {
  const wantsSearch = allowWebSearch &&
    (context.explicitSearch || context.temporal.length > 0 || context.urls.length > 0);

  const candidateFiles = context.fileMentions.filter((name) =>
    knowledgeFiles.some((file) => file === name || file.endsWith(`/${name}`)),
  );
  const wantsFiles = knowledgeFiles.length > 0;

  const effort = context.complexity > 0.6 ? 'high' : context.complexity > 0.25 ? 'medium' : 'low';

  const steps = ['analyse', 'compose'];
  if (wantsSearch) steps.unshift('search');
  if (candidateFiles.length) steps.unshift('read');

  return {
    webSearch: wantsSearch,
    fileAccess: wantsFiles,
    candidateFiles,
    effort,
    steps,
    summary: describePlan({ wantsSearch, candidateFiles, intent: context.intent }),
  };
}

function describePlan({ wantsSearch, candidateFiles, intent }) {
  const parts = [];
  if (wantsSearch) parts.push('web search available');
  if (candidateFiles.length) parts.push(`${candidateFiles.length} referenced file${candidateFiles.length > 1 ? 's' : ''}`);
  parts.push(`${intent} intent`);
  return parts.join(' · ');
}
