import type { Coordinates } from "@/types/location";

/** Options accepted when mounting a map. */
export type MapOptions = {
  center: Coordinates;
  zoom?: number;
};

/**
 * Provider-neutral map interface. The UI talks only to this contract;
 * swapping tile/style providers means replacing the adapter or its config,
 * not rewriting components.
 */
export interface MapAdapter {
  mount(container: HTMLElement, options: MapOptions): Promise<void>;
  setCenter(coordinates: Coordinates, zoom?: number): void;
  setSelectedLocation(coordinates: Coordinates): void;
  onMapClick(callback: (coordinates: Coordinates) => void): () => void;
  destroy(): void;
}
