import proj4 from "proj4";

/**
 * Bangladesh grid v1 — the fixed ruler every address is computed against.
 *
 * Design decisions (changing any of these renumbers every address, so they
 * are frozen under the "bangladesh-v1" version):
 * - Projection: Transverse Mercator on WGS84, central meridian 90.4°E
 *   (country center), scale 0.9996. Meters are near-true across Bangladesh.
 * - Coverage: the lat/lng rectangle 20.30–26.90°N, 87.80–93.00°E, with a
 *   one-cell margin. The true national boundary polygon is deferred to v2;
 *   v1 covers the whole country plus some neighbours' border strips.
 * - Origin: southwest corner of the projected rectangle, snapped down to a
 *   whole cell. Cells are [closed, open): a point on a border belongs to
 *   the north/east cell.
 * - Cell size: 6 m × 6 m, configurable here but versioned with the grid.
 *
 * Cells are NEVER stored — an index is computed from coordinates on every
 * call (row-major: index = row * cols + col) and inverted the same way.
 */
export type Grid = {
  version: "bangladesh-v1";
  cellSizeMeters: number;
  originEasting: number;
  originNorthing: number;
  cols: number;
  rows: number;
  totalCells: number;
};

const V1_PROJ =
  "+proj=tmerc +lat_0=0 +lon_0=90.4 +k=0.9996 +x_0=500000 +y_0=0 +datum=WGS84 +units=m +no_defs";
const V1_BBOX = { minLat: 20.3, maxLat: 26.9, minLng: 87.8, maxLng: 93.0 };

// Converters built once: [lng, lat] <-> [easting, northing].
const toMeters = proj4("WGS84", V1_PROJ);
const toLatLng = proj4(V1_PROJ, "WGS84");

export function createBangladeshGridV1(cellSizeMeters = 6): Grid {
  let minE = Infinity;
  let maxE = -Infinity;
  let minN = Infinity;
  let maxN = -Infinity;
  // Sample rectangle edges finely; extremes can sit between corners.
  for (let lat = V1_BBOX.minLat; lat <= V1_BBOX.maxLat + 1e-9; lat += 0.25) {
    for (const lng of [V1_BBOX.minLng, V1_BBOX.maxLng]) {
      const [e, n] = toMeters.forward([lng, Math.min(lat, V1_BBOX.maxLat)]);
      if (e < minE) minE = e;
      if (e > maxE) maxE = e;
      if (n < minN) minN = n;
      if (n > maxN) maxN = n;
    }
  }
  for (let lng = V1_BBOX.minLng; lng <= V1_BBOX.maxLng + 1e-9; lng += 0.25) {
    for (const lat of [V1_BBOX.minLat, V1_BBOX.maxLat]) {
      const [e, n] = toMeters.forward([Math.min(lng, V1_BBOX.maxLng), lat]);
      if (e < minE) minE = e;
      if (e > maxE) maxE = e;
      if (n < minN) minN = n;
      if (n > maxN) maxN = n;
    }
  }
  const originEasting = Math.floor(minE / cellSizeMeters) * cellSizeMeters - cellSizeMeters;
  const originNorthing = Math.floor(minN / cellSizeMeters) * cellSizeMeters - cellSizeMeters;
  const cols = Math.ceil((maxE - originEasting) / cellSizeMeters) + 1;
  const rows = Math.ceil((maxN - originNorthing) / cellSizeMeters) + 1;
  return {
    version: "bangladesh-v1",
    cellSizeMeters,
    originEasting,
    originNorthing,
    cols,
    rows,
    totalCells: cols * rows,
  };
}

/** Cell index for a point, or null outside grid coverage. */
export function cellIndexFor(grid: Grid, lat: number, lng: number): number | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const [e, n] = toMeters.forward([lng, lat]);
  const col = Math.floor((e - grid.originEasting) / grid.cellSizeMeters);
  const row = Math.floor((n - grid.originNorthing) / grid.cellSizeMeters);
  if (col < 0 || col >= grid.cols || row < 0 || row >= grid.rows) return null;
  return row * grid.cols + col;
}

/** Center of a cell as coordinates. */
export function cellCenterFor(grid: Grid, index: number): { lat: number; lng: number } {
  const row = Math.floor(index / grid.cols);
  const col = index % grid.cols;
  const e = grid.originEasting + (col + 0.5) * grid.cellSizeMeters;
  const n = grid.originNorthing + (row + 0.5) * grid.cellSizeMeters;
  const [lng, lat] = toLatLng.forward([e, n]);
  return { lat, lng };
}
