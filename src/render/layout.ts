import type { Container } from 'pixi.js';
import type { Point, Rect } from '@/core/vec2';
import { GRID_COLUMNS, GRID_ROWS, tileCenter as tileCenterInTiles, type Tile } from '@/sim/grid';

/**
 * Screen layout at the reference resolution (GDD §13, §14.4). Everything is placed in these
 * logical pixels, then the whole stage is scaled to fit the screen with letterboxing.
 */
export const LOGICAL_WIDTH = 1920;
export const LOGICAL_HEIGHT = 1080;

/** On-screen size of one tile at the reference resolution (the grid itself is in sim/grid). */
export const TILE_SIZE = 64;

/** The map leaves room for the HUD: top bar, bottom build bar and right spell panel. */
export const MAP_AREA: Rect = {
  x: 48,
  y: 72,
  width: GRID_COLUMNS * TILE_SIZE,
  height: GRID_ROWS * TILE_SIZE,
};

/** HUD sizes; the zones below are derived from them and from the logical stage. */
const HUD_TOP_HEIGHT = 64;
const HUD_BOTTOM_HEIGHT = 96;
const HUD_RIGHT_WIDTH = 312;
const HUD_RIGHT_X = LOGICAL_WIDTH - HUD_RIGHT_WIDTH;
const HUD_BOTTOM_Y = LOGICAL_HEIGHT - HUD_BOTTOM_HEIGHT;

export const HUD_ZONES: Readonly<Record<'top' | 'bottom' | 'right', Rect>> = {
  top: { x: 0, y: 0, width: LOGICAL_WIDTH, height: HUD_TOP_HEIGHT },
  bottom: { x: 0, y: HUD_BOTTOM_Y, width: HUD_RIGHT_X, height: HUD_BOTTOM_HEIGHT },
  right: {
    x: HUD_RIGHT_X,
    y: HUD_TOP_HEIGHT,
    width: HUD_RIGHT_WIDTH,
    height: LOGICAL_HEIGHT - HUD_TOP_HEIGHT,
  },
};

/** Ground points sit slightly below the tile centre so plinths and creatures stand on their tile. */
export const TOWER_FOOT = TILE_SIZE * 0.3;
export const CREATURE_FOOT = TILE_SIZE * 0.2;

/** Places an entity at its ground point; lower entities are drawn in front (GDD §4.4). */
export function standAt(view: Container, ground: Point): void {
  view.position.set(ground.x, ground.y);
  view.zIndex = ground.y;
}

/** Converts a simulation position (tile units) into logical pixels. */
export function toScreen(position: Point): Point {
  return { x: MAP_AREA.x + position.x * TILE_SIZE, y: MAP_AREA.y + position.y * TILE_SIZE };
}

/** Converts logical pixels back into a simulation position (tile units). */
export function toSimulation(point: Point): Point {
  return { x: (point.x - MAP_AREA.x) / TILE_SIZE, y: (point.y - MAP_AREA.y) / TILE_SIZE };
}

/** Tile under a point given in logical pixels. */
export function toTile(point: Point): Tile {
  const position = toSimulation(point);
  return [Math.floor(position.x), Math.floor(position.y)];
}

/** Centre of a tile, in logical pixels. */
export function tileCenter(column: number, row: number): Point {
  return toScreen(tileCenterInTiles([column, row]));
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
