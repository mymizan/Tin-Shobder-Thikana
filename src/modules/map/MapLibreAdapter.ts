import type { Coordinates } from "@/types/location";
import type { MapAdapter, MapOptions } from "./MapAdapter";

/**
 * MapLibre GL JS implementation of {@link MapAdapter}.
 *
 * Owns all provider-specific concerns: style/source setup, marker rendering,
 * camera movement, and click-event translation into plain Coordinates.
 * MapLibre is imported lazily so server-side rendering never touches it.
 */
export class MapLibreAdapter implements MapAdapter {
  private map: import("maplibre-gl").Map | null = null;
  private marker: import("maplibre-gl").Marker | null = null;
  private styleUrl: string;

  constructor(styleUrl: string) {
    this.styleUrl = styleUrl;
  }

  async mount(container: HTMLElement, options: MapOptions): Promise<void> {
    const maplibregl = (await import("maplibre-gl")).default;

    const map = new maplibregl.Map({
      container,
      style: this.styleUrl,
      center: [options.center.lng, options.center.lat],
      zoom: options.zoom ?? 12,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error("Map load timed out"));
        }
      }, 15000);
      map.once("load", () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve();
        }
      });
      // Only errors before first load are fatal; transient tile/source errors
      // after load must not tear down a working map.
      map.on("error", (e) => {
        if (!settled && !map.loaded()) {
          settled = true;
          clearTimeout(timer);
          reject(e?.error ?? new Error("Map failed to load"));
        }
      });
    });

    this.map = map;
  }

  setCenter(coordinates: Coordinates, zoom?: number): void {
    if (!this.map) return;
    this.map.easeTo({
      center: [coordinates.lng, coordinates.lat],
      zoom: zoom ?? this.map.getZoom(),
      duration: 600,
    });
  }

  setSelectedLocation(coordinates: Coordinates): void {
    if (!this.map) return;
    import("maplibre-gl").then(({ default: maplibregl }) => {
      if (!this.map) return;
      if (!this.marker) {
        this.marker = new maplibregl.Marker({ color: "#d92d20" });
        this.marker.setLngLat([coordinates.lng, coordinates.lat]).addTo(this.map);
      } else {
        this.marker.setLngLat([coordinates.lng, coordinates.lat]);
      }
    });
  }

  onMapClick(callback: (coordinates: Coordinates) => void): () => void {
    if (!this.map) return () => {};
    const handler = (e: { lngLat: { lat: number; lng: number } }) =>
      callback({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    // MapLibre's click event always carries lngLat; cast keeps us off its types.
    this.map.on("click", handler as never);
    return () => {
      this.map?.off("click", handler as never);
    };
  }

  destroy(): void {
    this.marker?.remove();
    this.marker = null;
    this.map?.remove();
    this.map = null;
  }
}
