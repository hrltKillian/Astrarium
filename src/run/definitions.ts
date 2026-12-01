import type { Rank } from '@/sim/definitions';

/**
 * Shapes of the run content (GDD §5): acts, their constellations and the Grimoire. Content
 * files declare acts with these types; the run systems know no act in particular.
 */
export type NodeKind =
  'combat' | 'elite' | 'crypt' | 'merchant' | 'omen' | 'altar' | 'blackStar' | 'boss';

/** The four celestial Houses whose glyphs draw the sigil (GDD §5.2). */
export type House = 'crown' | 'serpent' | 'chalice' | 'eye';

export const HOUSES: readonly House[] = ['crown', 'serpent', 'chalice', 'eye'];

export interface KindWeight {
  readonly kind: NodeKind;
  readonly weight: number;
  /** First row where it may appear (0-based). */
  readonly fromRow?: number;
}

export interface ActDef {
  readonly id: string;
  /** Rows of stars; the boss stands alone on the last one. */
  readonly rows: number;
  /** Stars on each row before the boss: at least, at most. */
  readonly width: readonly [number, number];
  /** Kinds drawn for the middle rows (the first row is combats, the one before the boss rests). */
  readonly kinds: readonly KindWeight[];
  /** Kinds offered on the row before the boss. */
  readonly restKinds: readonly NodeKind[];
  /** Terrain influences the stars may carry (GDD §5.2, P3.6). */
  readonly influences: readonly string[];
  /** Enemy families a combat may bring, shown as omens (GDD §5.2). */
  readonly families: readonly string[];
}

/** What the player owns during a run (GDD §2.4): tower types and their ranks, spells, relics. */
export interface Grimoire {
  readonly towers: Readonly<Record<string, Rank>>;
  readonly spells: readonly string[];
  readonly relics: readonly string[];
}

export interface RunSetup {
  readonly acts: readonly ActDef[];
  /** The Grimoire a Night starts with (the Astromancer's, GDD §7). */
  readonly grimoire: Grimoire;
  readonly coreHp: number;
}

export function defineAct(def: ActDef): ActDef {
  return def;
}
