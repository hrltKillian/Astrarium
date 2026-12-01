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
  /** The Mother Star's enemy, met in the last wave of the boss combat. */
  readonly boss: string;
  /** Affixes drawn for the elites of the red stars (GDD §4.8). */
  readonly affixes: readonly string[];
  /** How hard the waves grow (GDD §4.3), in threat: enemies cost their reward. */
  readonly pace: { readonly firstWave: number; readonly perWave: number; readonly perRow: number };
}

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'divine';

/** What the stars give (GDD §5.1, §6, §9). */
export interface Rewards {
  /** Starshards of a combat star: at least, at most. */
  readonly combat: readonly [number, number];
  readonly elite: number;
  readonly boss: number;
  /** Corruption a red star adds. */
  readonly eliteCorruption: number;
  /** Chance that a combat star also gives a common reliquary; elites and bosses always do. */
  readonly combatReliquary: number;
}

/** What the player owns during a run (GDD §2.4): tower types and their ranks, spells, relics. */
export interface Grimoire {
  readonly towers: Readonly<Record<string, Rank>>;
  readonly spells: readonly string[];
  readonly relics: readonly string[];
}

/** What reliquaries may hold, and how rare each item is (GDD §6). */
export interface LootTable {
  readonly towers: Readonly<Record<string, Rarity>>;
  readonly spells: Readonly<Record<string, Rarity>>;
  readonly relics: Readonly<Record<string, Rarity>>;
}

/** How reliquaries open (GDD §6), shared by every Night. */
export interface ReliquaryRules {
  /** Openings below Epic after which the next reliquary is at least Epic (pity). */
  readonly pity: number;
  /** Starshards a duplicate gives when it cannot raise anything any more. */
  readonly duplicateStarshards: number;
}

export interface RunSetup {
  readonly acts: readonly ActDef[];
  readonly loot: LootTable;
  readonly reliquaries: ReliquaryRules;
  /** The Grimoire a Night starts with (the Astromancer's, GDD §7). */
  readonly grimoire: Grimoire;
  readonly coreHp: number;
  readonly rewards: Rewards;
}

export function defineAct(def: ActDef): ActDef {
  return def;
}
