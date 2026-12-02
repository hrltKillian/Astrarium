import { nextFloat } from '@/core/rng';
import type { SchoolId } from '@/core/tokens';
import type { TowerDef, TowerTurn } from './definitions';
import { layoutChanged } from './layout';
import { addHook } from './triggers';
import type { World } from './world';

/**
 * Towers that turn (GDD §7.2: the Wheel of Augurs): at every wave, their school is drawn anew
 * among those of the Grimoire's other towers, and their hits change with it. The draw is the
 * combat's own, so replays stay identical.
 */
const SPREAD = 1000;

/** The turns a tower may take: the schools of the Grimoire's other towers, or all if none. */
export function turnsOf(world: World, def: TowerDef): readonly TowerTurn[] {
  const turns = def.turns ?? [];
  const schools = new Set(
    Object.values(world.setup.towers)
      .filter((tower) => !tower.turns)
      .map((tower) => tower.school),
  );
  const open = turns.filter((turn) => schools.has(turn.school));
  return open.length > 0 ? open : turns;
}

/** The school a tower fights with this wave: its own, or the turn it took (GDD §7.2). */
export function schoolOf(world: World, def: TowerDef): SchoolId {
  return def.turns ? turned(world, def).school : def.school;
}

/** The tower as it fights this wave. */
export function turned(world: World, def: TowerDef): TowerDef {
  const turns = turnsOf(world, def);
  const turn = turns[world.turn % Math.max(1, turns.length)];
  if (!turn || !('onHit' in def)) return def;
  return { ...def, school: turn.school, onHit: turn.onHit };
}

export function hangTurns(world: World): void {
  if (!Object.values(world.setup.towers).some((tower) => tower.turns)) return;
  addHook(world, {
    owner: 'turns',
    on: 'waveStarted',
    priority: 0,
    handle: (current) => {
      current.turn = Math.floor(nextFloat(current.rng) * SPREAD);
      layoutChanged(current);
    },
  });
}
