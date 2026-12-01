import { SCHOOL_COLORS } from '@/core/tokens';
import { carve, defineTowerVisual, glaze, line, ornamentTier, PLINTH_TOP } from './statueKit';

/**
 * Pale Moon Wolf (Rime, Pulse): a wolf of starlit stone sitting on its haunches, howling at the
 * crescent of the Pale Moon that hangs before it. Its howl is the pulse.
 */
const MOON = { x: 30, y: 22 };

function wolfPath(): Path2D {
  const path = new Path2D();
  path.moveTo(66, PLINTH_TOP - 1);
  path.bezierCurveTo(74, 92, 72, 72, 62, 62);
  path.bezierCurveTo(60, 54, 58, 46, 54, 40);
  path.lineTo(57, 30);
  path.lineTo(52, 35);
  path.bezierCurveTo(48, 32, 42, 28, 37, 25);
  path.lineTo(39, 30);
  path.bezierCurveTo(43, 34, 45, 38, 46, 44);
  path.bezierCurveTo(42, 56, 38, 70, 40, PLINTH_TOP - 1);
  path.bezierCurveTo(48, PLINTH_TOP + 1, 58, PLINTH_TOP + 1, 66, PLINTH_TOP - 1);
  path.closePath();
  return path;
}

function moonPath(): Path2D {
  const path = new Path2D();
  path.arc(MOON.x, MOON.y, 7, 0.4 * Math.PI, 1.6 * Math.PI);
  path.arc(MOON.x - 3, MOON.y, 5.5, 1.5 * Math.PI, 0.5 * Math.PI, true);
  path.closePath();
  return path;
}

export default defineTowerVisual({
  id: 'tower/pale_moon_wolf',
  school: 'rime',
  lights: (look) => [{ center: MOON, glowRadius: 14 + 2 * ornamentTier(look.stage) }],
  paintBody(ctx, look, metal) {
    carve(ctx, wolfPath(), metal);
    const fur = new Path2D();
    fur.moveTo(58, 66);
    fur.bezierCurveTo(62, 78, 62, 90, 60, 100);
    fur.moveTo(48, 60);
    fur.bezierCurveTo(46, 74, 46, 88, 47, 100);
    if (ornamentTier(look.stage) >= 2) {
      fur.moveTo(52, 46);
      fur.bezierCurveTo(54, 52, 56, 58, 58, 62);
    }
    line(ctx, fur, { ...metal, width: 0.45 });
    glaze(ctx, moonPath(), { metal, color: SCHOOL_COLORS.rime, alpha: 0.55 });
  },
});
