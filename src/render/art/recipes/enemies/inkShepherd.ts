import { defineInkCreature } from '../../inkCreature';

/** Ink Shepherd (boss): a towering hunched mass with a crook of ink, many dead eyes. */
export default defineInkCreature({
  id: 'enemy/ink_shepherd',
  frame: { width: 160, height: 150, anchorX: 80, anchorY: 140 },
  body: {
    center: { x: 84, y: 92 },
    rx: 38,
    ry: 34,
    bulges: [
      { angle: -1.9, size: 0.7, sharpness: 6 },
      { angle: -2.7, size: 0.5, sharpness: 10 },
      { angle: -0.6, size: 0.3, sharpness: 5 },
      { angle: Math.PI / 2, size: -0.12, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 64, y: 62 },
    { x: 72, y: 58 },
    { x: 69, y: 68 },
    { x: 80, y: 63 },
  ],
  stain: { x: 82, y: 132, rx: 70, ry: 20 },
});
