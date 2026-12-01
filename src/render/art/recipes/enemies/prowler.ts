import { PALETTE } from '@/core/tokens';
import type { Point } from '../../geometry';
import {
  inkOutline,
  paintDeadStarEyes,
  paintInkBody,
  paintStain,
  type InkBodySpec,
  type InkLook,
} from '../../inkCreature';
import { defineVisual } from '../../visual';

/** Prowler (Walker archetype): the basic Hollow, a low ink beast gliding over the map. */
const GROUND_Y = 57;
const BODY: InkBodySpec = {
  center: { x: 45, y: 44 },
  rx: 19,
  ry: 10.5,
  bulges: [
    { angle: -2.8, size: 0.55, sharpness: 9 },
    { angle: -1.95, size: 0.32, sharpness: 5 },
    { angle: -0.7, size: 0.12, sharpness: 4 },
    { angle: Math.PI / 2, size: -0.15, sharpness: 3 },
  ],
};
const EYES: readonly Point[] = [
  { x: 23, y: 38 },
  { x: 27.5, y: 37 },
];

/** Height of the body centre above the ground anchor: where projectiles hit. */
export const PROWLER_HIT_HEIGHT = GROUND_Y - BODY.center.y;

export const prowler = defineVisual<InkLook>({
  id: 'enemy/prowler',
  frame: { width: 80, height: 64, anchorX: 40, anchorY: GROUND_Y },
  draw(ctx, look) {
    paintStain(ctx, { x: 44, y: 52, rx: 38, ry: 14, color: PALETTE.night });
    paintInkBody(ctx, { outline: inkOutline(BODY, look), center: BODY.center });
    paintDeadStarEyes(ctx, EYES);
  },
});
