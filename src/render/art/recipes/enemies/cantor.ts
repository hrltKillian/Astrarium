import { defineInkCreature } from '../../inkCreature';

/** Cantor (walker): a tall column of ink, open-mouthed, its chant swelling around it. */
export default defineInkCreature({
  id: 'enemy/cantor',
  frame: { width: 88, height: 80, anchorX: 44, anchorY: 72 },
  body: {
    center: { x: 46, y: 48 },
    rx: 14,
    ry: 20,
    bulges: [
      { angle: -1.57, size: 0.45, sharpness: 5 },
      { angle: -2.3, size: 0.3, sharpness: 7 },
      { angle: -0.8, size: 0.3, sharpness: 7 },
      { angle: 1.57, size: -0.08, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 38, y: 36 },
    { x: 46, y: 35 },
    { x: 42, y: 41 },
  ],
  stain: { x: 44, y: 68, rx: 34, ry: 12 },
});
