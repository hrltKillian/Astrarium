/** 2D point or vector, shared by every layer (simulation, rendering, tools). */
export interface Point {
  x: number;
  y: number;
}

/** Axis-aligned rectangle. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Point between `from` (t = 0) and `to` (t = 1). */
export function lerp(from: Point, to: Point, t: number): Point {
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

/** Unit vector from `from` towards `to` (zero when they coincide). */
export function unitVector(from: Point, to: Point): Point {
  const length = distance(from, to);
  return length === 0
    ? { x: 0, y: 0 }
    : { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

/**
 * Euclidean distance. Uses `Math.sqrt`, which is exactly rounded in every engine,
 * unlike `Math.hypot` (determinism, GDD §14.7).
 */
export function distance(from: Point, to: Point): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Where a moving point first comes within `radius` of `target` along the segment from `start` to
 * `end`: the fraction of the segment (0 to 1), or undefined if it never does. Used for hits
 * between two ticks, so fast projectiles cannot pass through an enemy.
 */
export function segmentContact(
  segment: { start: Point; end: Point },
  target: Point,
  radius: number,
): number | undefined {
  const { start, end } = segment;
  const direction = { x: end.x - start.x, y: end.y - start.y };
  const lengthSquared = direction.x * direction.x + direction.y * direction.y;
  const along =
    lengthSquared === 0
      ? 0
      : ((target.x - start.x) * direction.x + (target.y - start.y) * direction.y) / lengthSquared;
  const t = Math.min(1, Math.max(0, along));
  const closest = { x: start.x + direction.x * t, y: start.y + direction.y * t };
  return distance(closest, target) <= radius ? t : undefined;
}
