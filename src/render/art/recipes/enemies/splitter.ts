import { defineInkCreature } from '../../inkCreature';

/** Splitter (walker): a body already pinched in two, each half with its own dead eyes. */
export default defineInkCreature({
  id: 'enemy/splitter',
  frame: { width: 88, height: 68, anchorX: 44, anchorY: 61 },
  body: {
    center: { x: 46, y: 44 },
    rx: 22,
    ry: 12,
    bulges: [
      { angle: -2.6, size: 0.45, sharpness: 8 },
      { angle: -0.5, size: 0.45, sharpness: 8 },
      { angle: -Math.PI / 2, size: -0.35, sharpness: 12 },
      { angle: Math.PI / 2, size: -0.2, sharpness: 10 },
    ],
  },
  eyes: [
    { x: 27, y: 38 },
    { x: 31, y: 37 },
    { x: 57, y: 38 },
  ],
  stain: { x: 45, y: 56, rx: 40, ry: 14 },
});
