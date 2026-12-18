"use client";

import { useCallback, useRef, useState } from "react";
import type { AddressEngine } from "@/modules/address/AddressEngine";
import { appAddressEngine } from "@/modules/address/appAddressEngine";
import type {
  AddressState,
  Coordinates,
  SelectedLocation,
  SelectionSource,
} from "@/types/location";

/**
 * The single canonical selection state. Every selection change re-encodes
 * through the address engine and publishes loading/ready/error for the panel.
 */
export function useSelectedLocation(engine: AddressEngine = appAddressEngine) {
  const [selected, setSelected] = useState<SelectedLocation | null>(null);
  const [address, setAddress] = useState<AddressState>({ status: "idle" });
  // Key ("lat,lng") of the selection the current address was encoded for.
  // Lets callers publish the words only when they match the live selection.
  const [addressFor, setAddressFor] = useState<string | null>(null);
  const requestId = useRef(0);
  // Mirror of the selection for retry, so it never runs inside a state updater.
  const selectedRef = useRef<SelectedLocation | null>(null);

  const select = useCallback(
    (coordinates: Coordinates, source: SelectionSource) => {
      const next = { coordinates, source };
      selectedRef.current = next;
      setSelected(next);
      const id = ++requestId.current;
      const key = `${coordinates.lat},${coordinates.lng}`;
      setAddressFor(null);
      setAddress({ status: "loading" });
      engine.encode(coordinates).then(
        (result) => {
          if (id !== requestId.current) return; // stale response
          setAddressFor(key);
          setAddress({ status: "ready", result });
        },
        (err: unknown) => {
          if (id !== requestId.current) return;
          setAddress({
            status: "error",
            message: err instanceof Error ? err.message : "Could not generate an address.",
          });
        }
      );
    },
    [engine]
  );

  const retry = useCallback(() => {
    const current = selectedRef.current;
    if (current) select(current.coordinates, current.source);
  }, [select]);

  return { selected, address, addressFor, select, retry };
}
