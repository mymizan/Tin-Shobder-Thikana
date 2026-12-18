import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const txtSource = join(root, "data", "bn-words.txt");
const jsonSource = join(root, "data", "bn-words.json");

const args = process.argv.slice(2);
const dryRun = args.includes("--check") || args.includes("--dry-run");
const pathArg = args.find((a) => !a.startsWith("--"));
const source = pathArg ?? (existsSync(txtSource) ? txtSource : jsonSource);

if (!existsSync(source)) {
  console.error(`Missing word list: ${source}`);
  console.error("Usage: node scripts/dedupe-words.mjs [--check|--dry-run] [path-to-wordlist]");
  process.exit(2);
}

const raw = readFileSync(source, "utf8");
const isJson = source.endsWith(".json");
const entries = isJson
  ? JSON.parse(raw).map((w, i) => ({ text: String(w), lineNo: i + 1 }))
  : raw.split(/\r?\n/).map((line, i) => ({ text: line, lineNo: i + 1 }));

const seen = new Set();
const kept = [];
const removed = [];

for (const { text, lineNo } of entries) {
  const trimmed = text.trim();
  if (trimmed === "") continue; // blank lines are not words; dropped on rewrite
  const word = trimmed.normalize("NFC");
  if (seen.has(word)) {
    removed.push({ word, lineNo });
  } else {
    seen.add(word);
    kept.push(word);
  }
}

if (removed.length === 0) {
  console.log(`OK: no duplicates in ${source} (${kept.length} unique words). Nothing to do.`);
  process.exit(0);
}

console.log(
  `Found ${removed.length} duplicate line(s) (${seen.size} unique words) in ${source}:`
);
for (const { word, lineNo } of removed) {
  console.log(`- line ${lineNo}: "${word}" (dropped, kept first occurrence)`);
}

if (dryRun) {
  console.log(`Dry run: ${source} left unchanged. Re-run without --check to rewrite it.`);
  process.exit(1);
}

if (isJson) {
  writeFileSync(source, JSON.stringify(kept, null, 2) + "\n");
} else {
  writeFileSync(source, kept.join("\n") + "\n");
}
console.log(`Rewrote ${source}: kept first occurrence of each word (${kept.length} words).`);
console.log("Note: word indexes shift after dedupe, so the dictionary version changes.");
