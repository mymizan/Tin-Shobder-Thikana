import { describe, expect, it } from "vitest";
import { buildShareLink, parseSharedLink } from "./sharedLink";

describe("parseSharedLink", () => {
  it("returns null for a clean first load — never Null Island", () => {
    expect(parseSharedLink("")).toBeNull();
  });

  it("parses legacy coordinate links", () => {
    expect(parseSharedLink("?lat=23.7627&lng=90.3893")).toEqual({
      kind: "coords",
      coords: { lat: 23.7627, lng: 90.3893 },
    });
  });

  it("rejects empty, partial, or malformed coordinate links", () => {
    expect(parseSharedLink("?lat=&lng=")).toBeNull();
    expect(parseSharedLink("?lat=23.76")).toBeNull();
    expect(parseSharedLink("?lat=abc&lng=90.38")).toBeNull();
    expect(parseSharedLink("?lat=91&lng=90.38")).toBeNull();
  });

  it("parses word links", () => {
    expect(parseSharedLink("?ধান.নদী.পাখি")).toEqual({
      kind: "words",
      formatted: "ধান.নদী.পাখি",
    });
  });

  it("parses percent-encoded word links", () => {
    const encoded = `?${encodeURIComponent("ধান.নদী.পাখি")}`;
    expect(parseSharedLink(encoded)).toEqual({
      kind: "words",
      formatted: "ধান.নদী.পাখি",
    });
  });

  it("rejects almost-word links", () => {
    expect(parseSharedLink("?ধান.নদী")).toBeNull();
    expect(parseSharedLink("?ধান.নদী.পাখি.ফুল")).toBeNull();
    expect(parseSharedLink("?ধান..পাখি")).toBeNull();
    expect(parseSharedLink("?foo=bar")).toBeNull();
  });

  it("prefers coordinates when both forms are somehow present", () => {
    expect(parseSharedLink("?lat=23.76&lng=90.38")).toEqual({
      kind: "coords",
      coords: { lat: 23.76, lng: 90.38 },
    });
  });
});

describe("buildShareLink", () => {
  it("builds word links", () => {
    expect(buildShareLink("https://example.com", "/", "ধান.নদী.পাখি")).toBe(
      "https://example.com/?ধান.নদী.পাখি"
    );
  });

  it("round-trips through the parser", () => {
    const link = buildShareLink("https://example.com", "/", "ধান.নদী.পাখি");
    expect(parseSharedLink(link.slice(link.indexOf("?")))).toEqual({
      kind: "words",
      formatted: "ধান.নদী.পাখি",
    });
  });
});
