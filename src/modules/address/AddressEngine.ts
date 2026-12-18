import type { AddressResult, Coordinates } from "@/types/location";

/**
 * Stable contract for Bengali three-word address conversion.
 * The UI and map modules program against this interface only, so the mock
 * engine can be replaced without touching them.
 */
export interface AddressEngine {
  encode(coordinates: Coordinates): Promise<AddressResult>;
  decode(address: string): Promise<Coordinates>;
}
