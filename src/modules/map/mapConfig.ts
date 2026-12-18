import type { Coordinates } from "@/types/location";

/** National Parliament Building (Jatiya Sangsad Bhaban), Dhaka. */
const PARLIAMENT_HOUSE: Coordinates = { lat: 23.7627, lng: 90.3893 };

/**
 * Centralized map provider configuration. The UI must never hard-code
 * provider-specific URLs or keys — everything provider-specific lives here
 * (and in env).
 *
 * Google Maps is the active provider: the browser fetches the key from the
 * same-origin `/api/maps-config` endpoint, which reads the server-only
 * MAP_API_KEY variable. MapLibre remains available as a fallback by setting
 * NEXT_PUBLIC_MAP_PROVIDER=maplibre.
 */
export const mapConfig = {
  provider: process.env.NEXT_PUBLIC_MAP_PROVIDER ?? "google",
  /** Fallback center when the user provides no location: Parliament, Dhaka. */
  defaultCenter: PARLIAMENT_HOUSE,
  /** MapLibre style URL — only used when provider is "maplibre". */
  mapStyleUrl:
    process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
    "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
  defaultZoom: 12,
  selectedZoom: 15,
} as const;
