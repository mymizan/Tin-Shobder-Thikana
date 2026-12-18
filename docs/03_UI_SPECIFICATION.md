# UI Specification

## 1. Visual direction

Create a clean, modern, map-first interface inspired by the interaction model of what3words, but do not copy its branding, logo, exact visual assets, or proprietary design elements.

The map should cover the entire viewport. There is no conventional top navigation bar.

Use a restrained, high-contrast interface. Floating panels should be compact, readable, and clearly separated from the map. The map remains the dominant visual element.

## 2. Desktop layout

- Map: full width and full viewport height.
- Search/address panel: floating in the upper-left corner with comfortable spacing from viewport edges.
- Search input: first element in the panel.
- Autocomplete: dropdown directly below the search input, layered above the map.
- Address display: immediately below search, in the same floating panel or visually connected panel.
- Three-word address: prominent and easy to copy/read.
- Share and Navigate: adjacent actions directly below the address.
- Footer: small developer/copyright line near the bottom edge. Ensure it does not obstruct map interaction or provider attribution.
- Map controls: unobtrusive, preferably on the opposite side from the main panel.

## 3. Mobile layout

- Map remains full-screen.
- Floating panel fits within the viewport width with safe margins.
- Search and address panel must not cover most of the map.
- Buttons must be comfortably tappable.
- Dropdown must remain visible and scrollable when the mobile keyboard is open.
- Footer may be compact and positioned so it does not conflict with browser safe areas or map attribution.

## 4. Search component

Placeholder:
"Search places or coordinates…"

Behavior:
- Search as the user types, with a short debounce.
- Do not send a request for every keystroke.
- Show a loading state while searching.
- Show a maximum of a manageable number of suggestions (for example, 5–7).
- Each suggestion displays a place name and, if useful, a smaller secondary location label.
- Selecting a suggestion closes the dropdown, updates selected coordinates, moves the map, and regenerates the address.
- Support keyboard navigation (up/down/enter/escape).
- Show a useful empty state when no results are found.
- Do not invent search results.
- Clicking outside the dropdown closes it.

## 5. Address panel

Label:
"THREE-WORD ADDRESS" or a natural Bengali equivalent.

States:
- Loading: "Generating address…"
- Success: show three Bengali words in large, legible type.
- Error: concise explanation and retry option if appropriate.
- Demo: visibly mark mock-generated output as "Demo address" during development.

The address must always correspond to the currently selected point.

## 6. Actions

### Share
- Use `navigator.share()` when supported.
- Otherwise copy the address and optional share URL to clipboard.
- Provide visible feedback such as "Address copied".
- Include coordinates or a map link in shared text only if useful and available.

### Navigate
- Open Google Maps using the selected latitude and longitude.
- Use the selected point, not the user's original GPS location if the user has selected another point.
- Open in a new tab/window.

### Locate me
A small map control may request the current location again. On success, set it as the selected location and center the map. On failure, show a concise message.

## 7. Map interaction

- Clicking/tapping the map selects that coordinate.
- A single selected marker is displayed.
- Selecting another point moves the marker; do not accumulate markers.
- Map panning/zooming alone should not change the selected point.
- The map should support standard zoom and pan gestures.
- Do not automatically change the selected point just because the map camera moves.

## 8. Footer

Use a simple footer line:
"Developed by [DEVELOPER_NAME] · © [CURRENT_YEAR]"

Keep developer name configurable. Do not invent a company name, logo, or external website.

Include required map-data/tile attribution separately and visibly, following the provider's terms. Do not hide or replace attribution with the developer footer.

## 9. Loading and error handling

- Map initialization failure: show a clear map-unavailable state while keeping non-map functionality usable where possible.
- Geolocation denied/unavailable: keep search and manual map selection available.
- Geocoding failure: show a retryable search error.
- Address engine failure: show an address error without breaking the map.
- Share failure: show an appropriate fallback/error.
- Google Maps opening: use a valid coordinate URL.
