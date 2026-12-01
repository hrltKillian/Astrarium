import { forkRng, pickFrom } from '@/core/rng';
import type { PlacedTower, SanctuaryDef, Terrain, TerrainEffect } from '@/sim/sanctuaryDefinitions';
import type { Star } from './constellation';
import type { ActDef } from './definitions';
import type { RunState } from './runState';

/**
 * The act's sanctuary between its combats (GDD §5.2, §5.3, §14.5): one template drawn for the
 * act, the towers and the Glimmer each combat leaves, and the dormant slots the stars woke.
 * Plain data a save can hold; the combat world is rebuilt from it each time.
 */
export interface SanctuaryState {
  /** Id of the act's template. */
  readonly template: string;
  towers: PlacedTower[];
  glimmer: number;
  /** Slots woken so far: an influence and the index of one of its dormant slots. */
  woken: { readonly influence: string; readonly slot: number }[];
}

export function freshSanctuary(act: ActDef, seed: number, glimmer: number): SanctuaryState {
  const template = pickFrom(forkRng(seed, `sanctuary:${act.id}`), act.sanctuaries);
  return { template: template.id, towers: [], glimmer, woken: [] };
}

export function templateOf(run: RunState): SanctuaryDef {
  const act = run.setup.acts[run.act];
  const template = act?.sanctuaries.find(({ id }) => id === run.sanctuary.template);
  if (!template) throw new Error(`No sanctuary "${run.sanctuary.template}"`);
  return template;
}

/** A star wakes one free dormant slot of its influence, drawn for the star (GDD §5.2). */
export function awaken(run: RunState, star: Star): void {
  const { influence } = star;
  if (!influence) return;
  const slots = templateOf(run).dormant?.[influence] ?? [];
  const taken = run.sanctuary.woken.filter((woken) => woken.influence === influence);
  const free = slots
    .map((_, slot) => slot)
    .filter((slot) => !taken.some((woken) => woken.slot === slot));
  if (free.length === 0) return;
  const slot = pickFrom(forkRng(run.seed, `terrain:${star.id}`), free);
  run.sanctuary.woken.push({ influence, slot });
}

/** The woken slots as the combat reads them, with what each influence does. */
export function terrainOf(
  run: RunState,
  effects: Readonly<Record<string, TerrainEffect>>,
): Terrain[] {
  const { dormant } = templateOf(run);
  return run.sanctuary.woken.flatMap(({ influence, slot }) => {
    const tiles = dormant?.[influence]?.[slot];
    const effect = effects[influence];
    return tiles && effect ? [{ influence, tiles, effect }] : [];
  });
}

/** What a combat leaves on the sanctuary for the next one. */
export function keepSanctuary(
  run: RunState,
  left: { towers: PlacedTower[]; glimmer: number },
): void {
  run.sanctuary.towers = left.towers;
  run.sanctuary.glimmer = left.glimmer;
}

/** Part of the Glimmer invested in the act's towers flows back into the next act (GDD §5.3). */
export function refluxOf(run: RunState): number {
  const invested = run.sanctuary.towers.reduce((sum, tower) => sum + tower.spent, 0);
  return Math.floor(invested * run.setup.glimmer.reflux);
}
