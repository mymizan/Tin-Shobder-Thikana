import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const txtSource = join(root, "data", "bn-words.txt");
const jsonSource = join(root, "data", "bn-words.json");
const argSource = process.argv[2];
const source = argSource ?? (existsSync(txtSource) ? txtSource : jsonSource);

if (!existsSync(source)) {
  console.error(`Missing word list: ${source}`);
  console.error("Usage: node scripts/find-duplicates.mjs [path-to-wordlist]");
  process.exit(2);
}

const raw = readFileSync(source, "utf8");
const isJson = source.endsWith(".json");
const lines = isJson
  ? JSON.parse(raw).map((w, i) => ({ text: String(w), lineNo: i + 1 }))
  : raw.split(/\r?\n/).map((line, i) => ({ text: line, lineNo: i + 1 }));

const seen = new Map(); // normalized word -> first lineNo
const dupes = new Map(); // normalized word -> all lineNos (incl. first)

for (const { text, lineNo } of lines) {
  const trimmed = text.trim();
  if (trimmed === "") continue;
  const word = trimmed.normalize("NFC");
  if (seen.has(word)) {
    if (!dupes.has(word)) dupes.set(word, [seen.get(word)]);
    dupes.get(word).push(lineNo);
  } else {
    seen.set(word, lineNo);
  }
}

if (dupes.size === 0) {
  console.log(`OK: no duplicates in ${source} (${seen.size} unique words).`);
  process.exit(0);
}

console.log(`Found ${dupes.size} duplicated word(s) in ${source}:`);
for (const [word, lineNos] of [...dupes.entries()].sort((a, b) => a[1][0] - b[1][0])) {
  const shown = word.normalize("NFC");
  const extra = lineNos.length > 2 ? ` (appears ${lineNos.length}x)` : "";
  console.log(`- "${shown}" first seen line ${lineNos[0]}, repeated at: ${lineNos.slice(1).join(", ")}${extra}`);
  // Show raw spellings when Unicode forms differ (e.g. precomposed vs decomposed).
  const raws = lineNos.map((n) => lines[n - 1].text.trim());
  if (new Set(raws).size > 1) {
    console.log(`  note: raw spellings differ across lines: ${[...new Set(raws)].map((r) => `"${r}"`).join(" vs ")}`);
  }
}
process.exit(1);
