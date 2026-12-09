import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { evalPipe, renderPng } from "../forma/lib/index.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const examples = JSON.parse(await readFile(join(ROOT, "public", "examples.json"), "utf8"));
const outDir = join(ROOT, "public", "examples");
await mkdir(outDir, { recursive: true });

let failed = 0;
for (const example of examples) {
  const observation = await evalPipe(example.code, { strict: true });
  if (!observation.ok) {
    failed += 1;
    console.error(`FAIL ${example.key}: ${observation.text.split("\n")[0]}`);
    continue;
  }
  const png = await renderPng(example.code, 320, { strict: true, scene: true, view: "iso" });
  await writeFile(join(outDir, `${example.key}.png`), png);
  const parts = Object.keys(observation.parts);
  console.log(`OK ${example.key}: ${parts.length} part(s), ${png.length} bytes`);
}

if (failed > 0) {
  console.error(`${failed} example(s) failed`);
  process.exitCode = 1;
}
