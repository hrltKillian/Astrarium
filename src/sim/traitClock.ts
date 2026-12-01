import { secondsToTicks } from '@/core/fixedLoop';
import type { TraitDef } from './definitions';
import type { Enemy, World } from './world';

/** What every trait behaviour shares (GDD §4.8): its clock, and the shape of a behaviour. */
type Trait<K extends TraitDef['type']> = Extract<TraitDef, { type: K }>;

/** Where a trait acts this tick: its enemy, and how long the trait has been active. */
export interface TraitTick {
  world: World;
  enemy: Enemy;
  /** Ticks since the trait became active. */
  clock: number;
}

export interface Behaviour<K extends TraitDef['type']> {
  tick?: (at: TraitTick, trait: Trait<K>) => void;
  onDeath?: (world: World, enemy: Enemy, trait: Trait<K>) => void;
}

export const every = (clock: number, seconds: number): boolean =>
  clock > 0 && clock % secondsToTicks(seconds) === 0;
