import { afterEach, describe, expect, it, vi } from "vitest";
import { shareUrl } from "./share";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shareUrl", () => {
  it("shares the bare link with nothing else attached", async () => {
    const share = vi.fn(async () => {});
    vi.stubGlobal("navigator", { share, clipboard: { writeText: vi.fn() } });
    const outcome = await shareUrl("https://x/?ধান.নদী.পাখি");
    expect(outcome).toEqual({ ok: true, method: "web-share" });
    expect(share).toHaveBeenCalledOnce();
    expect(share).toHaveBeenCalledWith({ url: "https://x/?ধান.নদী.পাখি" });
  });

  it("falls back to copying the bare link", async () => {
    const writeText = vi.fn(async () => {});
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const outcome = await shareUrl("https://x/?ধান.নদী.পাখি");
    expect(outcome).toEqual({ ok: true, method: "clipboard" });
    expect(writeText).toHaveBeenCalledOnce();
    expect(writeText).toHaveBeenCalledWith("https://x/?ধান.নদী.পাখি");
  });

  it("reports failure instead of claiming success when nothing is available", async () => {
    vi.stubGlobal("navigator", {});
    const outcome = await shareUrl("https://x/?ধান.নদী.পাখি");
    expect(outcome.ok).toBe(false);
  });
});
