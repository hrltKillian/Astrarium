import { defineInkCreature } from '../../inkCreature';

/** Ink Crow (flyer): a small body with pointed wings; its stain far below reads as altitude. */
export const inkCrow = defineInkCreature({
  id: 'enemy/ink_crow',
  frame: { width: 72, height: 72, anchorX: 36, anchorY: 66 },
  body: {
    center: { x: 37, y: 28 },
    rx: 9,
    ry: 6,
    bulges: [
      { angle: -2.3, size: 1.1, sharpness: 14 },
      { angle: -0.8, size: 1.1, sharpness: 14 },
      { angle: Math.PI, size: 0.45, sharpness: 10 },
      { angle: 0.2, size: 0.4, sharpness: 12 },
    ],
  },
  eyes: [{ x: 30, y: 27 }],
  stain: { x: 36, y: 64, rx: 16, ry: 5 },
});
