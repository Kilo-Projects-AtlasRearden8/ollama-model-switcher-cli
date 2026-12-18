import { describe, it } from "node:test";
import assert from "node:assert";
import { rmSync, mkdirSync, writeFileSync } from "node:fs";
import { loadConfig, saveConfig } from "../src/config.js";

const HOME = "/tmp/kilo/oms-test-home";

function resetHome() {
  rmSync(HOME, { recursive: true, force: true });
  process.env.HOME = HOME;
}

describe("config", () => {
  it("returns defaults when no config file exists", () => {
    resetHome();
    const config = loadConfig();
    assert.equal(config.endpoint, "http://localhost:11434");
    assert.equal(config.type, "ollama");
    assert.equal(config.defaultModel, null);
  });

  it("persists endpoint, type, and default model", () => {
    resetHome();
    saveConfig({
      endpoint: "http://example.com:11434",
      type: "openai",
      defaultModel: "gpt-4o",
    });
    const config = loadConfig();
    assert.equal(config.endpoint, "http://example.com:11434");
    assert.equal(config.type, "openai");
    assert.equal(config.defaultModel, "gpt-4o");
  });

  it("saves only the fields provided", () => {
    resetHome();
    saveConfig({ defaultModel: "llama3.2" });
    let config = loadConfig();
    assert.equal(config.defaultModel, "llama3.2");
    assert.equal(config.endpoint, "http://localhost:11434");
    saveConfig({ endpoint: "http://localhost:9999" });
    config = loadConfig();
    assert.equal(config.endpoint, "http://localhost:9999");
    assert.equal(config.defaultModel, "llama3.2");
  });

  it("falls back to defaults when the config file is invalid JSON", () => {
    resetHome();
    mkdirSync(joinHome(".config", "ollama-model-switcher"), { recursive: true });
    writeFileSync(joinHome(".config", "ollama-model-switcher", "config.json"), "{ not json");
    const config = loadConfig();
    assert.equal(config.endpoint, "http://localhost:11434");
    assert.equal(config.type, "ollama");
    assert.equal(config.defaultModel, null);
  });
});

function joinHome(...parts) {
  return HOME + "/" + parts.join("/");
}
