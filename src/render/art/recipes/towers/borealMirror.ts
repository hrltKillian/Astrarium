import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  defineTowerVisual,
  ellipsePath,
  glaze,
  line,
  ornamentTier,
  PLINTH_TOP,
  polygon,
} from './statueKit';

/**
 * Boreal Mirror (Rime, Support): a tall oval mirror on a stand, an aurora rippling in its
 * glass; it echoes the shots of the towers around it. Levels add ribbons of aurora.
 */
const GLASS = { x: 48, y: 44 };

export default defineTowerVisual({
  id: 'tower/boreal_mirror',
  school: 'rime',
  lights: () => [{ center: GLASS, glowRadius: 18 }],
  paintBody(ctx, look, metal) {
    carve(
      ctx,
      polygon([
        { x: 45, y: PLINTH_TOP },
        { x: 46, y: 70 },
        { x: 50, y: 70 },
        { x: 51, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(
      ctx,
      polygon([
        { x: 38, y: PLINTH_TOP },
        { x: 48, y: 94 },
        { x: 58, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(ctx, ellipsePath({ ...GLASS, rx: 15, ry: 24 }), metal);
    glaze(ctx, ellipsePath({ ...GLASS, rx: 12, ry: 21 }), {
      metal,
      color: SCHOOL_COLORS.rime,
      alpha: 0.25,
    });
    const ribbons = new Path2D();
    for (let index = 0; index < 1 + ornamentTier(look.stage); index++) {
      const y = 32 + index * 7;
      ribbons.moveTo(38, y + 4);
      ribbons.bezierCurveTo(43, y - 2, 52, y + 6, 58, y);
    }
    line(ctx, ribbons, { ...metal, width: 0.5 });
  },
});
