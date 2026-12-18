import { afterEach, describe, expect, it, vi } from "vitest";
import { GoogleMapsAdapter } from "./GoogleMapsAdapter";
import { MapLibreAdapter } from "./MapLibreAdapter";
import { mapConfig } from "./mapConfig";
import { createMapAdapter } from "./createMapAdapter";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("mapConfig", () => {
  it("defaults to Google Maps centered on the Parliament building", () => {
    expect(mapConfig.provider).toBe("google");
    expect(mapConfig.defaultCenter).toEqual({ lat: 23.7627, lng: 90.3893 });
  });
});

describe("createMapAdapter", () => {
  it("builds a Google adapter by default", () => {
    expect(createMapAdapter()).toBeInstanceOf(GoogleMapsAdapter);
  });

  it("builds a MapLibre adapter when configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_MAP_PROVIDER", "maplibre");
    const fresh = await import("./createMapAdapter");
    // Fresh class identity: the module registry was reset above.
    const { MapLibreAdapter: FreshMapLibreAdapter } = await import("./MapLibreAdapter");
    expect(fresh.createMapAdapter()).toBeInstanceOf(FreshMapLibreAdapter);
  });
});

describe("GoogleMapsAdapter (pre-mount)", () => {
  it("is a safe no-op before the map loads", () => {
    const adapter = new GoogleMapsAdapter("/api/maps-config");
    expect(() => {
      adapter.setCenter({ lat: 23.7, lng: 90.4 }, 14);
      adapter.setSelectedLocation({ lat: 23.7, lng: 90.4 });
      const off = adapter.onMapClick(() => {});
      off();
      adapter.destroy();
    }).not.toThrow();
  });
});
