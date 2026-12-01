import type { Container } from 'pixi.js';

/**
 * Screen layout at the reference resolution (GDD §13, §14.4). Everything is placed in these
 * logical pixels, then the whole stage is scaled to fit the screen with letterboxing.
 */
export const LOGICAL_WIDTH = 1920;
export const LOGICAL_HEIGHT = 1080;

/** Sanctuary grid (GDD §4.1) and the on-screen size of one tile at the reference resolution. */
export const GRID_COLUMNS = 24;
export const GRID_ROWS = 14;
export const TILE_SIZE = 64;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The map leaves room for the HUD: top bar, bottom build bar and right spell panel. */
export const MAP_AREA: Rect = {
  x: 48,
  y: 72,
  width: GRID_COLUMNS * TILE_SIZE,
  height: GRID_ROWS * TILE_SIZE,
};

export const HUD_ZONES: Readonly<Record<'top' | 'bottom' | 'right', Rect>> = {
  top: { x: 0, y: 0, width: LOGICAL_WIDTH, height: 64 },
  bottom: { x: 0, y: 984, width: 1608, height: 96 },
  right: { x: 1608, y: 64, width: 312, height: 1016 },
};

/** Centre of a tile, in logical pixels. */
export function tileCenter(column: number, row: number): { x: number; y: number } {
  return {
    x: MAP_AREA.x + (column + 0.5) * TILE_SIZE,
    y: MAP_AREA.y + (row + 0.5) * TILE_SIZE,
  };
}

export interface StageTransform {
  scale: number;
  x: number;
  y: number;
}

/** Uniform scale and offset that fit the logical stage inside the screen, centred (letterbox). */
export function fitTransform(screen: { width: number; height: number }): StageTransform {
  const scale = Math.min(screen.width / LOGICAL_WIDTH, screen.height / LOGICAL_HEIGHT);
  return {
    scale,
    x: (screen.width - LOGICAL_WIDTH * scale) / 2,
    y: (screen.height - LOGICAL_HEIGHT * scale) / 2,
  };
}

export function fitToScreen(stage: Container, screen: { width: number; height: number }): void {
  const fit = fitTransform(screen);
  stage.scale.set(fit.scale);
  stage.position.set(fit.x, fit.y);
}
