import { PALETTE, toCssHex } from '@/core/tokens';
import { fillPath, glow, sparkle, type EllipseSpec } from './artKit';
import type { Point } from '@/core/vec2';
import { closedPath, TAU } from './geometry';
import { createHarmonics, wobble } from './noise';
import type { Ctx2D, VisualFrame, VisualRecipe } from './visual';

/**
 * Parts shared by every Hollow creature (DRY): a boiling ink body, the stain that erases
 * the atlas beneath them, and dead-star eyes (GDD §4.8, §11).
 */
export interface InkLook {
  seed: number;
  /** Animation phase in [0, 1); phase 0 and 1 are identical so loops are seamless. */
  phase: number;
}

/** Number of baked animation frames per creature. */
export const INK_FRAME_COUNT = 8;

/** A creature recipe also tells where projectiles hit it: the body centre, above its ground anchor. */
export interface CreatureVisual extends VisualRecipe<InkLook> {
  readonly hitHeight: number;
}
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

export interface StainSpec extends EllipseSpec {
  color: number;
}

/** Soft elliptical stain that hides the atlas lines beneath it. */
export function paintStain(ctx: Ctx2D, stain: StainSpec): void {
  ctx.save();
  ctx.translate(stain.x, stain.y);
  ctx.scale(1, stain.ry / stain.rx);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, stain.rx);
  gradient.addColorStop(0, toCssHex(stain.color));
  gradient.addColorStop(0.55, toCssHex(stain.color, 0.9));
  gradient.addColorStop(1, toCssHex(stain.color, 0));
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

export interface InkBody {
  outline: readonly Point[];
  center: Point;
}

export function paintInkBody(ctx: Ctx2D, body: InkBody): void {
  const path = closedPath(body.outline);
  ctx.save();
  ctx.lineJoin = 'round';
  strokeWith(ctx, path, { color: PALETTE.inkRim, alpha: 0.35, width: 3.5 });
  fillPath(ctx, path, toCssHex(PALETTE.ink));
  paintDepth(ctx, path, body.center);
  strokeWith(ctx, path, { color: PALETTE.inkRim, alpha: 0.95, width: 1.1 });
  ctx.restore();
}

/** Pale, cold eyes: stars that died long ago. */
export function paintDeadStarEyes(ctx: Ctx2D, eyes: readonly Point[]): void {
  for (const eye of eyes) {
    glow(ctx, { ...eye, radius: 6, color: PALETTE.silver, intensity: 0.25 });
    sparkle(ctx, { ...eye, size: 2.3, color: PALETTE.silver, alpha: 0.9 });
  }
}

export interface InkCreatureSpec {
  id: string;
  frame: VisualFrame;
  body: InkBodySpec;
  eyes: readonly Point[];
  /** Stain on the ground under the creature (far below a flyer, which reads as altitude). */
  stain: EllipseSpec;
}

/** Every Hollow is the same recipe with its own shape: a stain, a boiling body and dead-star eyes. */
export function defineInkCreature(spec: InkCreatureSpec): CreatureVisual {
  return {
    id: spec.id,
    frame: spec.frame,
    hitHeight: spec.frame.anchorY - spec.body.center.y,
    draw(ctx, look) {
      paintStain(ctx, { ...spec.stain, color: PALETTE.night });
      paintInkBody(ctx, { outline: inkOutline(spec.body, look), center: spec.body.center });
      paintDeadStarEyes(ctx, spec.eyes);
    },
  };
}
