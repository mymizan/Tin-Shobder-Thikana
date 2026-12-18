import { describe, expect, it } from "vitest";
import { shouldHonorGeoFix } from "./useGeoSelection";

describe("shouldHonorGeoFix", () => {
  it("honors the first fix", () => {
    expect(shouldHonorGeoFix(null, "23.7,90.4", false)).toBe(true);
  });

  it("ignores a duplicate fix nobody asked for", () => {
    expect(shouldHonorGeoFix("23.7,90.4", "23.7,90.4", false)).toBe(false);
  });

  it("honors a duplicate fix when a locate was requested", () => {
    // Repeat presses return the same cached coordinates — the button must
    // still re-center instead of appearing dead.
    expect(shouldHonorGeoFix("23.7,90.4", "23.7,90.4", true)).toBe(true);
  });

  it("honors a genuinely new fix", () => {
    expect(shouldHonorGeoFix("23.7,90.4", "23.8,90.5", false)).toBe(true);
  });
});
