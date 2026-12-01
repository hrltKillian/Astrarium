import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  defineTowerVisual,
  ellipsePath,
  glaze,
  ornamentTier,
  PLINTH_TOP,
  polygon,
  type TowerLook,
} from './statueKit';

/**
 * Thunderbird (Tempest, Shooter): a bird of the Captive Thunder perched on a pillar, wings
 * half-spread, its zigzag feathers like caught lightning. Levels spread the wings wider.
 */
const EYE = { x: 55, y: 39 };

function wing(side: -1 | 1, look: TowerLook): Path2D {
  const reach = 18 + 3 * ornamentTier(look.stage);
  const x = (dx: number) => 48 + side * dx;
  return polygon([
    { x: x(4), y: 50 },
    { x: x(reach), y: 30 },
    { x: x(reach - 4), y: 40 },
    { x: x(reach + 1), y: 42 },
    { x: x(reach - 6), y: 50 },
    { x: x(reach - 2), y: 54 },
    { x: x(8), y: 58 },
  ]);
}

export default defineTowerVisual({
  id: 'tower/thunderbird',
  school: 'tempest',
  lights: () => [{ center: { x: 49, y: 30 }, glowRadius: 13 }],
  paintBody(ctx, look, metal) {
    carve(
      ctx,
      polygon([
        { x: 43, y: PLINTH_TOP },
        { x: 44, y: 66 },
        { x: 52, y: 66 },
        { x: 53, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(ctx, wing(-1, look), { ...metal, width: 0.7 });
    carve(ctx, wing(1, look), { ...metal, width: 0.7 });
    carve(ctx, ellipsePath({ x: 48, y: 54, rx: 8, ry: 11 }), metal);
    carve(ctx, ellipsePath({ x: 52, y: 40, rx: 5.5, ry: 5 }), { ...metal, width: 0.8 });
    carve(
      ctx,
      polygon([
        { x: 57, y: 38 },
        { x: 64, y: 41 },
        { x: 57, y: 43 },
      ]),
      { ...metal, width: 0.6 },
    );
    carve(
      ctx,
      polygon([
        { x: 49, y: 36 },
        { x: 46, y: 26 },
        { x: 52, y: 34 },
      ]),
      { ...metal, width: 0.6 },
    );
    glaze(ctx, ellipsePath({ ...EYE, rx: 1.4, ry: 1.4 }), {
      metal,
      color: SCHOOL_COLORS.tempest,
      alpha: 0.9,
    });
  },
});
