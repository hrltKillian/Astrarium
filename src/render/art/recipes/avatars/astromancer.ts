import { PALETTE, toCssHex } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { ellipsePath, engrave, fillPath, glow, rectPath, shadeVolume, sparkle } from '../../artKit';
import { TAU } from '../../geometry';
import { defineVisual, type Ctx2D, type VisualRecipe } from '../../visual';

/**
 * The Astromancer (GDD §4.7), drawn facing left like the Hollow: a pointed cowl, a robe
 * engraved with a small constellation, and an astrolabe staff whose star is its light.
 */
export interface AvatarVisual extends VisualRecipe<null> {
  /** Light at the top of the staff, in recipe coordinates. */
  readonly light: Point;
}

const FRAME = { width: 48, height: 76, anchorX: 24, anchorY: 70 };
const STAFF = { x: 11, top: 14, bottom: 69 };
const CONSTELLATION: readonly Point[] = [
  { x: 21, y: 42 },
  { x: 27, y: 47 },
  { x: 23, y: 55 },
  { x: 30, y: 61 },
];
const GOLD = { color: PALETTE.gold, width: 1 };

function robePath(): Path2D {
  const path = new Path2D();
  path.moveTo(19, 29);
  path.lineTo(29, 29);
  path.quadraticCurveTo(33, 48, 37, 67);
  path.quadraticCurveTo(24, 71, 12, 67);
  path.quadraticCurveTo(15, 48, 19, 29);
  path.closePath();
  return path;
}

/** Pointed cowl, its tip falling backwards (to the right). */
function cowlPath(): Path2D {
  const path = new Path2D();
  path.moveTo(16, 31);
  path.quadraticCurveTo(13, 15, 24, 12);
  path.quadraticCurveTo(29, 9, 33, 3);
  path.quadraticCurveTo(33, 16, 32, 31);
  path.closePath();
  return path;
}

function paintFigure(ctx: Ctx2D): void {
  fillPath(ctx, ellipsePath({ x: 24, y: 70, rx: 14, ry: 3.5 }), toCssHex(PALETTE.ink, 0.55));
  for (const shape of [robePath(), cowlPath()]) {
    fillPath(ctx, shape, toCssHex(PALETTE.vellum));
    shadeVolume(ctx, shape, {
      lit: rectPath(8, 0, { width: 15, height: FRAME.height }),
      shadow: rectPath(27, 0, { width: 15, height: FRAME.height }),
      metal: PALETTE.gold,
    });
    engrave(ctx, shape, GOLD);
  }
  fillPath(ctx, ellipsePath({ x: 20.5, y: 22, rx: 4, ry: 5 }), toCssHex(PALETTE.ink));
  sparkle(ctx, { x: 20, y: 15.5, size: 2.2, color: PALETTE.gold });
}

function paintConstellation(ctx: Ctx2D): void {
  const line = new Path2D();
  CONSTELLATION.forEach((star, index) => {
    if (index === 0) line.moveTo(star.x, star.y);
    else line.lineTo(star.x, star.y);
  });
  engrave(ctx, line, { color: PALETTE.gold, width: 0.5, alpha: 0.8 });
  for (const star of CONSTELLATION) sparkle(ctx, { ...star, size: 1.8, color: PALETTE.starlight });
}

function paintStaff(ctx: Ctx2D): void {
  const shaft = new Path2D();
  shaft.moveTo(STAFF.x, STAFF.bottom);
  shaft.lineTo(STAFF.x, STAFF.top + 5);
  engrave(ctx, shaft, { color: PALETTE.gold, width: 1.6 });
  const ring = new Path2D();
  ring.arc(STAFF.x, STAFF.top, 5, 0, TAU);
  engrave(ctx, ring, { color: PALETTE.gold, width: 0.9 });
  const sleeve = new Path2D();
  sleeve.moveTo(19, 33);
  sleeve.quadraticCurveTo(14, 37, STAFF.x + 1.5, 41);
  engrave(ctx, sleeve, { color: PALETTE.vellum, width: 4 });
  glow(ctx, { x: STAFF.x, y: STAFF.top, radius: 9, color: PALETTE.starlight, intensity: 0.5 });
  sparkle(ctx, { x: STAFF.x, y: STAFF.top, size: 4, color: PALETTE.starlight });
}

const astromancer: AvatarVisual = {
  ...defineVisual<null>({
    id: 'avatar/astromancer',
    frame: FRAME,
    draw(ctx) {
      paintFigure(ctx);
      paintConstellation(ctx);
      paintStaff(ctx);
    },
  }),
  light: { x: STAFF.x, y: STAFF.top },
};

export default astromancer;
