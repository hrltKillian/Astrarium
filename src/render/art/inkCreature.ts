import { createRng, nextFloat } from '@/core/rng';
import { PALETTE, toCssHex } from '@/core/tokens';
import { ellipsePath, fillPath, glow, sparkle, type EllipseSpec } from './artKit';
import { closedPath, TAU, type Point } from './geometry';
import { createHarmonics, wobble } from './noise';
import type { Ctx2D } from './visual';

/**
 * Parts shared by every Hollow creature (DRY): boiling ink outline, frayed fringe,
 * the stain that erases the atlas beneath them, and dead-star eyes (GDD §4.8, §11).
 */
export interface InkLook {
  seed: number;
  /** Animation phase in [0, 1); phase 0 and 1 are identical so loops are seamless. */
  phase: number;
}

/** Number of baked animation frames per creature. */
export const INK_FRAME_COUNT = 8;
const OUTLINE_POINTS = 72;

/** A swelling of the outline around `angle` (head, hunched back…). */
export interface Bulge {
  angle: number;
  size: number;
  sharpness: number;
}

export interface InkBodySpec {
  center: Point;
  rx: number;
  ry: number;
  bulges: readonly Bulge[];
}

function bulgeAt(bulges: readonly Bulge[], angle: number): number {
  return bulges.reduce(
    (sum, b) => sum + b.size * Math.max(0, Math.cos(angle - b.angle)) ** b.sharpness,
    0,
  );
}

export function inkOutline(spec: InkBodySpec, look: InkLook): Point[] {
  const harmonics = createHarmonics(look.seed, 5);
  return Array.from({ length: OUTLINE_POINTS }, (_, index) => {
    const angle = (index / OUTLINE_POINTS) * TAU;
    const scale = 1 + wobble(harmonics, angle, look.phase) + bulgeAt(spec.bulges, angle);
    return {
      x: spec.center.x + Math.cos(angle) * spec.rx * scale,
      y: spec.center.y + Math.sin(angle) * spec.ry * scale,
    };
  });
}

/** Dark stain under the creature: the atlas lines vanish around it, as if erased. */
export function paintErasure(ctx: Ctx2D, stain: EllipseSpec): void {
  ctx.save();
  ctx.translate(stain.x, stain.y);
  ctx.scale(1, stain.ry / stain.rx);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, stain.rx);
  gradient.addColorStop(0, toCssHex(PALETTE.night));
  gradient.addColorStop(0.55, toCssHex(PALETTE.night, 0.9));
  gradient.addColorStop(1, toCssHex(PALETTE.night, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(-stain.rx, -stain.rx, stain.rx * 2, stain.rx * 2);
  ctx.restore();
}

function strokeWith(
  ctx: Ctx2D,
  path: Path2D,
  style: { color: number; alpha: number; width: number },
): void {
  ctx.strokeStyle = toCssHex(style.color, style.alpha);
  ctx.lineWidth = style.width;
  ctx.stroke(path);
}

/** Faint swirls and a cold sheen give depth to the flat ink. */
function paintDepth(ctx: Ctx2D, body: Path2D, center: Point): void {
  ctx.save();
  ctx.clip(body);
  const swirls = new Path2D();
  swirls.arc(center.x - 4, center.y + 2, 9, 3.6, 5.6);
  swirls.arc(center.x + 6, center.y - 1, 7, 0.4, 2.2);
  strokeWith(ctx, swirls, { color: PALETTE.vellum, alpha: 0.3, width: 0.6 });
  const sheen = ctx.createRadialGradient(
    center.x - 8,
    center.y - 8,
    0,
    center.x - 8,
    center.y - 8,
    18,
  );
  sheen.addColorStop(0, toCssHex(PALETTE.silver, 0.1));
  sheen.addColorStop(1, toCssHex(PALETTE.silver, 0));
  fillPath(ctx, body, sheen);
  ctx.restore();
}

/** Frayed hairs and loose droplets around the outline. */
function paintFringe(ctx: Ctx2D, body: InkBody): void {
  const { outline, center } = body;
  const rng = createRng(body.seed);
  const hairs = new Path2D();
  outline.forEach((point, index) => {
    if (index % 3 !== 0) return;
    const dx = point.x - center.x;
    const dy = point.y - center.y;
    const length = Math.hypot(dx, dy);
    const reach = 1.5 + nextFloat(rng) * 2.5;
    hairs.moveTo(point.x, point.y);
    hairs.lineTo(point.x + (dx / length) * reach, point.y + (dy / length) * reach);
    if (nextFloat(rng) < 0.35) {
      const drop = {
        x: point.x + (dx / length) * (reach + 2),
        y: point.y + (dy / length) * (reach + 2),
      };
      fillPath(
        ctx,
        closedPath([
          drop,
          { x: drop.x + 0.9, y: drop.y + 0.9 },
          { x: drop.x - 0.9, y: drop.y + 0.9 },
        ]),
        toCssHex(PALETTE.ink, 0.85),
      );
    }
  });
  strokeWith(ctx, hairs, { color: PALETTE.ink, alpha: 0.9, width: 0.7 });
}

export interface InkBody {
  outline: readonly Point[];
  center: Point;
  seed: number;
}

export function paintInkBody(ctx: Ctx2D, body: InkBody): void {
  const path = closedPath(body.outline);
  ctx.save();
  ctx.lineJoin = 'round';
  strokeWith(ctx, path, { color: PALETTE.inkRim, alpha: 0.35, width: 3.5 });
  fillPath(ctx, path, toCssHex(PALETTE.ink));
  paintDepth(ctx, path, body.center);
  strokeWith(ctx, path, { color: PALETTE.inkRim, alpha: 0.95, width: 1.1 });
  paintFringe(ctx, body);
  ctx.restore();
}

/** Pale, cold eyes: stars that died long ago. */
export function paintDeadStarEyes(ctx: Ctx2D, eyes: readonly Point[]): void {
  for (const eye of eyes) {
    glow(ctx, { ...eye, radius: 6, color: PALETTE.silver, intensity: 0.25 });
    sparkle(ctx, { ...eye, size: 2.3, color: PALETTE.silver, alpha: 0.9 });
  }
}

export interface SmokeTrail {
  from: Point;
  control: Point;
  to: Point;
  width: number;
}

/** Ink boiling away into smoke: opaque at its root, fading at its tip. */
function fadingStroke(
  ctx: Ctx2D,
  trail: SmokeTrail,
  tint: { color: number; alpha: number },
): CanvasGradient {
  const fade = ctx.createLinearGradient(trail.from.x, trail.from.y, trail.to.x, trail.to.y);
  fade.addColorStop(0, toCssHex(tint.color, tint.alpha));
  fade.addColorStop(1, toCssHex(tint.color, 0));
  return fade;
}

/** Ink boiling away into smoke: opaque at its root, fading at its tip, outlined by the cold rim. */
export function paintSmokeTrail(ctx: Ctx2D, trail: SmokeTrail): void {
  const { from, control, to } = trail;
  const path = new Path2D();
  path.moveTo(from.x, from.y);
  path.quadraticCurveTo(control.x, control.y, to.x, to.y);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = fadingStroke(ctx, trail, { color: PALETTE.inkRim, alpha: 0.9 });
  ctx.lineWidth = trail.width + 1.6;
  ctx.stroke(path);
  ctx.strokeStyle = fadingStroke(ctx, trail, { color: PALETTE.ink, alpha: 0.95 });
  ctx.lineWidth = trail.width;
  ctx.stroke(path);
  ctx.restore();
}

/** Wisps rising from the creature's back, swaying with the animation phase. */
export function paintWisps(ctx: Ctx2D, roots: readonly Point[], look: InkLook): void {
  roots.forEach((root, index) => {
    const sway = Math.sin((look.phase + index * 0.37) * TAU) * 3;
    paintSmokeTrail(ctx, {
      from: root,
      control: { x: root.x + sway, y: root.y - 6 },
      to: { x: root.x - sway * 0.5 + 2, y: root.y - 12 },
      width: 2.2,
    });
  });
}

/** A bent leg: hip, knee and foot, plus a phase offset in the walk cycle. */
export interface Limb {
  hip: Point;
  knee: Point;
  foot: Point;
  offset: number;
}

function strokeBone(ctx: Ctx2D, bone: { from: Point; to: Point }, width: number): void {
  const path = new Path2D();
  path.moveTo(bone.from.x, bone.from.y);
  path.lineTo(bone.to.x, bone.to.y);
  strokeWith(ctx, path, { color: PALETTE.inkRim, alpha: 0.4, width: width + 1.2 });
  strokeWith(ctx, path, { color: PALETTE.ink, alpha: 1, width });
}

/** Ink legs, thick at the hip and thin at the foot, leaving a small puddle where they touch the ground. */
export function paintLimbs(ctx: Ctx2D, limbs: readonly Limb[], look: InkLook): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (const limb of limbs) {
    const swing = Math.sin((look.phase + limb.offset) * TAU) * 2;
    const knee = { x: limb.knee.x + swing * 0.6, y: limb.knee.y };
    const foot = { x: limb.foot.x + swing, y: limb.foot.y };
    fillPath(
      ctx,
      ellipsePath({ x: foot.x, y: foot.y + 0.8, rx: 2.8, ry: 0.9 }),
      toCssHex(PALETTE.ink, 0.8),
    );
    strokeBone(ctx, { from: limb.hip, to: knee }, 2.6);
    strokeBone(ctx, { from: knee, to: foot }, 1.2);
  }
  ctx.restore();
}
