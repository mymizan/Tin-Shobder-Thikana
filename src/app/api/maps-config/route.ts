export const dynamic = "force-dynamic";

/**
 * Serves the browser-visible map configuration. MAP_API_KEY stays a
 * server-only variable here; the Google Maps JS API necessarily exposes the
 * key in the browser, so restrict it by HTTP referrer in Google Cloud Console.
 */
export async function GET() {
  const apiKey = process.env.MAP_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "MAP_API_KEY is not configured" }, { status: 500 });
  }
  return Response.json({ apiKey });
}
