import type { Coordinates, PlaceResult } from "@/types/location";
import type { GeocodingProvider } from "./GeocodingProvider";

type NominatimSearchItem = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  address?: Record<string, string>;
};

const BANGLADESH_VIEWBOX = "87.9,26.7,92.9,20.7"; // left,top,right,bottom
const BANGLADESH_BBOX = { minLat: 20.5, maxLat: 26.8, minLng: 87.9, maxLng: 92.9 };

/**
 * Development geocoding adapter over a Nominatim-compatible service.
 *
 * The public Nominatim service is NOT an unrestricted production service:
 * keep request volume low (the UI debounces), identify requests, and read
 * https://operations.osmfoundation.org/policies/nominatim/ before launch.
 * Base URL and contact email come from environment configuration.
 */
export class NominatimGeocodingAdapter implements GeocodingProvider {
  private baseUrl: string;
  private email: string;

  constructor(
    baseUrl = process.env.NEXT_PUBLIC_GEOCODER_BASE_URL ?? "https://nominatim.openstreetmap.org",
    email = process.env.NEXT_PUBLIC_GEOCODER_EMAIL ?? ""
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.email = email;
  }

  async search(query: string): Promise<PlaceResult[]> {
    const text = query.trim();
    if (text.length < 2) return [];

    // "lat, lng" input selects coordinates directly — no network needed.
    const direct = parseCoordinates(text);
    if (direct) {
      return [
        {
          id: `coords-${direct.lat},${direct.lng}`,
          label: `${direct.lat.toFixed(5)}, ${direct.lng.toFixed(5)}`,
          secondaryLabel: "Coordinates",
          coordinates: direct,
          type: "coordinates",
        },
      ];
    }

    const params = new URLSearchParams({
      format: "jsonv2",
      q: text,
      limit: "7",
      countrycodes: "bd",
      viewbox: BANGLADESH_VIEWBOX,
      bounded: "0",
      "accept-language": "bn,en",
    });
    if (this.email) params.set("email", this.email);

    const res = await fetch(`${this.baseUrl}/search?${params.toString()}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Search failed (HTTP ${res.status})`);

    const items = (await res.json()) as NominatimSearchItem[];
    return items.map((item) => ({
      id: `nominatim-${item.place_id}`,
      label: primaryLabel(item.display_name),
      secondaryLabel: secondaryLabel(item.display_name),
      coordinates: { lat: Number(item.lat), lng: Number(item.lon) },
      type: item.type,
    }));
  }

  async reverse(coordinates: Coordinates): Promise<PlaceResult | null> {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(coordinates.lat),
      lon: String(coordinates.lng),
      zoom: "14",
      "accept-language": "bn,en",
    });
    if (this.email) params.set("email", this.email);

    const res = await fetch(`${this.baseUrl}/reverse?${params.toString()}`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const item = (await res.json()) as (NominatimSearchItem & { error?: string }) | null;
    if (!item || item.error || !item.lat) return null;
    return {
      id: `nominatim-rev-${item.place_id}`,
      label: primaryLabel(item.display_name),
      secondaryLabel: secondaryLabel(item.display_name),
      coordinates: { lat: Number(item.lat), lng: Number(item.lon) },
      type: item.type,
    };
  }
}

/** Accepts "23.8103, 90.4125" style input; null when not coordinate-shaped. */
export function parseCoordinates(text: string): Coordinates | null {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function primaryLabel(displayName: string | undefined): string {
  if (!displayName) return "Unknown place";
  return displayName.split(",").slice(0, 2).join(",").trim();
}

function secondaryLabel(displayName: string | undefined): string | undefined {
  if (!displayName) return undefined;
  const parts = displayName.split(",").map((p) => p.trim());
  return parts.length > 2 ? parts.slice(2, 4).join(", ") : undefined;
}

export function isInBangladesh(coordinates: Coordinates): boolean {
  return (
    coordinates.lat >= BANGLADESH_BBOX.minLat &&
    coordinates.lat <= BANGLADESH_BBOX.maxLat &&
    coordinates.lng >= BANGLADESH_BBOX.minLng &&
    coordinates.lng <= BANGLADESH_BBOX.maxLng
  );
}
