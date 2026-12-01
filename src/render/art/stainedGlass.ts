import { createRng, pick } from '@/core/rng';
import { PALETTE, toCssHex } from '@/core/tokens';
import { engrave, fillPath, glow } from './artKit';
import type { Point, Rect } from '@/core/vec2';
import { closedPath, polar, TAU } from './geometry';
import { jitteredSites, voronoiCells } from './voronoi';
import type { Ctx2D } from './visual';

/** Stained glass, reserved for sacred moments and rank-3 towers (GDD §11). */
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

export interface StainedEmblemSpec {
  shape: Path2D;
  bounds: Rect;
  seed: number;
  colors: readonly number[];
  opacity: number;
  /** Paint of the outline (e.g. the tower's stained-glass lines). */
  rim: { color: number; paint?: CanvasGradient };
}

const EMBLEM_GRID = { columns: 4, rows: 6 } as const;

/** Fills a silhouette with irregular panes of glass (Voronoi), then leads and gilds its outline. */
export function drawStainedEmblem(ctx: Ctx2D, spec: StainedEmblemSpec): void {
  const { shape, bounds } = spec;
  const rng = createRng(spec.seed);
  const sites = jitteredSites(bounds, { ...EMBLEM_GRID, seed: spec.seed });
  ctx.save();
  ctx.clip(shape);
  for (const cell of voronoiCells(sites, bounds)) {
    paintPane(ctx, closedPath(cell), { color: pick(rng, spec.colors), opacity: spec.opacity });
  }
  const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height * 0.6 };
  glow(ctx, { ...center, radius: bounds.height * 0.6, color: PALETTE.starlight, intensity: 0.45 });
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = toCssHex(PALETTE.ink);
  ctx.lineWidth = 2.4;
  ctx.stroke(shape);
  ctx.restore();
  engrave(ctx, shape, { ...spec.rim, width: 1.1 });
}
