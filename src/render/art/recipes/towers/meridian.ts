import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  defineTowerVisual,
  ellipsePath,
  glaze,
  line,
  PLINTH_TOP,
  polygon,
  starPolygon,
} from './statueKit';

/**
 * The Meridian (Merid's own tower, Support): a slender obelisk girdled by an armillary ring,
 * a golden star at its apex from which the constellation lines are drawn.
 */
const DAWN = SCHOOL_COLORS.dawn;
const APEX = { x: 48, y: 16 };

export default defineTowerVisual({
  id: 'tower/meridian',
  school: 'dawn',
  lights: () => [{ center: APEX, glowRadius: 16 }],
  paintBody(ctx, _look, metal) {
    carve(
      ctx,
      polygon([
        { x: 42, y: PLINTH_TOP },
        { x: 45.5, y: 30 },
        { x: 50.5, y: 30 },
        { x: 54, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(
      ctx,
      polygon([
        { x: 45.5, y: 30 },
        { x: 48, y: 22 },
        { x: 50.5, y: 30 },
      ]),
      { ...metal, width: 0.7 },
    );
    for (const tilt of [-0.35, 0.35]) {
      const ring = new Path2D();
      ring.ellipse(48, 44, 15, 5, tilt, 0, Math.PI * 2);
      line(ctx, ring, { ...metal, width: 0.9 });
    }
    line(ctx, ellipsePath({ x: 48, y: 44, rx: 15, ry: 15 }), { ...metal, width: 0.5 });
    glaze(ctx, starPolygon(APEX, { outer: 6, inner: 2.2 }, 4), { metal, color: DAWN, alpha: 0.6 });
  },
});
