import { defineInkCreature } from '../../inkCreature';

/** Prowler (walker): the basic Hollow, a low ink beast gliding over the map. */
export const prowler = defineInkCreature({
  id: 'enemy/prowler',
  frame: { width: 80, height: 64, anchorX: 40, anchorY: 57 },
  body: {
    center: { x: 45, y: 44 },
    rx: 19,
    ry: 10.5,
    bulges: [
      { angle: -2.8, size: 0.55, sharpness: 9 },
      { angle: -1.95, size: 0.32, sharpness: 5 },
      { angle: -0.7, size: 0.12, sharpness: 4 },
      { angle: Math.PI / 2, size: -0.15, sharpness: 3 },
    ],
  },
  eyes: [
    { x: 23, y: 38 },
    { x: 27.5, y: 37 },
  ],
  stain: { x: 44, y: 52, rx: 38, ry: 14 },
});
