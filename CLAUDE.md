# CLAUDE.md

Guidance for AI assistants working in the `frontend-clean` repository.

## Current state: empty scaffold

This repository contains **no application code**. As of the latest commit
(`dd1e310 clean frontend`) the entire tree is:

```
index.html        0 bytes (empty)
package.json      Vite + React 18 scaffold
src/main.jsx      0 bytes (empty)
CLAUDE.md         this file
```

`index.html` and `src/main.jsx` are literally zero-byte files. There is no
`vite.config.js`, no styling setup, no components, no tests, and no CI.
`npm run dev` will start Vite but render nothing.

## Intended stack

From `package.json`:

- React 18.3 + ReactDOM
- Vite 5.2 with `@vitejs/plugin-react`
- Scripts: `npm run dev`, `npm run build`, `npm run preview`
- Name is `nova-mind-frontend`, `private: true`

## Where the real code lives

The working NOVA MIND AI product — FastAPI backend, React/Vite frontend,
Electron shell — is in **`alrafi5240-oss/nova-mind-ai`**, which has its own
detailed `CLAUDE.md`. This repo appears to be an intended clean-slate rewrite of
that frontend that was never populated.

A third repo, `alrafi5240-oss/nova-mind-ai1`, has no commits at all.

## If you are asked to build here

1. Confirm with the user whether this is meant to be a fresh start or a port of
   `nova-mind-ai/src/` — the answer changes everything about the approach.
2. Fill in `index.html` (needs `<div id="root">` and a module script tag
   pointing at `/src/main.jsx`) and `src/main.jsx` (`createRoot(...).render(...)`).
3. Add a `vite.config.js` if you need a dev proxy or path aliases; the
   `nova-mind-ai` repo uses `@` → `./src` and proxies `/api`, `/v1`, `/v2`.
4. Do not assume any backend contract. The `nova-mind-ai` frontend talks to a
   deployed backend via `VITE_API_BASE_URL` whose routes do not match that
   repo's local FastAPI app — ask which backend is authoritative before wiring
   API calls.
5. Commit to the assigned feature branch, not `main`.
