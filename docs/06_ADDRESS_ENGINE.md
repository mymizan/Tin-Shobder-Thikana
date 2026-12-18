# Address Engine: Encoding, Decoding, and Word Mapping

How a tap on the map becomes three Bengali words — and back. Written for a
developer who wants to understand, audit, or replace the algorithm.

## The idea in one paragraph

Bangladesh is covered by a fixed grid of 6 m × 6 m cells. Every cell has one
integer index. Encoding turns that index into three word indexes by repeated
division (mixed-radix); decoding multiplies them back and returns the cell's
center. The mapping is pure arithmetic — no database, no stored combinations.

## Step-by-step: encoding (`lat, lng` → three words)

1. **Project to meters.** Coordinates are projected from WGS84 into meters
   with a Transverse Mercator centered on 90.4°E (country center), scale
   0.9996. Meters stay near-true across Bangladesh, unlike raw degree
   differences, which distort with latitude.
2. **Snap to a cell.** Subtract the grid origin (southwest corner of the
   coverage rectangle, snapped to a whole cell), divide by 6 m, and floor.
   A point on a border belongs to the north/east cell (closed/open convention).
3. **Number the cell.** `index = row × cols + col` (row-major). Points outside
   the coverage rectangle return `null` and encoding throws a
   "not supported" error — never a fabricated address.
4. **Split the index into three word indexes** (mixed-radix, `W` = 5,000):

   ```text
   w0 = index mod W
   w1 = (index / W) mod W
   w2 = (index / W²) mod W
   ```

5. **Look up the words** and join them with dots: `words[w0].words[w1].words[w2]`.

Worked example (Parliament, 23.7627, 90.3893 → cell `N`): the three remainders
pick three entries out of the 5,000-word list, e.g. `ধান.নদী.পাখি`-style output.

## Step-by-step: decoding (three words → `lat, lng`)

1. **Split and clean.** The address is split on `.`; anything that is not
   exactly three non-empty parts is rejected as malformed.
2. **Normalize.** Each word is Unicode NFC-normalized, so spelling variants
   that look identical (e.g. precomposed ড় vs ড + nukta) resolve to the same
   dictionary entry. Unknown words throw naming the word and its position.
3. **Recombine.** `index = w0 + W·w1 + W²·w2`. An index beyond the grid's
   total cells is rejected as out of coverage.
4. **Return the cell center.** The index is inverted to column/row, the cell's
   center is converted back to lat/lng. `encode → decode → encode` always
   lands on the same address (round-trip property, covered by tests).

## The grid (`bangladesh-v1`)

- Coverage: lat/lng rectangle 20.30–26.90°N, 87.80–93.00°E, plus a one-cell
  margin. Measured size: 90,511 × 122,225 = **11,062,706,975** cells.
- Capacity: 5,000³ = 125,000,000,000,000 triples vs ~11 billion cells —
  roughly 11,000× headroom. Minimum viable vocabulary is 2,229 words.
- The true national boundary polygon is intentionally deferred: v1 covers the
  whole country plus slivers of neighbours, documented as a known limitation.
- Changing the projection, origin, bounds, cell size, or word list renumbers
  addresses — that is why all of them are frozen under explicit versions.

## The word list

- Source of truth: `data/bn-words.txt` (UTF-8, one word per line).
- Rules: Bengali letters only (no spaces, dots, or danda), NFC-unique
  (duplicates caught across Unicode forms), blank lines tolerated.
- Every `dev`/`test`/`build` re-validates and re-embeds the list via
  `scripts/sync-words.mjs`; an invalid list breaks the build with the exact
  line number instead of shipping wrong addresses.
- Each list gets a content version (`bn-<count>-<hash>`) exposed as
  `engine.dictionaryVersion` — any add/remove/reorder is detectable, so an
  address can never silently change meaning under the same version.

## Where to look in the code

| Concern | File |
|---|---|
| Engine contract (`encode`/`decode`) | `src/modules/address/AddressEngine.ts` |
| Production engine (mapping arithmetic) | `src/modules/address/BengaliAddressEngine.ts` |
| Grid math (projection, numbering, centers) | `src/modules/address/bangladeshGrid.ts` |
| Word-list validation, versions, format parsers | `src/modules/address/dictionaryLoader.ts` |
| Live singleton (wires list → engine → app) | `src/modules/address/appAddressEngine.ts` |
| Generated embedded dictionary (do not hand-edit) | `src/modules/address/bnWords.json` |
| Sync/validate script + its tsconfig | `scripts/sync-words.mjs`, `scripts/tsconfig.words.json` |
| Engine + grid + loader + real-list tests | `src/modules/address/*.test.ts` |
| Demo engine (tests only, clearly labelled) | `src/modules/address/MockAddressEngine.ts` |
| UI consumption (loading/ready/error states) | `src/hooks/useSelectedLocation.ts`, `src/components/AddressPanel.tsx` |

## Replacing or upgrading

- **New word list:** edit `data/bn-words.txt` and run anything — validation,
  versioning, and embedding are automatic.
- **Grid v2** (boundary polygon, smaller cells): add a new grid factory next
  to `createBangladeshGridV1`, construct the engine with it, and verify the
  capacity check passes. Keep v1 code intact so old addresses stay decodable.
- **New mapping scheme:** implement `AddressEngine` in a new file and swap
  the singleton in `appAddressEngine.ts` — map, geocoding, and UI are untouched.
