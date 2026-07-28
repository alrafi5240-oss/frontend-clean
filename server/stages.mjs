/**
 * Canonical reasoning stages.
 *
 * The backend is the single source of truth for stage identity, label and
 * ordering. The frontend never invents a stage and never rotates labels — it
 * only renders what arrives on the `activity` SSE channel.
 *
 * `optional: true` means the stage is only ever emitted when the underlying
 * work actually happened (a web search really ran, files were really read).
 */
export const STAGES = {
  understanding: {
    id: 'understanding',
    order: 1,
    label: 'Understanding your request',
  },
  analysing_context: {
    id: 'analysing_context',
    order: 2,
    label: 'Analysing context',
  },
  planning: {
    id: 'planning',
    order: 3,
    label: 'Planning response',
  },
  searching_knowledge: {
    id: 'searching_knowledge',
    order: 4,
    label: 'Searching knowledge',
    optional: true,
  },
  reading_files: {
    id: 'reading_files',
    order: 5,
    label: 'Reading files',
    optional: true,
  },
  reasoning: {
    id: 'reasoning',
    order: 6,
    label: 'Reasoning',
    optional: true,
  },
  writing_answer: {
    id: 'writing_answer',
    order: 7,
    label: 'Writing answer',
  },
  streaming: {
    id: 'streaming',
    order: 8,
    label: 'Streaming the response',
  },
  complete: {
    id: 'complete',
    order: 9,
    label: 'Complete',
  },
};

export const STAGE_ORDER = Object.values(STAGES)
  .sort((a, b) => a.order - b.order)
  .map((s) => s.id);
