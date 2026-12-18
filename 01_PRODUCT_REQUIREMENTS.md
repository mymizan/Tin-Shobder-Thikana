# Product Requirements

## 1. Product goal

Create a web application that gives a memorable three-word Bengali address to a selected geographic location in Bangladesh.

The experience should be map-first and immediately useful. The map should occupy almost the entire viewport, with a compact floating panel in the upper-left corner.

## 2. Primary user journeys

### A. First visit with location permission granted

1. User opens the website.
2. The page renders its main interface and initializes the map.
3. The browser requests location permission using the Geolocation API.
4. If permission is granted, obtain the user's latitude and longitude.
5. Pass the coordinates to the address-engine interface.
6. Display the returned three-word address.
7. Center the map on the user's location and show a marker.
8. Mark the location as the current selection.

Do not block the whole page while location is being resolved. Render the map and search UI immediately.

### B. User denies or cannot provide location

- Keep the map and search usable.
- Show a small, non-alarming message such as "Location access is unavailable. Search for a place or select a point on the map."
- Do not repeatedly prompt the user.
- Do not display a fabricated current location or fabricated address.

### C. Search for a place

1. User types in the search field.
2. Show a dropdown of matching place suggestions.
3. Selecting a suggestion moves the map to that result and updates the selected marker.
4. Convert the selected coordinates using the address engine.
5. Update the three-word address panel.

Search is place/geocoding search, not a search through stored three-word addresses, unless that feature is added later.

### D. Select a point on the map

1. User clicks or taps the map.
2. The clicked coordinates become the selected location.
3. Move/update the selected marker.
4. Request the three-word address from the address engine.
5. Update the address panel immediately after the result is available.

The selected location is the source of truth. It may be the user's current location, a search result, or a manually selected map point.

### E. Share an address

- Share the selected three-word address.
- Prefer the Web Share API when available.
- Provide a clipboard-copy fallback.
- Show a clear success or failure message.
- Do not claim that sharing succeeded before the browser API resolves.

Suggested shared text:
"বাংলা ঠিকানা: [three-word address]\n[optional link to this selected location]"

### F. Navigate

Open Google Maps directions/search for the selected coordinates. Use a URL based on latitude and longitude, not the three-word address.

Example URL pattern:
`https://www.google.com/maps/dir/?api=1&destination=LATITUDE,LONGITUDE`

Open in a new tab/window where appropriate.

## 3. Required interface elements

- Full-viewport interactive map.
- Floating search input near the top-left.
- Search autocomplete dropdown.
- Three-word address display directly below the search area.
- Share action.
- Navigate action.
- Small developer attribution and copyright footer.
- Map attribution required by the selected map-data/tile provider.
- Map controls such as zoom and locate-me may be included, but must not overwhelm the interface.

## 4. Non-functional requirements

- Responsive on desktop and mobile browsers.
- Works when geolocation is denied.
- No login or account required for the MVP.
- No top navigation bar.
- Avoid sending precise user coordinates to an application backend unless strictly necessary.
- Do not store a record for every possible address or grid cell.
- Keep map provider configuration replaceable.
- Keep the address engine independent from the map and geocoder.
- Use accessible labels, keyboard navigation for suggestions, visible focus states, and adequate contrast.

## 5. Out of scope for this phase

- Native iOS or Android applications.
- User accounts and authentication.
- Saved places/history.
- Routing or turn-by-turn navigation inside the application.
- Final production Bengali vocabulary selection.
- Final production encoding/decoding algorithm.
- Claims of compatibility with what3words.
- A database containing billions of address combinations.
- Real-time continuous location tracking. Use one-shot geolocation for the initial page load; a separate "Locate me" action may request it again.

## 6. Address display states

The address panel should support:
- `loading`: "Generating address…"
- `ready`: display the three Bengali words.
- `error`: explain that an address could not be generated for this point.
- `unavailable`: address engine not configured / mock mode clearly identified during development.

Do not show sample words as if they were a real address. If mock mode returns a demo address, label it as a demo address in development builds.
