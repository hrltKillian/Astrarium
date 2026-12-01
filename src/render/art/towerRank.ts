import { mixColor, PALETTE, RARITY_COLORS, SCHOOL_COLORS, type SchoolId } from '@/core/tokens';
import { engrave, glow, sparkle } from './artKit';
import type { Point, Rect } from '@/core/vec2';
import { polar, TAU } from './geometry';
import { SCHOOL_EMBLEMS } from './emblems';
import { drawGlassStar, drawStainedEmblem, stainedGlassPaint } from './stainedGlass';
import type { Rank } from './towerFrame';
import type { Ctx2D, VisualFrame } from './visual';

/**
 * How a tower shows its fusion rank (GDD §4.4): silver engraving at ★1; gold, a gold ring and
 * larger stars at ★2; stained-glass lines and stars plus the school emblem in stained glass at ★3.
 * Rank stars stay readable without colour.
 */
export interface Metal {
  color: number;
  /** Replaces the plain colour of engraved lines (stained glass at rank 3). */
  paint?: CanvasGradient;
}

export interface RankDecor {
  rank: Rank;
  school: SchoolId;
  seed: number;
}

/** Base engraving colour: silver at rank 1, gold from rank 2. */
export function rankMetal(rank: Rank): number {
  return rank === 1 ? PALETTE.silver : PALETTE.gold;
}

/** Jewel palette of the rank-3 lines and stars. */
export function jewelColors(school: SchoolId): number[] {
  return [SCHOOL_COLORS[school], RARITY_COLORS.rare, RARITY_COLORS.epic, RARITY_COLORS.legendary];
}

export function createMetal(ctx: Ctx2D, decor: RankDecor, frame: VisualFrame): Metal {
  const color = rankMetal(decor.rank);
  if (decor.rank !== 3) return { color };
  const paint = stainedGlassPaint(ctx, {
    from: { x: 0, y: 0 },
    to: { x: frame.width, y: frame.height },
    colors: jewelColors(decor.school),
    bands: 14,
  });
  return { color, paint };
}

/** Glass of the school emblem: shades derived from the school colour alone (single source). */
export function schoolGlass(school: SchoolId): number[] {
  const base = SCHOOL_COLORS[school];
  return [
    base,
    mixColor(base, PALETTE.starlight, 0.45),
    mixColor(base, PALETTE.gold, 0.5),
    mixColor(base, PALETTE.ink, 0.2),
  ];
}

export interface HaloLayout {
  /** The tower's frame: the halo's stained-glass lines are painted across it, like the body's. */
  frame: VisualFrame;
  /** Gold ring of rank 2. */
  ring: { center: Point; radius: number };
  /** Box of the rank-3 emblem: larger than the figure, so its outline shows around it (mandorla). */
  emblem: Rect;
}

const EMBLEM_OPACITY = 0.85;

function drawGoldRing(ctx: Ctx2D, ring: HaloLayout['ring']): void {
  const path = new Path2D();
  path.arc(ring.center.x, ring.center.y, ring.radius, 0, TAU);
  engrave(ctx, path, { color: PALETTE.gold, width: 0.7, alpha: 0.55 });
  for (let i = 0; i < 8; i++) {
    const mark = polar(ring.center, ring.radius, (i / 8) * TAU);
    sparkle(ctx, { ...mark, size: 2.6, color: PALETTE.gold, alpha: 0.8 });
  }
}

/** Halo behind the tower: nothing at rank 1, a gold ring at rank 2, the school emblem at rank 3. */
export function drawRankHalo(ctx: Ctx2D, decor: RankDecor, layout: HaloLayout): void {
  if (decor.rank === 2) drawGoldRing(ctx, layout.ring);
  if (decor.rank !== 3) return;
  const shape = SCHOOL_EMBLEMS[decor.school]?.(layout.emblem);
  if (!shape) return;
  drawStainedEmblem(ctx, {
    shape,
    bounds: layout.emblem,
    seed: decor.seed,
    colors: schoolGlass(decor.school),
    opacity: EMBLEM_OPACITY,
    // Same stained-glass paint and frame as the tower's lines, so the bands line up.
    rim: createMetal(ctx, decor, layout.frame),
  });
}

interface StarContext {
  size: number;
  decor: RankDecor;
}

const STAR_STYLE: Readonly<Record<Rank, { size: number; spacing: number }>> = {
  1: { size: 2.4, spacing: 7 },
  2: { size: 3.4, spacing: 8.5 },
  3: { size: 5.2, spacing: 11 },
};

const STAR_PAINTERS: Readonly<Record<Rank, (ctx: Ctx2D, at: Point, star: StarContext) => void>> = {
  1: (ctx, at, star) => {
    sparkle(ctx, { ...at, size: star.size, color: PALETTE.silver });
  },
  2: (ctx, at, star) => {
    sparkle(ctx, { ...at, size: star.size + 1.2, color: PALETTE.ink, alpha: 0.9 });
    glow(ctx, { ...at, radius: star.size * 1.8, color: PALETTE.gold, intensity: 0.4 });
    sparkle(ctx, { ...at, size: star.size, color: PALETTE.gold });
  },
  3: (ctx, at, star) => {
    glow(ctx, { ...at, radius: star.size * 2.2, color: PALETTE.starlight, intensity: 0.35 });
    drawGlassStar(ctx, { center: at, size: star.size, colors: jewelColors(star.decor.school) });
  },
};

/** One star per rank, centred on the plinth front. */
export function drawRankStars(ctx: Ctx2D, decor: RankDecor, row: Point): void {
  const { size, spacing } = STAR_STYLE[decor.rank];
  for (let i = 0; i < decor.rank; i++) {
    const at = { x: row.x + (i - (decor.rank - 1) / 2) * spacing, y: row.y };
    STAR_PAINTERS[decor.rank](ctx, at, { size, decor });
  }
}
