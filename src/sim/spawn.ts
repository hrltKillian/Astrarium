import { pointAlong } from '@/core/polyline';
import { nextFloat } from '@/core/rng';
import type { EnemyDef, TraitDef } from './definitions';
import { routeAt } from './terrain';
import type { Enemy, World } from './world';

/**
 * Bringing enemies onto the path (GDD §4.8). An enemy carries the traits of its kind and of its
 * affixes (an elite); a swarm comes as a group spread around the path.
 */
export interface Arrival {
  /** Tiles after the breach (waves bring them at 0). */
  travelled?: number;
  /** Ids of the affixes that make it an elite. */
  affixes?: readonly string[];
  /** Sideways offset from the path, in tiles. */
  lateral?: number;
  /** The route it walks (the main one by default). */
  route?: number;
}

function traitsOf(world: World, def: EnemyDef, affixes: readonly string[]): TraitDef[] {
  const fromAffixes = affixes.flatMap((id) => world.setup.affixes[id]?.traits ?? []);
  return [...(def.traits ?? []), ...fromAffixes];
}

export function addEnemy(world: World, def: EnemyDef, arrival: Arrival | number = {}): Enemy {
  const {
    travelled = 0,
    affixes = [],
    lateral = 0,
    route = 0,
  } = typeof arrival === 'number' ? { travelled: arrival } : arrival;
  const { point } = pointAlong(routeAt(world, route).points, travelled);
  const traits = traitsOf(world, def, affixes);
  const enemy: Enemy = {
    id: world.nextId++,
    def,
    hp: def.hp,
    position: point,
    previous: point,
    velocity: { x: 0, y: 0 },
    travelled,
    statuses: [],
    traits,
    affixes,
    clocks: traits.map(() => 0),
    phasesReached: 0,
    hidden: false,
    immune: false,
    lateral,
    route,
    reachedCore: false,
    alive: true,
  };
  world.enemies.push(enemy);
  if (!world.met.includes(def.id)) world.met.push(def.id);
  return enemy;
}

/** Brings one enemy, or a whole swarm spread around the path, from the combat's random stream. */
export function spawnGroup(world: World, def: EnemyDef, arrival: Arrival = {}): void {
  const swarm = def.swarm;
  if (!swarm) {
    addEnemy(world, def, arrival);
    return;
  }
  for (let i = 0; i < swarm.size; i++) {
    const lateral = (nextFloat(world.rng) * 2 - 1) * swarm.spread;
    const behind = nextFloat(world.rng) * swarm.spread;
    const travelled = Math.max(0, (arrival.travelled ?? 0) - behind);
    addEnemy(world, def, { ...arrival, travelled, lateral });
  }
}
