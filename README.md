# CX Assistant

A streaming AI chat with a reasoning timeline — the activity line above an
answer is driven entirely by the backend, and every stage it shows corresponds
to work that actually ran.

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...   # optional; see "Engines" below
npm run dev                            # API on :8787, UI on :5173
```

## The reasoning timeline

The backend streams three kinds of SSE frames on `POST /api/chat`:

| Event      | Payload                                              |
| ---------- | ---------------------------------------------------- |
| `activity` | `{ stage, label, detail, seq, order, startedAt }`     |
| `delta`    | `{ text }` — one chunk of the answer                  |
| `done`     | `{ thoughtMs, totalMs, trace, model, usage }`         |
| `error`    | `{ message, kind }`                                   |

Stages, in canonical order:

1. `understanding` — the turn is parsed, validated and normalised
2. `analysing_context` — signals are extracted from the message and history
3. `planning` — the plan decides which capabilities this turn may use
4. `searching_knowledge` — **only if** a web search block actually opens
5. `reading_files` — **only if** a file was actually read off disk
6. `reasoning` — **only if** the model opened a thinking block
7. `writing_answer` — the first text block opens
8. `streaming` — the first text delta arrives
9. `complete` — the turn finished

### Rules the implementation holds to

- **Every stage comes from the backend.** `server/stages.mjs` owns the ids,
  labels and ordering. The client renders `activity.label` verbatim; it has no
  label list of its own and never rotates one.
- **No stage is faked.** Stages 4–6 are optional. A question answered without
  searching produces no search stage — not a stage that says it searched. Each
  is emitted at the moment its work starts, from the code path that does it.
- **A stage is emitted once per turn.** Re-sending the same stage with a new
  `detail` (a second file read) updates it in place instead of restarting the
  animation, so labels never flicker or cycle.

## The client

- `useChat` reads the SSE body directly (`EventSource` cannot POST) and keeps
  one active turn at a time.
- Incoming text lands in a buffer drained on every animation frame at a rate
  proportional to its size, so wildly uneven model chunks render as smooth
  token-by-token output that never falls behind.
- A blinking cursor is shown for the whole time text is arriving.
- The activity indicator hides as soon as the first tokens land, and reappears
  only if the backend starts new work afterwards (a tool call mid-answer).
- When the turn ends, the indicator is replaced by **Thought for X.Xs**, which
  expands into the trace the backend reported, with a duration per stage.
- Finished answers keep copy, share, read-aloud and thumbs up/down.

## Engines

The server picks one at boot:

- **Claude** — used when `ANTHROPIC_API_KEY` (or `ANTHROPIC_AUTH_TOKEN`) is
  set. Runs `claude-opus-5` with adaptive thinking, web search, and a
  `read_file` tool executed server-side over `server/knowledge/`. Server-side
  refusal fallbacks are enabled, and dropped automatically if the workspace
  does not have that beta.
- **Offline retrieval** — the default with no key. It genuinely reads and
  ranks the knowledge base, so its timeline is honest; it simply never emits a
  search stage, because it has no web access.

## Configuration

| Variable             | Default                | Purpose                        |
| -------------------- | ---------------------- | ------------------------------ |
| `ANTHROPIC_API_KEY`  | —                      | Selects the Claude engine      |
| `CX_MODEL`           | `claude-opus-5`        | Model id                       |
| `CX_KNOWLEDGE_DIR`   | `server/knowledge`     | Directory `read_file` may read |
| `PORT`               | `8787`                 | API port                       |
| `CX_ALLOW_ORIGIN`    | `*`                    | CORS origin                    |
| `VITE_API_BASE`      | same origin            | API base for the built client  |

## Scripts

| Command              | Does                                            |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | API + Vite together                             |
| `npm run dev:server` | API only, with reload                           |
| `npm run build`      | Build the client into `dist/`                   |
| `npm start`          | Build, then serve `dist/` and the API from `:8787` |

`read_file` resolves every model-supplied path and rejects anything outside
`CX_KNOWLEDGE_DIR`.
