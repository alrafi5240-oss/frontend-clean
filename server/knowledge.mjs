import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const KNOWLEDGE_DIR = path.resolve(process.env.CX_KNOWLEDGE_DIR || path.join(HERE, 'knowledge'));

/** Names of every readable file in the knowledge base. */
export async function listKnowledgeFiles() {
  try {
    const entries = await readdir(KNOWLEDGE_DIR, { withFileTypes: true });
    return entries.filter((e) => e.isFile()).map((e) => e.name).sort();
  } catch {
    return [];
  }
}

/**
 * Read one knowledge file. The requested path is model output, so it is
 * resolved and confined to KNOWLEDGE_DIR before anything is opened.
 */
export async function readKnowledgeFile(requested) {
  if (!requested || typeof requested !== 'string') {
    return { ok: false, error: 'No path provided.' };
  }

  const resolved = path.resolve(KNOWLEDGE_DIR, requested);
  if (resolved !== KNOWLEDGE_DIR && !resolved.startsWith(KNOWLEDGE_DIR + path.sep)) {
    return { ok: false, error: 'Path is outside the knowledge base.' };
  }

  try {
    const content = await readFile(resolved, 'utf8');
    return { ok: true, name: path.relative(KNOWLEDGE_DIR, resolved), content };
  } catch {
    const available = await listKnowledgeFiles();
    return {
      ok: false,
      error: `File not found: ${requested}. Available files: ${available.join(', ') || 'none'}`,
    };
  }
}
