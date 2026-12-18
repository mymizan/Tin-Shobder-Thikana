import type { AddressResult, Coordinates } from "@/types/location";
import type { AddressEngine } from "./AddressEngine";
import { DEMO_WORDS } from "./dictionary";
import { gridConfig } from "./gridConfig";

/**
 * Deterministic mock address engine for development only.
 *
 * Same input coordinates always produce the same three demo words, so UI
 * behavior and tests are repeatable. Output is flagged `isDemo: true` and
 * must be labelled as a demo address in the UI — it is NOT a valid
 * real-world address.
 *
 * `decode` only reverses addresses encoded earlier in this session (kept in
 * a small in-memory cache). It cannot decode arbitrary word triples, by
 * design: the mock hash is not a real invertible encoding.
 */
export class MockAddressEngine implements AddressEngine {
  private cache = new Map<string, Coordinates>();

  async encode(coordinates: Coordinates): Promise<AddressResult> {
    const { lat, lng } = coordinates;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error("Invalid coordinates");
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new Error("Coordinates are outside the supported range");
    }

    // Quantize so tiny GPS jitter stays inside one demo cell.
    const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    const words = pickWords(key);
    const formatted = words.join(gridConfig.wordSeparator);
    this.cache.set(formatted, { lat, lng });
    return { words, formatted, isDemo: true };
  }

  async decode(address: string): Promise<Coordinates> {
    const normalized = address.trim();
    const cached = this.cache.get(normalized);
    if (cached) return { ...cached };
    throw new Error(
      "Demo addresses can only be decoded in the session where they were generated."
    );
  }
}

/** FNV-1a hash — small, deterministic, no dependencies. */
function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function pickWords(key: string): [string, string, string] {
  const n = DEMO_WORDS.length;
  const h1 = hashString(`3bw:${gridConfig.version}:${key}:0`);
  const h2 = hashString(`3bw:${gridConfig.version}:${key}:1`);
  const h3 = hashString(`3bw:${gridConfig.version}:${key}:2`);
  return [DEMO_WORDS[h1 % n], DEMO_WORDS[h2 % n], DEMO_WORDS[h3 % n]];
}

/** Shared singleton so every component encodes identically. */
export const mockAddressEngine = new MockAddressEngine();
