import { forkRng, type Rng } from '@/core/rng';
import { generateConstellation, starById, type Constellation, type Star } from './constellation';
import { isHidden } from './corruption';
import type { ActDef, CharacterDef, Grimoire, RunSetup } from './definitions';
import type { Reliquary } from './reliquaries';
import { awaken, freshSanctuary, refluxOf, type SanctuaryState } from './sanctuary';

/**
 * A Night (GDD §3, §5): the state of a run, plain data a save can hold. The player crosses
 * each act's constellation star by star, carrying the Star Core, Starshards, Corruption and
 * the Grimoire from one star to the next.
 */
export interface RunState {
  readonly seed: number;
  readonly setup: RunSetup;
  /** Id of the Astromancer playing the Night (GDD §7). */
  readonly character: string;
  /** Index of the current act. */
  act: number;
  map: Constellation;
  /** Stars reached in this act, in order; the last is where the player stands. */
  path: string[];
  /** The star where the player stands has been fought or visited (a reload resumes it if not). */
  resolved: boolean;
  coreHp: number;
  starshards: number;
  /** 0 to 100 (GDD §5.2). */
  corruption: number;
  /** Aléa's Fortune (GDD §7.2); stays 0 for the others. */
  fortune: number;
  /** Vials carried from combat to combat (GDD §8). */
  vials: string[];
  /** Fights won over the Night, for its Stardust (GDD §9, §10). */
  tally: { combats: number; elites: number; bosses: number };
  grimoire: Grimoire;
  /** Reliquaries opened since the last Epic or better (GDD §6: pity). */
  pity: number;
  /** Reliquaries won and not opened yet, their contents drawn when won (GDD §6). */
  reliquaries: Reliquary[];
  /** Choices already taken at the current star (the Peddler sells each item once). */
  taken: string[];
  /** The act's sanctuary: its towers, Glimmer and woken terrain (GDD §5.2, §5.3). */
  sanctuary: SanctuaryState;
  /** The run's random streams, one per concern, so loot never shifts the shop (GDD §14.7). */
  streams: { loot: Rng; shop: Rng; events: Rng };
  outcome: 'playing' | 'victory' | 'defeat';
  /**
   * What the Astrarium lent the Night when it began (GDD §10): talents learnt and milestones
   * reached. A resumed Night keeps them, whatever was learnt since. Older saves have none.
   */
  boons?: { readonly talents: readonly string[]; readonly milestones: readonly string[] };
}

function actOf(setup: RunSetup, act: number): ActDef {
  const def = setup.acts[act];
  if (!def) throw new Error(`No act ${String(act)}`);
  return def;
}

function mapOf(def: ActDef, seed: number): Constellation {
  return generateConstellation(def, forkRng(seed, `map:${def.id}`));
}

/** The Astromancer of a Night: the one named, or the first of the setup. */
export function characterOf(setup: RunSetup, id?: string): CharacterDef {
  const character =
    setup.characters.find((candidate) => candidate.id === id) ?? setup.characters[0];
  if (!character) throw new Error('No playable Astromancer');
  return character;
}

export function startRun(setup: RunSetup, seed: number, characterId?: string): RunState {
  const act = actOf(setup, 0);
  const character = characterOf(setup, characterId);
  return {
    seed,
    setup,
    character: character.id,
    act: 0,
    map: mapOf(act, seed),
    path: [],
    resolved: true,
    coreHp: setup.coreHp,
    starshards: 0,
    corruption: 0,
    fortune: 0,
    vials: [],
    tally: { combats: 0, elites: 0, bosses: 0 },
    grimoire: character.grimoire,
    pity: 0,
    reliquaries: [],
    taken: [],
    sanctuary: freshSanctuary(act, seed, setup.glimmer.start),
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

/**
 * Stars the player may travel to: the first row at the start of an act, then the links ahead,
 * black stars only once the Corruption reveals them.
 */
export function reachableStars(run: RunState): Star[] {
  const here = currentStar(run);
  const ahead = here
    ? here.next.flatMap((id) => starById(run.map, id) ?? [])
    : run.map.stars.filter((star) => star.row === 0);
  return ahead.filter((star) => !isHidden(run, star));
}

/** Moves to a reachable star, which wakes its influence; false and nothing changes otherwise. */
export function travel(run: RunState, starId: string): boolean {
  if (run.outcome !== 'playing' || !run.resolved) return false;
  const star = reachableStars(run).find((candidate) => candidate.id === starId);
  if (!star) return false;
  run.path.push(starId);
  run.resolved = false;
  run.taken = [];
  awaken(run, star);
  return true;
}

/**
 * After the boss: the next act's constellation and an empty sanctuary, with the Reflux of the
 * Glimmer invested in this one; or the end of the Night (GDD §5.3).
 */
export function nextAct(run: RunState): void {
  if (run.act + 1 >= run.setup.acts.length) {
    run.outcome = 'victory';
    return;
  }
  const glimmer = run.setup.glimmer.start + refluxOf(run);
  run.act += 1;
  const act = actOf(run.setup, run.act);
  run.map = mapOf(act, run.seed);
  run.path = [];
  run.resolved = true;
  run.sanctuary = freshSanctuary(act, run.seed, glimmer);
}
