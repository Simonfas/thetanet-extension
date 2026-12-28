import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const source = join(dirname(fileURLToPath(import.meta.url)), "..");
const store = process.argv.includes("--store");
const output = join(source, "..", store ? "ThetaNet-Chrome-Extension-Store" : "ThetaNet-Chrome-Extension");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(source, "src"), output, { recursive: true });
await cp(join(source, "icons"), join(output, "icons"), { recursive: true });
const locales = {};
for (const lang of ["da", "en"]) {
  const data = JSON.parse(await readFile(join(output, "_locales", lang, "messages.json"), "utf8"));
  locales[lang] = Object.fromEntries(Object.entries(data).map(([key, item]) => [key, item.message]));
}
await writeFile(join(output, "languages.js"), `const tnLanguages = ${JSON.stringify(locales)};\n`);

if (store) {
  const manifestPath = join(output, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  for (const script of manifest.content_scripts) {
    script.matches = script.matches.filter(match => !match.startsWith("http://127.0.0.1"));
  }
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const archive = output + ".zip";
  await rm(archive, { force: true });
  await run("powershell", ["-NoProfile", "-Command", `Compress-Archive -Path '${output}\\*' -DestinationPath '${archive}' -Force`]);
  console.log("Built", archive);
} else {
  console.log("Built", output);
}
