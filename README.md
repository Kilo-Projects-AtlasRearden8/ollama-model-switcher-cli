# ollama-model-switcher CLI

A small, dependency-free command-line tool that lists, pulls, and switches the default model on a configurable OpenAI-compatible endpoint — Ollama by default. No API keys required. Built and maintained by Asdale Dynamics, LLC.

## Who this is for

People running local LLMs on their own machines who today edit config files by hand to change models. With this CLI, one command replaces hunting through per-app config files.

## Features

- `oms list` — show available models on the endpoint
- `oms pull <model>` — pull a model (Ollama endpoints)
- `oms default [model]` — show or set the default model
- `oms endpoint [url] [type]` — show or set the endpoint (ollama or openai)
- Works with Ollama out of the box and any OpenAI-compatible endpoint
- No API keys, no signup, no server to run besides your endpoint
- Default model saved to `~/.config/ollama-model-switcher/config.json`
- MIT licensed, tested offline

## Usage

Install once:

```bash
git clone https://github.com/asdale-dynamics/ollama-model-switcher-cli.git
cd ollama-model-switcher-cli
npm install
chmod +x bin/oms.js
```

Make it available everywhere (optional):

```bash
npm link
```

Then use it:

```bash
# See your current endpoint and default model
oms

# List available models on the default Ollama endpoint
oms list

# Pull a model to your Ollama endpoint
oms pull llama3.2

# Set the default model
oms default llama3.2

# Switch to a different OpenAI-compatible endpoint
oms endpoint http://localhost:8000/v1 openai

# Show the current default model and endpoint
oms default
```

Example output:

```
Models at http://localhost:11434/:
  - llama3.2 (default)
  - nomic-embed-text
```

## Configuration

The endpoint, type, and default model are stored in:

```
~/.config/ollama-model-switcher/config.json
```

Example:

```json
{
  "endpoint": "http://localhost:11434",
  "type": "ollama",
  "defaultModel": "llama3.2"
}
```

## Tests

Run the offline test suite:

```bash
npm test
```

Tests verify endpoint URL parsing and model selection against mock Ollama and OpenAI-compatible servers — no network access required.

## License

MIT. Copyright (c) 2026 Asdale Dynamics, LLC.

Built by Asdale Dynamics, LLC — beginner-friendly AI education, books, and practical tools. Learn more at https://dylanasdale.github.io
