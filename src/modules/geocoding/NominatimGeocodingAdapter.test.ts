import { afterEach, describe, expect, it, vi } from "vitest";
import { NominatimGeocodingAdapter, parseCoordinates } from "./NominatimGeocodingAdapter";

const realFetch = globalThis.fetch;

afterEach(() => {
  vi.unstubAllGlobals();
  globalThis.fetch = realFetch;
});

function mockFetch(payload: unknown, ok = true, status = 200) {
  const stub = vi.fn(async () => ({ ok, status, json: async () => payload }) as Response);
  vi.stubGlobal("fetch", stub);
  return stub;
}

describe("parseCoordinates", () => {
  it("accepts comma, space, and semicolon separated pairs", () => {
    expect(parseCoordinates("23.8103, 90.4125")).toEqual({ lat: 23.8103, lng: 90.4125 });
    expect(parseCoordinates("23.8103 90.4125")).toEqual({ lat: 23.8103, lng: 90.4125 });
    expect(parseCoordinates("23.8103;90.4125")).toEqual({ lat: 23.8103, lng: 90.4125 });
  });

  it("rejects place names and out-of-range values", () => {
    expect(parseCoordinates("Dhanmondi, Dhaka")).toBeNull();
    expect(parseCoordinates("91, 0")).toBeNull();
    expect(parseCoordinates("")).toBeNull();
  });
});

describe("NominatimGeocodingAdapter", () => {
  it("answers coordinate queries without network access", async () => {
    const stub = mockFetch([]);
    const adapter = new NominatimGeocodingAdapter();
    const results = await adapter.search("23.8103, 90.4125");
    expect(results).toHaveLength(1);
    expect(results[0].coordinates).toEqual({ lat: 23.8103, lng: 90.4125 });
    expect(stub).not.toHaveBeenCalled();
  });

  it("maps search results to place labels plus coordinates", async () => {
    mockFetch([
      { place_id: 1, display_name: "Dhanmondi, Dhaka, Bangladesh", lat: "23.7461", lon: "90.3742", type: "suburb" },
    ]);
    const adapter = new NominatimGeocodingAdapter();
    const results = await adapter.search("Dhanmondi");
    expect(results[0]).toMatchObject({
      label: "Dhanmondi, Dhaka",
      coordinates: { lat: 23.7461, lng: 90.3742 },
    });
  });

  it("throws a retryable error when search fails", async () => {
    mockFetch({ error: "boom" }, false, 503);
    const adapter = new NominatimGeocodingAdapter();
    await expect(adapter.search("Dhanmondi")).rejects.toThrow(/503/);
  });

  it("returns null from reverse instead of failing the address panel", async () => {
    mockFetch({ error: "no result" }, false, 500);
    const adapter = new NominatimGeocodingAdapter();
    await expect(adapter.reverse({ lat: 23.8, lng: 90.4 })).resolves.toBeNull();
  });
});
