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
import { appAddressEngine } from "@/modules/address/appAddressEngine";
import { createMapAdapter } from "@/modules/map/createMapAdapter";
import { mapConfig } from "@/modules/map/mapConfig";
import { NominatimGeocodingAdapter } from "@/modules/geocoding/NominatimGeocodingAdapter";
import { buildGoogleMapsDirectionsUrl } from "@/lib/googleMaps";
import { shareUrl } from "@/lib/share";
import { buildShareLink, parseSharedLink, type SharedLink } from "@/lib/sharedLink";
import type { Coordinates, PlaceResult, SelectionSource } from "@/types/location";

/**
 * Map-first single page: full-viewport map, floating search/address panel
 * (upper-left), share + navigate actions, small attribution footer. No top nav.
 */
export default function HomePage() {
  const adapter = useMemo(() => createMapAdapter(), []);
  const geocoder = useMemo(() => new NominatimGeocodingAdapter(), []);
  const { selected, address, addressFor, select, retry } = useSelectedLocation();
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

  // Initial shared link (?lat=&lng= or ?word.word.word) restores a selection.
  // `undefined` means "not read yet"; `null` means "read, none present".
  const sharedLink = useRef<SharedLink | null | undefined>(undefined);
  if (typeof window !== "undefined" && sharedLink.current === undefined) {
    sharedLink.current = parseSharedLink(window.location.search);
  }

  // Page load: shared link wins; otherwise one-shot browser geolocation.
  useEffect(() => {
    let cancelled = false;
    const link = sharedLink.current;
    if (link?.kind === "coords") {
      select(link.coords, "search");
      pendingCenter.current = { coordinates: link.coords, zoom: mapConfig.selectedZoom };
    } else if (link?.kind === "words") {
      appAddressEngine
        .decode(link.formatted)
        .then((coords) => {
          if (cancelled) return;
          select(coords, "search");
          pendingCenter.current = { coordinates: coords, zoom: mapConfig.selectedZoom };
        })
        .catch(() => {
          if (cancelled) return;
          // Unrecognised address (typo, older word list): fall back to
          // geolocation instead of stranding the user on an empty map.
          flashFeedback("That shared address couldn't be recognised.");
          pendingGeoSource.current = "geolocation";
          geoSelection.arm();
          geo.request();
        });
    } else {
      pendingGeoSource.current = "geolocation";
      geoSelection.arm();
      geo.request();
    }
    return () => {
      cancelled = true;
    };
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
  // The words go in the bar once they resolve for the live selection;
  // coordinates are the interim (and the fallback if encoding fails), so a
  // copied URL always restores a working grid.
  useEffect(() => {
    if (!selected || typeof window === "undefined") return;
    const key = `${selected.coordinates.lat},${selected.coordinates.lng}`;
    if (address.status === "ready" && addressFor === key) {
      window.history.replaceState(null, "", `?${address.result.formatted}`);
    } else {
      const params = new URLSearchParams();
      params.set("lat", String(selected.coordinates.lat));
      params.set("lng", String(selected.coordinates.lng));
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }, [selected, address, addressFor]);

  // Show the magic words in the tab title once they resolve.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title =
      address.status === "ready"
        ? `${address.result.formatted} · Tin Shobder Thikana`
        : "Tin Shobder Thikana · তিন শব্দের ঠিকানা";
  }, [address]);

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

  // Shares the bare short link only — no prefix, no duplicated words.
  const handleShare = useCallback(async () => {
    if (address.status !== "ready") return;
    const link = buildShareLink(
      window.location.origin,
      window.location.pathname,
      address.result.formatted
    );
    const outcome = await shareUrl(link);
    if (outcome.ok) {
      flashFeedback(outcome.method === "clipboard" ? "Link copied to clipboard" : "Shared");
    } else {
      flashFeedback(outcome.message);
    }
  }, [address, flashFeedback]);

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
