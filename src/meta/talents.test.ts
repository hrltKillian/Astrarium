import { describe, expect, it } from 'vitest';
import { combatFor } from '@/run/combatSetup';
import { startRun } from '@/run/runState';
import { TEST_RUN_SETUP } from '@/run/testSetup';
import { QUIET_SETUP } from '@/sim/testSetup';
import { NEW_PROFILE } from './profile';
import { canLearn, learn, withTalents, type TalentDef } from './talents';

/** The Mechanism (GDD §10): talents bought with Stardust, laid over the Night's setup. */
const TALENTS: readonly TalentDef[] = [
  { id: 'core', branch: 'rampart', cost: 10, effect: { kind: 'coreHp', amount: 3 } },
  {
    id: 'well',
    branch: 'arcana',
    cost: 10,
    requires: 'core',
    effect: { kind: 'mana', max: 10, regen: 0.5 },
  },
  { id: 'purse', branch: 'fortune', cost: 10, effect: { kind: 'prices', share: 0.1 } },
  { id: 'sight', branch: 'cartography', cost: 10, effect: { kind: 'omenRange', amount: 1 } },
];

describe('the Mechanism', () => {
  it('teaches a talent for its Stardust, once its branch allows', () => {
    const rich = { ...NEW_PROFILE, stardust: 25 };
    const [core, well] = TALENTS;
    if (!core || !well) throw new Error('No talents');
    expect(canLearn(rich, well)).toBe(false);
    const learnt = learn(learn(rich, core), well);
    expect([learnt.talents, learnt.stardust]).toEqual([['core', 'well'], 5]);
    expect(canLearn(learnt, core)).toBe(false);
  });

  it('lays its talents over the Night and its combats', () => {
    const setup = withTalents(TEST_RUN_SETUP, ['core', 'well', 'purse', 'sight'], TALENTS);
    expect([setup.coreHp, setup.omenRange, setup.prices.reliquary]).toEqual([
      TEST_RUN_SETUP.coreHp + 3,
      TEST_RUN_SETUP.omenRange + 1,
      45,
    ]);
    const run = startRun(setup, 1);
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    const content = { base: QUIET_SETUP, relics: {}, influences: {}, rites: {}, vials: {} };
    const { rules } = combatFor(content, run, star);
    expect([rules.coreHp, rules.mana.max, rules.mana.perSecond]).toEqual([
      setup.coreHp,
      QUIET_SETUP.rules.mana.max + 10,
      QUIET_SETUP.rules.mana.perSecond * 1.5,
    ]);
  });
});
