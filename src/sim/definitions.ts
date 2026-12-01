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

export interface CombatSetup {
  readonly sanctuary: SanctuaryDef;
  readonly enemies: Readonly<Record<string, EnemyDef>>;
  readonly waves: readonly WaveDef[];
  readonly rules: CombatRules;
}

export function defineEnemy(def: EnemyDef): EnemyDef {
  return def;
}
