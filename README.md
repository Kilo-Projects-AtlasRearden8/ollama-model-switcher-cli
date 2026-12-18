# ollama-model-switcher CLI

A small, friendly command-line tool for people who run local AI models. It lists, pulls, and switches the default model on a configurable OpenAI-compatible endpoint — Ollama by default. No API keys, no signup, no complicated setup.

Built and maintained by Asdale Dynamics, LLC.

## Who this is for

You run Ollama (or another OpenAI-compatible endpoint) on your own machine. Today, to change which model an app uses, you open a config file in a text editor, hunt for the model name, type in a new one by hand, and hope you didn't make a typo — and you do that for every app.

This CLI replaces all that with a few commands you can remember:

```
oms list          see what models you have
oms pull llama3.2 download a model
oms default llama3.2  make it your default
```

Your chosen default model and endpoint are saved in one place (`~/.config/ollama-model-switcher/config.json`) so your apps and scripts can read from a single source of truth.

## Features

- **List** models on your endpoint
- **Pull** a model to your Ollama endpoint
- **Set** the default model in one place
- **Switch** the endpoint (Ollama by default, or any OpenAI-compatible URL)
- No API keys, no accounts, no server to run besides your endpoint
- Works offline once installed
- MIT licensed

## Installation

Clone this repo and install:

```bash
git clone https://github.com/asdale-dynamics/ollama-model-switcher-cli.git
cd ollama-model-switcher-cli
npm install
chmod +x bin/oms.js
```

(Optional) Make `oms` available from anywhere:

```bash
npm link
```

## Usage

Run `oms` by itself to see your current endpoint and default model:

```bash
oms
```

List the models available on your endpoint:

```bash
oms list
```

Example output:

```
Models at http://localhost:11434/:
  - llama3.2 (default)
  - nomic-embed-text
```

Pull a model to your Ollama endpoint:

```bash
oms pull llama3.2
```

Set your default model:

```bash
oms default llama3.2
```

Switch to a different OpenAI-compatible endpoint:

```bash
oms endpoint http://localhost:8000/v1 openai
```

Check your current default model and endpoint again:

```bash
oms default
```

The endpoint type is either `ollama` (the default) or `openai`.

## Configuration

Everything is stored in one local file:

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

Run the offline test suite (no network access needed):

```bash
npm test
```

Tests verify that endpoint URLs are built correctly and that models are parsed and selected properly, against mock Ollama and OpenAI-compatible servers.

## License

MIT. Copyright (c) 2026 Asdale Dynamics, LLC.

Built by Asdale Dynamics, LLC — beginner-friendly AI education, books, and practical tools. Dylan Asdale is a registered nurse turned AI author and founder of Asdale Dynamics, LLC (Indiana, formed Oct 2026). His book *The Massive AI Manual* and hub site https://dylanasdale.github.io explain AI "like a friend would": plain English, step by step, never condescending.

Learn more: https://dylanasdale.github.io
