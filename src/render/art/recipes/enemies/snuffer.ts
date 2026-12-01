import { defineInkCreature } from '../../inkCreature';

/** Snuffer (walker): a hooded smudge of ink with a long snout, breathing out the light. */
export default defineInkCreature({
  id: 'enemy/snuffer',
  frame: { width: 88, height: 72, anchorX: 44, anchorY: 64 },
  body: {
    center: { x: 46, y: 44 },
    rx: 17,
    ry: 15,
    bulges: [
      { angle: -2.0, size: 0.8, sharpness: 12 },
      { angle: -1.2, size: 0.5, sharpness: 10 },
      { angle: 1.57, size: -0.1, sharpness: 3 },
    ],
  },
  eyes: [{ x: 32, y: 40 }],
  stain: { x: 44, y: 60, rx: 36, ry: 12 },
});
