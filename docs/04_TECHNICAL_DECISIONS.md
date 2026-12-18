# Technical Decisions and Constraints

## 1. Recommended stack

- Next.js with React and TypeScript.
- Tailwind CSS.
- shadcn/ui where useful; avoid adding components for simple elements.
- MapLibre GL JS for map rendering.
- OpenStreetMap-derived data/style through a suitable tile/style provider.
- Browser Geolocation API for current location.
- A replaceable geocoding adapter.
- A standalone TypeScript address-engine module.

The application is web-only.

## 2. MapLibre and OpenStreetMap clarification

MapLibre GL JS is the JavaScript map-rendering library. OpenStreetMap is a geographic data project. They are not interchangeable products.

MapLibre can render styles backed by different compatible sources. OpenStreetMap data can be used through an appropriate style/tile provider.

Do not assume the public OpenStreetMap standard tile servers provide unlimited production hosting. Respect their tile usage policy, attribution, caching, and identification requirements. For production, select a suitable provider or host tiles.

MapLibre documentation:
https://maplibre.org/maplibre-gl-js/docs/

OpenStreetMap tile usage policy:
https://operations.osmfoundation.org/policies/tiles/

## 3. Provider independence

Map provider configuration must be centralized. The UI must not contain hard-coded provider-specific URLs.

The map module owns:
- MapLibre initialization.
- Style and source configuration.
- Marker rendering.
- Camera movement.
- Map click event translation into `Coordinates`.
- Attribution configuration.

The application UI should communicate with the map through the `MapAdapter` interface.

## 4. Geocoding

Use a provider adapter so the search service can be replaced independently.

Nominatim may be used for development/prototyping, but do not assume the public Nominatim service is suitable for unrestricted production traffic. Check its current usage policy and configure appropriate throttling, caching, identification, and attribution. If needed, use a commercial provider or self-hosted geocoder.

Nominatim policy:
https://operations.osmfoundation.org/policies/nominatim/

Do not send map tile requests to the geocoding provider or assume that map and search are the same service.

## 5. Geolocation

Use the browser Geolocation API:
- One-shot `getCurrentPosition()` on initial load.
- Set sensible timeout and accuracy options.
- Do not block page rendering while waiting.
- Handle permission denied, timeout, and unavailable states.
- Do not repeatedly prompt.
- Use HTTPS in deployed environments (localhost is generally treated as a secure development context by browsers).

Do not use IP-based location as a silent substitute for GPS/browser location.

## 6. Address-grid design constraints for future implementation

The initial product target is a 6m × 6m cell, but this must remain configurable.

Bangladesh's commonly cited total area is approximately 147,570 km². Dividing that by 36 m² gives roughly 4.1 billion cells as an area-based estimate. This is not yet a valid final grid-cell count.

Important: the number of cells in a rectangular projected bounding box can be larger than the number of cells implied by dividing the country's area by cell area. The final vocabulary capacity must be checked against the actual grid dimensions and the chosen country boundary.

Before implementing the real address engine, decide and document:
- Geographic projection / coordinate reference system appropriate for Bangladesh.
- Fixed grid origin and orientation.
- Cell size and boundary convention.
- How coordinates on cell edges are assigned.
- How the Bangladesh boundary is represented and validated.
- Whether cells outside the national boundary are rejected or reserved.
- How the cell index is mapped to three word indexes.
- How vocabulary ordering is versioned.
- How spelling variants, normalization, and visually/phonologically similar words are handled.

Do not use raw latitude/longitude degree differences as if they were uniform meter distances.

A 2,000–2,500 word vocabulary gives 8–15.625 billion ordered three-word sequences if word repetition is allowed. This is a theoretical capacity, not proof that the actual grid fits. A 3,000-word list gives 27 billion sequences and more headroom. Validate capacity against the actual grid bounding box before freezing the vocabulary size.

Do not generate or store every combination. The algorithm should calculate the mapping.

## 7. Address-engine safety and correctness

- Encoding must be deterministic.
- Decoding must be deterministic.
- A dictionary/version change must not silently change existing addresses.
- Normalize Bengali input consistently.
- Reject unknown words and malformed addresses with useful errors.
- Validate that decoded coordinates fall within supported coverage.
- Test round-trip behavior: encode → decode should return the center of the original cell, within the expected cell tolerance.
- Do not claim exact GPS precision equal to the grid size; browser GPS accuracy varies and may be much worse than 6m.

## 8. Google Maps navigation

Use the official Google Maps directions URL pattern:
`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG`

Encode coordinates safely in the URL. The target is the currently selected location.

## 9. Privacy

- Process browser geolocation in the client.
- Do not persist or transmit precise coordinates unless required.
- Do not log precise location coordinates to analytics or console in production.
- Explain location permission through the browser prompt; do not imply location is required to use the site.
