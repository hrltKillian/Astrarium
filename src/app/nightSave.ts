import { RUN_SETUP } from '@/content/run';
import { NEW_PROFILE, type Profile } from '@/meta/profile';
import type { RunSetup } from '@/run/definitions';
import type { RunState } from '@/run/runState';
import { fromSave, toSave, type RunSave } from '@/run/save';
import type { SaveSlot } from '@/save/saveSlot';

/**
 * The saves in the browser (GDD §14.9). The Night's autosave is written at each step of the
 * flow and cleared when the Night ends; the profile is kept apart. An unreadable save, or one
 * the content no longer fits, is ignored.
 */
/**
 * The saved Night laid over the game's setup: the base one, or the one its boons (talents and
 * milestones of its start) make of it.
 */
export async function loadNight(
  slot: SaveSlot<RunSave>,
  setupOf: (save: RunSave) => RunSetup = () => RUN_SETUP,
): Promise<RunState | null> {
  try {
    const save = await slot.load();
    const run = save && fromSave(save, setupOf(save));
    return run?.outcome === 'playing' ? run : null;
  } catch (error) {
    console.warn('Saved Night ignored', error);
    return null;
  }
}

export function saveNight(slot: SaveSlot<RunSave>, run: RunState): void {
  const write = run.outcome === 'playing' ? slot.save(toSave(run)) : slot.clear();
  write.catch((error: unknown) => {
    console.warn('Night not saved', error);
  });
}

export async function loadProfile(slot: SaveSlot<Profile>): Promise<Profile> {
  try {
    return { ...NEW_PROFILE, ...(await slot.load()) };
  } catch (error) {
    console.warn('Saved profile ignored', error);
    return NEW_PROFILE;
  }
}

export function saveProfile(slot: SaveSlot<Profile>, profile: Profile): void {
  slot.save(profile).catch((error: unknown) => {
    console.warn('Profile not saved', error);
  });
}
