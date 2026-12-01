import { SCHOOL_COLORS } from '@/core/tokens';
import {
  carve,
  defineTowerVisual,
  ellipsePath,
  glaze,
  line,
  PLINTH_TOP,
  polygon,
  segments,
  sparkle,
} from './statueKit';

/**
 * Wheel of Augurs (Aléa's own tower, Shooter): a wheel of fortune on an A-frame, its six
 * segments marked with the pips of a die, its hub shining with the school of the wave.
 */
const HUB = { x: 48, y: 46 };
const RADIUS = 19;

export default defineTowerVisual({
  id: 'tower/augurs_wheel',
  school: 'tempest',
  lights: () => [{ center: HUB, glowRadius: 14 }],
  paintBody(ctx, _look, metal) {
    carve(
      ctx,
      polygon([
        { x: 34, y: PLINTH_TOP },
        { x: 46, y: 50 },
        { x: 50, y: 50 },
        { x: 38, y: PLINTH_TOP },
      ]),
      { ...metal, width: 0.7 },
    );
    carve(
      ctx,
      polygon([
        { x: 58, y: PLINTH_TOP },
        { x: 46, y: 50 },
        { x: 50, y: 50 },
        { x: 62, y: PLINTH_TOP },
      ]),
      { ...metal, width: 0.7 },
    );
    carve(ctx, ellipsePath({ ...HUB, rx: RADIUS, ry: RADIUS }), { ...metal, width: 1.1 });
    line(ctx, ellipsePath({ ...HUB, rx: RADIUS - 4, ry: RADIUS - 4 }), { ...metal, width: 0.5 });
    const spokes = Array.from({ length: 6 }, (_, index) => {
      const angle = (index * Math.PI) / 3;
      return [
        HUB,
        { x: HUB.x + Math.cos(angle) * (RADIUS - 4), y: HUB.y + Math.sin(angle) * (RADIUS - 4) },
      ];
    }).flat();
    line(ctx, segments(spokes), { ...metal, width: 0.7 });
    for (let face = 1; face <= 6; face++) {
      const angle = ((face - 0.5) * Math.PI) / 3;
      const at = {
        x: HUB.x + Math.cos(angle) * (RADIUS - 2),
        y: HUB.y + Math.sin(angle) * (RADIUS - 2),
      };
      sparkle(ctx, { ...at, size: 0.9 + face * 0.15, color: metal.color });
    }
    glaze(ctx, ellipsePath({ ...HUB, rx: 4, ry: 4 }), {
      metal,
      color: SCHOOL_COLORS.tempest,
      alpha: 0.6,
    });
  },
});
