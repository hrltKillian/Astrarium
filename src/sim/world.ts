/**
 * Combat simulation state. Deliberately minimal for now (KISS): it only counts ticks.
 * Entity pools and systems are added in P1 (GDD §14.5), when real content needs them.
 */
export interface World {
  tick: number;
}

export function createWorld(): World {
  return { tick: 0 };
}

export function stepWorld(world: World): void {
  world.tick += 1;
}
