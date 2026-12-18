import { gridConfig } from "@/modules/address/gridConfig";
import type { Coordinates } from "@/types/location";

/** What a shared/deep link can carry. Old `?lat=&lng=` links keep working. */
export type SharedLink =
  | { kind: "coords"; coords: Coordinates }
  | { kind: "words"; formatted: string };

/**
 * Parses the query string of a deep link.
 *
 * Two forms, in priority order:
 * 1. `?lat=23.76&lng=90.38` — legacy coordinate links.
 * 2. `?ধান.নদী.পাখি` — the word address itself (may arrive percent-encoded).
 *
 * Returns null for a clean first load or anything unrecognised. Note
 * `Number(null)` is 0, so missing params must be rejected explicitly —
 * otherwise every clean load looks like Null Island.
 */
export function parseSharedLink(search: string): SharedLink | null {
  const params = new URLSearchParams(search);
  const latRaw = params.get("lat");
  const lngRaw = params.get("lng");
  if (latRaw?.trim() && lngRaw?.trim()) {
    const lat = Number(latRaw);
    const lng = Number(lngRaw);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lng) <= 180
    ) {
      return { kind: "coords", coords: { lat, lng } };
    }
    return null;
  }

  let raw = search.startsWith("?") ? search.slice(1) : search;
  if (!raw || raw.includes("=") || raw.includes("&")) return null;
  try {
    raw = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const parts = raw.split(gridConfig.wordSeparator).map((p) => p.trim());
  if (parts.length !== 3 || parts.some((p) => p === "")) return null;
  return { kind: "words", formatted: parts.join(gridConfig.wordSeparator) };
}

/**
 * Builds the shareable word link that restores this exact selection on open,
 * e.g. `https://…/?ধান.নদী.পাখি`. Takes the already-encoded address so the
 * URL always names the same cell the panel shows.
 */
export function buildShareLink(origin: string, pathname: string, formatted: string): string {
  return `${origin}${pathname}?${formatted}`;
}
