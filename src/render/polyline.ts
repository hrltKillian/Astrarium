/** Geometry along an enemy path (a polyline through tile centres), used to draw and follow it. */
export interface Point {
  x: number;
  y: number;
}

export function segmentLength(from: Point, to: Point): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

export function pathLength(points: readonly Point[]): number {
  return points
    .slice(1)
    .reduce((sum, point, i) => sum + segmentLength(points[i] ?? point, point), 0);
}

/** Position at `distance` along the path, and the direction of travel there. */
export function pointAlong(
  points: readonly Point[],
  distance: number,
): { point: Point; direction: Point } {
  let remaining = distance;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1];
    const to = points[i];
    if (!from || !to) break;
    const length = segmentLength(from, to);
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

function normalOf(from: Point, to: Point): Point {
  const length = segmentLength(from, to);
  return { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
}

/**
 * Parallel polyline at `distance` (negative for the other side). Corners use the sum of both
 * normals, which is the exact miter for the right-angle turns of a tile path.
 */
export function offsetPolyline(points: readonly Point[], distance: number): Point[] {
  return points.map((point, index) => {
    const previous = points[index - 1];
    const next = points[index + 1];
    const incoming = previous ? normalOf(previous, point) : undefined;
    const outgoing = next ? normalOf(point, next) : undefined;
    const normal =
      incoming && outgoing
        ? { x: incoming.x + outgoing.x, y: incoming.y + outgoing.y }
        : (incoming ?? outgoing ?? { x: 0, y: 0 });
    return { x: point.x + normal.x * distance, y: point.y + normal.y * distance };
  });
}
