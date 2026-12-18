"use client";

import { useCallback, useState } from "react";
import type { Coordinates } from "@/types/location";

export type GeolocationStatus =
  | "idle"
  | "pending"
  | "success"
  | "denied"
  | "timeout"
  | "unavailable"
  | "unsupported";

export type GeolocationState = {
  status: GeolocationStatus;
  coordinates: Coordinates | null;
  /** Short user-facing explanation for non-success states. */
  message: string | null;
};

const FRIENDLY_MESSAGE =
  "Location access is unavailable. Search for a place or select a point on the map.";

/**
 * One-shot browser geolocation. The caller decides when to request (page
 * load, "locate me" button). Never prompts repeatedly on its own and never
 * fabricates a position.
 */
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    status:
      typeof navigator !== "undefined" && "geolocation" in navigator ? "idle" : "unsupported",
    coordinates: null,
    message: null,
  });

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setState({ status: "unsupported", coordinates: null, message: FRIENDLY_MESSAGE });
      return;
    }
    setState((prev) => ({ ...prev, status: "pending", message: null }));
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: "success",
          coordinates: { lat: position.coords.latitude, lng: position.coords.longitude },
          message: null,
        });
      },
      (error) => {
        const status: GeolocationStatus =
          error.code === error.PERMISSION_DENIED
            ? "denied"
            : error.code === error.TIMEOUT
              ? "timeout"
              : "unavailable";
        setState({ status, coordinates: null, message: FRIENDLY_MESSAGE });
      },
      { timeout: 10000, maximumAge: 60000, enableHighAccuracy: false }
    );
  }, []);

  return { ...state, request };
}
