export type ShareOutcome =
  | { ok: true; method: "web-share" | "clipboard" }
  | { ok: false; message: string };

/**
 * Shares exactly one thing: the short word link, nothing else.
 * Web Share API first (URL only — no title, no extra text), clipboard fallback.
 * Never report success before the browser API resolves.
 */
export async function shareUrl(url: string): Promise<ShareOutcome> {
  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({ url });
      return { ok: true, method: "web-share" };
    } catch (err) {
      // User dismissing the sheet is not an error worth a clipboard fallback.
      if (err instanceof DOMException && err.name === "AbortError") {
        return { ok: false, message: "Share cancelled" };
      }
      // Otherwise fall through to clipboard.
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return { ok: true, method: "clipboard" };
  } catch {
    return { ok: false, message: "Sharing is not available in this browser" };
  }
}
