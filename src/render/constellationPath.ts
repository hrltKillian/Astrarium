import { Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';
import { pathLength, pointAlong } from '@/core/polyline';
import type { Point } from '@/core/vec2';

/**
 * The enemy path drawn as a constellation line: a dotted trail of starlight with a bright star
 * at each turn. No band is painted, so the atlas stays visible and the Hollow visibly erase it.
 */
const DOT_SPACING = 9;

export function drawConstellationPath(points: readonly Point[]): Graphics {
  const graphics = new Graphics();
  const total = pathLength(points);
  for (let distance = 0; distance < total; distance += DOT_SPACING) {
    const { point } = pointAlong(points, distance);
    graphics.circle(point.x, point.y, 1.1);
  }
  graphics.fill({ color: PALETTE.starlight, alpha: 0.55 });
  for (const point of points) {
    graphics.circle(point.x, point.y, 10).fill({ color: PALETTE.starlight, alpha: 0.08 });
    graphics.star(point.x, point.y, 4, 7, 2).fill({ color: PALETTE.starlight, alpha: 0.9 });
  }
  return graphics;
}
