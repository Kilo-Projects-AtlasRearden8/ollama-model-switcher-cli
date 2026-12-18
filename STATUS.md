# STATUS

## What was built

`ollama-model-switcher` (command `oms`): a small, dependency-free CLI that lists, pulls, and switches the default model on a configurable OpenAI-compatible endpoint, Ollama by default. No API keys required. MIT licensed. Written in plain, beginner-friendly language in the spirit of Asdale Dynamics, LLC ("explain it like a friend would").

Files:
- `bin/oms.js` — CLI entry point (commands: list, pull, default, endpoint)
- `src/config.js` — reads/writes `~/.config/ollama-model-switcher/config.json`
- `src/client.js` — HTTP client: Ollama `/api/tags`/`/api/pull` (streaming NDJSON) and OpenAI-compatible `/v1/models`
- `test/config.test.js`, `test/client.test.js` — offline tests (mock HTTP servers)
- `package.json` — `"test": "node --test"`, bin entry `oms`
- `README.md` — usage with copy-paste commands, credits Asdale Dynamics, LLC
- `LICENSE` — MIT, Copyright (c) 2026 Asdale Dynamics, LLC
- `idea.md` — step 0 product decision record (VERDICT: BUILD)
- `STATUS.md` — this file
- `.gitignore` — ignores node_modules

## How to run it

```bash
git clone https://github.com/asdale-dynamics/ollama-model-switcher-cli.git
cd ollama-model-switcher-cli
npm install
chmod +x bin/oms.js

# optional: make the `oms` command available everywhere
npm link

# examples
oms
oms list
oms pull llama3.2
oms default llama3.2
oms endpoint http://localhost:11434 ollama
oms default
```

## Verification results

- `npm test` (node --test): 12 tests, 12 pass, 0 fail — endpoint URL parsing (ollama `/api/tags`, openai `/v1/models`, ollama `/api/pull`) and model selection verified against mock HTTP servers, fully offline. Includes a multi-line NDJSON streaming pull test matching Ollama's real `/api/pull` response format.
- `node --check` on `bin/oms.js`, `src/config.js`, `src/client.js`: clean.
- Live smoke test against a mock Ollama server: `endpoint`, `default`, `list` (default model marked with `(default)`), `pull` (streaming NDJSON handled correctly), and status display all worked end to end.
- No stubs, TODOs, or placeholder content in the project.
- No `.github/workflows` files. No remote repos. Not pushed.

## Known gaps

- `pull` works only against Ollama endpoints; OpenAI-compatible proxies generally cannot pull models (reported as a clear error).
- Setting the default model does not validate that the model exists on the endpoint; the `list` command marks the default with `(default)`.
- Endpoint type must be chosen manually (`ollama` or `openai`); no auto-detection.
- No authentication support by design (local-first, no secrets).
