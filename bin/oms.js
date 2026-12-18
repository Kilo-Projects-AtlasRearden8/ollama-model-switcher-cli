#!/usr/bin/env node
import { loadConfig, saveConfig } from "../src/config.js";
import { listModels, pullModel, EndpointClientError } from "../src/client.js";

const COMMANDS = ["list", "pull", "default", "endpoint", "help"];

function usage() {
  return `Usage:
  oms                       Show the current endpoint and default model
  oms list                  List available models on the endpoint
  oms pull <model>          Pull a model to the endpoint (ollama only)
  oms default [model]       Show or set the default model
  oms endpoint [url] [type] Show or set the endpoint (ollama|openai)

Examples:
  oms list
  oms pull llama3.2
  oms default llama3.2
  oms endpoint http://localhost:11434 ollama

Learn more: https://dylanasdale.github.io
`;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "help" || command === "--help" || command === "-h") {
    process.stdout.write(usage());
    return 0;
  }

  const config = loadConfig();

  try {
    if (command === "list") {
      const models = await listModels(config);
      if (models.length === 0) {
        process.stdout.write(`No models found at ${config.endpoint}.\n`);
        return 0;
      }
      process.stdout.write(`Models at ${config.endpoint}:\n`);
      for (const model of models) {
        const marker = model.name === config.defaultModel ? " (default)" : "";
        process.stdout.write(`  - ${model.name}${marker}\n`);
      }
      return 0;
    }

    if (command === "pull") {
      const model = args[1];
      if (!model) {
        process.stderr.write("Error: provide a model name, e.g. oms pull llama3.2\n");
        return 1;
      }
      process.stdout.write(`Pulling ${model} to ${config.endpoint}... this may take a while.\n`);
      await pullModel(config, model);
      process.stdout.write(`Pulled ${model} successfully.\n`);
      return 0;
    }

    if (command === "default") {
      const model = args[1];
      if (!model) {
        process.stdout.write(
          `Endpoint: ${config.endpoint} (${config.type})\nDefault model: ${
            config.defaultModel || "(none set)"
          }\n`,
        );
        return 0;
      }
      const next = saveConfig({ defaultModel: model });
      process.stdout.write(
        `Default model set to ${next.defaultModel} (endpoint: ${next.endpoint} [${next.type}]).\n`,
      );
      return 0;
    }

    if (command === "endpoint") {
      const url = args[1];
      const type = args[2];
      if (!url) {
        process.stdout.write(
          `Endpoint: ${config.endpoint} (${config.type})\nDefault model: ${
            config.defaultModel || "(none set)"
          }\n`,
        );
        return 0;
      }
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        process.stderr.write(`Error: "${url}" is not a valid URL.\n`);
        return 1;
      }
      const nextType = type === "openai" ? "openai" : "ollama";
      const next = saveConfig({ endpoint: parsed.toString(), type: nextType });
      process.stdout.write(
        `Endpoint set to ${next.endpoint} (${next.type}). Default model: ${
          next.defaultModel || "(none set)"
        }\n`,
      );
      return 0;
    }

    process.stderr.write(`Unknown command: ${command}\n\n${usage()}`);
    return 1;
  } catch (error) {
    if (error instanceof EndpointClientError && error.status === 0) {
      process.stderr.write(`Error: ${error.message}\n`);
      return 1;
    }
    if (error instanceof EndpointClientError) {
      process.stderr.write(
        `Error: could not reach ${config.endpoint} (${error.message}). Is the endpoint running?\n`,
      );
      return 1;
    }
    process.stderr.write(`Error: ${error.message}\n`);
    return 1;
  }
}

main().then((code) => process.exit(code ?? 0));
