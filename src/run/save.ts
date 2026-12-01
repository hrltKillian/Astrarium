import type { SlotSpec } from '@/save/saveSlot';
import type { RunSetup } from './definitions';
import type { RunState } from './runState';

/**
 * The Night's autosave (GDD §14.5, §14.9): the run state at each star, never a combat in
 * progress (a reload starts the star's combat again from the sanctuary as it was). The content
 * is not saved: the save names it by id and the game's own setup is laid back over it.
 */
export type RunSave = Omit<RunState, 'setup'>;

/**
 * Each migration upgrades a save of version `index + 1` (GDD §14.9: tested with fixtures).
 * Version 2 brought Aléa's Fortune, version 3 the vials, version 4 the tally of fights won
 * (for the Stardust); a save from before the Astromancers
 * names none, and plays on with the first one.
 */
export const RUN_SLOT: SlotSpec = {
  key: 'run',
  migrations: [
    (data) => ({ fortune: 0, ...(data as object) }),
    (data) => ({ vials: [], ...(data as object) }),
    (data) => ({ tally: { combats: 0, elites: 0, bosses: 0 }, ...(data as object) }),
  ],
};

export function toSave(run: RunState): RunSave {
  return Object.fromEntries(Object.entries(run).filter(([key]) => key !== 'setup')) as RunSave;
}

/** The save laid over the game's setup, or null when the content no longer matches it. */
export function fromSave(save: RunSave, setup: RunSetup): RunState | null {
  const act = setup.acts[save.act];
  const fits =
    act !== undefined &&
    save.map.act === act.id &&
    act.sanctuaries.some((template) => template.id === save.sanctuary.template);
  return fits ? { ...save, setup } : null;
}
