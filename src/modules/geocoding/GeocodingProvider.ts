import type { Coordinates, PlaceResult } from "@/types/location";

/**
 * Provider-neutral geocoding contract. Search results are plain labels plus
 * coordinates — never coupled to the map renderer.
 */
export interface GeocodingProvider {
  search(query: string): Promise<PlaceResult[]>;
  reverse(coordinates: Coordinates): Promise<PlaceResult | null>;
}
