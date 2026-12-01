import { RUN_SETUP } from '@/content/run';
import type { RunState } from '@/run/runState';
import { fromSave, toSave, type RunSave } from '@/run/save';
import type { SaveSlot } from '@/save/saveSlot';

/**
 * The Night's autosave in the browser (GDD §14.9): written at each step of the flow, cleared
 * when the Night ends. An unreadable save, or one the content no longer fits, is ignored.
 */
export async function loadNight(slot: SaveSlot<RunSave>): Promise<RunState | null> {
  try {
    const save = await slot.load();
    const run = save && fromSave(save, RUN_SETUP);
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
