import { defineInkCreature } from '../../inkCreature';

/** Ink Mother (walker, elite): a swollen mound of ink, many-eyed, swarms bubbling from its flanks. */
export default defineInkCreature({
  id: 'enemy/ink_mother',
  frame: { width: 128, height: 104, anchorX: 64, anchorY: 96 },
  body: {
    center: { x: 66, y: 64 },
    rx: 34,
    ry: 26,
    bulges: [
      { angle: -2.4, size: 0.4, sharpness: 5 },
      { angle: -1.4, size: 0.5, sharpness: 5 },
      { angle: -0.5, size: 0.3, sharpness: 5 },
      { angle: 0.6, size: 0.2, sharpness: 6 },
      { angle: 1.57, size: -0.1, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 42, y: 52 },
    { x: 50, y: 48 },
    { x: 46, y: 58 },
    { x: 58, y: 50 },
  ],
  stain: { x: 64, y: 90, rx: 60, ry: 18 },
});
