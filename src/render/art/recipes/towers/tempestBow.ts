import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  defineTowerVisual,
  glaze,
  line,
  ornamentTier,
  PLINTH_TOP,
  polygon,
  segments,
} from './statueKit';

/**
 * Tempest Bow (Tempest, Shooter): a great bow standing on a column, drawn, an arrow of
 * lightning nocked and aimed high. Levels lengthen the bow's limbs.
 */
const TIP = { x: 66, y: 22 };

export default defineTowerVisual({
  id: 'tower/tempest_bow',
  school: 'tempest',
  lights: () => [{ center: TIP, glowRadius: 13 }],
  paintBody(ctx, look, metal) {
    const reach = 2 * ornamentTier(look.stage);
    carve(
      ctx,
      polygon([
        { x: 44, y: PLINTH_TOP },
        { x: 45, y: 74 },
        { x: 51, y: 74 },
        { x: 52, y: PLINTH_TOP },
      ]),
      metal,
    );
    const bow = new Path2D();
    bow.moveTo(30 - reach, 34 - reach);
    bow.bezierCurveTo(48, 40, 52, 58, 52 + reach, 82 + reach);
    line(ctx, bow, { ...metal, width: 2.2 });
    line(
      ctx,
      segments([
        { x: 30 - reach, y: 34 - reach },
        { x: 40, y: 64 },
        { x: 40, y: 64 },
        { x: 52 + reach, y: 82 + reach },
      ]),
      { ...metal, width: 0.4 },
    );
    line(
      ctx,
      segments([
        { x: 40, y: 64 },
        { x: 62, y: 28 },
      ]),
      { ...metal, width: 1 },
    );
    glaze(
      ctx,
      polygon([
        { x: 60, y: 28 },
        { x: TIP.x, y: TIP.y },
        { x: 64, y: 31 },
      ]),
      { metal, color: SCHOOL_COLORS.tempest, alpha: 0.7 },
    );
  },
});
