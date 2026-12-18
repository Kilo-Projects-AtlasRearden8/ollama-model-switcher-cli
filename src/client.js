import { ENDPOINT_TYPE_OLLAMA, ENDPOINT_TYPE_OPENAI } from "./config.js";

class EndpointClientError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "EndpointClientError";
    this.status = status;
  }
}

function endpointKind(endpoint) {
  return endpoint === ENDPOINT_TYPE_OPENAI
    ? ENDPOINT_TYPE_OPENAI
    : ENDPOINT_TYPE_OLLAMA;
}

function tagsUrl(baseUrl, type) {
  const url = new URL(baseUrl);
  if (type === ENDPOINT_TYPE_OPENAI) {
    url.pathname = "/v1/models";
  } else {
    url.pathname = "/api/tags";
  }
  return url.toString();
}

function pullUrl(baseUrl) {
  const url = new URL(baseUrl);
  url.pathname = "/api/pull";
  return url.toString();
}

async function fetchJson(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new EndpointClientError(`could not connect to ${url}`, 0);
  }
  if (!response.ok) {
    let detail = "";
    try {
      detail = await response.text();
    } catch {
      detail = "";
    }
    throw new EndpointClientError(
      `HTTP ${response.status} ${response.statusText}${detail ? ": " + detail : ""}`,
      response.status,
    );
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return await response.text();
  }
  return response.json();
}

export async function listModels(config) {
  const type = endpointKind(config.type);
  const url = tagsUrl(config.endpoint, type);
  const data = await fetchJson(url, { method: "GET" });

  const models = [];
  if (type === ENDPOINT_TYPE_OPENAI) {
    for (const item of data.data || []) {
      if (item.id) {
        models.push({ name: item.id });
      }
    }
  } else {
    for (const item of data.models || []) {
      if (item.name) {
        models.push({ name: item.name });
      }
    }
  }
  return models;
}

export async function pullModel(config, model) {
  if (endpointKind(config.type) !== ENDPOINT_TYPE_OLLAMA) {
    throw new EndpointClientError("pull is only supported for ollama endpoints", 0);
  }
  const url = pullUrl(config.endpoint);
  return fetchJson(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: model }),
  });
}

export { EndpointClientError, tagsUrl, pullUrl };
