import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  type Ctx2D,
  defineTowerVisual,
  ellipsePath,
  glaze,
  line,
  type Metal,
  ornamentTier,
  starPolygon,
  type TowerLook,
} from './statueKit';

/**
 * Frost Vigil (Rime starter, Shooter archetype): a slender veiled watcher holding a crystal of
 * the Pale Moon above her head. Levels crown her with frost; branch A grows the crystal into a
 * spire, branch B splits it into three shards.
 */
const ICE = SCHOOL_COLORS.rime;
const CRYSTAL = { x: 48, y: 20 };

function veilPath(): Path2D {
  const path = new Path2D();
  path.moveTo(48, 29);
  path.bezierCurveTo(41, 30, 40, 42, 41, 50);
  path.bezierCurveTo(38, 70, 35, 90, 34, 103);
  path.bezierCurveTo(42, 101, 54, 105, 62, 103);
  path.bezierCurveTo(61, 90, 58, 70, 55, 50);
  path.bezierCurveTo(56, 42, 55, 30, 48, 29);
  path.closePath();
  return path;
}

function armsPath(): Path2D {
  const path = new Path2D();
  path.moveTo(42, 50);
  path.bezierCurveTo(37, 42, 40, 32, 44, 25);
  path.moveTo(54, 50);
  path.bezierCurveTo(59, 42, 56, 32, 52, 25);
  return path;
}

function drawFolds(ctx: Ctx2D, tier: number, metal: Metal): void {
  const folds = new Path2D();
  folds.moveTo(45, 56);
  folds.bezierCurveTo(43, 72, 41, 88, 40, 100);
  folds.moveTo(51, 56);
  folds.bezierCurveTo(53, 74, 55, 88, 56, 100);
  if (tier >= 2) {
    folds.moveTo(48, 60);
    folds.lineTo(48, 101);
  }
  line(ctx, folds, { ...metal, width: 0.45 });
}

/** Frost spikes on the veil once the Vigil has grown. */
function drawFrostCrown(ctx: Ctx2D, tier: number, metal: Metal): void {
  if (tier < 3) return;
  carve(ctx, starPolygon({ x: 48, y: 31 }, { outer: 4.5, inner: 1.8 }, 6), {
    ...metal,
    width: 0.5,
  });
}

function drawCrystal(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const tier = ornamentTier(look.stage);
  const size = 5 + tier;
  if (look.stage === 'branchB') {
    for (const dx of [-9, 0, 9]) {
      const center = { x: CRYSTAL.x + dx, y: CRYSTAL.y + Math.abs(dx) * 0.4 };
      glaze(ctx, starPolygon(center, { outer: 5, inner: 2 }, 6), { metal, color: ICE, alpha: 0.5 });
    }
    return;
  }
  const outer = look.stage === 'branchA' ? 11 : size;
  glaze(ctx, starPolygon(CRYSTAL, { outer, inner: outer * 0.38 }, 6), {
    metal,
    color: ICE,
    alpha: 0.45,
  });
}

export default defineTowerVisual({
  id: 'tower/frost_vigil',
  school: 'rime',
  lights: (look) => [
    {
      center: CRYSTAL,
      glowRadius: look.stage === 'branchA' ? 22 : 14 + 2 * ornamentTier(look.stage),
    },
  ],
  paintBody(ctx, look, metal) {
    const tier = ornamentTier(look.stage);
    carve(ctx, veilPath(), metal);
    drawFolds(ctx, tier, metal);
    carve(ctx, ellipsePath({ x: 48, y: 37, rx: 4.5, ry: 5 }), { ...metal, width: 0.7 });
    line(ctx, armsPath(), { ...metal, width: 1.6 });
    drawFrostCrown(ctx, tier, metal);
    drawCrystal(ctx, look, metal);
  },
});
