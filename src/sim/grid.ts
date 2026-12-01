import type { Point } from '@/core/vec2';

/** Sanctuary grid (GDD §4.1). Simulation positions are expressed in tiles (floats). */
export const GRID_COLUMNS = 24;
export const GRID_ROWS = 14;

export type Tile = readonly [column: number, row: number];

/** Centre of a tile, in tile units. */
export function tileCenter(tile: Tile): Point {
  return { x: tile[0] + 0.5, y: tile[1] + 0.5 };
}
