import type { SchoolId } from '@/core/tokens';
import type { AvatarDef, SpellDef, VialRules } from './castDefinitions';
import type { LinkRules } from './links';
import type { AuguryRules } from './prophecies';
import type { PlacedTower, RiteDef, SanctuaryDef, Terrain } from './sanctuaryDefinitions';
import type { Modifier } from './stats';
import type { World } from './world';

/**
 * Shapes of the content the simulation runs on (GDD §14.6). Content files are plain data
 * declared with these types; the systems never know a particular enemy, tower or wave.
 */
export type EnemyArchetype = 'walker' | 'flyer' | 'swarm' | 'boss';

/**
 * Enemy traits (GDD §4.8): each type has one implementation (sim/traits.ts) and combines with
 * any archetype. Affixes are traits too, and so are a boss's phases.
 */
export type TraitDef =
  /** Stat modifiers, only below a share of its life when `below` is set (Armoured, Hasty, Enraged). */
  | {
      readonly type: 'modifiers';
      readonly modifiers: readonly Modifier<EnemyStat>[];
      readonly below?: number;
    }
  /** Life regained per second. */
  | { readonly type: 'regen'; readonly perSecond: number }
  /** Share of a school's damage it shrugs off. */
  | { readonly type: 'resist'; readonly school: SchoolId; readonly share: number }
  /** Untargetable unless a tower or the avatar stands within `revealRadius` (Veiled). */
  | { readonly type: 'invisible'; readonly revealRadius: number }
  /** Immune to damage for `duration` seconds out of every `every` (Spectre). */
  | { readonly type: 'phase'; readonly every: number; readonly duration: number }
  /** Splits into `count` enemies of another kind when it dies (Splitter). */
  | { readonly type: 'split'; readonly into: string; readonly count: number }
  /** Lends modifiers to the other enemies around it, and may heal them (Cantor). */
  | {
      readonly type: 'aura';
      readonly radius: number;
      readonly modifiers: readonly Modifier<EnemyStat>[];
      readonly healPerSecond?: number;
    }
  /** Brings forth `count` enemies every `every` seconds (Ink Mother). */
  | {
      readonly type: 'spawner';
      readonly enemy: string;
      readonly every: number;
      readonly count: number;
    }
  /** On death, silences the towers around it for `disable` seconds (Explosive affix). */
  | { readonly type: 'explosive'; readonly radius: number; readonly disable: number }
  /** Every `every` seconds, silences the nearest tower within `radius` (Breaker). */
  | {
      readonly type: 'saboteur';
      readonly radius: number;
      readonly every: number;
      readonly disable: number;
    }
  /**
   * Every `every` seconds, strips the towers within `radius` of what others lend them —
   * supports, the avatar's aura, Merid's lines — for `duration` seconds (Snuffer).
   */
  | {
      readonly type: 'dispel';
      readonly radius: number;
      readonly every: number;
      readonly duration: number;
    }
  /**
   * Opens a dormant second breach of the sanctuary, and brings forth `count` enemies there every
   * `every` seconds (the Ink Shepherd's second phase).
   */
  | {
      readonly type: 'openBreach';
      readonly enemy: string;
      readonly every: number;
      readonly count: number;
    }
  /** Every `every` seconds, turns the tiles around a tower into ink (its third phase). */
  | { readonly type: 'inkErase'; readonly every: number; readonly radius: number }
  /** Slain, it leaves a vial while a slot is free, or else a reliquary of this rarity (Carrier). */
  | { readonly type: 'carrier'; readonly rarity: string };

/** An affix (GDD §4.8): traits added to a normal enemy, which makes it an elite. */
export interface AffixDef {
  readonly id: string;
  readonly traits: readonly TraitDef[];
}

export interface EnemyDef {
  readonly id: string;
  readonly archetype: EnemyArchetype;
  readonly hp: number;
  /** Tiles per second. */
  readonly speed: number;
  /** Flat damage reduction per hit. */
  readonly armor: number;
  /** Body radius in tiles, used for hits. */
  readonly radius: number;
  /** Star Core points lost when the enemy gets through. */
  readonly leakDamage: number;
  /** Glimmer earned for the kill. */
  readonly reward: number;
  readonly traits?: readonly TraitDef[];
  /** Swarm archetype: how many come together, and how far apart they spread (tiles). */
  readonly swarm?: { readonly size: number; readonly spread: number };
  /** Boss archetype: the traits each phase adds once its life falls below a share. */
  readonly phases?: readonly { readonly below: number; readonly traits: readonly TraitDef[] }[];
  /** Id of the visual recipe that draws it. */
  readonly visual: string;
}

export interface WaveGroup {
  readonly enemy: string;
  readonly count: number;
  /** Seconds between two spawns of the group. */
  readonly every: number;
  /** Seconds after the wave starts. */
  readonly delay: number;
  /** Affixes that make the group's enemies elites. */
  readonly affixes?: readonly string[];
}

export interface WaveDef {
  readonly groups: readonly WaveGroup[];
}

/** Economy and pacing of a combat (GDD §4.2, §4.3, §9). */
export interface CombatRules {
  readonly startingGlimmer: number;
  readonly coreHp: number;
  /** Glimmer granted when a wave has finished spawning: base + perWave × wave number. */
  readonly waveBonus: { readonly base: number; readonly perWave: number };
  /** Glimmer per second of countdown skipped by calling a wave early. */
  readonly earlyCallPerSecond: number;
  /** Seconds before the first wave, then between two waves. */
  readonly firstCountdown: number;
  readonly betweenWaves: number;
  /** Levels, branches, sales and ranks (GDD §4.3, §4.4). */
  readonly progression: Progression;
  /** Mana for the spells (GDD §4.2): passive regeneration and a little per kill. */
  readonly mana: {
    readonly max: number;
    readonly start: number;
    readonly perSecond: number;
    readonly perKill: number;
  };
}

/** Shared effects, reused by towers, spells, reactions, relics and Rites (GDD §4.4: actions). */
export type Action =
  /** A damage action may carry its striker's critical chance (rolled when it lands). */
  | {
      readonly type: 'damage';
      readonly amount: number;
      readonly crit?: Crit;
      /** The school striking, for resistances. */
      readonly school?: SchoolId;
    }
  /** Adds stacks (one by default) of a status of the content. */
  | { readonly type: 'applyStatus'; readonly status: string; readonly stacks?: number }
  /** Sends a walking enemy back along its path, this many tiles (GDD §4.4: knockback). */
  | { readonly type: 'knockback'; readonly distance: number };

/** Critical hits (GDD §4.5: the Tempest school): a chance to multiply the damage. */
export interface Crit {
  readonly chance: number;
  readonly multiplier: number;
}

/** A lasting area on the ground (GDD §4.4: createZone), striking the enemies inside at a rhythm. */
export interface ZoneDef {
  /** Tiles. */
  readonly radius: number;
  /** Seconds before its first strike (a comet falling); at once by default. */
  readonly delay?: number;
  /** Seconds. */
  readonly duration: number;
  /** Seconds between two strikes. */
  readonly every: number;
  readonly actions: readonly Action[];
}

/** Enemy stats that statuses, affixes and relics change through modifiers (GDD §14.6). */
export type EnemyStat = 'speed' | 'armor' | 'damageTaken';

/** A lasting effect on enemies (GDD §4.5), as data: the systems know no status by name. */
export interface StatusDef {
  readonly id: string;
  /** The school it belongs to, which also gives its colour on screen. */
  readonly school: SchoolId;
  /** Seconds; each application starts it again. */
  readonly duration: number;
  /** Each application adds a stack, up to this many. */
  readonly maxStacks: number;
  /** Per stack (add and increased scale with the stacks). */
  readonly modifiers?: readonly Modifier<EnemyStat>[];
  /** Per stack; ignores armour. */
  readonly damagePerSecond?: number;
  /** Once at its maximum stacks, the status turns into this one (Slow becomes Frozen). */
  readonly becomes?: string;
  /** The next direct hit leaps on to the nearest other enemy, then the status ends (Electrified). */
  readonly discharge?: { readonly range: number; readonly share: number };
}

/** Two statuses meeting on an enemy (GDD §4.5, §14.6): some are consumed, an effect bursts out. */
export interface ReactionDef {
  readonly id: string;
  readonly requires: readonly [string, string];
  /** At least one of the required statuses, so reactions always end. */
  readonly consumes: readonly string[];
  /** On the enemy, or on every enemy around it when there is a radius (tiles). */
  readonly actions: readonly Action[];
  readonly radius?: number;
}

/**
 * Projectiles (GDD §4.9): straight by default; homing and lobbed are motions among others.
 * A lobbed projectile touches nothing in flight and lands on the aimed point.
 */
export interface ProjectileDef {
  readonly motion: 'straight' | 'homing' | 'lob';
  readonly aim: 'current' | 'lead';
  /** Tiles per second. */
  readonly speed: number;
  /** Extra tiles travelled beyond the aimed point (0: vanishes there). */
  readonly persistence: number;
  /** Hit radius in tiles. */
  readonly radius: number;
  /** Enemies it goes through after the first. */
  readonly pierce?: number;
  /** Strikes every enemy within this many tiles of where it hits or lands. */
  readonly explosion?: number;
  /** Leaves a lasting zone where it hits or lands. */
  readonly zone?: ZoneDef;
  /** Fired as a fan of several projectiles, `spread` degrees wide. */
  readonly volley?: { readonly count: number; readonly spread: number };
  /** Bursts into shards on its first hit; each carries a share of the damage over `reach` tiles. */
  readonly split?: {
    readonly count: number;
    readonly spread: number;
    readonly share: number;
    readonly reach: number;
  };
  /** Leaps on to another enemy within `range` after a hit, `count` times. */
  readonly bounce?: { readonly count: number; readonly range: number };
  readonly visual: string;
}

/** Cone archetype (GDD §4.4): a breath towards the target, `angle` degrees wide. */
export interface ConeDef {
  readonly angle: number;
}

/** Beam archetype (GDD §4.4): its damage grows while it stays on the same enemy. */
export interface BeamDef {
  /** Extra damage multiplier gained per second on the same enemy. */
  readonly rampPerSecond: number;
  readonly maxRamp: number;
}

export interface ChainDef {
  /** Extra enemies hit after the first. */
  readonly jumps: number;
  /** Tiles between two links. */
  readonly jumpRange: number;
  /** Damage multiplier applied at each jump. */
  readonly falloff: number;
}

/** What attacking towers and the avatar have in common (GDD §4.4, §4.7). */
export interface Attack {
  /** Seconds between two attacks. */
  readonly cooldown: number;
  readonly onHit: readonly Action[];
  readonly crit?: Crit;
}

/** Tower stats that modifiers can change (GDD §14.6); `damage` multiplies the damage dealt. */
/** `echo`: chance that a shot is fired a second time (GDD §4.5: the Boreal Mirror). */
export type TowerStat =
  'range' | 'damage' | 'attackSpeed' | 'critChance' | 'critMultiplier' | 'echo';

interface TowerBase {
  readonly id: string;
  readonly school: SchoolId;
  /** Glimmer. */
  readonly cost: number;
  /** Tiles, measured from the tile centre (GDD §4.4); a support's aura radius. */
  readonly range: number;
  /** What its own levels 2 and 3 add, on top of the shared progression. */
  readonly levels?: readonly [TowerStage, TowerStage];
  /** The specialisations offered at level 3 (GDD §4.4: level 4A or 4B). */
  readonly branches?: Readonly<Record<Branch, TowerStage>>;
  /**
   * Schools it may take, one drawn for every wave among those of the Grimoire, with what its
   * hits do in each (GDD §7.2: the Wheel of Augurs).
   */
  readonly turns?: readonly TowerTurn[];
  readonly visual: string;
}

export interface TowerTurn {
  readonly school: SchoolId;
  readonly onHit: readonly Action[];
}

/**
 * One tier of a school's resonance (GDD §4.5), reached with 2, 4 or 6 towers of the school on
 * the map; tiers add up. Each tier lends modifiers to the school's towers, strengthens one of
 * its statuses, or sets off an effect when an enemy carrying a status dies.
 */
export interface ResonanceTier {
  readonly towerModifiers?: readonly Modifier<TowerStat>[];
  /** Extra power of a status: its damage and modifiers grow by this share. */
  readonly statusPower?: { readonly status: string; readonly power: number };
  readonly onKill?: {
    readonly status: string;
    readonly radius: number;
    readonly actions: readonly Action[];
  };
}

export interface ResonanceDef {
  readonly school: SchoolId;
  readonly tiers: Readonly<Partial<Record<2 | 4 | 6, ResonanceTier>>>;
}

export function defineResonance(def: ResonanceDef): ResonanceDef {
  return def;
}

export type Branch = 'A' | 'B';
export type Rank = 1 | 2 | 3;

/** Fields a stage of a tower may replace: its archetype, its attack, its projectile… */
export interface TowerChanges {
  readonly archetype?: TowerArchetype;
  readonly cooldown?: number;
  readonly onHit?: readonly Action[];
  readonly crit?: Crit;
  readonly projectile?: ProjectileDef;
  readonly chain?: ChainDef;
  readonly cone?: ConeDef;
  readonly beam?: BeamDef;
  readonly buffs?: readonly Modifier<TowerStat>[];
}

/** One step of a tower's growth (GDD §4.4): modifiers on its stats and fields it replaces. */
export interface TowerStage {
  readonly modifiers?: readonly Modifier<TowerStat>[];
  readonly changes?: TowerChanges;
}

/**
 * How towers grow (GDD §4.3, §4.4, §9), shared by every tower: costs as shares of the tower's
 * own cost, the stats every level adds, sales, the surcharge on copies, and the ranks.
 */
export interface Progression {
  /** Cost of levels 2 and 3, as shares of the tower's cost. */
  readonly levelCosts: readonly [number, number];
  /** What levels 2 and 3 add to every tower, before its own stages. */
  readonly levels: readonly [TowerStage, TowerStage];
  /** Cost of a branch, as a share of the tower's cost. */
  readonly branchCost: number;
  /** Share of the Glimmer spent that a sale gives back (all of it during the same wave). */
  readonly refund: number;
  /** Extra cost of each copy of a tower already on the map, as a share of its cost. */
  readonly copySurcharge: number;
  /** What ranks 2 and 3 of a tower type add (its Awakening comes with the content, P7). */
  readonly ranks: Readonly<Record<2 | 3, readonly Modifier<TowerStat>[]>>;
}

/** A tower is data on one archetype (GDD §4.4): the archetype decides how it attacks. */
export type TowerDef =
  /** Artillery fires like a shooter; its lobbed projectile makes the difference. */
  | (TowerBase &
      Attack & { readonly archetype: 'shooter' | 'artillery'; readonly projectile: ProjectileDef })
  | (TowerBase & Attack & { readonly archetype: 'chain'; readonly chain: ChainDef })
  | (TowerBase & Attack & { readonly archetype: 'pulse' })
  | (TowerBase & Attack & { readonly archetype: 'cone'; readonly cone: ConeDef })
  | (TowerBase & Attack & { readonly archetype: 'beam'; readonly beam: BeamDef })
  /**
   * Supports never attack: they lend their modifiers to the towers within their range. A
   * support that links across draws Merid's lines along its whole row and column (GDD §7.1).
   */
  | (TowerBase & {
      readonly archetype: 'support';
      readonly buffs: readonly Modifier<TowerStat>[];
      readonly linksAcross?: boolean;
    });

export type TowerArchetype = TowerDef['archetype'];

export interface CombatSetup {
  readonly sanctuary: SanctuaryDef;
  readonly towers: Readonly<Record<string, TowerDef>>;
  readonly enemies: Readonly<Record<string, EnemyDef>>;
  readonly waves: readonly WaveDef[];
  readonly avatar: AvatarDef;
  /** The spells of the Grimoire, in slot order (GDD §4.6). */
  readonly spells: readonly SpellDef[];
  readonly statuses: Readonly<Record<string, StatusDef>>;
  readonly reactions: readonly ReactionDef[];
  readonly resonances: readonly ResonanceDef[];
  readonly affixes: Readonly<Record<string, AffixDef>>;
  /** Relics of the Grimoire, equipped when the combat starts (GDD §8). */
  readonly relics?: readonly RelicDef[];
  /** Star Core points at the start, when the run brings it wounded (its maximum is in the rules). */
  readonly coreStart?: number;
  /** Rank of each tower type for this run (★1 when absent), from the Grimoire (GDD §4.4). */
  readonly ranks?: Readonly<Record<string, Rank>>;
  /** Slots of the sanctuary woken by the act's stars so far (GDD §5.2). */
  readonly terrain?: readonly Terrain[];
  /** Towers already standing, left by the act's earlier combats (GDD §5.3). */
  readonly placed?: readonly PlacedTower[];
  /** The Rite the sigil grants at the boss, usable once (GDD §5.2). */
  readonly rite?: RiteDef;
  /** Merid's constellation lines, when Merid plays (GDD §7.1). */
  readonly links?: LinkRules;
  /** Aléa's prophecies and Fortune, when Aléa plays (GDD §7.2). */
  readonly augury?: AuguryRules;
  /** The vials carried into the combat, and those Carriers may leave (GDD §8). */
  readonly vials?: VialRules;
  readonly rules: CombatRules;
  /** The combat's own seed (GDD §14.7: one stream per star of the Night); 1 when unset. */
  readonly seed?: number;
}

export function defineEnemy(def: EnemyDef): EnemyDef {
  return def;
}

export function defineAffix(def: AffixDef): AffixDef {
  return def;
}

/**
 * A relic (GDD §8): a passive effect that bends the rules. It never touches a system: equipped,
 * it hangs hooks on the TriggerBus and owned effects (sim/owned.ts), all under its own id.
 */
export interface RelicDef {
  readonly id: string;
  readonly equip: (world: World) => void;
}

export function defineRelic(def: RelicDef): RelicDef {
  return def;
}

export function defineTower<T extends TowerDef>(def: T): T {
  return def;
}

export function defineStatus(def: StatusDef): StatusDef {
  return def;
}

export function defineReaction(def: ReactionDef): ReactionDef {
  return def;
}

export type { AvatarDef, SpellDef, VialDef, VialRules } from './castDefinitions';
export { defineAvatar, defineSpell, defineVial } from './castDefinitions';
