import { describe, expect, it } from 'vitest';
import { grantReliquary } from './reliquaries';
import { reachableStars, startRun, travel } from './runState';
import { fromSave, toSave } from './save';
import { TEST_RUN_SETUP } from './testSetup';

/** A save goes through JSON, as the storage keeps it. */
const throughJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function playedRun() {
  const run = startRun(TEST_RUN_SETUP, 11);
  const first = reachableStars(run)[0];
  if (first) travel(run, first.id);
  run.starshards = 37;
  grantReliquary(run, 'rare');
  return run;
}

describe('the Night save', () => {
  it('keeps everything but the content, which the game lays back over it', () => {
    const run = playedRun();
    const save = throughJson(toSave(run));
    expect(save).not.toHaveProperty('setup');
    expect(fromSave(save, TEST_RUN_SETUP)).toEqual(run);
  });

  it('carries on the random streams exactly', () => {
    const run = playedRun();
    const reloaded = fromSave(throughJson(toSave(run)), TEST_RUN_SETUP);
    expect(reloaded && grantReliquary(reloaded, 'epic')).toEqual(grantReliquary(run, 'epic'));
  });

  it('is ignored when the content no longer fits it', () => {
    const save = throughJson(toSave(playedRun()));
    const otherAct = {
      ...TEST_RUN_SETUP.acts[0],
      id: 'renamed',
    } as (typeof TEST_RUN_SETUP.acts)[0];
    expect(fromSave(save, { ...TEST_RUN_SETUP, acts: [otherAct] })).toBeNull();
    expect(fromSave({ ...save, act: 5 }, TEST_RUN_SETUP)).toBeNull();
  });
});
