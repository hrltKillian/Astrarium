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
  PLINTH_TOP,
  polygon,
  segments,
  type TowerLook,
} from './statueKit';

/**
 * Ice Lancer (Rime, Shooter): a knight of the Pale Moon in a closed helm, a long lance of ice
 * raised across the body. Branch B splits the lance's point in three.
 */
const ICE = SCHOOL_COLORS.rime;
const TIP = { x: 70, y: 14 };

function lanceHead(look: TowerLook): Path2D[] {
  const points = look.stage === 'branchB' ? [-5, 0, 5] : [0];
  return points.map((dx) =>
    polygon([
      { x: 63 + dx * 0.3, y: 25 },
      { x: TIP.x + dx, y: TIP.y + Math.abs(dx) },
      { x: 67 + dx * 0.3, y: 28 },
    ]),
  );
}

/** The knight: legs, breastplate, closed helm, its crest once grown. */
function drawKnight(ctx: Ctx2D, tier: number, metal: Metal): void {
  carve(
    ctx,
    polygon([
      { x: 40, y: PLINTH_TOP },
      { x: 43, y: 72 },
      { x: 53, y: 72 },
      { x: 56, y: PLINTH_TOP },
    ]),
    metal,
  );
  carve(
    ctx,
    polygon([
      { x: 38, y: 48 },
      { x: 58, y: 48 },
      { x: 55, y: 74 },
      { x: 41, y: 74 },
    ]),
    metal,
  );
  carve(ctx, ellipsePath({ x: 48, y: 38, rx: 6.5, ry: 8 }), metal);
  line(
    ctx,
    segments([
      { x: 43, y: 38 },
      { x: 53, y: 38 },
    ]),
    { ...metal, width: 0.6 },
  );
  if (tier >= 2)
    carve(
      ctx,
      polygon([
        { x: 46, y: 30 },
        { x: 48, y: 22 },
        { x: 50, y: 30 },
      ]),
      { ...metal, width: 0.5 },
    );
}

export default defineTowerVisual({
  id: 'tower/ice_lancer',
  school: 'rime',
  lights: () => [{ center: TIP, glowRadius: 13 }],
  paintBody(ctx, look, metal) {
    drawKnight(ctx, ornamentTier(look.stage), metal);
    line(
      ctx,
      segments([
        { x: 30, y: 100 },
        { x: 65, y: 26 },
      ]),
      { ...metal, width: 1.5 },
    );
    for (const head of lanceHead(look)) glaze(ctx, head, { metal, color: ICE, alpha: 0.55 });
  },
});
