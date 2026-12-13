import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const npm = process.env.npm_execpath;
assert.ok(npm, "Use npm run build [-- output-directory]");
assert.ok(process.argv.length <= 3, "Usage: npm run build [-- output-directory]");
const destination = resolve(process.cwd(), process.argv[2] ?? "dist");
await mkdir(destination, { recursive: true });
const staging = await mkdtemp(join(destination, ".cerebri-pack-"));
try {
  const packed = spawnSync(process.execPath, [
    npm, "pack", "--ignore-scripts", "--json", "--pack-destination", staging
  ], { cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (packed.error) throw packed.error;
  if (packed.status !== 0) throw Error("npm pack failed: " + packed.stderr);
  const manifest = JSON.parse(packed.stdout);
  const manifestPath = join(staging, "pack.json");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const check = spawnSync(process.execPath, [join(root, "scripts/check-pack.mjs"), manifestPath],
    { cwd: root, stdio: "inherit" });
  if (check.error) throw check.error;
  assert.equal(check.status, 0, "Package inventory validation failed");
  const filename = manifest[0].filename;
  const bytes = await readFile(join(staging, filename));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  await writeFile(join(staging, "SHA256SUMS"), sha256 + "  " + filename + "\n");
  for (const name of [filename, "pack.json", "SHA256SUMS"]) {
    await rename(join(staging, name), join(destination, name));
  }
  console.log("Built " + join(destination, filename));
  console.log("SHA-256 " + sha256);
} finally {
  await rm(staging, { recursive: true, force: true });
}
