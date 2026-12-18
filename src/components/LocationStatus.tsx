"use client";

import type { GeolocationStatus } from "@/hooks/useGeolocation";

/**
 * Small, non-alarming notice when browser location is unavailable.
 * The app stays fully usable through search and manual map selection.
 */
export function LocationStatus({ status, message }: { status: GeolocationStatus; message: string | null }) {
  if (status === "success" || status === "idle" || status === "pending" || !message) return null;
  return (
    <p className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600" role="status">
      {message}
    </p>
  );
}
