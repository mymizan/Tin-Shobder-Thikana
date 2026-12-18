import { describe, expect, it } from "vitest";
import { buildGoogleMapsDirectionsUrl } from "./googleMaps";

describe("buildGoogleMapsDirectionsUrl", () => {
  it("targets the selected coordinates, never address words", () => {
    expect(buildGoogleMapsDirectionsUrl({ lat: 23.8103, lng: 90.4125 })).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=23.8103%2C90.4125"
    );
  });
});
