import {
  carve,
  type Ctx2D,
  defineTowerVisual,
  line,
  type Metal,
  ornamentTier,
  PLINTH_TOP,
  polygon,
  segments,
  type TowerLook,
} from './statueKit';

/**
 * Wind Harp (Tempest, Support): a lyre on a fluted column, its strings sung by the storm.
 * Levels add strings; branch A doubles the arms, branch B raises a taller frame.
 */
function lyre(ctx: Ctx2D, look: TowerLook, metal: Metal): void {
  const top = look.stage === 'branchB' ? 16 : 24;
  const arms = new Path2D();
  arms.moveTo(42, 68);
  arms.bezierCurveTo(30, 62, 28, 40, 34, top);
  arms.moveTo(54, 68);
  arms.bezierCurveTo(66, 62, 68, 40, 62, top);
  if (look.stage === 'branchA') {
    arms.moveTo(42, 68);
    arms.bezierCurveTo(22, 60, 20, 40, 26, top + 6);
    arms.moveTo(54, 68);
    arms.bezierCurveTo(74, 60, 76, 40, 70, top + 6);
  }
  line(ctx, arms, { ...metal, width: 2 });
  line(
    ctx,
    segments([
      { x: 32, y: top + 2 },
      { x: 64, y: top + 2 },
    ]),
    { ...metal, width: 1.4 },
  );
  const count = 3 + ornamentTier(look.stage);
  const strings = Array.from({ length: count }, (_, index) => {
    const x = 39 + (index * 18) / (count - 1);
    return [
      { x, y: top + 3 },
      { x: 44 + ((x - 39) * 8) / 18, y: 67 },
    ];
  }).flat();
  line(ctx, segments(strings), { ...metal, width: 0.35 });
}

export default defineTowerVisual({
  id: 'tower/wind_harp',
  school: 'tempest',
  lights: (look) => [{ center: { x: 48, y: look.stage === 'branchB' ? 14 : 22 }, glowRadius: 12 }],
  paintBody(ctx, look, metal) {
    carve(
      ctx,
      polygon([
        { x: 43, y: PLINTH_TOP },
        { x: 44.5, y: 70 },
        { x: 51.5, y: 70 },
        { x: 53, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(
      ctx,
      polygon([
        { x: 40, y: 72 },
        { x: 56, y: 72 },
        { x: 54, y: 66 },
        { x: 42, y: 66 },
      ]),
      { ...metal, width: 0.7 },
    );
    lyre(ctx, look, metal);
  },
});
