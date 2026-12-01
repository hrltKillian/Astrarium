import { defineInkCreature } from '../../inkCreature';

/** Colossus (walker): a massive, hunched mound of ink that advances slowly. */
export const colossus = defineInkCreature({
  id: 'enemy/colossus',
  frame: { width: 112, height: 88, anchorX: 56, anchorY: 80 },
  body: {
    center: { x: 60, y: 56 },
    rx: 30,
    ry: 19,
    bulges: [
      { angle: -2.7, size: 0.35, sharpness: 8 },
      { angle: -1.8, size: 0.5, sharpness: 4 },
      { angle: -0.9, size: 0.2, sharpness: 4 },
      { angle: Math.PI / 2, size: -0.12, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 31, y: 46 },
    { x: 37, y: 44 },
    { x: 34, y: 51 },
  ],
  stain: { x: 58, y: 74, rx: 52, ry: 16 },
});
