"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { AddressPanel } from "@/components/AddressPanel";
import { AppFooter } from "@/components/AppFooter";
import { LocationStatus } from "@/components/LocationStatus";
import { MapCanvas } from "@/components/MapCanvas";
import { SearchBox } from "@/components/SearchBox";
import { useGeoSelection } from "@/hooks/useGeoSelection";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useSelectedLocation } from "@/hooks/useSelectedLocation";
import { createMapAdapter } from "@/modules/map/createMapAdapter";
import { mapConfig } from "@/modules/map/mapConfig";
import { NominatimGeocodingAdapter } from "@/modules/geocoding/NominatimGeocodingAdapter";
import { buildGoogleMapsDirectionsUrl } from "@/lib/googleMaps";
import { shareAddress } from "@/lib/share";
import { buildShareLink, parseSharedCoords } from "@/lib/sharedLink";
import type { Coordinates, PlaceResult, SelectionSource } from "@/types/location";

/**
 * Map-first single page: full-viewport map, floating search/address panel
 * (upper-left), share + navigate actions, small attribution footer. No top nav.
 */
export default function HomePage() {
  const adapter = useMemo(() => createMapAdapter(), []);
  const geocoder = useMemo(() => new NominatimGeocodingAdapter(), []);
  const { selected, address, select, retry } = useSelectedLocation();
  const geo = useGeolocation();

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [placeLabel, setPlaceLabel] = useState<string | null>(null);

  // Camera moves requested before the map finishes loading wait here.
  const pendingCenter = useRef<{ coordinates: Coordinates; zoom?: number } | null>(null);
  // Which selection source the next geolocation result belongs to.
  const pendingGeoSource = useRef<SelectionSource>("geolocation");
  const geoSelection = useGeoSelection();
  const reverseId = useRef(0);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const moveCamera = useCallback(
    (coordinates: Coordinates, zoom?: number) => {
      if (mapReady) adapter.setCenter(coordinates, zoom);
      else pendingCenter.current = { coordinates, zoom };
    },
    [adapter, mapReady]
  );

  const flashFeedback = useCallback((message: string) => {
    setFeedback(message);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 4000);
  }, []);

  // Initial URL params (?lat=..&lng=..) restore a shared selection.
  // `undefined` means "not read yet"; `null` means "read, none present".
  const sharedCoords = useRef<Coordinates | null | undefined>(undefined);
  if (typeof window !== "undefined" && sharedCoords.current === undefined) {
    sharedCoords.current = parseSharedCoords(window.location.search);
  }

  // Page load: shared link wins; otherwise one-shot browser geolocation.
  useEffect(() => {
    if (sharedCoords.current) {
      select(sharedCoords.current, "search");
      pendingCenter.current = { coordinates: sharedCoords.current, zoom: mapConfig.selectedZoom };
    } else {
      pendingGeoSource.current = "geolocation";
      geoSelection.arm();
      geo.request();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Consume each requested geolocation fix. Repeat fixes usually carry the
  // same cached coordinates, but an explicitly armed request (page load,
  // "Locate me") must still take effect so the button never looks dead.
  useEffect(() => {
    if (geo.status !== "success" || !geo.coordinates) return;
    const key = `${geo.coordinates.lat},${geo.coordinates.lng}`;
    if (!geoSelection.take(key)) return;
    select(geo.coordinates, pendingGeoSource.current);
    moveCamera(geo.coordinates, mapConfig.selectedZoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.status, geo.coordinates, select, moveCamera]);

  // A failed explicit "Locate me" press gets visible feedback instead of silence.
  useEffect(() => {
    if (!geoSelection.isArmed()) return;
    if (
      geo.status === "denied" ||
      geo.status === "timeout" ||
      geo.status === "unavailable" ||
      geo.status === "unsupported"
    ) {
      geoSelection.take(`failed-${geo.status}`);
      if (pendingGeoSource.current === "locate-button") {
        flashFeedback(geo.message ?? "Could not get your location.");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.status, geo.message, flashFeedback]);

  // Flush any camera move that arrived before the map was ready.
  useEffect(() => {
    if (mapReady && pendingCenter.current) {
      const { coordinates, zoom } = pendingCenter.current;
      pendingCenter.current = null;
      adapter.setCenter(coordinates, zoom);
    }
  }, [mapReady, adapter]);

  // Best-effort locality line under the address; never blocks the UI.
  useEffect(() => {
    if (!selected) {
      setPlaceLabel(null);
      return;
    }
    const id = ++reverseId.current;
    geocoder.reverse(selected.coordinates).then(
      (place) => {
        if (id !== reverseId.current) return;
        setPlaceLabel(place ? [place.label, place.secondaryLabel].filter(Boolean).join(" — ") : null);
      },
      () => {
        if (id !== reverseId.current) return;
        setPlaceLabel(null);
      }
    );
  }, [selected, geocoder]);

  // Keep the URL in sync so Share copies a link back to this selection.
  useEffect(() => {
    if (!selected || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    params.set("lat", selected.coordinates.lat.toFixed(5));
    params.set("lng", selected.coordinates.lng.toFixed(5));
    window.history.replaceState(null, "", `?${params.toString()}`);
  }, [selected]);

  const handleMapClick = useCallback(
    (coordinates: Coordinates) => select(coordinates, "map-click"),
    [select]
  );

  const handleSearchSelect = useCallback(
    (place: PlaceResult) => {
      select(place.coordinates, "search");
      moveCamera(place.coordinates, mapConfig.selectedZoom);
    },
    [select, moveCamera]
  );

  const handleLocate = useCallback(() => {
    pendingGeoSource.current = "locate-button";
    geoSelection.arm();
    geo.request();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo]);

  const handleShare = useCallback(async () => {
    if (address.status !== "ready" || !selected) return;
    const link =
      typeof window !== "undefined"
        ? buildShareLink(window.location.origin, window.location.pathname, selected.coordinates)
        : undefined;
    const text = `বাংলা ঠিকানা: ${address.result.formatted}`;
    const outcome = await shareAddress(text, link);
    if (outcome.ok) {
      flashFeedback(outcome.method === "clipboard" ? "Address copied to clipboard" : "Shared");
    } else {
      flashFeedback(outcome.message);
    }
  }, [address, selected, flashFeedback]);

  const handleNavigate = useCallback(() => {
    if (!selected) return;
    window.open(buildGoogleMapsDirectionsUrl(selected.coordinates), "_blank", "noopener");
  }, [selected]);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden">
      <div className="relative min-h-0 w-full flex-1">
      {mapError ? (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-200 p-6 text-center">
          <p className="max-w-sm text-sm text-slate-700" role="alert">
            The map could not be loaded ({mapError}). Search still works for coordinates, and you
            can retry by reloading the page.
          </p>
        </div>
      ) : (
        <MapCanvas
          adapter={adapter}
          center={mapConfig.defaultCenter}
          zoom={mapConfig.defaultZoom}
          selected={selected?.coordinates ?? null}
          onMapClick={handleMapClick}
          onReady={() => setMapReady(true)}
          onError={setMapError}
        />
      )}

      <div className="absolute left-3 top-3 z-20 w-[min(92vw,360px)] rounded-xl border border-slate-200 bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
        <SearchBox geocoder={geocoder} onSelect={handleSearchSelect} />
        <div className="mt-2">
          <LocationStatus status={geo.status} message={geo.message} />
        </div>
        <div className="mt-2">
          <AddressPanel
            address={address}
            onRetry={retry}
            onShare={handleShare}
            onNavigate={handleNavigate}
            feedback={feedback}
            placeLabel={placeLabel}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleLocate}
        aria-label="Center on my current location"
        className="absolute bottom-16 right-5 z-10 rounded-lg border border-emerald-800 bg-emerald-700 px-3 py-2 text-sm font-semibold text-white shadow-xl hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        ◎ Locate me
      </button>
      </div>

      <AppFooter />
    </main>
  );
}
