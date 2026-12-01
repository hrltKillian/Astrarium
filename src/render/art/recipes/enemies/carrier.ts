import { defineInkCreature } from '../../inkCreature';

/** Carrier (walker): a lean runner of ink hunched under a round burden on its back. */
export default defineInkCreature({
  id: 'enemy/carrier',
  frame: { width: 80, height: 64, anchorX: 40, anchorY: 57 },
  body: {
    center: { x: 44, y: 44 },
    rx: 15,
    ry: 9,
    bulges: [
      { angle: -1.6, size: 0.9, sharpness: 6 },
      { angle: -2.9, size: 0.4, sharpness: 10 },
      { angle: 1.57, size: -0.12, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 28, y: 40 },
    { x: 32, y: 39 },
  ],
  stain: { x: 42, y: 53, rx: 30, ry: 11 },
});
