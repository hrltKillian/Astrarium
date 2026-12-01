import type { SchoolId } from '@/core/tokens';
import type { Tile } from './grid';
import type { Modifier } from './stats';

/**
 * Shapes of the content the simulation runs on (GDD §14.6). Content files are plain data
 * declared with these types; the systems never know a particular enemy, tower or wave.
 */
export type EnemyArchetype = 'walker' | 'flyer';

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
}

export interface WaveDef {
  readonly groups: readonly WaveGroup[];
}

export interface SanctuaryDef {
  readonly id: string;
  /** Corner tiles of the enemy path, from the breach to the Star Core. */
  readonly path: readonly Tile[];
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
  /** Mana for the spells (GDD §4.2): passive regeneration and a little per kill. */
  readonly mana: {
    readonly max: number;
    readonly start: number;
    readonly perSecond: number;
    readonly perKill: number;
  };
}

/** Shared effects, reused by towers, spells, reactions and later relics (GDD §4.4: actions). */
export type Action =
  /** A damage action may carry its striker's critical chance (rolled when it lands). */
  | { readonly type: 'damage'; readonly amount: number; readonly crit?: Crit }
  /** Adds stacks (one by default) of a status of the content. */
  | { readonly type: 'applyStatus'; readonly status: string; readonly stacks?: number };

/** Critical hits (GDD §4.5: the Tempest school): a chance to multiply the damage. */
export interface Crit {
  readonly chance: number;
  readonly multiplier: number;
}

/** A lasting area on the ground (GDD §4.4: createZone), striking the enemies inside at a rhythm. */
export interface ZoneDef {
  /** Tiles. */
  readonly radius: number;
  /** Seconds. */
  readonly duration: number;
  /** Seconds between two strikes. */
  readonly every: number;
  readonly actions: readonly Action[];
}

/** Enemy stats that statuses (and later affixes) change through modifiers (GDD §14.6). */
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
export type TowerStat = 'range' | 'damage' | 'attackSpeed' | 'critChance' | 'critMultiplier';

interface TowerBase {
  readonly id: string;
  readonly school: SchoolId;
  /** Glimmer. */
  readonly cost: number;
  /** Tiles, measured from the tile centre (GDD §4.4); a support's aura radius. */
  readonly range: number;
  readonly visual: string;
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
  /** Supports never attack: they lend their modifiers to the towers within their range. */
  | (TowerBase & { readonly archetype: 'support'; readonly buffs: readonly Modifier<TowerStat>[] });

export type TowerArchetype = TowerDef['archetype'];

/** The Astromancer on the map (GDD §4.7): walks where it is sent and shoots weakly on its own. */
export interface AvatarDef extends Attack {
  readonly id: string;
  /** Tiles. */
  readonly range: number;
  /** Tiles per second. */
  readonly speed: number;
  readonly projectile: ProjectileDef;
  readonly visual: string;
}

/** A spell (GDD §4.6): paid in mana, aimed at a point, affects every enemy around it. */
export interface SpellDef {
  readonly id: string;
  readonly school?: SchoolId;
  /** Mana. */
  readonly cost: number;
  /** Seconds before it can be cast again. */
  readonly cooldown: number;
  /** Tiles around the aimed point. */
  readonly radius: number;
  readonly actions: readonly Action[];
}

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
  readonly rules: CombatRules;
}

export function defineEnemy(def: EnemyDef): EnemyDef {
  return def;
}

export function defineTower<T extends TowerDef>(def: T): T {
  return def;
}

export function defineAvatar(def: AvatarDef): AvatarDef {
  return def;
}

export function defineSpell(def: SpellDef): SpellDef {
  return def;
}

export function defineStatus(def: StatusDef): StatusDef {
  return def;
}

export function defineReaction(def: ReactionDef): ReactionDef {
  return def;
}
