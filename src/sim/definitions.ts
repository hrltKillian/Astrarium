import type { SchoolId } from '@/core/tokens';
import type { Tile } from './grid';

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
}

/** Lasting effects on enemies (GDD §4.5). */
export type StatusId = 'burn' | 'slow';

/** Shared effects, reused by towers, spells and later relics (GDD §4.4: actions). */
export type Action =
  | { readonly type: 'damage'; readonly amount: number }
  | {
      readonly type: 'applyStatus';
      readonly status: StatusId;
      /** Burn: damage per second. Slow: fraction of speed removed (0 to 1). */
      readonly magnitude: number;
      /** Seconds. */
      readonly duration: number;
    };

/** Projectiles (GDD §4.9): straight by default; homing is one motion among others. */
export interface ProjectileDef {
  readonly motion: 'straight' | 'homing';
  readonly aim: 'current' | 'lead';
  /** Tiles per second. */
  readonly speed: number;
  /** Extra tiles travelled beyond the aimed point (0: vanishes there). */
  readonly persistence: number;
  /** Hit radius in tiles. */
  readonly radius: number;
  readonly visual: string;
}

export interface ChainDef {
  /** Extra enemies hit after the first. */
  readonly jumps: number;
  /** Tiles between two links. */
  readonly jumpRange: number;
  /** Damage multiplier applied at each jump. */
  readonly falloff: number;
}

interface TowerBase {
  readonly id: string;
  readonly school: SchoolId;
  /** Glimmer. */
  readonly cost: number;
  /** Tiles, measured from the tile centre (GDD §4.4). */
  readonly range: number;
  /** Seconds between two attacks. */
  readonly cooldown: number;
  readonly onHit: readonly Action[];
  readonly visual: string;
}

/** A tower is data on one archetype (GDD §4.4): the archetype decides how it attacks. */
export type TowerDef =
  | (TowerBase & { readonly archetype: 'shooter'; readonly projectile: ProjectileDef })
  | (TowerBase & { readonly archetype: 'chain'; readonly chain: ChainDef })
  | (TowerBase & { readonly archetype: 'pulse' });

export type TowerArchetype = TowerDef['archetype'];

export interface CombatSetup {
  readonly sanctuary: SanctuaryDef;
  readonly towers: Readonly<Record<string, TowerDef>>;
  readonly enemies: Readonly<Record<string, EnemyDef>>;
  readonly waves: readonly WaveDef[];
  readonly rules: CombatRules;
}

export function defineEnemy(def: EnemyDef): EnemyDef {
  return def;
}

export function defineTower<T extends TowerDef>(def: T): T {
  return def;
}
