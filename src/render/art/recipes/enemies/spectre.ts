import { defineInkCreature } from '../../inkCreature';

/** Spectre (walker): a drifting shroud of ink whose hem frays into nothing. */
export default defineInkCreature({
  id: 'enemy/spectre',
  frame: { width: 80, height: 72, anchorX: 40, anchorY: 64 },
  body: {
    center: { x: 42, y: 40 },
    rx: 13,
    ry: 17,
    bulges: [
      { angle: -1.4, size: 0.4, sharpness: 10 },
      { angle: 2.3, size: 0.6, sharpness: 14 },
      { angle: 0.9, size: 0.5, sharpness: 14 },
      { angle: 1.57, size: 0.25, sharpness: 8 },
    ],
  },
  eyes: [
    { x: 36, y: 34 },
    { x: 42, y: 34 },
  ],
  stain: { x: 40, y: 60, rx: 26, ry: 9 },
});
