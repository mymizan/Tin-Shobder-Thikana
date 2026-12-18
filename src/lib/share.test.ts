import { afterEach, describe, expect, it, vi } from "vitest";
import { shareAddress } from "./share";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shareAddress", () => {
  it("prefers the Web Share API when available", async () => {
    const share = vi.fn(async () => {});
    vi.stubGlobal("navigator", { share, clipboard: { writeText: vi.fn() } });
    const outcome = await shareAddress("বাংলা ঠিকানা: আলো.নদী.পাখি", "https://x/?lat=1&lng=2");
    expect(outcome).toEqual({ ok: true, method: "web-share" });
    expect(share).toHaveBeenCalledOnce();
  });

  it("falls back to clipboard when Web Share is missing", async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const outcome = await shareAddress("বাংলা ঠিকানা: আলো.নদী.পাখি", "https://x/?lat=1&lng=2");
    expect(outcome).toEqual({ ok: true, method: "clipboard" });
    expect(writeText).toHaveBeenCalledOnce();
  });

  it("reports failure instead of claiming success when nothing is available", async () => {
    vi.stubGlobal("navigator", {});
    const outcome = await shareAddress("বাংলা ঠিকানা: আলো.নদী.পাখি");
    expect(outcome.ok).toBe(false);
  });
});
