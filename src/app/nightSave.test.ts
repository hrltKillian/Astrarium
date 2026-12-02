import { describe, expect, it } from 'vitest';
import { RUN_SETUP } from '@/content/run';
import { createMemoryStorage } from '@/platform/storage';
import { reachableStars, startRun, travel } from '@/run/runState';
import { RUN_SLOT, type RunSave } from '@/run/save';
import { createSaveSlot } from '@/save/saveSlot';
import fixture from './fixtures/night-v1.json';
import { loadNight, saveNight } from './nightSave';

/** The Night's autosave (GDD §14.9, §16: old saves must keep loading). */
function slot() {
  const storage = createMemoryStorage();
  return { storage, slot: createSaveSlot<RunSave>(storage, RUN_SLOT) };
}

describe('the Night autosave', () => {
  it('loads a save of the first version, ready to play on', async () => {
    const { storage, slot: runSlot } = slot();
    await storage.set(RUN_SLOT.key, JSON.stringify(fixture));
    const run = await loadNight(runSlot);
    expect(run?.path).toEqual(fixture.data.path);
    expect(run?.sanctuary.towers).toHaveLength(1);
    const next = run && reachableStars(run)[0];
    expect(run && next && travel(run, next.id)).toBe(true);
  });

  it('keeps a Night in play and forgets an ended one', async () => {
    const { slot: runSlot } = slot();
    const run = startRun(RUN_SETUP, 3);
    saveNight(runSlot, run);
    await Promise.resolve();
    expect((await loadNight(runSlot))?.seed).toBe(3);
    run.outcome = 'defeat';
    saveNight(runSlot, run);
    await Promise.resolve();
    expect(await loadNight(runSlot)).toBeNull();
  });

  it('ignores a save it cannot read', async () => {
    const { storage, slot: runSlot } = slot();
    await storage.set(RUN_SLOT.key, '{"schemaVersion": 99, "data": {}}');
    expect(await loadNight(runSlot)).toBeNull();
  });

  it('resumes a Night with the boons it began with, not those learnt since', async () => {
    const { slot: runSlot } = slot();
    const run = startRun(RUN_SETUP, 5);
    run.boons = { talents: ['bulwark'], milestones: [] };
    saveNight(runSlot, run);
    await Promise.resolve();
    let asked: RunSave['boons'];
    const resumed = await loadNight(runSlot, (save) => {
      asked = save.boons;
      return RUN_SETUP;
    });
    expect(resumed?.seed).toBe(5);
    expect(asked).toEqual({ talents: ['bulwark'], milestones: [] });
  });
});
