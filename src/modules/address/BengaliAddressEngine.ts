import type { AddressResult, Coordinates } from "@/types/location";
import type { AddressEngine } from "./AddressEngine";
import {
  cellCenterFor,
  cellIndexFor,
  createBangladeshGridV1,
  type Grid,
} from "./bangladeshGrid";
import { dictionaryVersion, validateDictionary } from "./dictionaryLoader";
import { gridConfig } from "./gridConfig";

/**
 * Production Bengali address engine: a true two-way mapping between grid
 * cells and word triples. Encoding is mixed-radix decomposition of the cell
 * index, so decoding is exact arithmetic — no database, no stored combos.
 *
 * Activation: pass the validated 5,000-word list, then set this engine as
 * the app's address engine (one line in `useSelectedLocation`'s default).
 * The capacity check in the constructor proves the vocabulary covers the
 * whole grid before a single address is issued.
 */
export class BengaliAddressEngine implements AddressEngine {
  readonly gridVersion = "bangladesh-v1";
  private readonly words: string[];
  private readonly indexByWord: Map<string, number>;
  private readonly grid: Grid;

  constructor(dictionary: string[], grid: Grid = createBangladeshGridV1()) {
    this.words = validateDictionary(dictionary);
    this.grid = grid;
    const capacity = this.words.length ** 3;
    if (grid.totalCells > capacity) {
      throw new Error(
        `Vocabulary too small: ${grid.totalCells.toLocaleString()} grid cells need ` +
          `at least ${Math.ceil(grid.totalCells ** (1 / 3)).toLocaleString()} words, ` +
          `got ${this.words.length.toLocaleString()}.`
      );
    }
    this.indexByWord = new Map(this.words.map((w, i) => [w, i]));
  }

  get dictionarySize(): number {
    return this.words.length;
  }

  /** Content version of the loaded word list; changes with any word edit. */
  get dictionaryVersion(): string {
    return dictionaryVersion(this.words);
  }

  async encode(coordinates: Coordinates): Promise<AddressResult> {
    const index = cellIndexFor(this.grid, coordinates.lat, coordinates.lng);
    if (index === null) {
      throw new Error("Coordinates are outside supported grid coverage.");
    }
    const w = this.words.length;
    const triple: [string, string, string] = [
      this.words[index % w],
      this.words[Math.floor(index / w) % w],
      this.words[Math.floor(index / (w * w)) % w],
    ];
    return { words: triple, formatted: triple.join(gridConfig.wordSeparator) };
  }

  async decode(address: string): Promise<Coordinates> {
    const parts = address.trim().split(gridConfig.wordSeparator).map((p) => p.trim());
    if (parts.length !== 3 || parts.some((p) => p === "")) {
      throw new Error(
        `Malformed address: expected three words separated by "${gridConfig.wordSeparator}".`
      );
    }
    const w = this.words.length;
    const indexes = parts.map((part, i) => {
      const normalized = part.normalize("NFC");
      const idx = this.indexByWord.get(normalized);
      if (idx === undefined) {
        throw new Error(`Unknown word ${i + 1} of 3: "${part}".`);
      }
      return idx;
    });
    const index = indexes[0] + w * indexes[1] + w * w * indexes[2];
    if (index >= this.grid.totalCells) {
      throw new Error("Address is outside supported grid coverage.");
    }
    return cellCenterFor(this.grid, index);
  }
}
