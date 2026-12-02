import type { Point } from '@/core/vec2';

/** Sanctuary grid (GDD §4.1). Simulation positions are expressed in tiles (floats). */
export const GRID_COLUMNS = 24;
export const GRID_ROWS = 14;

export type Tile = readonly [column: number, row: number];

/** The tile a point (in tile units) stands on. */
export function tileUnder(point: Point): Tile {
  return [Math.floor(point.x), Math.floor(point.y)];
}

/** Centre of a tile, in tile units. */
export function tileCenter(tile: Tile): Point {
  return { x: tile[0] + 0.5, y: tile[1] + 0.5 };
}

export function isInsideGrid(tile: Tile): boolean {
  const [column, row] = tile;
  return column >= 0 && column < GRID_COLUMNS && row >= 0 && row < GRID_ROWS;
}

export function tileKey(tile: Tile): string {
  return `${tile[0]},${tile[1]}`;
}

/** Keys of every tile covered by a path made of straight runs between corner tiles. */
export function pathTileKeys(corners: readonly Tile[]): Set<string> {
  const keys = new Set<string>();
  corners.forEach((corner, index) => {
    const next = corners[index + 1] ?? corner;
    const steps = Math.max(Math.abs(next[0] - corner[0]), Math.abs(next[1] - corner[1]));
    const stepX = Math.sign(next[0] - corner[0]);
    const stepY = Math.sign(next[1] - corner[1]);
    for (let i = 0; i <= steps; i++)
      keys.add(tileKey([corner[0] + stepX * i, corner[1] + stepY * i]));
  });
  return keys;
}
