import { SCHOOL_COLORS } from '@/core/tokens';
import { drawSunburst } from '../../motifs';
import {
  carve,
  defineTowerVisual,
  ellipsePath,
  glaze,
  ornamentTier,
  PLINTH_TOP,
  polygon,
} from './statueKit';

/**
 * Eye of the Drowned Sun (Pyre, Beam): a stone arch framing a great almond eye whose iris is a
 * sun; its gaze is the beam. Levels add rays to the iris.
 */
const IRIS = { x: 48, y: 54 };

function archPath(): Path2D {
  const path = new Path2D();
  path.moveTo(28, PLINTH_TOP);
  path.lineTo(28, 50);
  path.arc(48, 50, 20, Math.PI, 0);
  path.lineTo(68, PLINTH_TOP);
  path.lineTo(62, PLINTH_TOP);
  path.lineTo(62, 50);
  path.arc(48, 50, 14, 0, Math.PI, true);
  path.lineTo(34, PLINTH_TOP);
  path.closePath();
  return path;
}

function eyePath(): Path2D {
  const path = new Path2D();
  path.moveTo(35, IRIS.y);
  path.quadraticCurveTo(48, IRIS.y - 14, 61, IRIS.y);
  path.quadraticCurveTo(48, IRIS.y + 14, 35, IRIS.y);
  path.closePath();
  return path;
}

export default defineTowerVisual({
  id: 'tower/drowned_sun_eye',
  school: 'pyre',
  lights: (look) => [{ center: IRIS, glowRadius: 16 + 2 * ornamentTier(look.stage) }],
  paintBody(ctx, look, metal) {
    carve(ctx, archPath(), metal);
    carve(
      ctx,
      polygon([
        { x: 34, y: 92 },
        { x: 62, y: 92 },
        { x: 62, y: 96 },
        { x: 34, y: 96 },
      ]),
      { ...metal, width: 0.6 },
    );
    carve(ctx, eyePath(), metal);
    drawSunburst(ctx, {
      center: IRIS,
      inner: 4.5,
      outer: 8.5,
      rays: 6 + 2 * ornamentTier(look.stage),
      ...metal,
    });
    glaze(ctx, ellipsePath({ ...IRIS, rx: 4, ry: 4 }), {
      metal,
      color: SCHOOL_COLORS.pyre,
      alpha: 0.7,
    });
  },
});
