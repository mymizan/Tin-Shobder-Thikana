export type ShareOutcome =
  | { ok: true; method: "web-share" | "clipboard" }
  | { ok: false; message: string };

/**
 * Share the selected address: Web Share API first, clipboard fallback.
 * Never report success before the browser API resolves.
 */
export async function shareAddress(text: string, url?: string): Promise<ShareOutcome> {
  const payload = { title: "তিন শব্দের ঠিকানা", text, ...(url ? { url } : {}) };

  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share(payload);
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
    await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
    return { ok: true, method: "clipboard" };
  } catch {
    return { ok: false, message: "Sharing is not available in this browser" };
  }
}
