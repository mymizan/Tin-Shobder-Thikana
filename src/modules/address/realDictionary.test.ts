import { describe, expect, it } from "vitest";
import { BengaliAddressEngine } from "./BengaliAddressEngine";
import WORDS from "./bnWords.json";

/**
 * Proves the shipped word list works end to end with the real grid.
 * Content-agnostic: stays green when words are added, removed, or reordered
 * (as long as the list remains valid — otherwise sync/test fails loudly).
 */
describe("production word list", () => {
  it("encodes and decodes real addresses", async () => {
    const engine = new BengaliAddressEngine([...WORDS]);
    expect(engine.dictionarySize).toBeGreaterThanOrEqual(2229);
    for (const point of [
      { lat: 23.7627, lng: 90.3893 }, // Parliament
      { lat: 23.8103, lng: 90.4125 }, // Dhaka
      { lat: 22.3569, lng: 91.7832 }, // Chittagong
      { lat: 24.9, lng: 91.87 }, // Sylhet
      { lat: 20.67, lng: 92.32 }, // Teknaf edge
      { lat: 26.6, lng: 88.05 }, // Panchagarh edge
    ]) {
      const encoded = await engine.encode(point);
      expect(encoded.words).toHaveLength(3);
      expect(encoded.isDemo).toBeUndefined();
      const decoded = await engine.decode(encoded.formatted);
      const reencoded = await engine.encode(decoded);
      expect(reencoded.formatted).toBe(encoded.formatted);
    }
  });
});
