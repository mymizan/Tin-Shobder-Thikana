"use client";

import { useEffect, useRef } from "react";
import type { MapAdapter } from "@/modules/map/MapAdapter";
import type { Coordinates } from "@/types/location";

type MapCanvasProps = {
  adapter: MapAdapter;
  center: Coordinates;
  zoom?: number;
  selected: Coordinates | null;
  onMapClick: (coordinates: Coordinates) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
};

/**
 * Full-viewport map host. Mounts the adapter once, forwards clicks, and moves
 * the single selected marker. Camera moves are driven by the parent; panning
 * or zooming never changes the selection.
 */
export function MapCanvas({ adapter, center, zoom, selected, onMapClick, onReady, onError }: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const clickRef = useRef(onMapClick);
  clickRef.current = onMapClick;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const errorRef = useRef(onError);
  errorRef.current = onError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    adapter
      .mount(container, { center, zoom })
      .then(() => {
        if (cancelled) return;
        unsubscribe = adapter.onMapClick((coordinates) => clickRef.current(coordinates));
        readyRef.current?.();
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        errorRef.current?.(
          err instanceof Error ? err.message : "The map could not be loaded."
        );
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
      adapter.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adapter]);

  // Keep one marker in sync with the canonical selection.
  useEffect(() => {
    if (selected) adapter.setSelectedLocation(selected);
  }, [adapter, selected]);

  return <div ref={containerRef} className="absolute inset-0" role="application" aria-label="Interactive map" />;
}
