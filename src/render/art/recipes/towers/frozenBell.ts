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
  segments,
} from './statueKit';

/**
 * Frozen Bell (Rime, Pulse): a bell of rimed bronze hanging in a narrow belfry; it sways a
 * little, and its toll freezes. Levels add frost to the belfry's roof.
 */
const PIVOT = { x: 48, y: 34 };

function bellPath(): Path2D {
  const path = new Path2D();
  path.moveTo(41, 64);
  path.bezierCurveTo(42, 52, 42, 40, 48, 38);
  path.bezierCurveTo(54, 40, 54, 52, 55, 64);
  path.quadraticCurveTo(48, 67, 41, 64);
  path.closePath();
  return path;
}

export default defineTowerVisual({
  id: 'tower/frozen_bell',
  school: 'rime',
  lights: () => [{ center: { x: 48, y: 62 }, glowRadius: 14, swings: true }],
  swing: () => ({
    pivot: PIVOT,
    paint: (ctx, _look, metal) => {
      line(ctx, segments([PIVOT, { x: 48, y: 38 }]), metal);
      carve(ctx, bellPath(), metal);
      glaze(ctx, ellipsePath({ x: 48, y: 64, rx: 2.2, ry: 2.2 }), {
        metal,
        color: SCHOOL_COLORS.rime,
        alpha: 0.8,
      });
    },
  }),
  paintBody(ctx, look, metal) {
    for (const x of [32, 62]) {
      carve(
        ctx,
        polygon([
          { x, y: PLINTH_TOP },
          { x, y: 30 },
          { x: x + 3, y: 30 },
          { x: x + 3, y: PLINTH_TOP },
        ]),
        metal,
      );
    }
    carve(
      ctx,
      polygon([
        { x: 28, y: 32 },
        { x: 48, y: 18 },
        { x: 68, y: 32 },
      ]),
      metal,
    );
    if (ornamentTier(look.stage) >= 2) {
      line(
        ctx,
        segments([
          { x: 36, y: 30 },
          { x: 36, y: 34 },
          { x: 44, y: 24 },
          { x: 44, y: 29 },
          { x: 56, y: 26 },
          { x: 56, y: 31 },
        ]),
        { ...metal, width: 0.6 },
      );
    }
  },
});
