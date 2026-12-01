import { PALETTE, toCssHex } from '@/core/tokens';
import type { Ctx2D } from './visual';

/**
 * ArtKit: the engraving primitives every recipe is built from (GDD §14.10).
 * Light always comes from the upper left.
 */
export interface StrokeStyle {
  color: number;
  width: number;
  alpha?: number;
  /** Replaces the plain colour of the main stroke (e.g. stained-glass lines). */
  paint?: CanvasGradient;
}

interface OffsetStroke {
  paint: string | CanvasGradient;
  width: number;
  alpha: number;
  dx: number;
  dy: number;
}

function strokeOffset(ctx: Ctx2D, path: Path2D, stroke: OffsetStroke): void {
  ctx.save();
  ctx.translate(stroke.dx, stroke.dy);
  ctx.globalAlpha = stroke.alpha;
  ctx.strokeStyle = stroke.paint;
  ctx.lineWidth = stroke.width;
  ctx.stroke(path);
  ctx.restore();
}

/** Engraved line: a dark under-cut, the main stroke, then a thin catch of light. */
export function engrave(ctx: Ctx2D, path: Path2D, style: StrokeStyle): void {
  const alpha = style.alpha ?? 1;
  const { width } = style;
  const main = style.paint ?? toCssHex(style.color);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const undercut = toCssHex(PALETTE.ink);
  strokeOffset(ctx, path, {
    paint: undercut,
    width: width * 1.8,
    alpha: alpha * 0.7,
    dx: 0.5,
    dy: 0.7,
  });
  strokeOffset(ctx, path, { paint: main, width, alpha, dx: 0, dy: 0 });
  const highlight = {
    paint: toCssHex(PALETTE.starlight),
    width: width * 0.35,
    alpha: alpha * 0.45,
  };
  strokeOffset(ctx, path, { ...highlight, dx: -0.25, dy: -0.35 });
  ctx.restore();
}

export interface HatchStyle {
  spacing: number;
  /** Line direction, in radians. */
  angle: number;
  color: number;
  width: number;
  alpha: number;
}

const HATCH_EXTENT = 300;

/** Engraving hatching: parallel lines clipped to the intersection of every given region. */
export function hatch(ctx: Ctx2D, regions: readonly Path2D[], style: HatchStyle): void {
  const dx = Math.cos(style.angle);
  const dy = Math.sin(style.angle);
  ctx.save();
  for (const region of regions) ctx.clip(region);
  ctx.beginPath();
  for (let offset = -HATCH_EXTENT; offset <= HATCH_EXTENT; offset += style.spacing) {
    const cx = -dy * offset;
    const cy = dx * offset;
    ctx.moveTo(cx - dx * HATCH_EXTENT, cy - dy * HATCH_EXTENT);
    ctx.lineTo(cx + dx * HATCH_EXTENT, cy + dy * HATCH_EXTENT);
  }
  ctx.strokeStyle = toCssHex(style.color, style.alpha);
  ctx.lineWidth = style.width;
  ctx.stroke();
  ctx.restore();
}

export interface VolumeShading {
  /** Region on the lit (upper-left) side of the shape. */
  lit: Path2D;
  /** Region on the shadow side of the shape. */
  shadow: Path2D;
  metal: number;
}

/** Engraving volume on a dark ground: light metal hatching where light falls, dense ink hatching in shadow. */
export function shadeVolume(ctx: Ctx2D, shape: Path2D, shading: VolumeShading): void {
  hatch(ctx, [shape, shading.lit], {
    spacing: 1.7,
    angle: 1.3,
    color: shading.metal,
    width: 0.4,
    alpha: 0.32,
  });
  hatch(ctx, [shape, shading.shadow], {
    spacing: 1.5,
    angle: -1.1,
    color: PALETTE.ink,
    width: 0.6,
    alpha: 0.85,
  });
}

export function fillPath(ctx: Ctx2D, path: Path2D, paint: string | CanvasGradient): void {
  ctx.fillStyle = paint;
  ctx.fill(path);
}

export interface GlowStyle {
  x: number;
  y: number;
  radius: number;
  color: number;
  intensity: number;
}

/** Soft additive light. Only starlight and divine fire glow (GDD §11). */
export function glow(ctx: Ctx2D, style: GlowStyle): void {
  const { x, y, radius, color, intensity } = style;
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, toCssHex(color, intensity));
  gradient.addColorStop(0.35, toCssHex(color, intensity * 0.35));
  gradient.addColorStop(1, toCssHex(color, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export interface SparkleStyle {
  x: number;
  y: number;
  size: number;
  color: number;
  alpha?: number;
}

/** Four-pointed star, used for eyes, embers and rank marks. */
export function sparkle(ctx: Ctx2D, style: SparkleStyle): void {
  const { x, y, size } = style;
  const waist = size * 0.18;
  const path = new Path2D();
  path.moveTo(x, y - size);
  path.quadraticCurveTo(x + waist, y - waist, x + size, y);
  path.quadraticCurveTo(x + waist, y + waist, x, y + size);
  path.quadraticCurveTo(x - waist, y + waist, x - size, y);
  path.quadraticCurveTo(x - waist, y - waist, x, y - size);
  fillPath(ctx, path, toCssHex(style.color, style.alpha ?? 1));
}

export interface EllipseSpec {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export function ellipsePath(spec: EllipseSpec): Path2D {
  const path = new Path2D();
  path.ellipse(spec.x, spec.y, spec.rx, spec.ry, 0, 0, Math.PI * 2);
  return path;
}

export function rectPath(x: number, y: number, size: { width: number; height: number }): Path2D {
  const path = new Path2D();
  path.rect(x, y, size.width, size.height);
  return path;
}
