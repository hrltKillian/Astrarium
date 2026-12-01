import { pickFrom } from '@/core/rng';
import type { Rank } from '@/sim/definitions';
import type { RunEffect } from './definitions';
import { grantReliquary } from './reliquaries';
import type { RunState } from './runState';

/**
 * Applies what a choice does to the Night (GDD §5.1, §8). Every star that is not fought —
 * Crypt, Altar, Omen, Peddler — goes through these few effects.
 */
function addCurse(run: RunState): void {
  const free = run.setup.curses.filter((id) => !run.grimoire.curses.includes(id));
  if (free.length === 0) return;
  const curse = pickFrom(run.streams.events, free);
  run.grimoire = { ...run.grimoire, curses: [...run.grimoire.curses, curse] };
}

function rankUp(run: RunState): void {
  const below = Object.entries(run.grimoire.towers).filter(([, rank]) => rank < 3);
  if (below.length === 0) return;
  const [id, rank] = pickFrom(run.streams.events, below);
  const towers = { ...run.grimoire.towers, [id]: (rank + 1) as Rank };
  run.grimoire = { ...run.grimoire, towers };
}

const APPLY: {
  readonly [K in RunEffect['type']]: (
    run: RunState,
    effect: Extract<RunEffect, { type: K }>,
  ) => void;
} = {
  starshards: (run, { amount }) => {
    run.starshards = Math.max(0, run.starshards + amount);
  },
  corruption: (run, { amount }) => {
    run.corruption = Math.min(100, Math.max(0, run.corruption + amount));
  },
  /** A negative amount wounds the Star Core, never below one point: a choice cannot kill. */
  heal: (run, { amount }) => {
    run.coreHp = Math.max(1, Math.min(run.setup.coreHp, run.coreHp + amount));
  },
  reliquary: (run, { rarity }) => {
    grantReliquary(run, rarity);
  },
  curse: addCurse,
  rankUp,
  relic: (run, { id }) => {
    run.grimoire = { ...run.grimoire, relics: [...run.grimoire.relics, id] };
  },
  spell: (run, { id }) => {
    run.grimoire = { ...run.grimoire, spells: [...run.grimoire.spells, id] };
  },
  vial: (run, { id }) => {
    if (run.vials.length < run.setup.vials.slots) run.vials = [...run.vials, id];
  },
  cleanse: (run, { id = run.grimoire.curses[0] }) => {
    run.grimoire = { ...run.grimoire, curses: run.grimoire.curses.filter((curse) => curse !== id) };
  },
};

export function applyEffects(run: RunState, effects: readonly RunEffect[]): void {
  for (const effect of effects) {
    (APPLY[effect.type] as (run: RunState, effect: RunEffect) => void)(run, effect);
  }
}
