# Bengali Three-Word Address — Muse Build Handoff

This package is the implementation brief for a web-based, Bangladesh-focused three-word addressing application.

## Read these files in order

1. `01_PRODUCT_REQUIREMENTS.md` — what to build and how it should behave.
2. `02_ARCHITECTURE.md` — module boundaries and provider independence.
3. `03_UI_SPECIFICATION.md` — page layout and interaction details.
4. `04_TECHNICAL_DECISIONS.md` — stack, map/geocoding choices, constraints.
5. `05_IMPLEMENTATION_PLAN.md` — recommended build sequence and acceptance criteria.
6. `MUSE_INSTRUCTIONS.md` — the actual instructions to give Muse.

## Product summary

Build a single-page, map-first web application for Bangladesh. On page load, request the visitor's location. If permission is granted, convert the coordinates into a three-word Bengali address and show it. Users can also search for a place or select any point on the map. The selected point's three-word address is displayed with Share and Navigate actions.

## Important scope boundary

The real Bengali address encoding/decoding algorithm and final word dictionary are not yet specified. Do not invent or silently finalize them. Implement a mock address engine behind a stable interface so the UI and map can be completed independently. Make it easy to replace the mock engine later.

## Initial product assumptions

- Target geography: Bangladesh.
- Initial grid-size target: 6 m × 6 m, configurable.
- Address format: three Bengali words separated by dots.
- Initial map renderer: MapLibre GL JS.
- Initial map data/style: an OpenStreetMap-based style or a compatible tile provider.
- Map, geocoding, and address conversion must be separate modules.
- No top navigation bar.
- No database of all possible word combinations or all grid-cell addresses.
