import { PALETTE, toCssHex } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { engrave, fillPath, rectPath, shadeVolume } from '../../artKit';
import { closedPath } from '../../geometry';
import { TOWER_FRAME } from '../../towerFrame';
import type { Metal } from '../../towerRank';
import type { Ctx2D } from '../../visual';

/**
 * Shared hand of the tower statues (GDD §11): every part is vellum, hatched light on the left and
 * ink on the right, then engraved in the rank's metal. A recipe only gives shapes.
 */
export { ellipsePath, sparkle } from '../../artKit';
export { defineTowerVisual, ornamentTier, PLINTH_TOP, type TowerLook } from '../../towerFrame';
export type { Metal } from '../../towerRank';
export type { Ctx2D } from '../../visual';

/** Lit and shadowed halves of the frame, built at draw time (paths need a canvas context). */
function lightSide(): Path2D {
  return rectPath(0, 0, { width: TOWER_FRAME.anchorX - 4, height: TOWER_FRAME.height });
}

function shadowSide(): Path2D {
  return rectPath(TOWER_FRAME.anchorX + 6, 0, {
    width: TOWER_FRAME.width,
    height: TOWER_FRAME.height,
  });
}

/** The rank's metal, and a stroke width when it differs from the default. */
type Stroke = Metal & { width?: number };

/** A solid part: filled, shaded by the light from the left, engraved. */
export function carve(ctx: Ctx2D, path: Path2D, stroke: Stroke): void {
  fillPath(ctx, path, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, path, { lit: lightSide(), shadow: shadowSide(), metal: stroke.color });
  engrave(ctx, path, { width: 0.9, ...stroke });
}

/** A line only: rods, strings, chains, folds. */
export function line(ctx: Ctx2D, path: Path2D, stroke: Stroke): void {
  engrave(ctx, path, { width: 0.8, ...stroke });
}

/** Glass or magic: a translucent fill of a colour, engraved. */
export function glaze(
  ctx: Ctx2D,
  path: Path2D,
  style: { metal: Metal; color: number; alpha: number },
): void {
  fillPath(ctx, path, toCssHex(style.color, style.alpha));
  engrave(ctx, path, { ...style.metal, width: 0.7 });
}

export function polygon(points: readonly Point[]): Path2D {
  return closedPath(points);
}

/** Straight segments, each from one point to the next pair: [a, b, c, d] draws a–b and c–d. */
export function segments(points: readonly Point[]): Path2D {
  const path = new Path2D();
  for (let index = 0; index + 1 < points.length; index += 2) {
    const from = points[index];
    const to = points[index + 1];
    if (!from || !to) continue;
    path.moveTo(from.x, from.y);
    path.lineTo(to.x, to.y);
  }
  return path;
}

/** A star of `points` branches, alternating two radii: crystals, sparks, emblems. */
export function starPolygon(
  center: Point,
  radii: { outer: number; inner: number },
  points: number,
): Path2D {
  const corners = Array.from({ length: points * 2 }, (_, index) => {
    const angle = (index * Math.PI) / points - Math.PI / 2;
    const radius = index % 2 === 0 ? radii.outer : radii.inner;
    return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
  });
  return closedPath(corners);
}
