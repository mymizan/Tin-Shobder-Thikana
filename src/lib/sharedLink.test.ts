import { describe, expect, it } from "vitest";
import { buildShareLink, parseSharedCoords } from "./sharedLink";

describe("parseSharedCoords", () => {
  it("parses a valid shared link", () => {
    expect(parseSharedCoords("?lat=23.7627&lng=90.3893")).toEqual({ lat: 23.7627, lng: 90.3893 });
  });

  it("returns null for a clean first load — never Null Island", () => {
    expect(parseSharedCoords("")).toBeNull();
  });

  it("returns null for empty, partial, or malformed params", () => {
    expect(parseSharedCoords("?lat=&lng=")).toBeNull();
    expect(parseSharedCoords("?lat=23.76")).toBeNull();
    expect(parseSharedCoords("?lat=abc&lng=90.38")).toBeNull();
    expect(parseSharedCoords("?lat=91&lng=90.38")).toBeNull();
    expect(parseSharedCoords("?lat=23.76&lng=181")).toBeNull();
  });
});

describe("buildShareLink", () => {
  it("round-trips through the parser", () => {
    const link = buildShareLink("https://example.com", "/", { lat: 23.7627, lng: 90.3893 });
    expect(link).toBe("https://example.com/?lat=23.76270&lng=90.38930");
    expect(parseSharedCoords(link.slice(link.indexOf("?")))).toEqual({
      lat: 23.7627,
      lng: 90.3893,
    });
  });
});
