import { PALETTE, toCssHex } from '@/core/tokens';
import { TAU, type Point } from '../../geometry';
import {
  inkOutline,
  paintDeadStarEyes,
  paintErasure,
  paintInkBody,
  paintLimbs,
  paintSmokeTrail,
  paintWisps,
  type InkBodySpec,
  type InkLook,
  type Limb,
} from '../../inkCreature';
import { defineVisual, type Ctx2D } from '../../visual';

/** Prowler (Walker archetype): the basic Hollow, a low ink predator stalking on bent legs. */
const GROUND_Y = 57;
const BODY: InkBodySpec = {
  center: { x: 45, y: 36 },
  rx: 19,
  ry: 10.5,
  bulges: [
    { angle: -2.8, size: 0.55, sharpness: 9 },
    { angle: -1.95, size: 0.32, sharpness: 5 },
    { angle: -0.7, size: 0.12, sharpness: 4 },
    { angle: Math.PI / 2, size: -0.15, sharpness: 3 },
  ],
};
const LIMBS: readonly Limb[] = [
  { hip: { x: 31, y: 39 }, knee: { x: 26, y: 47 }, foot: { x: 28, y: GROUND_Y - 1 }, offset: 0 },
  { hip: { x: 37, y: 41 }, knee: { x: 33, y: 48 }, foot: { x: 35, y: GROUND_Y - 1 }, offset: 0.5 },
  { hip: { x: 54, y: 40 }, knee: { x: 58, y: 47 }, foot: { x: 55, y: GROUND_Y - 1 }, offset: 0.25 },
  { hip: { x: 60, y: 39 }, knee: { x: 64, y: 46 }, foot: { x: 62, y: GROUND_Y - 1 }, offset: 0.75 },
];
const WISP_ROOTS: readonly Point[] = [
  { x: 37, y: 26 },
  { x: 46, y: 27 },
  { x: 55, y: 29 },
];
const EYES: readonly Point[] = [
  { x: 23, y: 30 },
  { x: 27.5, y: 29 },
];

function paintTail(ctx: Ctx2D, look: InkLook): void {
  const sway = Math.sin(look.phase * TAU) * 3;
  paintSmokeTrail(ctx, {
    from: { x: 60, y: 33 },
    control: { x: 70, y: 33 + sway },
    to: { x: 77, y: 25 + sway },
    width: 3,
  });
}

/** A jagged, pale maw under the eyes. */
function paintMaw(ctx: Ctx2D): void {
  const maw = new Path2D();
  maw.moveTo(18.5, 33.5);
  for (let i = 1; i <= 7; i++)
    maw.lineTo(18.5 + i * 1.1, 33.5 + (i % 2 === 0 ? 0 : 1.2) + i * 0.15);
  ctx.save();
  ctx.strokeStyle = toCssHex(PALETTE.silver, 0.4);
  ctx.lineWidth = 0.6;
  ctx.stroke(maw);
  ctx.restore();
}

export const prowler = defineVisual<InkLook>({
  id: 'enemy/prowler',
  frame: { width: 80, height: 64, anchorX: 40, anchorY: GROUND_Y },
  draw(ctx, look) {
    paintErasure(ctx, { x: 44, y: 50, rx: 38, ry: 16 });
    paintLimbs(ctx, LIMBS, look);
    paintTail(ctx, look);
    paintInkBody(ctx, { outline: inkOutline(BODY, look), center: BODY.center, seed: look.seed });
    paintWisps(ctx, WISP_ROOTS, look);
    paintDeadStarEyes(ctx, EYES);
    paintMaw(ctx);
  },
});
