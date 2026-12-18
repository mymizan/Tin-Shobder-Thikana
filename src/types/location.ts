/** Shared plain data types used across map, address, and geocoding modules. */

export type Coordinates = {
  lat: number;
  lng: number;
};

export type PlaceResult = {
  id: string;
  label: string;
  /** Smaller secondary line, e.g. district / display address. */
  secondaryLabel?: string;
  coordinates: Coordinates;
  type?: string;
};

export type AddressResult = {
  words: [string, string, string];
  /** Words joined for display, e.g. "আলো।নদী।পাখি". */
  formatted: string;
  /** True when the result comes from the demo/mock engine. */
  isDemo?: boolean;
};

export type SelectionSource =
  | "geolocation"
  | "search"
  | "map-click"
  | "locate-button";

export type SelectedLocation = {
  coordinates: Coordinates;
  source: SelectionSource;
};

export type AddressState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; result: AddressResult }
  | { status: "error"; message: string };
