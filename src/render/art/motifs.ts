import { createRng, nextFloat } from '@/core/rng';
import { PALETTE, toCssHex } from '@/core/tokens';
import { engrave, fillPath, glow, sparkle } from './artKit';
import type { Point } from '@/core/vec2';
import { polar, TAU } from './geometry';
import type { Ctx2D } from './visual';

/** Reusable motifs shared by many recipes (flames for every Pyre tower, sunbursts for sacred objects…). */
export interface FlameSpec {
  x: number;
  baseY: number;
  width: number;
  height: number;
  color: number;
  /** Horizontal offset of the tip. */
  lean?: number;
  /** Intensity of the soft halo around the flame (0 when the halo is animated separately). */
  halo?: number;
}

function flamePath(spec: FlameSpec, scale: number): Path2D {
  const { x, baseY } = spec;
  const w = spec.width * scale;
  const h = spec.height * scale;
  const lean = (spec.lean ?? 0) * scale;
  const path = new Path2D();
  path.moveTo(x, baseY);
  path.bezierCurveTo(
    x - w,
    baseY - h * 0.2,
    x - w * 0.5 + lean * 0.4,
    baseY - h * 0.65,
    x + lean,
    baseY - h,
  );
  path.bezierCurveTo(x + w * 0.5 + lean * 0.4, baseY - h * 0.65, x + w, baseY - h * 0.2, x, baseY);
  return path;
}

/** Sun-fragment flame: coloured tongue, white-hot core and a soft halo. */
export function drawFlame(ctx: Ctx2D, spec: FlameSpec): void {
  const gradient = ctx.createLinearGradient(spec.x, spec.baseY, spec.x, spec.baseY - spec.height);
  gradient.addColorStop(0, toCssHex(PALETTE.starlight, 0.95));
  gradient.addColorStop(0.45, toCssHex(spec.color, 0.95));
  gradient.addColorStop(1, toCssHex(spec.color, 0.1));
  fillPath(ctx, flamePath(spec, 1), gradient);
  fillPath(ctx, flamePath(spec, 0.45), toCssHex(PALETTE.starlight, 0.9));
  const heart = { x: spec.x, y: spec.baseY - spec.height * 0.35 };
  const halo = spec.halo ?? 0.4;
  if (halo > 0)
    glow(ctx, { ...heart, radius: spec.height * 1.2, color: spec.color, intensity: halo });
}

export interface SunburstSpec {
  center: Point;
  inner: number;
  outer: number;
  rays: number;
  color: number;
  /** Optional paint for the engraved outline (stained-glass lines). */
  paint?: CanvasGradient;
}

/** Monstrance crown: alternating long and short rays engraved in metal. */
export function drawSunburst(ctx: Ctx2D, spec: SunburstSpec): void {
  const path = new Path2D();
  const halfWidth = (Math.PI / spec.rays) * 0.5;
  for (let i = 0; i < spec.rays; i++) {
    const angle = (i / spec.rays) * TAU;
    const length = i % 2 === 0 ? spec.outer : spec.outer * 0.68;
    const left = polar(spec.center, spec.inner, angle - halfWidth);
    const tip = polar(spec.center, length, angle);
    const right = polar(spec.center, spec.inner, angle + halfWidth);
    path.moveTo(left.x, left.y);
    path.lineTo(tip.x, tip.y);
    path.lineTo(right.x, right.y);
    path.closePath();
  }
  fillPath(ctx, path, toCssHex(spec.color, 0.8));
  engrave(ctx, path, { color: spec.color, width: 0.5, paint: spec.paint });
}

export interface EmberSpec {
  center: Point;
  radius: number;
  count: number;
  seed: number;
  color: number;
}

/** Sparks drifting around a fire, placed deterministically from a seed. */
export function drawEmbers(ctx: Ctx2D, spec: EmberSpec): void {
  const rng = createRng(spec.seed);
  for (let i = 0; i < spec.count; i++) {
    const position = polar(
      spec.center,
      spec.radius * (0.4 + nextFloat(rng) * 0.6),
      nextFloat(rng) * TAU,
    );
    const size = 0.8 + nextFloat(rng) * 1.2;
    sparkle(ctx, { ...position, size, color: spec.color, alpha: 0.85 });
    glow(ctx, { ...position, radius: size * 3, color: spec.color, intensity: 0.35 });
  }
}
