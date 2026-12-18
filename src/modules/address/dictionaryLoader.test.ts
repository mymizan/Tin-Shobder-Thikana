import { describe, expect, it } from "vitest";
import { parseWordListJson, parseWordListText, validateDictionary } from "./dictionaryLoader";

describe("validateDictionary", () => {
  it("accepts a clean list", () => {
    expect(validateDictionary(["ধান", "নদী", "পাখি"])).toEqual(["ধান", "নদী", "পাখি"]);
  });

  it("skips blank lines", () => {
    expect(validateDictionary(["ধান", "", "  ", "নদী"])).toEqual(["ধান", "নদী"]);
  });

  it("catches duplicates even across Unicode forms", () => {
    // Precomposed ড় (U+09DC) vs ড + nukta (U+09A1 U+09BC) — same word after NFC.
    expect(() => validateDictionary(["ড়", "ড়", "নদী"])).toThrow(/duplicate/i);
    expect(() => validateDictionary(["ধান", "ধান"])).toThrow(/duplicate/i);
  });

  it("rejects words with spaces, dots, or danda", () => {
    expect(() => validateDictionary(["সোনার বাংলা"])).toThrow();
    expect(() => validateDictionary(["আলো.নদী"])).toThrow();
    expect(() => validateDictionary(["পাখি।"])).toThrow();
  });

  it("rejects an empty list", () => {
    expect(() => validateDictionary(["", "  "])).toThrow(/empty/i);
  });
});

describe("word list formats", () => {
  it("parses one-word-per-line text", () => {
    expect(parseWordListText("ধান\nনদী\n\nপাখি\n")).toEqual(["ধান", "নদী", "পাখি"]);
  });

  it("parses a JSON string array and rejects other shapes", () => {
    expect(parseWordListJson('["ধান", "নদী"]')).toEqual(["ধান", "নদী"]);
    expect(() => parseWordListJson('{"words": []}')).toThrow();
    expect(() => parseWordListJson('[1, 2]')).toThrow();
  });
});
