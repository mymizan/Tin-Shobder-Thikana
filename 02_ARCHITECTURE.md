# Architecture and Module Boundaries

## 1. Core principle

The map renderer, geocoding provider, and Bengali address engine are three independent modules.

They communicate through interfaces and plain data types. Do not import MapLibre code into the address engine. Do not make the address engine call a map or geocoding provider.

## 2. High-level architecture

```text
                         Web Application UI
                                |
                 SelectedLocation state (lat/lng)
                    /           |             \
                   /            |              \
             Map module    Address module   Geocoding module
                |               |                 |
          MapLibre adapter   AddressEngine     Geocoder adapter
                |               |                 |
          Map style/tiles   Bengali dictionary  Search service
```

The browser Geolocation API supplies an initial coordinate pair to the application. The same selected coordinate pair is then passed independently to the map and address modules.

## 3. Shared data types

Use a consistent coordinate order throughout the application. Prefer named latitude/longitude fields internally to avoid confusion.

```ts
export type Coordinates = {
  lat: number;
  lng: number;
};

export type PlaceResult = {
  id: string;
  label: string;
  coordinates: Coordinates;
  type?: string;
};

export type AddressResult = {
  words: [string, string, string];
  formatted: string;
  isDemo?: boolean;
};
```

## 4. Map module

Create a provider-neutral interface, for example:

```ts
export interface MapAdapter {
  mount(container: HTMLElement, options: MapOptions): Promise<void>;
  setCenter(coordinates: Coordinates, zoom?: number): void;
  setSelectedLocation(coordinates: Coordinates): void;
  onMapClick(callback: (coordinates: Coordinates) => void): () => void;
  destroy(): void;
}
```

Implement `MapLibreAdapter` as the first adapter.

Keep provider-specific style URLs, tile-source settings, attribution, and API keys in configuration/environment variables. Do not scatter provider URLs throughout UI components.

Changing providers should normally require changing configuration or replacing the adapter, not rewriting the application UI or address engine.

## 5. Address module

Create a standalone interface:

```ts
export interface AddressEngine {
  encode(coordinates: Coordinates): Promise<AddressResult>;
  decode(address: string): Promise<Coordinates>;
}
```

For the MVP:
- Implement `MockAddressEngine`.
- Keep it deterministic for a given input so testing is repeatable.
- Clearly label demo output in development.
- Do not claim that mock output represents a real location address.
- Add a placeholder `BengaliAddressEngine` integration point for the future real algorithm.
- Keep dictionary loading and address algorithm implementation inside this module.

The eventual engine may be pure TypeScript and run in the browser. Do not add a backend dependency unless a later requirement makes it necessary.

## 6. Geocoding module

Create a provider-neutral interface:

```ts
export interface GeocodingProvider {
  search(query: string): Promise<PlaceResult[]>;
  reverse(coordinates: Coordinates): Promise<PlaceResult | null>;
}
```

Implement one initial provider adapter. Keep provider-specific request formatting, response parsing, throttling/debouncing, and attribution/terms considerations inside the adapter.

Do not couple place search to the map renderer. A search result is simply a label plus coordinates.

## 7. Selected location state

The application should maintain one selected location state:

```ts
type SelectionSource = "geolocation" | "search" | "map-click" | "locate-button";

type SelectedLocation = {
  coordinates: Coordinates;
  source: SelectionSource;
};
```

Whenever this state changes:
1. Update the map marker and camera as appropriate.
2. Call `addressEngine.encode(coordinates)`.
3. Update the address panel with loading/ready/error state.

Avoid duplicate independent coordinate states in multiple components.

## 8. Persistence and storage

Do not create a table containing every word combination or every grid cell.

The dictionary may be a static JSON/TypeScript asset initially. Configuration may be static configuration or environment variables.

The final encoding system should calculate addresses algorithmically. Any future database should store only data that genuinely needs persistence, such as the vocabulary/version/configuration, not all possible addresses.

## 9. Suggested project layout

```text
src/
  app/
    page.tsx
    layout.tsx
    globals.css
  components/
    SearchBox.tsx
    AddressPanel.tsx
    MapCanvas.tsx
    MapControls.tsx
    AppFooter.tsx
    LocationStatus.tsx
  modules/
    map/
      MapAdapter.ts
      MapLibreAdapter.ts
      mapConfig.ts
    address/
      AddressEngine.ts
      MockAddressEngine.ts
      BengaliAddressEngine.ts
      dictionary.ts
      gridConfig.ts
    geocoding/
      GeocodingProvider.ts
      InitialGeocodingAdapter.ts
  hooks/
    useGeolocation.ts
    useSelectedLocation.ts
  lib/
    googleMaps.ts
    share.ts
  types/
    location.ts
```

Adjust names to fit the chosen framework, but preserve the module boundaries.
