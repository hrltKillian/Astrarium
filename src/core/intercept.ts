import type { Point } from './vec2';

export interface InterceptSpec {
  shooter: Point;
  target: Point;
  /** Target velocity, in distance per unit of time. */
  velocity: Point;
  /** Projectile speed, in the same units. */
  speed: number;
}

const EPSILON = 1e-9;

function dot(a: Point, b: Point): number {
  return a.x * b.x + a.y * b.y;
}

/** Smallest strictly positive root of a·t² + b·t + c = 0, if any. */
function earliestTime(a: number, b: number, c: number): number | undefined {
  if (Math.abs(a) < EPSILON) return Math.abs(b) < EPSILON ? undefined : positive(-c / b);
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return undefined;
  const root = Math.sqrt(discriminant);
  const times = [(-b - root) / (2 * a), (-b + root) / (2 * a)].filter((t) => t > EPSILON);
  return times.length > 0 ? Math.min(...times) : undefined;
}

function positive(time: number): number | undefined {
  return time > EPSILON ? time : undefined;
}

/**
 * "Lead" aim (GDD §4.9): where a straight projectile meets a target that keeps its velocity.
 * Falls back to the target's current position when it cannot be caught. Only uses `sqrt`.
 */
export function interceptPoint(spec: InterceptSpec): Point {
  const { shooter, target, velocity, speed } = spec;
  const offset = { x: target.x - shooter.x, y: target.y - shooter.y };
  const time = earliestTime(
    dot(velocity, velocity) - speed * speed,
    2 * dot(velocity, offset),
    dot(offset, offset),
  );
  if (time === undefined) return target;
  return { x: target.x + velocity.x * time, y: target.y + velocity.y * time };
}
