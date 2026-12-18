import type { Coordinates } from "@/types/location";

/** Google Maps directions URL for the selected point (never the address words). */
export function buildGoogleMapsDirectionsUrl(coordinates: Coordinates): string {
  const destination = `${coordinates.lat},${coordinates.lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
