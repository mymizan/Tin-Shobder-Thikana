/**
 * Grid configuration for the (future) production address engine.
 *
 * The final projection, origin, boundary, and vocabulary decisions are NOT
 * made yet — see docs/04_TECHNICAL_DECISIONS.md section 6. This file only
 * holds the agreed target so every module reads it from one place.
 */
export const gridConfig = {
  /** Initial product target for cell size; must stay configurable. */
  cellSizeMeters: 6,
  /** Separator used when joining the three words for display. */
  wordSeparator: ".",
  /** Dictionary / algorithm version stamp for future address versioning. */
  version: "mock-0",
} as const;
