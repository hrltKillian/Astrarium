import { PALETTE, toCssHex } from '@/core/tokens';
import {
  engrave,
  ellipsePath,
  fillPath,
  glow,
  rectPath,
  shadeVolume,
  sparkle,
  type VolumeShading,
} from '../../artKit';
import type { Point } from '@/core/vec2';
import { drawSunburst } from '../../motifs';
import { defineTowerVisual, ornamentTier, PLINTH_TOP, type TowerLook } from '../../towerFrame';
import type { Metal } from '../../towerRank';
import type { Ctx2D } from '../../visual';
import { headLights, headSwing, paintStaffHead } from './penitentLanternHead';
import { FIRE, LANTERN_SCHOOL, STAFF_FOOT_X, STAFF_TOP } from './penitentLanternShape';

/**
 * Penitent Lantern (Pyre starter, Shooter archetype): a hooded penitent holding a staff
 * whose head carries a fragment of the Drowned Sun.
 */
const HEM_Y = 103;
/** Lit and shadowed sides of the figure, built at draw time (paths cannot exist outside a canvas context). */
function bodyShading(metal: Metal): VolumeShading {
  return {
    lit: rectPath(28, 20, { width: 17, height: 90 }),
    shadow: rectPath(59, 20, { width: 30, height: 90 }),
    metal: metal.color,
  };
}

/** Wavy hem from left to right; `lift` raises it (used for the embroidered trim). */
function appendHem(path: Path2D, lift: number): void {
  const y = HEM_Y - lift;
  path.bezierCurveTo(40, y - 3, 46, y + 2, 54, y - 1);
  path.bezierCurveTo(62, y + 2, 70, y - 3, 78, y);
}

function robePath(): Path2D {
  const path = new Path2D();
  path.moveTo(54, 24);
  path.bezierCurveTo(44, 24, 40, 34, 41, 44);
  path.bezierCurveTo(36, 62, 33, 86, 30, HEM_Y);
  appendHem(path, 0);
  path.bezierCurveTo(75, 86, 72, 62, 67, 44);
  path.bezierCurveTo(68, 34, 64, 24, 54, 24);
  path.closePath();
  return path;
}

function foldsPath(): Path2D {
  const path = new Path2D();
  path.moveTo(47, 50);
  path.bezierCurveTo(44, 66, 42, 84, 41, 100);
  path.moveTo(59, 52);
  path.bezierCurveTo(61, 70, 62, 86, 63, 101);
  path.moveTo(53, 62);
  path.bezierCurveTo(53, 76, 54, 88, 54, 101);
  return path;
}

/** Warm light cast by the fragment onto the cloth facing it. */
function spillLight(ctx: Ctx2D, cloth: Path2D, look: TowerLook): void {
  const light = headLights(look)[0];
  if (!light) return;
  ctx.save();
  ctx.clip(cloth);
  glow(ctx, { ...light.center, radius: 46, color: FIRE, intensity: 0.28 });
  ctx.restore();
}

function drawMantle(ctx: Ctx2D, metal: Metal): void {
  const mantle = new Path2D();
  mantle.moveTo(41, 44);
  mantle.lineTo(43, 55);
  const teeth: readonly Point[] = [
    { x: 47, y: 52 },
    { x: 50, y: 56 },
    { x: 54, y: 52 },
    { x: 58, y: 56 },
    { x: 61, y: 52 },
    { x: 65, y: 55 },
  ];
  for (const tooth of teeth) mantle.lineTo(tooth.x, tooth.y);
  mantle.lineTo(67, 44);
  mantle.bezierCurveTo(62, 40, 46, 40, 41, 44);
  fillPath(ctx, mantle, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, mantle, bodyShading(metal));
  engrave(ctx, mantle, { ...metal, width: 0.8 });
}

function drawOrnaments(ctx: Ctx2D, tier: number, metal: Metal): void {
  if (tier >= 2) {
    const trim = new Path2D();
    trim.moveTo(31, HEM_Y - 3);
    appendHem(trim, 3);
    engrave(ctx, trim, { ...metal, width: 0.6 });
  }
  if (tier >= 3) {
    drawSunburst(ctx, { center: { x: 55, y: 64 }, inner: 2.6, outer: 6, rays: 8, ...metal });
  }
  if (tier >= 4) drawMantle(ctx, metal);
}

function paintRobe(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const robe = robePath();
  const cloth = ctx.createLinearGradient(32, 0, 78, 0);
  cloth.addColorStop(0, toCssHex(PALETTE.vellum));
  cloth.addColorStop(1, toCssHex(PALETTE.night));
  fillPath(ctx, robe, cloth);
  shadeVolume(ctx, robe, bodyShading(metal));
  spillLight(ctx, robe, look);
  engrave(ctx, foldsPath(), { ...metal, width: 0.5, alpha: 0.55 });
  engrave(ctx, robe, { ...metal, width: 1 });
  drawOrnaments(ctx, ornamentTier(look.stage), metal);
}

/** The face stays hidden: only the god fragment glimmers inside the hood. */
function paintHood(ctx: Ctx2D, metal: Metal): void {
  const face = { x: 52, y: 37 };
  fillPath(ctx, ellipsePath({ ...face, rx: 6.5, ry: 8.5 }), toCssHex(PALETTE.ink));
  engrave(ctx, ellipsePath({ ...face, rx: 7.3, ry: 9.3 }), { ...metal, width: 0.8 });
  sparkle(ctx, { x: face.x, y: face.y + 1, size: 2.2, color: FIRE });
  glow(ctx, { x: face.x, y: face.y + 1, radius: 7, color: FIRE, intensity: 0.45 });
}

function paintStaff(ctx: Ctx2D, metal: Metal): void {
  const staff = new Path2D();
  staff.moveTo(STAFF_FOOT_X, PLINTH_TOP);
  staff.lineTo(STAFF_TOP.x, STAFF_TOP.y);
  engrave(ctx, staff, { ...metal, width: 1.5 });
}

/** Wide penitent sleeve hanging below the forearm; painted last so the hand grips the staff. */
function paintArm(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const sleeve = new Path2D();
  sleeve.moveTo(44, 46);
  sleeve.bezierCurveTo(39, 50, 35, 55, 32.5, 60.5);
  sleeve.lineTo(35.5, 64.5);
  sleeve.bezierCurveTo(36, 68, 37, 72, 39.5, 76);
  sleeve.bezierCurveTo(42, 71, 44, 64, 47.5, 57);
  sleeve.closePath();
  fillPath(ctx, sleeve, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, sleeve, bodyShading(metal));
  spillLight(ctx, sleeve, look);
  const fold = new Path2D();
  fold.moveTo(39, 58);
  fold.bezierCurveTo(38.5, 63, 38.5, 68, 39.5, 73);
  engrave(ctx, fold, { ...metal, width: 0.45, alpha: 0.6 });
  engrave(ctx, sleeve, { ...metal, width: 0.8 });
  const hand = ellipsePath({ x: 33, y: 63, rx: 2.3, ry: 2.3 });
  fillPath(ctx, hand, toCssHex(PALETTE.vellum));
  engrave(ctx, hand, { ...metal, width: 0.7 });
}

const penitentLantern = defineTowerVisual({
  id: 'tower/penitent_lantern',
  school: LANTERN_SCHOOL,
  lights: headLights,
  swing: headSwing,
  paintBody(ctx, look, metal) {
    paintRobe(ctx, look, metal);
    paintHood(ctx, metal);
    paintStaff(ctx, metal);
    paintStaffHead(ctx, look, metal);
    paintArm(ctx, look, metal);
  },
});

export default penitentLantern;
