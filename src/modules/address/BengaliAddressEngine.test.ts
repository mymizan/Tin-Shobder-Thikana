import { describe, expect, it } from "vitest";
import { BengaliAddressEngine } from "./BengaliAddressEngine";
import { cellCenterFor, cellIndexFor, createBangladeshGridV1 } from "./bangladeshGrid";

// 48 everyday words — a stand-in proving the algorithm, not the vocabulary.
const FIXTURE_WORDS = [
  "ধান", "নদী", "পাখি", "ফুল", "গাছ", "মেঘ", "বৃষ্টি", "রোদ",
  "চাঁদ", "তারা", "সকাল", "বিকেল", "সন্ধ্যা", "রাত", "মাটি", "পানি",
  "বাতাস", "আগুন", "পাহাড়", "সাগর", "বিল", "হাওর", "পাট", "আম",
  "কাঁঠাল", "লিচু", "পেয়ারা", "নারকেল", "সুপারি", "মাছ", "নৌকা", "ঘাট",
  "বাজার", "হাট", "মেলা", "গান", "ঢোল", "বাঁশি", "বই", "খাতা",
  "কলম", "স্কুল", "পথ", "ঘর", "উঠান", "ছাদ", "দরজা", "জানালা",
];

// Tiny Dhaka grid so the 48-word fixture covers it (48^3 = 110,592 cells).
const TEST_GRID = createBangladeshGridV1(6000);

function testEngine() {
  return new BengaliAddressEngine(FIXTURE_WORDS, TEST_GRID);
}

describe("bangladeshGrid", () => {
  it("proves a 5,000-word vocabulary covers the real grid", () => {
    const grid = createBangladeshGridV1();
    expect(grid.cols).toBeGreaterThan(0);
    expect(grid.rows).toBeGreaterThan(0);
    expect(grid.totalCells).toBeLessThanOrEqual(5000 ** 3);
  });

  it("round-trips a point through its cell", () => {
    const grid = createBangladeshGridV1();
    const index = cellIndexFor(grid, 23.7627, 90.3893);
    expect(index).not.toBeNull();
    const center = cellCenterFor(grid, index!);
    // The center of the same cell re-indexes to itself.
    expect(cellIndexFor(grid, center.lat, center.lng)).toBe(index);
  });

  it("rejects points outside coverage", () => {
    const grid = createBangladeshGridV1();
    expect(cellIndexFor(grid, 0, 0)).toBeNull();
    expect(cellIndexFor(grid, 51.5, -0.12)).toBeNull();
  });
});

describe("BengaliAddressEngine", () => {
  const POINTS = [
    { lat: 23.7627, lng: 90.3893 }, // Parliament
    { lat: 23.8103, lng: 90.4125 }, // Dhaka
    { lat: 22.3569, lng: 91.7832 }, // Chittagong
    { lat: 24.9, lng: 91.87 }, // Sylhet
  ];

  it("round-trips encode -> decode to the same cell", async () => {
    const engine = testEngine();
    for (const point of POINTS) {
      const encoded = await engine.encode(point);
      expect(encoded.words).toHaveLength(3);
      expect(encoded.isDemo).toBeUndefined();
      const decoded = await engine.decode(encoded.formatted);
      const reencoded = await engine.encode(decoded);
      expect(reencoded.formatted).toBe(encoded.formatted);
    }
  });

  it("is deterministic", async () => {
    const engine = testEngine();
    const a = await engine.encode(POINTS[0]);
    const b = await engine.encode(POINTS[0]);
    expect(a).toEqual(b);
  });

  it("rejects unknown words, malformed input, and out-of-grid triples", async () => {
    const engine = testEngine();
    await expect(engine.decode("ধান.নদী.জাহাজ")).rejects.toThrow(/unknown word 3/i);
    await expect(engine.decode("ধান.নদী")).rejects.toThrow(/malformed/i);
    await expect(engine.decode("  ")).rejects.toThrow(/malformed/i);
    // Valid words but an index beyond this small test grid.
    const last = FIXTURE_WORDS[FIXTURE_WORDS.length - 1];
    await expect(engine.decode(`${last}.${last}.${last}`)).rejects.toThrow(/coverage/i);
  });

  it("rejects encoding outside coverage", async () => {
    const engine = testEngine();
    await expect(engine.encode({ lat: 0, lng: 0 })).rejects.toThrow(/coverage/i);
  });

  it("refuses a vocabulary too small for the grid", () => {
    expect(() => new BengaliAddressEngine(["ধান", "নদী"], TEST_GRID)).toThrow(/too small/i);
  });
});
