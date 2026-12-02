import type { SchoolId } from '@/core/tokens';
import type { Point } from '@/core/vec2';

/**
 * What happened during a tick, for rendering and audio (GDD §14.1). The simulation only
 * emits these; presentation layers read them and never write back.
 */
export type FxEvent =
  | { type: 'waveStart'; wave: number }
  | { type: 'leak'; enemyId: number; at: Point }
  | { type: 'death'; enemyId: number; at: Point; boss: boolean }
  | { type: 'towerBuilt'; towerId: number }
  | { type: 'towerUpgraded'; towerId: number }
  | { type: 'towerSold'; at: Point }
  | { type: 'shot'; sourceId: number }
  /** `sourceId`: the tower or avatar whose shot it was. */
  | { type: 'hit'; at: Point; school?: SchoolId; sourceId: number }
  | { type: 'fizzle'; at: Point; school?: SchoolId }
  | { type: 'chain'; towerId: number; points: readonly Point[] }
  | { type: 'pulse'; towerId: number; radius: number }
  | { type: 'spell'; spell: string; at: Point; radius: number; school?: SchoolId }
  /** Two statuses met (radius 0 when it only strikes the enemy itself). */
  | { type: 'reaction'; reaction: string; at: Point; radius: number; schools: readonly SchoolId[] }
  | { type: 'discharge'; from: Point; to: Point; school: SchoolId }
  | { type: 'crit'; at: Point; amount: number }
  /** Towers silenced by a saboteur or an explosion (radius in tiles). */
  | { type: 'sabotage'; at: Point; radius: number }
  | { type: 'dispel'; at: Point; radius: number }
  | { type: 'breach'; route: number }
  | { type: 'inkErase'; tiles: readonly (readonly [number, number])[] }
  | { type: 'bossPhase'; at: Point; phase: number }
  /** A relic made itself felt somewhere (GDD §8). */
  | { type: 'relic'; relic: string; at: Point }
  | { type: 'explosion'; at: Point; radius: number; school?: SchoolId }
  /** A breath from a tower towards `direction` (unit vector), `angle` degrees wide. */
  | { type: 'cone'; towerId: number; direction: Point; range: number; angle: number }
  | { type: 'rite'; rite: string }
  | { type: 'vial'; vial: string }
  | { type: 'prophecy'; prophecy: string; fulfilled: boolean }
  | { type: 'ability'; ability: string; from: Point; to: Point }
  | { type: 'dice'; at: Point; radius: number; faces: readonly [number, number] }
  | { type: 'commandRejected'; reason: string };
