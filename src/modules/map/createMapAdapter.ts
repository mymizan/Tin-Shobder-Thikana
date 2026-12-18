import { GoogleMapsAdapter } from "./GoogleMapsAdapter";
import type { MapAdapter } from "./MapAdapter";
import { MapLibreAdapter } from "./MapLibreAdapter";
import { mapConfig } from "./mapConfig";

/**
 * Selects the map implementation from configuration. Swapping providers is
 * this function (plus env) — never a UI change.
 */
export function createMapAdapter(): MapAdapter {
  if (mapConfig.provider === "maplibre") {
    return new MapLibreAdapter(mapConfig.mapStyleUrl);
  }
  return new GoogleMapsAdapter();
}
