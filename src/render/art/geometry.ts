export const TAU = Math.PI * 2;

export interface Point {
  x: number;
  y: number;
}

/** Point at `radius` and `angle` (radians, canvas orientation: y down) around a centre. */
export function polar(center: Point, radius: number, angle: number): Point {
  return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
}

/** Builds a closed path through the given points. */
export function closedPath(points: readonly Point[]): Path2D {
  const path = new Path2D();
  points.forEach((point, index) => {
    if (index === 0) path.moveTo(point.x, point.y);
    else path.lineTo(point.x, point.y);
  });
  path.closePath();
  return path;
}
