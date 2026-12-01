import { Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import { TILE_SIZE } from '@/render/layout';
import { offsetPolyline, pathLength, pointAlong, type Point } from './polyline';
import type { PathStyle } from './settings';

/** Candidate designs for the enemy path, to compare in the in-game view. */
const ROUND = { join: 'round', cap: 'round' } as const;

function trace(graphics: Graphics, points: readonly Point[]): Graphics {
  points.forEach((point, index) => {
    if (index === 0) graphics.moveTo(point.x, point.y);
    else graphics.lineTo(point.x, point.y);
  });
  return graphics;
}

/** Engraved route: two gold borders and a faint wash; the atlas stays visible through it. */
function drawEngraved(graphics: Graphics, points: readonly Point[]): void {
  const half = TILE_SIZE * 0.42;
  const left = offsetPolyline(points, half);
  const right = offsetPolyline(points, -half);
  graphics.poly([...left, ...right.reverse()]).fill({ color: PALETTE.vellum, alpha: 0.22 });
  for (const side of [half, -half]) {
    trace(graphics, offsetPolyline(points, side)).stroke({
      width: 1.5,
      color: PALETTE.gold,
      alpha: 0.6,
    });
  }
  for (const side of [half - 5, 5 - half]) {
    trace(graphics, offsetPolyline(points, side)).stroke({
      width: 0.75,
      color: PALETTE.gold,
      alpha: 0.3,
    });
  }
}

/** Constellation line: a dotted trail of starlight between bright stars at each turn. */
function drawConstellation(graphics: Graphics, points: readonly Point[]): void {
  trace(graphics, points).stroke({
    ...ROUND,
    width: TILE_SIZE * 0.8,
    color: PALETTE.gold,
    alpha: 0.05,
  });
  const total = pathLength(points);
  for (let distance = 0; distance < total; distance += 9) {
    const { point } = pointAlong(points, distance);
    graphics.circle(point.x, point.y, 1.1);
  }
  graphics.fill({ color: PALETTE.starlight, alpha: 0.55 });
  for (const point of points) {
    graphics.circle(point.x, point.y, 10).fill({ color: PALETTE.starlight, alpha: 0.08 });
    graphics.star(point.x, point.y, 4, 7, 2).fill({ color: PALETTE.starlight, alpha: 0.9 });
  }
}

/** First version: an opaque band (hides the atlas the Hollow are meant to erase). */
function drawOpaque(graphics: Graphics, points: readonly Point[]): void {
  trace(graphics, points).stroke({
    ...ROUND,
    width: TILE_SIZE * 0.9,
    color: PALETTE.gold,
    alpha: 0.45,
  });
  trace(graphics, points).stroke({ ...ROUND, width: TILE_SIZE * 0.82, color: PALETTE.vellum });
}

const PAINTERS: Readonly<
  Record<PathStyle, (graphics: Graphics, points: readonly Point[]) => void>
> = {
  engraved: drawEngraved,
  constellation: drawConstellation,
  opaque: drawOpaque,
};

export function drawPath(style: PathStyle, points: readonly Point[]): Graphics {
  const graphics = new Graphics();
  PAINTERS[style](graphics, points);
  return graphics;
}
