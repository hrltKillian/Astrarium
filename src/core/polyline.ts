import { distance, type Point } from './vec2';

/** Geometry along an enemy path (a polyline through tile centres), used to draw and follow it. */
export function pathLength(points: readonly Point[]): number {
  return points.slice(1).reduce((sum, point, i) => sum + distance(points[i] ?? point, point), 0);
}

/** Position at `travelled` along the path, and the unit direction of travel there. */
export function pointAlong(
  points: readonly Point[],
  travelled: number,
): { point: Point; direction: Point } {
  let remaining = travelled;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    if (!from || !to) break;
    const length = distance(from, to);
    const direction = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    if (remaining <= length) {
      return {
        point: { x: from.x + direction.x * remaining, y: from.y + direction.y * remaining },
        direction,
      };
    }
    remaining -= length;
  }
  return { point: points.at(-1) ?? { x: 0, y: 0 }, direction: { x: 0, y: 0 } };
}
