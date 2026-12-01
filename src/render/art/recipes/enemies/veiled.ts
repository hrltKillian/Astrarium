import { defineInkCreature } from '../../inkCreature';

/** Veiled (walker): a tall wisp of ink trailing a hood of mist; the towers see it only up close. */
export default defineInkCreature({
  id: 'enemy/veiled',
  frame: { width: 80, height: 64, anchorX: 40, anchorY: 57 },
  body: {
    center: { x: 44, y: 42 },
    rx: 16,
    ry: 11,
    bulges: [
      { angle: -2.5, size: 0.9, sharpness: 16 },
      { angle: -0.6, size: 0.5, sharpness: 12 },
      { angle: 1.57, size: -0.1, sharpness: 3 },
    ],
  },
  eyes: [{ x: 26, y: 38 }],
  stain: { x: 42, y: 52, rx: 34, ry: 12 },
});
