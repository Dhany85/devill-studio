import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import vm from "node:vm";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = await readFile(join(ROOT, "public", "chat-core.js"), "utf8");

function loadCore({ fetch } = {}) {
  const context = {
    window: {},
    TextDecoder,
    ReadableStream,
    fetch,
  };
  vm.runInNewContext(SOURCE, context, { filename: "chat-core.js" });
  return context.window.ChatCore;
}

function streamOf(chunks) {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

test("chat-core escapes HTML and inline markdown", () => {
  const core = loadCore();
  assert.equal(core.escapeHtml('<b>"x" & \'y\'</b>'), "&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;");
  assert.equal(
    core.renderInline("**bold** and `code <x>` and [link](https://example.com)"),
    '<strong>bold</strong> and <code>code &lt;x&gt;</code> and <a href="https://example.com" target="_blank" rel="noreferrer noopener">link</a>',
  );
  assert.equal(core.renderInline("~~gone~~ *em*"), "<del>gone</del> <em>em</em>");
});

test("chat-core renders markdown blocks and forma apply controls", () => {
  const core = loadCore();
  const markdown = [
    "# Title",
    "",
    "- one",
    "- two",
    "",
    "```forma",
    "box(1, 1, 1)",
    "```",
  ].join("\n");
  const html = core.renderMarkdown(markdown, {
    t: (key) => ({ copy: "Copy", apply: "Apply", appliedNote: "Applied" })[key] ?? key,
    canApply: true,
  });
  assert.match(html, /<h1>Title<\/h1>/);
  assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(html, /class="code-lang">forma</);
  assert.match(html, /data-code-action="copy">Copy</);
  assert.match(html, /data-code-action="apply">Apply</);

  const applied = core.renderMarkdown("```forma\nbox(1, 1, 1)\n```", {
    appliedCode: "box(1, 1, 1)\n",
    t: (key) => ({ copy: "Copy", apply: "Apply", appliedNote: "Applied" })[key] ?? key,
    canApply: true,
  });
  assert.match(applied, /data-code-action="apply" disabled>Applied</);

  const locked = core.renderMarkdown("```forma\nbox(1, 1, 1)\n```", {
    t: (key) => key,
    canApply: false,
  });
  assert.doesNotMatch(locked, /data-code-action="apply"/);
});

test("chat-core finds forma fenced blocks", () => {
  const core = loadCore();
  const blocks = core.findFormaBlocks(
    "intro\n```forma-pipe\nbox(1, 2, 3)\n```\n```js\nnot forma\n```\n```forma3d\ncyl(1, 2)\n```",
  );
  assert.deepEqual(JSON.parse(JSON.stringify(blocks)), [
    { lang: "forma-pipe", code: "box(1, 2, 3)" },
    { lang: "forma3d", code: "cyl(1, 2)" },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(core.findFormaBlocks("no code"))), []);
});

test("chat-core formats bytes and truncates long errors", () => {
  const core = loadCore();
  assert.equal(core.formatBytes(512), "512 B");
  assert.equal(core.formatBytes(2048), "2 KB");
  assert.equal(core.formatBytes(5 * 1024 * 1024), "5 MB");
  assert.equal(core.shortModel("provider/model-name"), "model-name");
  assert.equal(core.shortError("  a \n b  "), "a b");
  assert.equal(core.shortError("x".repeat(300)).length, 220);
  assert.match(core.shortError("x".repeat(300)), /\.\.\.$/);
});

test("chat-core streams NDJSON events including a trailing line", async () => {
  const core = loadCore();
  const events = [];
  await core.readNdjson(
    streamOf(['{"type":"start"}\n{"type":"delta","text":"hel', 'lo"}\n', '{"type":"done"}']),
    (event) => events.push(event),
  );
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [
    { type: "start" },
    { type: "delta", text: "hello" },
    { type: "done" },
  ]);
});

test("chat-core api sets the request header for writes and surfaces errors", async () => {
  const calls = [];
  const core = loadCore({
    fetch: async (path, options) => {
      calls.push({ path, options });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(await core.api("/api/chat/models"))), { ok: true });
  assert.equal(calls[0].options.headers["x-forma-request"], undefined);

  const failing = loadCore({
    fetch: async () =>
      new Response(JSON.stringify({ error: "nope" }), {
        status: 400,
        headers: { "content-type": "application/json" },
      }),
  });
  await assert.rejects(() => failing.api("/api/chat", { method: "POST" }), /nope/);

  const writes = loadCore({
    fetch: async (path, options) => {
      calls.push({ path, options });
      return new Response("{}", { status: 200 });
    },
  });
  await writes.api("/api/chat", { method: "POST" });
  assert.equal(calls[1].options.headers["x-forma-request"], "1");
});

test("both chat surfaces load the shared core before their page script", async () => {
  const [chat, studio, chatHtml, indexHtml] = await Promise.all([
    readFile(join(ROOT, "public", "chat.js"), "utf8"),
    readFile(join(ROOT, "public", "studio-chat.js"), "utf8"),
    readFile(join(ROOT, "public", "chat.html"), "utf8"),
    readFile(join(ROOT, "public", "index.html"), "utf8"),
  ]);

  for (const script of [chat, studio]) {
    assert.match(script, /window\.ChatCore/);
    assert.doesNotMatch(script, /function renderInline\(/);
    assert.doesNotMatch(script, /function codeBlockHtml\(/);
    assert.doesNotMatch(script, /function readNdjson\(/);
  }
  assert.ok(chatHtml.indexOf("/chat-core.js") < chatHtml.indexOf("/chat.js"));
  assert.ok(indexHtml.indexOf("/chat-core.js") < indexHtml.indexOf("/studio-chat.js"));
});
