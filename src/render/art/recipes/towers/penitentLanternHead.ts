import { PALETTE, SCHOOL_COLORS, toCssHex } from '@/core/tokens';
import { engrave, ellipsePath, fillPath, glow, rectPath, shadeVolume, sparkle } from '../../artKit';
import { closedPath, type Point } from '../../geometry';
import { drawEmbers, drawFlame, drawSunburst } from '../../motifs';
import { ornamentTier, type TowerLook, type TowerStage } from '../../towerFrame';
import type { Ctx2D } from '../../visual';

/** The staff head changes with the upgrade path: lantern (levels 1-3), Sacred Pyre (A) or Monstrance (B). */
const FIRE = SCHOOL_COLORS.pyre;
const STAFF_TOP = { x: 34, y: 23 };
const LANTERN_X = 22;
const LANTERN_TOP = 25;

function drawHook(ctx: Ctx2D, metal: number): void {
  const hook = new Path2D();
  hook.moveTo(STAFF_TOP.x, STAFF_TOP.y);
  hook.bezierCurveTo(34, 14, 23, 12, LANTERN_X, 19);
  hook.lineTo(LANTERN_X, LANTERN_TOP);
  engrave(ctx, hook, { color: metal, width: 1.1 });
}

function drawLanternCage(ctx: Ctx2D, scale: number, metal: number): number {
  const x = LANTERN_X;
  const bodyTop = LANTERN_TOP + 3 * scale;
  const bodyBottom = bodyTop + 12 * scale;
  const cap = closedPath([
    { x: x - 5 * scale, y: bodyTop },
    { x, y: LANTERN_TOP },
    { x: x + 5 * scale, y: bodyTop },
  ]);
  const glass = closedPath([
    { x: x - 4.5 * scale, y: bodyTop },
    { x: x + 4.5 * scale, y: bodyTop },
    { x: x + 5 * scale, y: bodyBottom },
    { x: x - 5 * scale, y: bodyBottom },
  ]);
  const base = closedPath([
    { x: x - 5.5 * scale, y: bodyBottom },
    { x: x + 5.5 * scale, y: bodyBottom },
    { x: x + 3.5 * scale, y: bodyBottom + 2.5 * scale },
    { x: x - 3.5 * scale, y: bodyBottom + 2.5 * scale },
  ]);
  fillPath(ctx, glass, toCssHex(FIRE, 0.18));
  drawFlame(ctx, {
    x,
    baseY: bodyBottom - 1.5 * scale,
    width: 2.6 * scale,
    height: 8.5 * scale,
    color: FIRE,
  });
  const bars = new Path2D();
  for (const offset of [-1.6, 1.6]) {
    bars.moveTo(x + offset * scale, bodyTop);
    bars.lineTo(x + offset * scale * 1.1, bodyBottom);
  }
  for (const part of [cap, base]) fillPath(ctx, part, toCssHex(PALETTE.vellum));
  for (const part of [glass, cap, base, bars]) engrave(ctx, part, { color: metal, width: 0.7 });
  return bodyTop + 6 * scale;
}

function drawHangingLantern(ctx: Ctx2D, look: TowerLook, metal: number): void {
  const tier = ornamentTier(look.stage);
  const scale = 0.85 + 0.15 * tier;
  drawHook(ctx, metal);
  const heartY = drawLanternCage(ctx, scale, metal);
  glow(ctx, { x: LANTERN_X, y: heartY, radius: 12 + 5 * tier, color: FIRE, intensity: 0.5 });
  if (tier >= 3) {
    const center = { x: LANTERN_X, y: heartY };
    drawEmbers(ctx, { center, radius: 16, count: 6, seed: look.seed, color: FIRE });
  }
}

/** Branch A: a brazier crown whose fire spreads burns (area of effect). */
function drawPyreCrown(ctx: Ctx2D, look: TowerLook, metal: number): void {
  const { x, y } = STAFF_TOP;
  drawFlame(ctx, { x: x - 4.5, baseY: y, width: 3.2, height: 13, color: FIRE, lean: -2.5 });
  drawFlame(ctx, { x: x + 4.5, baseY: y, width: 3.2, height: 15, color: FIRE, lean: 2.5 });
  drawFlame(ctx, { x, baseY: y + 1, width: 5, height: 23, color: FIRE });
  const bowl = new Path2D();
  bowl.ellipse(x, y, 9, 5.5, 0, 0, Math.PI);
  bowl.closePath();
  fillPath(ctx, bowl, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, bowl, {
    lit: rectPath(x - 10, y - 2, { width: 7, height: 10 }),
    shadow: rectPath(x + 2, y - 2, { width: 12, height: 10 }),
    metal,
  });
  const supports = new Path2D();
  for (const from of [x - 5, x, x + 5]) {
    supports.moveTo(from, y + 4);
    supports.lineTo(x, y + 9);
  }
  for (const part of [bowl, supports, ellipsePath({ x, y, rx: 9, ry: 1.8 })]) {
    engrave(ctx, part, { color: metal, width: 0.8 });
  }
  drawEmbers(ctx, { center: { x, y: y - 16 }, radius: 14, count: 9, seed: look.seed, color: FIRE });
}

/** Branch B: a monstrance that focuses the fragment into a far-reaching beam. */
function drawMonstrance(ctx: Ctx2D, metal: number): void {
  const center = { x: STAFF_TOP.x, y: 16 };
  glow(ctx, { ...center, radius: 34, color: PALETTE.starlight, intensity: 0.3 });
  drawSunburst(ctx, { center, inner: 6.5, outer: 17, rays: 16, color: metal });
  const disc = ellipsePath({ ...center, rx: 5.5, ry: 5.5 });
  const light = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 5.5);
  light.addColorStop(0, toCssHex(PALETTE.starlight));
  light.addColorStop(1, toCssHex(FIRE, 0.9));
  fillPath(ctx, disc, light);
  const knot = ellipsePath({ x: STAFF_TOP.x, y: 24.5, rx: 2.2, ry: 2.2 });
  fillPath(ctx, knot, toCssHex(PALETTE.vellum));
  for (const part of [disc, ellipsePath({ ...center, rx: 6.6, ry: 6.6 }), knot]) {
    engrave(ctx, part, { color: metal, width: 0.9 });
  }
  sparkle(ctx, { ...center, size: 3.2, color: PALETTE.starlight });
  glow(ctx, { ...center, radius: 14, color: FIRE, intensity: 0.55 });
}

type HeadKind = 'lantern' | 'pyreCrown' | 'monstrance';

function headKind(stage: TowerStage): HeadKind {
  if (stage === 'branchA') return 'pyreCrown';
  if (stage === 'branchB') return 'monstrance';
  return 'lantern';
}

/** Where the fragment's light comes from, so the body can be lit by it. */
const HEAD_LIGHT: Readonly<Record<HeadKind, Point>> = {
  lantern: { x: LANTERN_X, y: 35 },
  pyreCrown: { x: STAFF_TOP.x, y: 12 },
  monstrance: { x: STAFF_TOP.x, y: 16 },
};

export function headLight(stage: TowerStage): Point {
  return HEAD_LIGHT[headKind(stage)];
}

export function paintStaffHead(ctx: Ctx2D, look: TowerLook, metal: number): void {
  const kind = headKind(look.stage);
  if (kind === 'pyreCrown') drawPyreCrown(ctx, look, metal);
  else if (kind === 'monstrance') drawMonstrance(ctx, metal);
  else drawHangingLantern(ctx, look, metal);
}
