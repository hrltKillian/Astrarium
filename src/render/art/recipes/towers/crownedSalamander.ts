import {
  carve,
  defineTowerVisual,
  ellipsePath,
  line,
  ornamentTier,
  PLINTH_TOP,
  polygon,
} from './statueKit';

/**
 * Crowned Salamander (Pyre, Cone): a salamander coiled on a rock of the Drowned Sun, crowned,
 * its open jaws breathing the cone of flame. Levels raise its crown.
 */
const MOUTH = { x: 30, y: 46 };

function bodyPath(): Path2D {
  const path = new Path2D();
  path.moveTo(64, 88);
  path.bezierCurveTo(74, 80, 70, 64, 58, 62);
  path.bezierCurveTo(46, 60, 40, 56, 36, 50);
  path.lineTo(30, 46);
  path.lineTo(36, 44);
  path.bezierCurveTo(42, 42, 50, 46, 58, 52);
  path.bezierCurveTo(76, 58, 80, 80, 66, 92);
  path.closePath();
  return path;
}

export default defineTowerVisual({
  id: 'tower/crowned_salamander',
  school: 'pyre',
  lights: (look) => [
    {
      center: MOUTH,
      glowRadius: 14 + 2 * ornamentTier(look.stage),
      flame: { base: { x: MOUTH.x + 1, y: MOUTH.y + 2 }, height: 9, lean: -6 },
    },
  ],
  paintBody(ctx, look, metal) {
    carve(
      ctx,
      polygon([
        { x: 30, y: PLINTH_TOP },
        { x: 36, y: 86 },
        { x: 52, y: 80 },
        { x: 64, y: 88 },
        { x: 68, y: PLINTH_TOP },
      ]),
      metal,
    );
    carve(ctx, bodyPath(), metal);
    const crownTop = 40 - 2 * ornamentTier(look.stage);
    carve(
      ctx,
      polygon([
        { x: 38, y: 44 },
        { x: 38, y: crownTop },
        { x: 40, y: 42 },
        { x: 42, y: crownTop - 1 },
        { x: 44, y: 43 },
        { x: 46, y: crownTop },
        { x: 46, y: 46 },
      ]),
      { ...metal, width: 0.6 },
    );
    const scales = new Path2D();
    for (const [x, y] of [
      [54, 58],
      [62, 64],
      [68, 74],
    ] as const)
      scales.ellipse(x, y, 2.5, 1.6, 0.4, 0, Math.PI);
    line(ctx, scales, { ...metal, width: 0.4 });
    carve(ctx, ellipsePath({ x: 36, y: 46, rx: 1.2, ry: 1.2 }), { ...metal, width: 0.4 });
  },
});
