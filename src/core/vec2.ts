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

/**
 * Euclidean distance. Uses `Math.sqrt`, which is exactly rounded in every engine,
 * unlike `Math.hypot` (determinism, GDD §14.7).
 */
export function distance(from: Point, to: Point): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return Math.sqrt(dx * dx + dy * dy);
}
