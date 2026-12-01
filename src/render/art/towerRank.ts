import { PALETTE, RARITY_COLORS, SCHOOL_COLORS, type SchoolId } from '@/core/tokens';
import { engrave, glow, sparkle } from './artKit';
import type { Point } from '@/core/vec2';
import { polar, TAU } from './geometry';
import { drawGlassStar, drawRosette, stainedGlassPaint } from './stainedGlass';
import type { Rank } from './towerFrame';
import type { Ctx2D, VisualFrame } from './visual';

/**
 * How a tower shows its fusion rank (GDD §4.4): silver engraving at ★1, gold at ★2,
 * stained-glass lines, halo and stars at ★3. Rank stars stay readable without colour.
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

/** Jewel palette shared by every stained-glass element of a tower (halo, stars, lines). */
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

export function drawRankHalo(
  ctx: Ctx2D,
  decor: RankDecor,
  halo: { center: Point; radius: number },
): void {
  if (decor.rank === 3) {
    // The school colour is listed twice on purpose: it dominates the rosette.
    const colors = [SCHOOL_COLORS[decor.school], ...jewelColors(decor.school)];
    drawRosette(ctx, { ...halo, seed: decor.seed, colors, opacity: 0.42 });
    return;
  }
  if (decor.rank !== 2) return;
  const ring = new Path2D();
  ring.arc(halo.center.x, halo.center.y, halo.radius, 0, TAU);
  engrave(ctx, ring, { color: PALETTE.gold, width: 0.7, alpha: 0.55 });
  for (let i = 0; i < 8; i++) {
    const mark = polar(halo.center, halo.radius, (i / 8) * TAU);
    sparkle(ctx, { ...mark, size: 2.6, color: PALETTE.gold, alpha: 0.8 });
  }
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
