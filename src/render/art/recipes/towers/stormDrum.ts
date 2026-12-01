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
  type Ctx2D,
  type Metal,
} from './statueKit';

/**
 * Storm Drum (Tempest, Pulse): a war drum laced with zigzag cords, its skin crackling with
 * caught lightning, two sticks crossed above. Levels add brass studs.
 */
const SKIN = { x: 48, y: 50 };

/** The zigzag tension cords around the shell. */
function drawCords(ctx: Ctx2D, metal: Metal): void {
  line(
    ctx,
    segments([
      { x: 34, y: 54 },
      { x: 40, y: 74 },
      { x: 40, y: 74 },
      { x: 46, y: 54 },
      { x: 46, y: 54 },
      { x: 52, y: 74 },
      { x: 52, y: 74 },
      { x: 58, y: 54 },
      { x: 58, y: 54 },
      { x: 62, y: 74 },
    ]),
    { ...metal, width: 0.6 },
  );
}

export default defineTowerVisual({
  id: 'tower/storm_drum',
  school: 'tempest',
  lights: () => [{ center: SKIN, glowRadius: 16 }],
  paintBody(ctx, look, metal) {
    line(
      ctx,
      segments([
        { x: 36, y: PLINTH_TOP },
        { x: 38, y: 76 },
        { x: 60, y: PLINTH_TOP },
        { x: 58, y: 76 },
      ]),
      { ...metal, width: 1.3 },
    );
    carve(
      ctx,
      polygon([
        { x: 32, y: 50 },
        { x: 64, y: 50 },
        { x: 62, y: 78 },
        { x: 34, y: 78 },
      ]),
      metal,
    );
    drawCords(ctx, metal);
    carve(ctx, ellipsePath({ ...SKIN, rx: 16, ry: 4.5 }), metal);
    glaze(ctx, ellipsePath({ ...SKIN, rx: 13, ry: 3 }), {
      metal,
      color: SCHOOL_COLORS.tempest,
      alpha: 0.35,
    });
    line(
      ctx,
      segments([
        { x: 38, y: 30 },
        { x: 52, y: 46 },
        { x: 58, y: 30 },
        { x: 44, y: 46 },
      ]),
      { ...metal, width: 1.2 },
    );
    if (ornamentTier(look.stage) >= 2) {
      for (const x of [36, 48, 60])
        carve(ctx, ellipsePath({ x, y: 77, rx: 1.3, ry: 1.3 }), { ...metal, width: 0.4 });
    }
  },
});
