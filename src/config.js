import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DEFAULT_ENDPOINT = "http://localhost:11434";
const DEFAULT_TYPE = "ollama";
function configDir() {
  return join(homedir(), ".config", "ollama-model-switcher");
}

function configPath() {
  return join(configDir(), "config.json");
}

export const ENDPOINT_TYPE_OLLAMA = "ollama";
export const ENDPOINT_TYPE_OPENAI = "openai";

function defaultConfig() {
  return {
    endpoint: DEFAULT_ENDPOINT,
    type: DEFAULT_TYPE,
    defaultModel: null,
  };
}

export function loadConfig() {
  try {
    if (!existsSync(configPath())) {
      return defaultConfig();
    }
    const raw = readFileSync(configPath(), "utf8");
    const parsed = JSON.parse(raw);
    return {
      endpoint: parsed.endpoint || DEFAULT_ENDPOINT,
      type: parsed.type || DEFAULT_TYPE,
      defaultModel: parsed.defaultModel || null,
    };
  } catch {
    return defaultConfig();
  }
}

export function saveConfig(updates) {
  mkdirSync(configDir(), { recursive: true });
  const current = loadConfig();
  const next = { ...current, ...updates };
  writeFileSync(configPath(), JSON.stringify(next, null, 2) + "\n");
  return next;
}

export { DEFAULT_ENDPOINT, DEFAULT_TYPE };
