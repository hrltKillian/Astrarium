import {
  carve,
  defineTowerVisual,
  ellipsePath,
  line,
  ornamentTier,
  PLINTH_TOP,
  polygon,
  segments,
} from './statueKit';

/**
 * Comet Maker (Pyre, Artillery): a great astronomer's tube on a tripod, tilted at the sky, a
 * comet glowing at its mouth. Levels add bands to the tube.
 */
const MOUTH = { x: 66, y: 22 };

export default defineTowerVisual({
  id: 'tower/comet_maker',
  school: 'pyre',
  lights: () => [
    { center: MOUTH, glowRadius: 16, flame: { base: { x: 66, y: 26 }, height: 10, lean: 3 } },
  ],
  paintBody(ctx, look, metal) {
    line(
      ctx,
      segments([
        { x: 34, y: PLINTH_TOP },
        { x: 46, y: 66 },
        { x: 62, y: PLINTH_TOP },
        { x: 46, y: 66 },
        { x: 48, y: PLINTH_TOP },
        { x: 46, y: 66 },
      ]),
      { ...metal, width: 1.4 },
    );
    carve(
      ctx,
      polygon([
        { x: 30, y: 78 },
        { x: 62, y: 20 },
        { x: 70, y: 25 },
        { x: 38, y: 82 },
      ]),
      metal,
    );
    for (let band = 0; band < 1 + ornamentTier(look.stage); band++) {
      const t = 0.25 + band * 0.18;
      line(
        ctx,
        segments([
          { x: 30 + 32 * t, y: 78 - 58 * t },
          { x: 38 + 32 * t, y: 82 - 57 * t },
        ]),
        { ...metal, width: 0.7 },
      );
    }
    carve(ctx, ellipsePath({ x: 46, y: 66, rx: 3, ry: 3 }), metal);
  },
});
