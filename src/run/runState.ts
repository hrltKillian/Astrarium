import { forkRng, type Rng } from '@/core/rng';
import { generateConstellation, starById, type Constellation, type Star } from './constellation';
import type { Grimoire, RunSetup } from './definitions';
import type { Reliquary } from './reliquaries';

/**
 * A Night (GDD §3, §5): the state of a run, plain data a save can hold. The player crosses
 * each act's constellation star by star, carrying the Star Core, Starshards, Corruption and
 * the Grimoire from one star to the next.
 */
export interface RunState {
  readonly seed: number;
  readonly setup: RunSetup;
  /** Index of the current act. */
  act: number;
  map: Constellation;
  /** Stars reached in this act, in order; the last is where the player stands. */
  path: string[];
  coreHp: number;
  starshards: number;
  /** 0 to 100 (GDD §5.2). */
  corruption: number;
  grimoire: Grimoire;
  /** Reliquaries opened since the last Epic or better (GDD §6: pity). */
  pity: number;
  /** Reliquaries won and not opened yet, their contents drawn when won (GDD §6). */
  reliquaries: Reliquary[];
  /** Choices already taken at the current star (the Peddler sells each item once). */
  taken: string[];
  /** The run's random streams, one per concern, so loot never shifts the shop (GDD §14.7). */
  streams: { loot: Rng; shop: Rng; events: Rng };
  outcome: 'playing' | 'victory' | 'defeat';
}

function mapOf(setup: RunSetup, seed: number, act: number): Constellation {
  const def = setup.acts[act];
  if (!def) throw new Error(`No act ${String(act)}`);
  return generateConstellation(def, forkRng(seed, `map:${def.id}`));
}

export function startRun(setup: RunSetup, seed: number): RunState {
  return {
    seed,
    setup,
    act: 0,
    map: mapOf(setup, seed, 0),
    path: [],
    coreHp: setup.coreHp,
    starshards: 0,
    corruption: 0,
    grimoire: setup.grimoire,
    pity: 0,
    reliquaries: [],
    taken: [],
    streams: {
      loot: forkRng(seed, 'loot'),
      shop: forkRng(seed, 'shop'),
      events: forkRng(seed, 'events'),
    },
    outcome: 'playing',
  };
}

export function currentStar(run: RunState): Star | undefined {
  const here = run.path[run.path.length - 1];
  return here === undefined ? undefined : starById(run.map, here);
}

/** Stars the player may travel to: the first row at the start of an act, then the links ahead. */
export function reachableStars(run: RunState): Star[] {
  const here = currentStar(run);
  if (!here) return run.map.stars.filter((star) => star.row === 0);
  return here.next.flatMap((id) => starById(run.map, id) ?? []);
}

/** Moves to a reachable star; returns false and changes nothing otherwise. */
export function travel(run: RunState, starId: string): boolean {
  if (run.outcome !== 'playing') return false;
  if (!reachableStars(run).some((star) => star.id === starId)) return false;
  run.path.push(starId);
  run.taken = [];
  return true;
}

/** After the boss: the next act's constellation, or the end of the Night (GDD §5.3). */
export function nextAct(run: RunState): void {
  if (run.act + 1 >= run.setup.acts.length) {
    run.outcome = 'victory';
    return;
  }
  run.act += 1;
  run.map = mapOf(run.setup, run.seed, run.act);
  run.path = [];
}
