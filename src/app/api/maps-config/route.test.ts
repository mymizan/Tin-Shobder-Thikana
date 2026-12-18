import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GET /api/maps-config", () => {
  it("serves the configured key", async () => {
    vi.stubEnv("MAP_API_KEY", "test-key");
    const res = await GET();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ apiKey: "test-key" });
  });

  it("fails clearly when the key is missing", async () => {
    vi.stubEnv("MAP_API_KEY", "");
    const res = await GET();
    expect(res.status).toBe(500);
  });
});
