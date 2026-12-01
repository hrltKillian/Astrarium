import type { SchoolId } from '@/core/tokens';
import type { Point, Rect } from '@/core/vec2';

/**
 * School emblems, drawn in stained glass behind rank-3 towers (GDD §4.4, §11).
 * Each school's emblem is added with that school's first tower.
 */
export type EmblemShape = (box: Rect) => Path2D;

type Curve = readonly [control1: Point, control2: Point, end: Point];

interface Outline {
  start: Point;
  curves: readonly Curve[];
}

/** Builds a closed path from an outline given in a unit box (0..1, y down). */
function outlineIn(box: Rect, outline: Outline): Path2D {
  const at = (p: Point): [number, number] => [box.x + p.x * box.width, box.y + p.y * box.height];
  const path = new Path2D();
  path.moveTo(...at(outline.start));
  for (const [control1, control2, end] of outline.curves) {
    path.bezierCurveTo(...at(control1), ...at(control2), ...at(end));
  }
  path.closePath();
  return path;
}

/** A tall flame with two side tongues, like a mandorla of fire. */
const FLAME: Outline = {
  start: { x: 0.5, y: 1 },
  curves: [
    [
      { x: 0.05, y: 0.98 },
      { x: 0, y: 0.62 },
      { x: 0.14, y: 0.4 },
    ],
    [
      { x: 0.2, y: 0.52 },
      { x: 0.28, y: 0.58 },
      { x: 0.33, y: 0.56 },
    ],
    [
      { x: 0.28, y: 0.36 },
      { x: 0.42, y: 0.18 },
      { x: 0.5, y: 0 },
    ],
    [
      { x: 0.58, y: 0.18 },
      { x: 0.72, y: 0.36 },
      { x: 0.67, y: 0.56 },
    ],
    [
      { x: 0.72, y: 0.58 },
      { x: 0.8, y: 0.52 },
      { x: 0.86, y: 0.4 },
    ],
    [
      { x: 1, y: 0.62 },
      { x: 0.95, y: 0.98 },
      { x: 0.5, y: 1 },
    ],
  ],
};

/** Points given in a unit box (0..1, y down), as a closed polygon. */
function polygonIn(box: Rect, points: readonly Point[]): Path2D {
  const path = new Path2D();
  points.forEach((point, index) => {
    const x = box.x + point.x * box.width;
    const y = box.y + point.y * box.height;
    if (index === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  });
  path.closePath();
  return path;
}

/** A six-branched snowflake: each branch a long point between two notches. */
function snowflake(): Point[] {
  return Array.from({ length: 24 }, (_, index) => {
    const angle = (index * Math.PI) / 12 - Math.PI / 2;
    const radius = [0.5, 0.2, 0.32, 0.2][index % 4] ?? 0.2;
    return { x: 0.5 + Math.cos(angle) * radius, y: 0.5 + Math.sin(angle) * radius * 0.82 };
  });
}

/** A forked bolt of lightning, from the top right to the bottom left. */
const BOLT: readonly Point[] = [
  { x: 0.62, y: 0 },
  { x: 0.24, y: 0.52 },
  { x: 0.46, y: 0.52 },
  { x: 0.3, y: 1 },
  { x: 0.78, y: 0.4 },
  { x: 0.55, y: 0.4 },
  { x: 0.8, y: 0 },
];

/** A sun rising over the horizon: a half disc crowned with rays. */
function risingSun(): Point[] {
  const rays = Array.from({ length: 19 }, (_, index) => {
    const angle = Math.PI + (index * Math.PI) / 18;
    const radius = index % 2 === 0 ? 0.48 : 0.3;
    return { x: 0.5 + Math.cos(angle) * radius, y: 0.72 + Math.sin(angle) * radius * 1.4 };
  });
  return [{ x: 0, y: 0.72 }, ...rays, { x: 1, y: 0.72 }, { x: 1, y: 0.82 }, { x: 0, y: 0.82 }];
}

export const SCHOOL_EMBLEMS: Readonly<Partial<Record<SchoolId, EmblemShape>>> = {
  pyre: (box) => outlineIn(box, FLAME),
  rime: (box) => polygonIn(box, snowflake()),
  tempest: (box) => polygonIn(box, BOLT),
  dawn: (box) => polygonIn(box, risingSun()),
};
