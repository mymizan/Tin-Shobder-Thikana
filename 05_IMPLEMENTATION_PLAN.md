# Implementation Plan and Acceptance Criteria

## Phase 1 — Web shell and visual layout

Build:
- Next.js/React/TypeScript app.
- Full-screen map layout.
- Floating search/address panel.
- Share and Navigate buttons.
- Developer/copyright footer.
- Responsive desktop/mobile layout.

Acceptance:
- No top navigation bar.
- Map occupies the available viewport.
- Panel remains readable and usable on mobile.
- Footer and map attribution do not obscure controls.

## Phase 2 — Map adapter

Build MapLibre adapter behind `MapAdapter`.

Acceptance:
- Map loads from centralized configuration.
- Map can be panned and zoomed.
- Map click emits a `Coordinates` object.
- Selected marker can be moved.
- Camera can center on a coordinate.
- Provider-specific code is confined to the map module.

## Phase 3 — Geolocation

Build one-shot browser geolocation on page load.

Acceptance:
- Browser permission is requested after page load.
- When granted, selected location is set to the returned coordinates.
- Map centers on the location and marker appears.
- Address engine is called with the same coordinates.
- Denied, timeout, and unavailable cases leave search/manual map selection usable.
- No fake coordinates are used.

## Phase 4 — Search and geocoding

Build a provider-neutral geocoding adapter and autocomplete.

Acceptance:
- Debounced search.
- Dropdown suggestions.
- Keyboard navigation.
- Selecting a result updates selected location, map marker, camera, and address.
- Search failures are handled gracefully.
- Geocoder can be replaced without rewriting the UI.

## Phase 5 — Mock address engine

Build `MockAddressEngine` implementing the final interface.

Acceptance:
- Same input coordinates return repeatable demo output.
- Demo output is clearly marked.
- UI does not know or care how the address was generated.
- Replacing the mock engine requires no map or UI redesign.

Do not invent a production Bengali dictionary or final encoding algorithm.

## Phase 6 — Share and Navigate

Acceptance:
- Share uses Web Share API when available.
- Clipboard fallback works when available.
- User receives feedback.
- Navigate opens Google Maps for the currently selected coordinates.
- Actions work for geolocation, search selection, and map clicks.

## Phase 7 — Quality pass

Test:
- Desktop and mobile viewport sizes.
- Geolocation granted, denied, timeout, and unavailable.
- Search success, empty result, and provider error.
- Map click and repeated selection.
- Share API and clipboard fallback.
- Navigation URL correctness.
- Keyboard-only search interaction.
- Map provider/style failure.
- Address-engine failure.

## Definition of done for this MVP

A user can open the website, grant location access, see a demo three-word address for their current location, search for another place or click the map, see the selected point's demo address update, share/copy it, and navigate to that point in Google Maps.

The app must remain usable if location permission is denied. Map, geocoding, and address engine must be replaceable independently.
