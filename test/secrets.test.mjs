import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createSecretBox, isEncryptedSecret } from "../secrets.mjs";

async function withBox(run) {
  const dir = await mkdtemp(join(tmpdir(), "devill-secrets-"));
  const keyFile = join(dir, "chat-key");
  const box = createSecretBox({ keyFile });
  try {
    await run({ box, keyFile });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("secret box round-trips API keys with unique ciphertexts", async () => {
  await withBox(async ({ box }) => {
    const apiKey = "sk-test-1234567890";
    const first = await box.encrypt(apiKey);
    const second = await box.encrypt(apiKey);
    assert.ok(isEncryptedSecret(first));
    assert.notEqual(first, second);
    assert.equal(await box.decrypt(first), apiKey);
    assert.equal(await box.encrypt(""), "");
    assert.equal(await box.decrypt(""), "");
  });
});

test("secret box keeps the key in a dedicated file across instances", async () => {
  await withBox(async ({ box, keyFile }) => {
    const payload = await box.encrypt("sk-persisted-key");
    const stored = await readFile(keyFile, "utf8");
    assert.match(stored.trim(), /^[A-Za-z0-9+/=]+$/);
    assert.ok(!stored.includes("sk-persisted-key"));
    const fresh = createSecretBox({ keyFile });
    assert.equal(await fresh.decrypt(payload), "sk-persisted-key");
  });
});

test("secret box rejects tampered payloads and malformed key files", async () => {
  await withBox(async ({ box, keyFile }) => {
    const payload = await box.encrypt("sk-tamper-check");
    const separator = payload.indexOf(":");
    const data = Buffer.from(payload.slice(separator + 1), "base64");
    data[data.length - 1] ^= 0xff;
    await assert.rejects(box.decrypt(`${payload.slice(0, separator)}:${data.toString("base64")}`));
    await assert.rejects(box.decrypt("v2:abcd"));
    await assert.rejects(box.decrypt("not-a-secret"));

    await writeFile(keyFile, "too-short\n");
    const broken = createSecretBox({ keyFile });
    await assert.rejects(broken.encrypt("sk-any"), /invalid/i);
  });
});
