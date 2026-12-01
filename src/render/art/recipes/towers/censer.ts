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
 * Censer (Pyre, Artillery): a thurible hanging from a gallows of wrought iron, its pierced bowl
 * glowing with embers; it sways on its chain (GDD §11). Levels add a second crossbeam.
 */
const PIVOT = { x: 48, y: 30 };
const BOWL = { x: 48, y: 62 };

function frame(ctx: Ctx2D, tier: number, metal: Metal): void {
  carve(
    ctx,
    polygon([
      { x: 30, y: PLINTH_TOP },
      { x: 32, y: 26 },
      { x: 35, y: 26 },
      { x: 34, y: PLINTH_TOP },
    ]),
    { ...metal, width: 0.7 },
  );
  carve(
    ctx,
    polygon([
      { x: 30, y: 24 },
      { x: 66, y: 24 },
      { x: 66, y: 28 },
      { x: 30, y: 28 },
    ]),
    { ...metal, width: 0.7 },
  );
  line(
    ctx,
    segments([
      { x: 34, y: 40 },
      { x: 44, y: 28 },
    ]),
    { ...metal, width: 0.8 },
  );
  if (tier >= 3)
    line(
      ctx,
      segments([
        { x: 33, y: 70 },
        { x: 40, y: 70 },
      ]),
      { ...metal, width: 0.8 },
    );
}

function thurible(ctx: Ctx2D, _look: TowerLook, metal: Metal): void {
  line(ctx, segments([PIVOT, { x: 48, y: 52 }]), { ...metal, width: 0.6 });
  carve(
    ctx,
    polygon([
      { x: 42, y: 56 },
      { x: 48, y: 50 },
      { x: 54, y: 56 },
    ]),
    { ...metal, width: 0.6 },
  );
  const bowl = new Path2D();
  bowl.ellipse(BOWL.x, BOWL.y - 4, 8, 9, 0, 0, Math.PI);
  bowl.closePath();
  carve(ctx, bowl, metal);
  for (const dx of [-4, 0, 4]) {
    glaze(ctx, ellipsePath({ x: BOWL.x + dx, y: BOWL.y, rx: 1, ry: 1.4 }), {
      metal,
      color: SCHOOL_COLORS.pyre,
      alpha: 0.9,
    });
  }
}

export default defineTowerVisual({
  id: 'tower/censer',
  school: 'pyre',
  lights: () => [
    {
      center: { x: 48, y: 56 },
      glowRadius: 16,
      flame: { base: { x: 48, y: 57 }, height: 8 },
      swings: true,
    },
  ],
  swing: () => ({ pivot: PIVOT, paint: thurible }),
  paintBody(ctx, look, metal) {
    frame(ctx, ornamentTier(look.stage), metal);
  },
});
