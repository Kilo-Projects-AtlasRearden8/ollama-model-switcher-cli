import { describe, it } from "node:test";
import assert from "node:assert";
import { createServer } from "node:http";
import { rmSync } from "node:fs";
import { loadConfig, saveConfig } from "../src/config.js";
import {
  listModels,
  pullModel,
  tagsUrl,
  pullUrl,
  EndpointClientError,
} from "../src/client.js";

const HOME = "/tmp/kilo/oms-client-test-home";

function resetHome() {
  rmSync(HOME, { recursive: true, force: true });
  process.env.HOME = HOME;
}

function startServer(handler) {
  return new Promise((resolve, reject) => {
    const server = createServer(handler);
    server.listen(0, "127.0.0.1", () => resolve(server));
    server.on("error", reject);
  });
}

function jsonBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString() || "{}"));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

describe("client endpoint parsing", () => {
  it("tagsUrl builds the ollama /api/tags path", () => {
    assert.equal(tagsUrl("http://localhost:11434", "ollama"), "http://localhost:11434/api/tags");
  });

  it("tagsUrl builds the openai /v1/models path", () => {
    assert.equal(tagsUrl("http://localhost:8000", "openai"), "http://localhost:8000/v1/models");
  });

  it("pullUrl builds the ollama /api/pull path", () => {
    assert.equal(pullUrl("http://localhost:11434"), "http://localhost:11434/api/pull");
  });
});

describe("client listModels", () => {
  it("parses ollama /api/tags models", async () => {
    resetHome();
    const server = await startServer((req, res) => {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ models: [{ name: "llama3.2" }, { name: "qwen2.5:3b" }] }));
    });
    const port = server.address().port;
    saveConfig({ endpoint: `http://127.0.0.1:${port}`, type: "ollama" });
    const models = await listModels(loadConfig());
    server.close();
    assert.equal(models.length, 2);
    assert.equal(models[0].name, "llama3.2");
    assert.equal(models[1].name, "qwen2.5:3b");
  });

  it("parses openai /v1/models models", async () => {
    resetHome();
    const server = await startServer((req, res) => {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ data: [{ id: "gpt-4o" }, { id: "gpt-4o-mini" }] }));
    });
    const port = server.address().port;
    saveConfig({ endpoint: `http://127.0.0.1:${port}`, type: "openai" });
    const models = await listModels(loadConfig());
    server.close();
    assert.equal(models.length, 2);
    assert.equal(models[0].name, "gpt-4o");
    assert.equal(models[1].name, "gpt-4o-mini");
  });

  it("throws EndpointClientError when the endpoint is unreachable", async () => {
    resetHome();
    saveConfig({ endpoint: "http://127.0.0.1:1", type: "ollama" });
    let threw = false;
    try {
      await listModels(loadConfig());
    } catch (error) {
      threw = error instanceof EndpointClientError;
    }
    assert.equal(threw, true);
  });
});

describe("client pullModel", () => {
  it("posts the model name to /api/pull", async () => {
    resetHome();
    let received = null;
    const server = await startServer(async (req, res) => {
      received = await jsonBody(req);
      res.setHeader("content-type", "application/x-ndjson");
      res.end(
        JSON.stringify({ status: "pulling", completed: 1, total: 10 }) +
          "\n" +
          JSON.stringify({ status: "success" }),
      );
    });
    const port = server.address().port;
    saveConfig({ endpoint: `http://127.0.0.1:${port}`, type: "ollama" });
    await pullModel(loadConfig(), "llama3.2");
    server.close();
    assert.equal(received.name, "llama3.2");
  });

  it("rejects pull for non-ollama endpoints", async () => {
    resetHome();
    saveConfig({ endpoint: "http://127.0.0.1:1", type: "openai" });
    let threw = false;
    try {
      await pullModel(loadConfig(), "gpt-4o");
    } catch (error) {
      threw = error.message.includes("only supported for ollama");
    }
    assert.equal(threw, true);
  });
});
