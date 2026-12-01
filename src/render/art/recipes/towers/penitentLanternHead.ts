import { PALETTE, toCssHex } from '@/core/tokens';
import { engrave, ellipsePath, fillPath, rectPath, shadeVolume, sparkle } from '../../artKit';
import type { Point } from '@/core/vec2';
import { closedPath } from '../../geometry';
import { drawEmbers, drawSunburst } from '../../motifs';
import {
  ornamentTier,
  type TowerLight,
  type TowerLook,
  type TowerStage,
  type TowerSwing,
} from '../../towerFrame';
import type { Metal } from '../../towerRank';
import type { Ctx2D } from '../../visual';
import { FIRE, STAFF_TOP } from './penitentLanternShape';

/**
 * The staff head changes with the upgrade path: lantern (levels 1-3), Sacred Pyre (A) or Monstrance (B).
 * Flames and glows are not painted here: they are animated lights (see `headLights`).
 */
const LANTERN_X = 22;
const LANTERN_TOP = 25;
const MONSTRANCE_CENTER = { x: STAFF_TOP.x, y: 16 };
const PYRE_FLAMES: readonly NonNullable<TowerLight['flame']>[] = [
  { base: { x: STAFF_TOP.x, y: STAFF_TOP.y + 1 }, height: 23 },
  { base: { x: STAFF_TOP.x - 4.5, y: STAFF_TOP.y }, height: 13, lean: -2.5 },
  { base: { x: STAFF_TOP.x + 4.5, y: STAFF_TOP.y }, height: 15, lean: 2.5 },
];

interface LanternGeometry {
  scale: number;
  bodyTop: number;
  bodyBottom: number;
  flameBase: Point;
  flameHeight: number;
}

/** Single source for the lantern's proportions, used to paint the cage and to place its flame. */
function lanternGeometry(stage: TowerStage): LanternGeometry {
  const scale = 0.85 + 0.15 * ornamentTier(stage);
  const bodyTop = LANTERN_TOP + 3 * scale;
  const bodyBottom = bodyTop + 12 * scale;
  return {
    scale,
    bodyTop,
    bodyBottom,
    flameBase: { x: LANTERN_X, y: bodyBottom - 1.5 * scale },
    flameHeight: 8.5 * scale,
  };
}

/** Where the lantern hangs from: the end of the hook, the pivot of its sway. */
const HOOK_END = { x: LANTERN_X, y: 19 };

function drawHook(ctx: Ctx2D, metal: Metal): void {
  const hook = new Path2D();
  hook.moveTo(STAFF_TOP.x, STAFF_TOP.y);
  hook.bezierCurveTo(34, 14, 23, 12, HOOK_END.x, HOOK_END.y);
  engrave(ctx, hook, { ...metal, width: 1.1 });
}

function drawChain(ctx: Ctx2D, metal: Metal): void {
  const chain = new Path2D();
  chain.moveTo(HOOK_END.x, HOOK_END.y);
  chain.lineTo(LANTERN_X, LANTERN_TOP);
  engrave(ctx, chain, { ...metal, width: 1.1 });
}

function drawLanternCage(ctx: Ctx2D, lantern: LanternGeometry, metal: Metal): void {
  const { scale, bodyTop, bodyBottom } = lantern;
  const x = LANTERN_X;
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
  const bars = new Path2D();
  for (const offset of [-1.6, 1.6]) {
    bars.moveTo(x + offset * scale, bodyTop);
    bars.lineTo(x + offset * scale * 1.1, bodyBottom);
  }
  for (const part of [cap, base]) fillPath(ctx, part, toCssHex(PALETTE.vellum));
  for (const part of [glass, cap, base, bars]) engrave(ctx, part, { ...metal, width: 0.7 });
}

/** The chain and cage, painted apart: they sway from the hook (GDD §11). */
function drawHangingLantern(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const lantern = lanternGeometry(look.stage);
  drawChain(ctx, metal);
  drawLanternCage(ctx, lantern, metal);
  if (ornamentTier(look.stage) >= 3) {
    const center = { x: LANTERN_X, y: lantern.bodyTop + 6 * lantern.scale };
    drawEmbers(ctx, { center, radius: 16, count: 6, seed: look.seed, color: FIRE });
  }
}

/** Branch A: a brazier crown whose fire spreads burns (area of effect). */
function drawPyreCrown(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const { x, y } = STAFF_TOP;
  const bowl = new Path2D();
  bowl.ellipse(x, y, 9, 5.5, 0, 0, Math.PI);
  bowl.closePath();
  fillPath(ctx, bowl, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, bowl, {
    lit: rectPath(x - 10, y - 2, { width: 7, height: 10 }),
    shadow: rectPath(x + 2, y - 2, { width: 12, height: 10 }),
    metal: metal.color,
  });
  const supports = new Path2D();
  for (const from of [x - 5, x, x + 5]) {
    supports.moveTo(from, y + 4);
    supports.lineTo(x, y + 9);
  }
  for (const part of [bowl, supports, ellipsePath({ x, y, rx: 9, ry: 1.8 })]) {
    engrave(ctx, part, { ...metal, width: 0.8 });
  }
  drawEmbers(ctx, { center: { x, y: y - 16 }, radius: 14, count: 9, seed: look.seed, color: FIRE });
}

/** Branch B: a monstrance that focuses the fragment into a far-reaching beam. */
function drawMonstrance(ctx: Ctx2D, metal: Metal): void {
  const center = MONSTRANCE_CENTER;
  drawSunburst(ctx, { center, inner: 6.5, outer: 17, rays: 16, ...metal });
  const disc = ellipsePath({ ...center, rx: 5.5, ry: 5.5 });
  const light = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, 5.5);
  light.addColorStop(0, toCssHex(PALETTE.starlight));
  light.addColorStop(1, toCssHex(FIRE, 0.9));
  fillPath(ctx, disc, light);
  const knot = ellipsePath({ x: STAFF_TOP.x, y: 24.5, rx: 2.2, ry: 2.2 });
  fillPath(ctx, knot, toCssHex(PALETTE.vellum));
  for (const part of [disc, ellipsePath({ ...center, rx: 6.6, ry: 6.6 }), knot]) {
    engrave(ctx, part, { ...metal, width: 0.9 });
  }
  sparkle(ctx, { ...center, size: 3.2, color: PALETTE.starlight });
}

type HeadKind = 'lantern' | 'pyreCrown' | 'monstrance';

function headKind(stage: TowerStage): HeadKind {
  if (stage === 'branchA') return 'pyreCrown';
  if (stage === 'branchB') return 'monstrance';
  return 'lantern';
}

function flameLight(flame: NonNullable<TowerLight['flame']>, glowRadius: number): TowerLight {
  return { center: { x: flame.base.x, y: flame.base.y - flame.height * 0.4 }, glowRadius, flame };
}

const LIGHTS_BY_KIND: Readonly<Record<HeadKind, (look: TowerLook) => readonly TowerLight[]>> = {
  lantern: (look) => {
    const lantern = lanternGeometry(look.stage);
    const flame = { base: lantern.flameBase, height: lantern.flameHeight };
    return [{ ...flameLight(flame, 12 + 5 * ornamentTier(look.stage)), swings: true }];
  },
  pyreCrown: () => PYRE_FLAMES.map((flame, index) => flameLight(flame, index === 0 ? 30 : 10)),
  monstrance: () => [{ center: MONSTRANCE_CENTER, glowRadius: 34 }],
};

export function headLights(look: TowerLook): readonly TowerLight[] {
  return LIGHTS_BY_KIND[headKind(look.stage)](look);
}

export function paintStaffHead(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const kind = headKind(look.stage);
  if (kind === 'pyreCrown') drawPyreCrown(ctx, look, metal);
  else if (kind === 'monstrance') drawMonstrance(ctx, metal);
  else drawHook(ctx, metal);
}

/** The lantern of levels 1 to 3 hangs from its hook and sways; the branches stand still. */
export function headSwing(look: TowerLook): TowerSwing | null {
  if (headKind(look.stage) !== 'lantern') return null;
  return { pivot: HOOK_END, paint: drawHangingLantern };
}
