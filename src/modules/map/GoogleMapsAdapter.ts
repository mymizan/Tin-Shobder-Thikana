import type { Coordinates } from "@/types/location";
import type { MapAdapter, MapOptions } from "./MapAdapter";

/**
 * Google Maps implementation of {@link MapAdapter}.
 *
 * The API key never lives in client configuration: mount() fetches it from
 * the same-origin `/api/maps-config` endpoint, which reads the server-only
 * MAP_API_KEY variable. Restrict that key by HTTP referrer in Google Cloud
 * Console since it is necessarily exposed to the browser by the Maps JS API.
 */
export class GoogleMapsAdapter implements MapAdapter {
  private map: google.maps.Map | null = null;
  private marker: google.maps.Marker | null = null;
  private listeners: google.maps.MapsEventListener[] = [];
  private configUrl: string;

  constructor(configUrl = "/api/maps-config") {
    this.configUrl = configUrl;
  }

  async mount(container: HTMLElement, options: MapOptions): Promise<void> {
    const res = await fetch(this.configUrl);
    if (!res.ok) {
      throw new Error("Map configuration is unavailable (MAP_API_KEY is not configured).");
    }
    const { apiKey } = (await res.json()) as { apiKey?: string };
    if (!apiKey) {
      throw new Error("Map configuration is unavailable (MAP_API_KEY is not configured).");
    }

    const { setOptions, importLibrary } = await import("@googlemaps/js-api-loader");
    setOptions({ key: apiKey, v: "weekly" });
    // Loads the Maps JS API including the classic Map and Marker classes.
    await importLibrary("maps");

    this.map = new google.maps.Map(container, {
      center: { lat: options.center.lat, lng: options.center.lng },
      zoom: options.zoom ?? 12,
      // Keep chrome minimal: the app owns share/navigate/locate actions.
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
      zoomControlOptions: { position: google.maps.ControlPosition.TOP_RIGHT },
      gestureHandling: "greedy",
    });
  }

  setCenter(coordinates: Coordinates, zoom?: number): void {
    if (!this.map) return;
    this.map.panTo({ lat: coordinates.lat, lng: coordinates.lng });
    if (zoom !== undefined) this.map.setZoom(zoom);
  }

  setSelectedLocation(coordinates: Coordinates): void {
    if (!this.map) return;
    const position = { lat: coordinates.lat, lng: coordinates.lng };
    if (!this.marker) {
      this.marker = new google.maps.Marker({ position, map: this.map });
    } else {
      this.marker.setPosition(position);
    }
  }

  onMapClick(callback: (coordinates: Coordinates) => void): () => void {
    if (!this.map) return () => {};
    const listener = this.map.addListener("click", (e: google.maps.MapMouseEvent) => {
      const latLng = e.latLng;
      if (latLng) callback({ lat: latLng.lat(), lng: latLng.lng() });
    });
    this.listeners.push(listener);
    return () => listener.remove();
  }

  destroy(): void {
    for (const listener of this.listeners) listener.remove();
    this.listeners = [];
    if (this.marker) {
      this.marker.setMap(null);
      this.marker = null;
    }
    if (this.map) {
      google.maps.event.clearInstanceListeners(this.map);
      this.map = null;
    }
  }
}
