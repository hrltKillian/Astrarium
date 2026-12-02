import { pickFrom } from '@/core/rng';
import type { Enemy, World } from './world';
import { addHook } from './triggers';
import { turnsOf } from './turns';

/**
 * Aléa's prophecies (GDD §7.2): at the start of each wave, an objective is drawn for it. Met,
 * it pays Glimmer at once and Fortune for the Night; it fails when the wave ends unmet, or as
 * soon as it can no longer be met. Escaping Hollow also bring a little Fortune.
 */
export type ProphecyGoal =
  /** No Hollow gets through before the next wave. */
  | { readonly kind: 'noLeak' }
  /** Enough kills, of Hollow bearing a status when one is named. */
  | { readonly kind: 'kills'; readonly count: number; readonly status?: string }
  | { readonly kind: 'reactions'; readonly count: number };

export interface ProphecyDef {
  readonly id: string;
  readonly goal: ProphecyGoal;
  readonly reward: { readonly glimmer?: number; readonly fortune?: number };
}

/** Aléa's augury, as data on the character. */
export interface AuguryRules {
  readonly prophecies: readonly ProphecyDef[];
  /** Fortune each escaping Hollow brings. */
  readonly leakFortune: number;
}

export interface Prophecy {
  readonly def: ProphecyDef;
  progress: number;
  state: 'open' | 'fulfilled' | 'failed';
}

const OWNER = 'augury';

function settle(world: World, fulfilled: boolean): void {
  const prophecy = world.prophecy;
  if (!prophecy || prophecy.state !== 'open') return;
  prophecy.state = fulfilled ? 'fulfilled' : 'failed';
  if (fulfilled) {
    world.glimmer += prophecy.def.reward.glimmer ?? 0;
    world.fortune += prophecy.def.reward.fortune ?? 0;
  }
  world.fx.push({ type: 'prophecy', prophecy: prophecy.def.id, fulfilled });
}

/** Whether an event counts for the goal: its kind, and the status a kill must bear. */
function counts(goal: ProphecyGoal, kind: 'kills' | 'reactions', enemy?: Enemy): boolean {
  if (goal.kind !== kind) return false;
  const status = goal.kind === 'kills' ? goal.status : undefined;
  return !status || (enemy?.statuses.some((instance) => instance.def.id === status) ?? false);
}

/** One step towards the goal; met at its count. */
function advance(world: World, kind: 'kills' | 'reactions', enemy?: Enemy): void {
  const prophecy = world.prophecy;
  if (prophecy?.state !== 'open' || !counts(prophecy.def.goal, kind, enemy)) return;
  const { goal } = prophecy.def;
  prophecy.progress += 1;
  if (goal.kind !== 'noLeak' && prophecy.progress >= goal.count) settle(world, true);
}

const STATUS_IN_ACTIONS = /"status":"(\w+)"/g;

/**
 * Statuses the combat can bring about: those its towers (a turning tower, only in the turns it
 * can take), spells and avatar apply anywhere in their data, and those they turn into.
 */
function reachableStatuses(world: World): Set<string> {
  const { spells, avatar, statuses } = world.setup;
  const towers = Object.values(world.setup.towers).map((tower) =>
    tower.turns ? { ...tower, turns: turnsOf(world, tower) } : tower,
  );
  const text = JSON.stringify([towers, spells, avatar]);
  const found = new Set([...text.matchAll(STATUS_IN_ACTIONS)].flatMap((match) => match[1] ?? []));
  for (const id of [...found]) {
    for (
      let next = statuses[id]?.becomes;
      next && !found.has(next);
      next = statuses[next]?.becomes
    ) {
      found.add(next);
    }
  }
  return found;
}

/** Only prophecies the Grimoire can fulfil are drawn: no burning kills without fire. */
function feasible(world: World, prophecies: readonly ProphecyDef[]): ProphecyDef[] {
  const reachable = reachableStatuses(world);
  const reactions = world.setup.reactions.some((reaction) =>
    reaction.requires.every((status) => reachable.has(status)),
  );
  return prophecies.filter(({ goal }) => {
    if (goal.kind === 'reactions') return reactions;
    return goal.kind !== 'kills' || !goal.status || reachable.has(goal.status);
  });
}

/** The wave before is judged, then a new prophecy is drawn from the combat's own stream. */
function foretell(world: World, prophecies: readonly ProphecyDef[]): void {
  settle(world, world.prophecy?.def.goal.kind === 'noLeak');
  if (prophecies.length === 0) return;
  world.prophecy = { def: pickFrom(world.rng, prophecies), progress: 0, state: 'open' };
}

export function hangAugury(world: World): void {
  const augury = world.setup.augury;
  if (!augury) return;
  const hook = { owner: OWNER, priority: 5 } as const;
  const prophecies = feasible(world, augury.prophecies);
  addHook(world, {
    ...hook,
    on: 'waveStarted',
    handle: (current) => {
      foretell(current, prophecies);
    },
  });
  addHook(world, {
    ...hook,
    on: 'enemyKilled',
    handle: (current, { enemy }) => {
      advance(current, 'kills', enemy);
    },
  });
  addHook(world, {
    ...hook,
    on: 'reactionTriggered',
    handle: (current) => {
      advance(current, 'reactions');
    },
  });
  addHook(world, {
    ...hook,
    on: 'enemyLeaked',
    handle: (current) => {
      current.fortune += augury.leakFortune;
      if (current.prophecy?.def.goal.kind === 'noLeak') settle(current, false);
    },
  });
}

/** The last prophecy is judged when the combat is won. */
export function closeProphecy(world: World): void {
  if (world.outcome !== 'victory') return;
  settle(world, world.prophecy?.def.goal.kind === 'noLeak');
}
