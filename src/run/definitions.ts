import type { AvatarDef, Rank, RelicDef } from '@/sim/definitions';
import type { LinkRules } from '@/sim/links';
import type { AuguryRules } from '@/sim/prophecies';
import type { SanctuaryDef } from '@/sim/sanctuaryDefinitions';
import type { StardustRates } from './stardust';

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
  /** Terrain influences the stars may carry (GDD §5.2). */
  readonly influences: readonly string[];
  /** The act's sanctuary templates; one is drawn for the act (GDD §4.1). */
  readonly sanctuaries: readonly SanctuaryDef[];
  /** Enemy families a combat may bring, shown as omens (GDD §5.2). */
  readonly families: readonly string[];
  /** Families that only show up from a row on, once the player has found their feet. */
  readonly laterFamilies?: { readonly fromRow: number; readonly families: readonly string[] };
  /** Enemies that only come as the elites of red and black stars (GDD §4.8: the Ink Mother). */
  readonly elites?: readonly string[];
  /** The Mother Star's enemy, met in the last wave of the boss combat. */
  readonly boss: string;
  /** Affixes drawn for the elites of the red stars (GDD §4.8). */
  readonly affixes: readonly string[];
  /** Black stars hidden in the act, shown from a Corruption tier on (GDD §5.1). */
  readonly blackStars: number;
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
  readonly blackStar: number;
  /** Corruption a red star adds. */
  readonly eliteCorruption: number;
  /** Chance that a combat star also gives a reliquary; the other fighting stars always do. */
  readonly combatReliquary: number;
  /** Rarity of the reliquary each kind of fighting star gives (GDD §6). */
  readonly reliquaries: Readonly<Record<'combat' | 'elite' | 'boss' | 'blackStar', Rarity>>;
}

/** What the player owns during a run (GDD §2.4): tower types and their ranks, spells, relics. */
export interface Grimoire {
  readonly towers: Readonly<Record<string, Rank>>;
  readonly spells: readonly string[];
  readonly relics: readonly string[];
  /** Lasting harms (GDD §8), worn in combat like relics; the Peddler lifts them. */
  readonly curses: readonly string[];
}

/** What a choice of a star does to the Night (GDD §5.1, §8): shared by every kind of star. */
export type RunEffect =
  | { readonly type: 'starshards'; readonly amount: number }
  | { readonly type: 'corruption'; readonly amount: number }
  /** Star Core points mended, never above its maximum; a negative amount wounds it, never below 1. */
  | { readonly type: 'heal'; readonly amount: number }
  | { readonly type: 'reliquary'; readonly rarity: Rarity }
  /** A curse the Grimoire does not hold yet. */
  | { readonly type: 'curse' }
  /** A rank for a tower of the Grimoire still below ★3. */
  | { readonly type: 'rankUp' }
  | { readonly type: 'relic'; readonly id: string }
  | { readonly type: 'spell'; readonly id: string }
  /** Lifts this curse, or the oldest one when no id is given. */
  | { readonly type: 'cleanse'; readonly id?: string }
  /** A vial for a free slot (GDD §8). */
  | { readonly type: 'vial'; readonly id: string };

/** One choice of a star that is not fought; a cost is paid in Starshards. */
export interface Choice {
  readonly id: string;
  readonly cost?: number;
  readonly effects: readonly RunEffect[];
}

/** An Omen (GDD §5.1): a small story with choices, drawn for a star. */
export interface EventDef {
  readonly id: string;
  readonly choices: readonly Choice[];
}

/**
 * A tier of Corruption (GDD §5.2): from its threshold on, its effects add to the tiers below.
 * Chances are between 0 and 1.
 */
export interface CorruptionTier {
  readonly at: number;
  /** Extra hit points of every enemy, as a share. */
  readonly enemyHp?: number;
  /** Chance that a reliquary rises one rarity. */
  readonly reliquaryRise?: number;
  /** Plain combats bring affixed enemies too. */
  readonly affixedCombats?: boolean;
  /** The act's black stars show and can be reached. */
  readonly blackStars?: boolean;
  /** Chance that a combat's last wave brings an Eclipse: an enemy with two affixes. */
  readonly eclipse?: number;
  /** A rising reliquary may reach the divine. */
  readonly divine?: boolean;
}

/** The Peddler's prices in Starshards (GDD §5.1, §9): a relic or a spell costs by its rarity. */
export interface Prices {
  readonly reliquary: number;
  readonly item: Readonly<Record<Rarity, number>>;
  readonly cleanse: number;
  readonly vial: number;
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
  /** Glimmer at the start of the Night, and the share of the act's investment that flows back. */
  readonly glimmer: { readonly start: number; readonly reflux: number };
  /** The choices of the Crypt and the Altar (GDD §5.1). */
  readonly crypt: readonly Choice[];
  readonly altar: readonly Choice[];
  readonly events: readonly EventDef[];
  /** Curses a Night may bring upon the Grimoire. */
  readonly curses: readonly string[];
  readonly corruption: readonly CorruptionTier[];
  /** Rows ahead whose omens can be read; farther ones are fogged (GDD §5.2). */
  readonly omenRange: number;
  readonly prices: Prices;
  /** Vials (GDD §8): the ones that exist, and how many the Night may carry. */
  readonly vials: { readonly ids: readonly string[]; readonly slots: number };
  /** Aléa's Fortune (GDD §7.2): its ceiling, what a common find brings, a reliquary's redraw. */
  readonly fortune: { readonly max: number; readonly commonFind: number; readonly reroll: number };
  readonly reliquaries: ReliquaryRules;
  /** The playable Astromancers; the first one is chosen when none is named (GDD §7). */
  readonly characters: readonly CharacterDef[];
  readonly coreHp: number;
  readonly rewards: Rewards;
  /** What a Night brings to the Astrarium when it ends (GDD §10). */
  readonly stardust: StardustRates;
  /** Mana added to every combat's rules by the Mechanism's talents (GDD §10). */
  readonly mana?: { readonly max: number; readonly start: number; readonly regen: number };
}

/**
 * A playable Astromancer (GDD §7): an avatar of their own (aura, ability), a passive worn in
 * every combat like a relic, and the Grimoire a Night starts with.
 */
export interface CharacterDef {
  readonly id: string;
  readonly avatar: AvatarDef;
  readonly passive?: RelicDef;
  /** Merid's constellation lines (GDD §7.1). */
  readonly links?: LinkRules;
  /** Aléa's prophecies; with them comes Fortune (GDD §7.2). */
  readonly augury?: AuguryRules;
  readonly grimoire: Grimoire;
  /** Playable from the start, or once a first Night has ended (GDD §7.2, §10). */
  readonly unlock: 'start' | 'firstNight';
}

export function defineCharacter(def: CharacterDef): CharacterDef {
  return def;
}

export function defineAct(def: ActDef): ActDef {
  return def;
}
