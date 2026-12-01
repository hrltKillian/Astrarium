import { nextFloat, pickFrom as pick, type Rng } from '@/core/rng';
import { HOUSES, type ActDef, type House, type KindWeight, type NodeKind } from './definitions';

/**
 * An act's constellation (GDD §5.1): about fifteen stars on rows, from the first combats to
 * the Mother Star. Each star leads to one or more stars of the next row; links never cross, so
 * every star can be reached and every path ends at the boss. Black stars are added past the
 * right end of a middle row, a detour from the row before to the row after.
 */
export interface Star {
  readonly id: string;
  readonly row: number;
  /** Across the map, from 0 to 1. */
  readonly x: number;
  readonly kind: NodeKind;
  /** Glyph of its celestial House (GDD §5.2: the sigil); the boss has none. */
  readonly house: House | null;
  /** Terrain influence it brings to the sanctuary (GDD §5.2). */
  readonly influence: string | null;
  /** Enemy families shown in its omen (combats). */
  readonly families: readonly string[];
  /** Stars of the next row it leads to. */
  readonly next: readonly string[];
}

export interface Constellation {
  readonly act: string;
  readonly stars: readonly Star[];
}

function weighted(rng: Rng, weights: readonly KindWeight[]): NodeKind {
  const total = weights.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = nextFloat(rng) * total;
  for (const entry of weights) {
    roll -= entry.weight;
    if (roll < 0) return entry.kind;
  }
  return weights[weights.length - 1]?.kind ?? 'combat';
}

function kindFor(rng: Rng, act: ActDef, row: number): NodeKind {
  if (row === 0) return 'combat';
  if (row === act.rows - 1) return 'boss';
  if (row === act.rows - 2) return pick(rng, act.restKinds);
  return weighted(
    rng,
    act.kinds.filter((entry) => row >= (entry.fromRow ?? 0)),
  );
}

function rowWidth(rng: Rng, act: ActDef, row: number): number {
  if (row === act.rows - 1) return 1;
  const [least, most] = act.width;
  return least + Math.floor(nextFloat(rng) * (most - least + 1));
}

/** Stars of a row lead to a run of the next row, in order: links never cross, none is left out. */
function links(index: number, width: number, nextWidth: number): number[] {
  const first = Math.floor((index * nextWidth) / width);
  const last = Math.max(first, Math.ceil(((index + 1) * nextWidth) / width) - 1);
  return Array.from({ length: last - first + 1 }, (_, offset) => first + offset);
}

function families(rng: Rng, act: ActDef, star: { kind: NodeKind; row: number }): string[] {
  if (['crypt', 'merchant', 'omen', 'altar'].includes(star.kind)) return [];
  const later = act.laterFamilies;
  const pool =
    later && star.row >= later.fromRow ? [...act.families, ...later.families] : act.families;
  const first = pick(rng, pool);
  const second = pick(rng, pool);
  return first === second ? [first] : [first, second];
}

export function generateConstellation(act: ActDef, rng: Rng): Constellation {
  const widths = Array.from({ length: act.rows }, (_, row) => rowWidth(rng, act, row));
  const id = (row: number, index: number): string => `${act.id}-${String(row)}-${String(index)}`;
  const stars = widths.flatMap((width, row) =>
    Array.from({ length: width }, (_, index): Star => {
      const kind = kindFor(rng, act, row);
      const nextWidth = widths[row + 1] ?? 0;
      return {
        id: id(row, index),
        row,
        x: (index + 1) / (width + 1),
        kind,
        house: kind === 'boss' ? null : pick(rng, HOUSES),
        influence: kind === 'boss' ? null : pick(rng, act.influences),
        families: families(rng, act, { kind, row }),
        next: nextWidth === 0 ? [] : links(index, width, nextWidth).map((to) => id(row + 1, to)),
      };
    }),
  );
  return { act: act.id, stars: withBlackStars(rng, act, stars) };
}

const BLACK_STAR_X = 0.94;

function rightmost(stars: readonly Star[], row: number): Star | undefined {
  return stars.filter((star) => star.row === row).sort((a, b) => b.x - a.x)[0];
}

/** Drawn last, so the rest of the map is the same with or without them. */
function withBlackStars(rng: Rng, act: ActDef, stars: Star[]): Star[] {
  const rows = Array.from({ length: Math.max(0, act.rows - 4) }, (_, index) => index + 2);
  let result = stars;
  for (let index = 0; index < act.blackStars && rows.length > 0; index++) {
    const row = rows.splice(Math.floor(nextFloat(rng) * rows.length), 1)[0] ?? 2;
    const from = rightmost(result, row - 1);
    const to = rightmost(result, row + 1);
    if (!from || !to) continue;
    const black: Star = {
      id: `${act.id}-${String(row)}-black`,
      row,
      x: BLACK_STAR_X,
      kind: 'blackStar',
      house: pick(rng, HOUSES),
      influence: pick(rng, act.influences),
      families: families(rng, act, { kind: 'blackStar', row }),
      next: [to.id],
    };
    result = [
      ...result.map((star) => (star === from ? { ...star, next: [...star.next, black.id] } : star)),
      black,
    ];
  }
  return result;
}

export function starById(map: Constellation, id: string): Star | undefined {
  return map.stars.find((star) => star.id === id);
}
