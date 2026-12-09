/*
 * Local secret storage for the AI chat config.
 *
 * API keys are encrypted with AES-256-GCM. The encryption key lives in its own
 * file under data/ so a copied chat-config.json alone cannot reveal the key.
 * This is not a replacement for OS-level disk encryption: anyone who can read
 * both files as the current user can still decrypt them.
 */
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const VERSION = "v1";
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;

async function readKeyFile(file) {
  try {
    const text = (await readFile(file, "utf8")).trim();
    const key = Buffer.from(text, "base64");
    if (key.length !== KEY_BYTES) throw new Error("Secret key file is invalid");
    return key;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function createKeyFile(file, secureFile) {
  await mkdir(dirname(file), { recursive: true });
  const key = randomBytes(KEY_BYTES);
  try {
    await writeFile(file, `${key.toString("base64")}\n`, { mode: 0o600, flag: "wx" });
  } catch (error) {
    if (error.code === "EEXIST") {
      const existing = await readKeyFile(file);
      if (existing) return existing;
    }
    throw error;
  }
  try {
    await chmod(file, 0o600);
  } catch {
    // POSIX mode is best-effort; Windows uses ACLs instead.
  }
  if (secureFile) await secureFile(file);
  return key;
}

export function isEncryptedSecret(value) {
  return typeof value === "string" && value.startsWith(`${VERSION}:`) && value.length > VERSION.length + 1;
}

export function createSecretBox({ keyFile, secureFile } = {}) {
  if (typeof keyFile !== "string" || !keyFile) {
    throw new TypeError("createSecretBox requires a keyFile path");
  }

  let keyPromise = null;

  function loadKey() {
    if (!keyPromise) {
      keyPromise = (async () => {
        const existing = await readKeyFile(keyFile);
        return existing || createKeyFile(keyFile, secureFile);
      })();
    }
    return keyPromise;
  }

  async function encrypt(plaintext) {
    const text = typeof plaintext === "string" ? plaintext : "";
    if (!text) return "";
    const key = await loadKey();
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${VERSION}:${Buffer.concat([iv, tag, body]).toString("base64")}`;
  }

  async function decrypt(payload) {
    const text = typeof payload === "string" ? payload : "";
    if (!text) return "";
    const separator = text.indexOf(":");
    const version = separator === -1 ? "" : text.slice(0, separator);
    if (version !== VERSION) throw new Error("Unsupported secret format");
    const data = Buffer.from(text.slice(separator + 1), "base64");
    if (data.length <= IV_BYTES + TAG_BYTES) throw new Error("Secret payload is truncated");
    const key = await loadKey();
    const iv = data.subarray(0, IV_BYTES);
    const tag = data.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString("utf8");
  }

  return Object.freeze({ encrypt, decrypt });
}
