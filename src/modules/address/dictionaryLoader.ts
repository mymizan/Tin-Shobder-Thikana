/**
 * Validation for the production Bengali word list.
 *
 * Rules (each violation names the offending line/word):
 * - One word per entry; blank lines are skipped, not stored.
 * - No whitespace, dots, or danda inside a word (the dot joins words).
 * - Unicode NFC normalized before comparison, so look-alikes such as
 *   precomposed "ড়" (U+09DC) and "ড + nukta" (U+09A1 U+09BC) count as the
 *   same word and duplicates are always caught.
 * - No duplicates after normalization.
 */
export function validateDictionary(rawLines: string[]): string[] {
  const words: string[] = [];
  const seen = new Map<string, number>(); // normalized word -> first line number
  rawLines.forEach((line, i) => {
    const lineNo = i + 1;
    const trimmed = line.trim();
    if (trimmed === "") return; // tolerate blank lines in hand-made lists
    const word = trimmed.normalize("NFC");
    if (/[\s।.]/.test(word)) {
      throw new Error(`Line ${lineNo}: word must not contain spaces, danda, or dots: "${trimmed}"`);
    }
    const firstSeen = seen.get(word);
    if (firstSeen !== undefined) {
      throw new Error(`Line ${lineNo}: duplicate of line ${firstSeen}: "${trimmed}"`);
    }
    seen.set(word, lineNo);
    words.push(word);
  });
  if (words.length === 0) throw new Error("Word list is empty.");
  return words;
}

/**
 * Content version of a validated word list, e.g. "bn-5000-a3f9c1e2b4d60718".
 * Any addition, removal, or reorder changes the version, so an address can
 * never silently change meaning under the same engine — updates are always
 * detectable. Browser-safe (no Node APIs).
 */
export function dictionaryVersion(words: string[]): string {
  const fnv1a = (seed: number) => {
    let h = seed;
    for (const word of words) {
      for (let i = 0; i < word.length; i++) {
        h ^= word.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      h ^= 0xff; // word boundary marker
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  };
  return `bn-${words.length}-${fnv1a(0x811c9dc5)}${fnv1a(0x01000193)}`;
}

/** Parses the `data/bn-words.txt` format: UTF-8, one word per line. */
export function parseWordListText(text: string): string[] {
  return validateDictionary(text.split(/\r?\n/));
}

/** Validates a JSON word list (`data/bn-words.json`): a flat string array. */
export function parseWordListJson(text: string): string[] {
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed) || !parsed.every((w) => typeof w === "string")) {
    throw new Error("Word list JSON must be a flat array of strings.");
  }
  return validateDictionary(parsed);
}
