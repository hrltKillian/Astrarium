import { defineInkCreature } from '../../inkCreature';

/** Ink Swarm (swarm): one small round mote of a cloud; dozens of them blur into a stain. */
export default defineInkCreature({
  id: 'enemy/ink_swarm',
  frame: { width: 40, height: 36, anchorX: 20, anchorY: 31 },
  body: {
    center: { x: 21, y: 22 },
    rx: 7,
    ry: 5.5,
    bulges: [{ angle: -2.6, size: 0.3, sharpness: 6 }],
  },
  eyes: [{ x: 16, y: 21 }],
  stain: { x: 20, y: 29, rx: 13, ry: 5 },
});
