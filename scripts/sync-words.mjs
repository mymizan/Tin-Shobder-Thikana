import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseWordListJson, parseWordListText } from "../src/modules/address/dictionaryLoader.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const txtSource = join(root, "data", "bn-words.txt");
const jsonSource = join(root, "data", "bn-words.json");
const target = join(root, "src", "modules", "address", "bnWords.json");
const checkOnly = process.argv.includes("--check");

function loadWords() {
  if (existsSync(txtSource)) {
    return parseWordListText(readFileSync(txtSource, "utf8"));
  }
  if (existsSync(jsonSource)) {
    return parseWordListJson(readFileSync(jsonSource, "utf8"));
  }
  console.error("Missing word list: data/bn-words.txt (or data/bn-words.json).");
  console.error("Add one: UTF-8 text with one Bengali word per line, or a JSON string array.");
  process.exit(1);
}

// Throws with the exact line number on bad entries or duplicates.
const words = loadWords();

// Full end-to-end proof: compile the real engine chain and construct the
// production engine against the real grid, so an undersized or broken list
// fails here — never silently in the app. The build dir lives inside the
// project so compiled output resolves node_modules normally.
const buildDir = join(root, ".words-sync-build");
rmSync(buildDir, { recursive: true, force: true });
try {
  execFileSync(
    process.execPath,
    [
      join(root, "node_modules", "typescript", "bin", "tsc"),
      "-p",
      join(root, "scripts", "tsconfig.words.json"),
      "--outDir",
      buildDir,
    ],
    { stdio: "pipe" }
  );
} catch (err) {
  console.error("Word-list engine check failed to compile:");
  console.error(err.stdout?.toString() ?? err.message);
  process.exit(1);
}
const compiled = join(buildDir, "modules", "address", "BengaliAddressEngine.js");
if (!existsSync(compiled)) {
  console.error("Word-list engine check failed: no compiled output.");
  process.exit(1);
}
const { BengaliAddressEngine } = await import(pathToFileURL(compiled).href);
const engine = new BengaliAddressEngine(words);
console.log(`words: ${words.length} (${engine.dictionaryVersion})`);
console.log(`grid: ${engine.gridVersion}, capacity check passed`);

if (!checkOnly) {
  writeFileSync(target, JSON.stringify(words) + "\n");
  console.log(`wrote ${target}`);
}
rmSync(buildDir, { recursive: true, force: true });
