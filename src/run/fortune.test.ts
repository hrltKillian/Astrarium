import { describe, expect, it } from 'vitest';
import { AVATAR } from '@/sim/testSetup';
import type { RunSetup } from './definitions';
import { canReroll, gainFortune, rerollReliquary } from './fortune';
import { grantReliquary, openReliquary } from './reliquaries';
import { startRun } from './runState';
import { RUN_SLOT } from './save';
import { TEST_RUN_SETUP } from './testSetup';

/** Aléa's Fortune (GDD §7.2). */
const AUGUR_SETUP: RunSetup = {
  ...TEST_RUN_SETUP,
  characters: [
    {
      id: 'augur',
      avatar: AVATAR,
      augury: { prophecies: [], leakFortune: 3 },
      grimoire: { towers: { shooter: 1 }, spells: [], relics: [], curses: [] },
      unlock: 'start',
    },
  ],
};

describe('Fortune', () => {
  it('only gathers for an Astromancer who reads omens, up to its ceiling', () => {
    const plain = startRun(TEST_RUN_SETUP, 1);
    gainFortune(plain, 20);
    expect(plain.fortune).toBe(0);
    const augur = startRun(AUGUR_SETUP, 1);
    gainFortune(augur, 80);
    gainFortune(augur, 80);
    expect(augur.fortune).toBe(100);
  });

  it('comes with common finds, and draws a reliquary anew for its price', () => {
    const run = startRun(AUGUR_SETUP, 2);
    run.reliquaries.push({
      rarity: 'common',
      offers: [{ kind: 'tower', id: 'shooter', rarity: 'common' }],
    });
    openReliquary(run, 0);
    expect(run.fortune).toBe(5);
    grantReliquary(run, 'legendary');
    expect(canReroll(run)).toBe(false);
    run.fortune = 40;
    expect(rerollReliquary(run)).toBe(true);
    expect([run.fortune, run.reliquaries[0]?.rarity]).toEqual([10, 'legendary']);
  });

  it('is brought to old saves by their migration, and so are the vials', () => {
    const [toV2, toV3] = RUN_SLOT.migrations;
    expect(toV2?.({ seed: 1 })).toEqual({ seed: 1, fortune: 0 });
    expect(toV2?.({ fortune: 12 })).toEqual({ fortune: 12 });
    expect(toV3?.({ seed: 1 })).toEqual({ seed: 1, vials: [] });
  });
});
