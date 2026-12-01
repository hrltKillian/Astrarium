import type { Point } from '@/core/vec2';
import type { Branch } from './definitions';
import type { Tile } from './grid';

/** Player actions, applied at the start of the next tick (GDD §14.1): one queue for every input. */
export type Command =
  | { type: 'callWave' }
  | { type: 'build'; tower: string; tile: Tile }
  /** Level 2 or 3; at level 3 the branch to take. */
  | { type: 'upgrade'; towerId: number; branch?: Branch }
  | { type: 'sell'; towerId: number }
  | { type: 'moveAvatar'; tile: Tile }
  /** `at` is in tile units. */
  | { type: 'castSpell'; spell: string; at: Point }
  | { type: 'invokeRite' }
  /** `at` is in tile units. */
  | { type: 'useAbility'; at: Point }
  /** A carried vial, by its slot. */
  | { type: 'useVial'; slot: number };
