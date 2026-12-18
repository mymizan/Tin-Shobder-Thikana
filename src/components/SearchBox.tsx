"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { GeocodingProvider } from "@/modules/geocoding/GeocodingProvider";
import type { PlaceResult } from "@/types/location";

type SearchBoxProps = {
  geocoder: GeocodingProvider;
  onSelect: (place: PlaceResult) => void;
};

/**
 * Debounced place/coordinate search with an accessible autocomplete dropdown.
 * Emits plain PlaceResults; it knows nothing about the map renderer.
 */
export function SearchBox({ geocoder, onSelect }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  // Choosing a result rewrites the query to its label; skip that one search
  // so the dropdown stays closed after selection.
  const skipSearch = useRef(false);

  // Debounced search — never one request per keystroke.
  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    const text = query.trim();
    if (text.length < 2) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      geocoder.search(text).then(
        (places) => {
          setResults(places.slice(0, 7));
          setError(null);
          setOpen(true);
          setHighlighted(places.length > 0 ? 0 : -1);
        },
        () => {
          setResults([]);
          setError("Search failed. Check your connection and try again.");
          setOpen(true);
          setHighlighted(-1);
        }
      ).finally(() => setLoading(false));
    }, 350);
    return () => clearTimeout(timer);
  }, [query, geocoder]);

  // Clicking outside closes the dropdown.
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, []);

  const choose = (place: PlaceResult) => {
    skipSearch.current = true;
    setQuery(place.type === "coordinates" ? `${place.coordinates.lat}, ${place.coordinates.lng}` : place.label);
    setOpen(false);
    onSelect(place);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setOpen(true);
      setHighlighted((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setOpen(true);
      setHighlighted((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && open && highlighted >= 0 && results[highlighted]) {
      e.preventDefault();
      choose(results[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor="place-search" className="sr-only">
        Search places or coordinates
      </label>
      <input
        id="place-search"
        type="search"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          skipSearch.current = false;
          setQuery(e.target.value);
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={highlighted >= 0 ? `${listId}-${highlighted}` : undefined}
        placeholder="Search places or coordinates…"
        className="w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-[0_2px_10px_rgba(0,0,0,0.18)] outline-none placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/30"
      />
      {loading && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
          Searching…
        </span>
      )}
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
        >
          {error ? (
            <li className="px-3 py-2 text-sm text-red-700">{error}</li>
          ) : results.length === 0 && !loading ? (
            <li className="px-3 py-2 text-sm text-slate-500">No places found. Try another search.</li>
          ) : (
            results.map((place, i) => (
              <li key={place.id} id={`${listId}-${i}`} role="option" aria-selected={i === highlighted}>
                <button
                  type="button"
                  onClick={() => choose(place)}
                  onMouseEnter={() => setHighlighted(i)}
                  className={`flex w-full flex-col px-3 py-2 text-left text-sm ${
                    i === highlighted ? "bg-emerald-50" : "bg-white"
                  }`}
                >
                  <span className="font-medium text-slate-900">{place.label}</span>
                  {place.secondaryLabel && (
                    <span className="truncate text-xs text-slate-500">{place.secondaryLabel}</span>
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
