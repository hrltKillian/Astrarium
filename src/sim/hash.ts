import { hashString } from '@/core/rng';
import type { World } from './world';

/** Fingerprint of the simulation state: equal hashes mean identical runs (determinism, replays). */
export function stateHash(world: World): number {
  const enemies = world.enemies.map((e) => [e.id, e.hp, e.position.x, e.position.y]);
  const snapshot = {
    tick: world.tick,
    coreHp: world.coreHp,
    glimmer: world.glimmer,
    mana: world.mana,
    rng: world.rng.state,
    avatar: [world.avatar.position.x, world.avatar.position.y],
    outcome: world.outcome,
    wave: world.waves.next,
    enemies,
  };
  return hashString(JSON.stringify(snapshot));
}
