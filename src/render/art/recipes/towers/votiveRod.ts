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
 * Votive Rod (Tempest starter, Chain archetype): an iron lightning rod hung with ex-votos, its
 * spire catching the Captive Thunder. Levels add a crossbar; branch A forks the spire into a
 * trident, branch B rings it with a blessed halo.
 */
const SPARK = SCHOOL_COLORS.tempest;
const TIP = { x: 48, y: 13 };
const BARS = [40, 58, 76];

function drawRod(ctx: Ctx2D, metal: Metal): void {
  carve(
    ctx,
    polygon([
      { x: 46, y: PLINTH_TOP },
      { x: 46.8, y: 24 },
      { x: 49.2, y: 24 },
      { x: 50, y: PLINTH_TOP },
    ]),
    { ...metal, width: 0.8 },
  );
  carve(
    ctx,
    polygon([
      { x: 42, y: PLINTH_TOP },
      { x: 46, y: 94 },
      { x: 50, y: 94 },
      { x: 54, y: PLINTH_TOP },
    ]),
    { ...metal, width: 0.7 },
  );
}

/** Crossbars, each hung with two small ex-voto plaques. */
function drawBars(ctx: Ctx2D, tier: number, metal: Metal): void {
  for (const y of BARS.slice(0, Math.min(3, tier + 1))) {
    const half = 14 - (y - 40) * 0.08;
    line(
      ctx,
      segments([
        { x: 48 - half, y },
        { x: 48 + half, y },
      ]),
      { ...metal, width: 1.1 },
    );
    for (const side of [-1, 1]) {
      const x = 48 + side * (half - 3);
      line(
        ctx,
        segments([
          { x, y },
          { x, y: y + 4 },
        ]),
        { ...metal, width: 0.5 },
      );
      carve(
        ctx,
        polygon([
          { x: x - 2.2, y: y + 4 },
          { x: x + 2.2, y: y + 4 },
          { x: x + 1.6, y: y + 9 },
          { x, y: y + 10.5 },
          { x: x - 1.6, y: y + 9 },
        ]),
        { ...metal, width: 0.5 },
      );
    }
  }
}

function drawSpire(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const spires = look.stage === 'branchA' ? [-7, 0, 7] : [0];
  for (const dx of spires) {
    const base = { x: 48 + dx, y: dx === 0 ? 24 : 27 };
    if (dx !== 0)
      line(
        ctx,
        segments([
          { x: 48, y: 30 },
          { x: base.x, y: base.y },
        ]),
        { ...metal, width: 1 },
      );
    carve(
      ctx,
      polygon([
        { x: base.x - 2, y: base.y },
        { x: base.x, y: TIP.y + Math.abs(dx) * 0.6 },
        { x: base.x + 2, y: base.y },
      ]),
      { ...metal, width: 0.6 },
    );
  }
  if (look.stage === 'branchB') {
    glaze(ctx, ellipsePath({ x: TIP.x, y: TIP.y + 4, rx: 9, ry: 3 }), {
      metal,
      color: SPARK,
      alpha: 0.25,
    });
  }
  carve(ctx, ellipsePath({ x: 48, y: 25, rx: 3, ry: 3 }), { ...metal, width: 0.6 });
}

export default defineTowerVisual({
  id: 'tower/votive_rod',
  school: 'tempest',
  lights: (look) => [{ center: TIP, glowRadius: 12 + 3 * ornamentTier(look.stage) }],
  paintBody(ctx, look, metal) {
    drawRod(ctx, metal);
    drawBars(ctx, ornamentTier(look.stage), metal);
    drawSpire(ctx, look, metal);
  },
});
