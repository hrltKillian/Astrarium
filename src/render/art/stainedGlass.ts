import { createRng, pick } from '@/core/rng';
import { PALETTE, toCssHex } from '@/core/tokens';
import { engrave, fillPath, glow } from './artKit';
import type { Point } from '@/core/vec2';
import { closedPath, polar, TAU } from './geometry';
import type { Ctx2D } from './visual';

/** Stained glass, reserved for sacred moments and third-rank towers (GDD §11). */
export interface RosetteSpec {
  center: Point;
  radius: number;
  seed: number;
  colors: readonly number[];
  /** Glass opacity; kept low behind characters so they stay readable. */
  opacity: number;
}

const HUB = 0.24;
const RINGS = [
  { inner: HUB, outer: 0.58, cells: 8 },
  { inner: 0.58, outer: 0.86, cells: 16 },
  { inner: 0.86, outer: 1, cells: 24 },
] as const;

interface Sector {
  inner: number;
  outer: number;
  start: number;
  end: number;
}

function sectorPath(center: Point, sector: Sector): Path2D {
  const path = new Path2D();
  path.arc(center.x, center.y, sector.outer, sector.start, sector.end);
  path.arc(center.x, center.y, sector.inner, sector.end, sector.start, true);
  path.closePath();
  return path;
}

interface Tint {
  color: number;
  opacity: number;
  /** Width of the lead came around the pane. */
  lead?: number;
}

/** A pane of coloured glass held by a lead came. */
function paintPane(ctx: Ctx2D, path: Path2D, tint: Tint): void {
  fillPath(ctx, path, toCssHex(tint.color, tint.opacity));
  ctx.save();
  ctx.strokeStyle = toCssHex(PALETTE.ink, 0.95);
  ctx.lineWidth = tint.lead ?? 1.3;
  ctx.stroke(path);
  ctx.restore();
}

export function drawRosette(ctx: Ctx2D, spec: RosetteSpec): void {
  const rng = createRng(spec.seed);
  const { center, radius } = spec;
  for (const ring of RINGS) {
    for (let i = 0; i < ring.cells; i++) {
      const sector = {
        inner: ring.inner * radius,
        outer: ring.outer * radius,
        start: (i / ring.cells) * TAU,
        end: ((i + 1) / ring.cells) * TAU,
      };
      paintPane(ctx, sectorPath(center, sector), {
        color: pick(rng, spec.colors),
        opacity: spec.opacity,
      });
    }
  }
  const hub = new Path2D();
  hub.arc(center.x, center.y, HUB * radius, 0, TAU);
  paintPane(ctx, hub, { color: PALETTE.starlight, opacity: spec.opacity });
  glow(ctx, {
    ...center,
    radius: radius * 0.95,
    color: PALETTE.starlight,
    intensity: spec.opacity * 0.35,
  });
  const rim = new Path2D();
  rim.arc(center.x, center.y, radius, 0, TAU);
  engrave(ctx, rim, { color: PALETTE.gold, width: 1.4 });
}

export interface GlassStarSpec {
  center: Point;
  size: number;
  colors: readonly number[];
}

function jewel(colors: readonly number[], index: number): number {
  return colors[index % colors.length] ?? PALETTE.gold;
}

/** Full four-pointed star of stained glass: eight solid facets and a fine gold rim. */
const GLASS_STAR_WAIST = 0.55;

export function drawGlassStar(ctx: Ctx2D, spec: GlassStarSpec): void {
  const { center, size, colors } = spec;
  const lead = size * 0.05;
  const outline: Point[] = [];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * TAU - TAU / 4;
    const tip = polar(center, size, angle);
    const before = polar(center, size * GLASS_STAR_WAIST, angle - TAU / 8);
    const after = polar(center, size * GLASS_STAR_WAIST, angle + TAU / 8);
    paintPane(ctx, closedPath([center, before, tip]), {
      color: jewel(colors, i),
      opacity: 1,
      lead,
    });
    paintPane(ctx, closedPath([center, tip, after]), {
      color: jewel(colors, i + 1),
      opacity: 1,
      lead,
    });
    outline.push(tip, after);
  }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = toCssHex(PALETTE.gold);
  ctx.lineWidth = size * 0.07;
  ctx.stroke(closedPath(outline));
  ctx.restore();
}

export interface GlassPaintSpec {
  from: Point;
  to: Point;
  colors: readonly number[];
  bands: number;
}

/** Hard-edged bands of jewel colours: lines painted with it look like leaded stained glass. */
export function stainedGlassPaint(ctx: Ctx2D, spec: GlassPaintSpec): CanvasGradient {
  const gradient = ctx.createLinearGradient(spec.from.x, spec.from.y, spec.to.x, spec.to.y);
  for (let band = 0; band < spec.bands; band++) {
    const color = toCssHex(jewel(spec.colors, band));
    gradient.addColorStop(band / spec.bands, color);
    gradient.addColorStop((band + 1) / spec.bands, color);
  }
  return gradient;
}
