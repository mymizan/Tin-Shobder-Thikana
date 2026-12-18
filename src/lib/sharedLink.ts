import type { Coordinates } from "@/types/location";

/**
 * Parses a shared-link query string (e.g. "?lat=23.76&lng=90.38").
 * Returns null unless BOTH params are present, non-empty, numeric, and in
 * range. Note `Number(null)` is 0, so missing params must be rejected
 * explicitly — otherwise every clean first load looks like Null Island.
 */
export function parseSharedCoords(search: string): Coordinates | null {
  const params = new URLSearchParams(search);
  const latRaw = params.get("lat");
  const lngRaw = params.get("lng");
  if (!latRaw?.trim() || !lngRaw?.trim()) return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

/** Builds the shareable link that restores this exact selection on open. */
export function buildShareLink(origin: string, pathname: string, coordinates: Coordinates): string {
  return `${origin}${pathname}?lat=${coordinates.lat.toFixed(5)}&lng=${coordinates.lng.toFixed(5)}`;
}
