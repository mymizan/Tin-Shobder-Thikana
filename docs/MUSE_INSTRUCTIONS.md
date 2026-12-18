# Instructions for Muse

Build the web application described in this handoff package. Read all Markdown files before coding.

## Highest-priority requirements

1. Build a web-only, single-page, map-first application.
2. No top navigation bar.
3. The map fills the viewport.
4. A compact floating panel in the upper-left contains:
   - place/coordinate search input with autocomplete dropdown;
   - selected location's three-word Bengali address;
   - Share button;
   - Navigate button.
5. A small developer attribution/copyright footer is present.
6. On page load, request browser geolocation. If granted, set the current location as selected, center the map, show its marker, and request its address.
7. If permission is denied or location fails, the app must still work through search and manual map selection.
8. Clicking the map selects that point and updates the marker and address.
9. Navigate opens Google Maps using the currently selected coordinates.
10. Share uses Web Share API with clipboard fallback.

## Architecture rules — do not violate

- Keep map rendering, geocoding, and address conversion as three independent modules.
- Use MapLibre GL JS initially, behind a provider-neutral `MapAdapter`.
- Keep map style/tile provider configuration centralized and replaceable.
- Keep geocoding behind a provider-neutral interface.
- Keep address conversion behind an `AddressEngine` interface.
- The address engine must not import MapLibre, geocoding, React, or UI modules.
- Use one canonical `SelectedLocation` state in the application.
- Do not couple the address engine to the map provider.
- Do not store all grid cells or all three-word combinations.

## Important: mock address engine only

The final Bengali dictionary and production encoding/decoding algorithm have not yet been designed. Do not invent them and present them as final.

Implement a deterministic `MockAddressEngine` that satisfies the address-engine interface. Clearly mark its output as a demo address in development. Make it straightforward to replace with a real engine later.

Do not create a fake dictionary that claims to cover Bangladesh. Do not imply that demo words are valid real-world addresses.

## Technical preferences

- Next.js, React, TypeScript.
- Tailwind CSS and shadcn/ui where useful.
- MapLibre GL JS.
- Use a suitable OpenStreetMap-derived style/tile provider for development, with correct attribution and compliance with the provider's usage policy.
- Do not assume public OSM tile servers or public Nominatim are unrestricted production services.
- Use environment/configuration variables for provider URLs and keys.
- No authentication or backend is needed for this MVP unless a concrete technical need is discovered.

## Before coding

1. Inspect the existing repository and preserve its conventions where sensible.
2. Report the detected framework and current structure.
3. Identify any missing provider configuration or API keys.
4. Then implement the MVP in small, testable steps.
5. Do not stop after producing a static mockup: the map, geolocation, search, map selection, share, and navigate actions must work.

## After coding

Provide:
- Summary of files created/changed.
- How to install and run locally.
- Required environment variables and how to obtain them.
- Any limitations (especially map tiles/geocoding provider limits and mock address-engine status).
- A checklist of acceptance criteria that were tested.
