import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { rm } from "node:fs/promises";
import { request } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = 4317;

let child;
let stderr = "";

function raw({ method = "GET", path = "/", headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port: PORT, method, path, headers, agent: false }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = null;
        }
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on("error", reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

function mutationHeaders(extra = {}) {
  return { "content-type": "application/json", "x-forma-request": "1", ...extra };
}

async function waitForHealth(timeoutMs = 12_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await raw({ path: "/api/health" });
      if (res.status === 200) return;
    } catch {
      // Server not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`Server did not start.\n${stderr}`);
}

before(async () => {
  child = spawn(process.execPath, ["server.mjs"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    if (stderr.length < 16_384) stderr += chunk;
  });
  await waitForHealth();
});

after(() => {
  child?.kill();
});

test("health reports the local service and security headers", async () => {
  const res = await raw({ path: "/api/health" });
  assert.equal(res.status, 200);
  assert.equal(res.json.ok, true);
  assert.equal(res.json.service, "devill-studio");
  assert.equal(res.json.host, "127.0.0.1");
  assert.equal(res.headers["cache-control"], "no-store");
  assert.equal(res.headers["x-content-type-options"], "nosniff");
  assert.match(res.headers["content-security-policy"], /default-src 'none'/);
});

test("static pages deny framing and define a strict CSP", async () => {
  const res = await raw({ path: "/" });
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /text\/html/);
  assert.equal(res.headers["x-frame-options"], "DENY");
  assert.equal(res.headers["referrer-policy"], "no-referrer");
  assert.match(res.headers["content-security-policy"], /frame-ancestors 'none'/);
  assert.match(res.headers["content-security-policy"], /script-src 'self'/);
});

test("static assets support ETag revalidation", async () => {
  const first = await raw({ path: "/style.css" });
  assert.equal(first.status, 200);
  assert.ok(first.headers.etag, "static assets should expose an ETag");
  assert.ok(first.headers["last-modified"], "static assets should expose Last-Modified");

  const cached = await raw({ path: "/style.css", headers: { "if-none-match": first.headers.etag } });
  assert.equal(cached.status, 304);
  assert.equal(cached.text, "");
  assert.equal(cached.headers.etag, first.headers.etag);
});

test("gallery and settings allow same-origin embedding only with embed=1", async () => {
  for (const page of ["/gallery.html", "/settings.html"]) {
    const embedded = await raw({ path: `${page}?embed=1` });
    assert.equal(embedded.status, 200);
    assert.equal(embedded.headers["x-frame-options"], "SAMEORIGIN");
    assert.match(embedded.headers["content-security-policy"], /frame-ancestors 'self'/);
    assert.doesNotMatch(embedded.headers["content-security-policy"], /frame-ancestors 'none'/);

    const direct = await raw({ path: page });
    assert.equal(direct.status, 200);
    assert.equal(direct.headers["x-frame-options"], "DENY");
    assert.match(direct.headers["content-security-policy"], /frame-ancestors 'none'/);
  }
});

test("foreign Host headers are rejected", async () => {
  const res = await raw({ path: "/api/health", headers: { Host: "evil.example" } });
  assert.equal(res.status, 403);
  assert.equal(res.json.code, "forbidden_host");
});

test("cross-site fetch metadata is rejected", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/chat/config",
    headers: mutationHeaders({ "sec-fetch-site": "cross-site" }),
    body: "{}",
  });
  assert.equal(res.status, 403);
  assert.equal(res.json.code, "forbidden_origin");
});

test("cross-site top-level navigation can open the app", async () => {
  const res = await raw({
    path: "/",
    headers: {
      "sec-fetch-site": "cross-site",
      "sec-fetch-mode": "navigate",
      "sec-fetch-dest": "document",
    },
  });
  assert.equal(res.status, 200);
  assert.match(res.headers["content-type"], /text\/html/);
});

test("foreign origins are rejected", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/chat/config",
    headers: mutationHeaders({ origin: "http://evil.example" }),
    body: "{}",
  });
  assert.equal(res.status, 403);
  assert.equal(res.json.code, "forbidden_origin");
});

test("mutations require the local request header", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/eval",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code: "part = box(1,1,1)" }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.json.code, "missing_request_header");
});

test("JSON endpoints reject other content types", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/eval",
    headers: { "content-type": "text/plain", "x-forma-request": "1" },
    body: "part = box(1,1,1)",
  });
  assert.equal(res.status, 415);
  assert.equal(res.json.code, "content_type");
});

test("oversized bodies return 413", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/eval",
    headers: mutationHeaders({ "content-length": String(600_000) }),
    body: "x",
  });
  assert.equal(res.status, 413);
  assert.equal(res.json.code, "body_too_large");
});

test("invalid JSON returns 400", async () => {
  const res = await raw({
    method: "POST",
    path: "/api/chat/config",
    headers: mutationHeaders(),
    body: "{",
  });
  assert.equal(res.status, 400);
  assert.equal(res.json.code, "invalid_json");
});

test("unknown API routes return 404", async () => {
  const res = await raw({ path: "/api/does-not-exist" });
  assert.equal(res.status, 404);
  assert.equal(res.json.code, "not_found");
});

test("health supports GET and HEAD and rejects other methods", async () => {
  const head = await raw({ method: "HEAD", path: "/api/health" });
  assert.equal(head.status, 200);
  assert.equal(head.text, "");

  const res = await raw({
    method: "PUT",
    path: "/api/health",
    headers: { "x-forma-request": "1" },
  });
  assert.equal(res.status, 405);
  assert.equal(res.json.code, "method_not_allowed");
});

test("public chat config never returns the API key", async () => {
  const res = await raw({ path: "/api/chat/config" });
  assert.equal(res.status, 200);
  assert.equal(res.json.ok, true);
  assert.equal(Object.hasOwn(res.json.config.direct, "apiKey"), false);
  assert.equal(typeof res.json.config.direct.hasKey, "boolean");
  assert.ok(Array.isArray(res.json.config.direct.providers));
  assert.deepEqual(
    res.json.config.direct.providers.map((provider) => provider.id),
    ["gemini", "openai", "anthropic", "custom"],
  );
  for (const provider of res.json.config.direct.providers) {
    assert.equal(Object.hasOwn(provider, "apiKey"), false);
    assert.equal(Object.hasOwn(provider, "apiKeyEnc"), false);
    assert.equal(typeof provider.hasKey, "boolean");
    assert.ok(Array.isArray(provider.models));
  }
  assert.doesNotMatch(res.text, /apiKeyEnc/);
});

test("chat account status is read-only and rejects unknown logins", async () => {
  const status = await raw({ path: "/api/chat/accounts" });
  assert.equal(status.status, 200);
  assert.equal(status.json.ok, true);
  assert.ok(Array.isArray(status.json.accounts));
  for (const account of status.json.accounts) {
    assert.equal(typeof account.id, "string");
    assert.equal(typeof account.label, "string");
    assert.equal(typeof account.available, "boolean");
  }

  const missingHeader = await raw({
    method: "POST",
    path: "/api/chat/accounts/login",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: "gemini" }),
  });
  assert.equal(missingHeader.status, 403);

  const unknown = await raw({
    method: "POST",
    path: "/api/chat/accounts/login",
    headers: mutationHeaders(),
    body: JSON.stringify({ id: "evil-provider" }),
  });
  assert.equal(unknown.status, 400);
  assert.equal(unknown.json.ok, false);
});

test("concurrent part renders are serialized and use unique files", async () => {
  const body = JSON.stringify({ code: "part = box(1, 1, 1)", part: "part" });
  const [first, second] = await Promise.all([
    raw({ method: "POST", path: "/api/part", headers: mutationHeaders(), body }),
    raw({ method: "POST", path: "/api/part", headers: mutationHeaders(), body }),
  ]);
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.equal(first.json.ok, true);
  assert.equal(second.json.ok, true);
  assert.notEqual(first.json.url, second.json.url);

  for (const result of [first, second]) {
    const file = await raw({ path: result.json.url.split("?")[0] });
    assert.equal(file.status, 200);
    assert.equal(file.headers["content-type"], "model/gltf-binary");
  }
});

test("chat creation is rate limited before any write happens", async () => {
  const statuses = [];
  for (let index = 0; index < 31; index += 1) {
    const res = await raw({
      method: "POST",
      path: "/api/chat/conversations",
      headers: mutationHeaders(),
      body: "{",
    });
    statuses.push(res.status);
    if (res.status === 429) {
      assert.equal(res.headers["retry-after"], "60");
      assert.equal(res.json.code, "rate_limited");
    }
  }
  assert.equal(statuses.slice(0, 30).every((status) => status === 400), true);
  assert.equal(statuses[30], 429);
});
