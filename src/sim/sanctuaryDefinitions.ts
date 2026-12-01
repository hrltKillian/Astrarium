import type { Action, Branch, EnemyStat, TowerStat } from './definitions';
import type { Tile } from './grid';
import type { Modifier } from './stats';

/**
 * What a combat's ground holds besides its towers and enemies (GDD §4.1, §5.2, §5.3): the
 * sanctuary and its dormant slots, the terrain the influences wake, the towers an act keeps,
 * and the sigil's Rite.
 */
export interface SanctuaryDef {
  readonly id: string;
  /** Corner tiles of the enemy path, from the breach to the Star Core. */
  readonly path: readonly Tile[];
  /**
   * Dormant slots by influence (GDD §5.2), woken by the stars of the act: the tiles each slot
   * covers, or for a second breach the corners of its path to the Star Core.
   */
  readonly dormant?: Readonly<Record<string, readonly (readonly Tile[])[]>>;
}

/** What an influence does to the tiles it wakes (GDD §5.2); content data, one per influence. */
export interface TerrainEffect {
  /** The tiles are the corners of a new path from a second breach. */
  readonly breach?: boolean;
  /** Nothing can be built there, and towers standing there are out of service. */
  readonly blocked?: boolean;
  /** Lent to the towers standing there. */
  readonly towerModifiers?: readonly Modifier<TowerStat>[];
  /** Lent to the enemies passing through. */
  readonly enemyModifiers?: readonly Modifier<EnemyStat>[];
  /** Glimmer added for each enemy that dies there. */
  readonly killGlimmer?: number;
  /** Ranks added to a tower standing there, up to ★3. */
  readonly rankBonus?: number;
}

/** A woken slot of the sanctuary: an influence and the tiles it covers. */
export interface Terrain {
  readonly influence: string;
  readonly tiles: readonly Tile[];
  readonly effect: TerrainEffect;
}

/** A tower that stays on the sanctuary from one combat of the act to the next (GDD §5.3). */
export interface PlacedTower {
  readonly tower: string;
  readonly tile: Tile;
  readonly level: 1 | 2 | 3;
  readonly branch: Branch | null;
  /** Glimmer spent on it: its sale value, and the Reflux at the end of the act. */
  readonly spent: number;
}

/**
 * The Rite of the boss combat (GDD §5.2): what the sigil of the act's path grants, once. Its
 * values are already scaled by the sigil's power.
 */
export interface RiteDef {
  /** House of the sigil, or harmony when the four are there. */
  readonly id: string;
  readonly power: number;
  /** Struck on every enemy on the map. */
  readonly actions?: readonly Action[];
  readonly glimmer?: number;
  readonly mana?: number;
  /** Every spell ready again. */
  readonly refresh?: boolean;
}
