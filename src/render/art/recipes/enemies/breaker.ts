import { defineInkCreature } from '../../inkCreature';

/** Breaker (walker): a broad brute of ink with heavy fists, built to smash. */
export default defineInkCreature({
  id: 'enemy/breaker',
  frame: { width: 96, height: 72, anchorX: 48, anchorY: 64 },
  body: {
    center: { x: 50, y: 46 },
    rx: 22,
    ry: 14,
    bulges: [
      { angle: -2.6, size: 0.7, sharpness: 4 },
      { angle: -0.4, size: 0.6, sharpness: 4 },
      { angle: -1.57, size: 0.2, sharpness: 4 },
      { angle: 1.57, size: -0.1, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 30, y: 40 },
    { x: 36, y: 39 },
  ],
  stain: { x: 48, y: 60, rx: 42, ry: 14 },
});
