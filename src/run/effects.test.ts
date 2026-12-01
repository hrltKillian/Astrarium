import { describe, expect, it } from 'vitest';
import { applyEffects } from './effects';
import { startRun } from './runState';
import { TEST_RUN_SETUP } from './testSetup';

const fresh = () => startRun(TEST_RUN_SETUP, 4);

describe('run effects', () => {
  it('keep the Star Core, Starshards and Corruption within their bounds', () => {
    const run = fresh();
    run.coreHp = 15;
    applyEffects(run, [
      { type: 'heal', amount: 10 },
      { type: 'starshards', amount: -5 },
      { type: 'corruption', amount: 120 },
    ]);
    expect([run.coreHp, run.starshards, run.corruption]).toEqual([20, 0, 100]);
  });

  it('bring each curse once, and lift a named curse or the oldest', () => {
    const run = fresh();
    applyEffects(run, [{ type: 'curse' }, { type: 'curse' }, { type: 'curse' }]);
    expect([...run.grimoire.curses].sort()).toEqual(['hex', 'jinx']);
    const [oldest, newest] = run.grimoire.curses;
    applyEffects(run, [{ type: 'cleanse' }]);
    expect(run.grimoire.curses).toEqual([newest]);
    applyEffects(run, [{ type: 'cleanse', id: newest }]);
    expect(oldest).toBeDefined();
    expect(run.grimoire.curses).toEqual([]);
  });

  it('raise a tower rank up to ★3, and add relics, spells and reliquaries', () => {
    const run = fresh();
    applyEffects(run, [{ type: 'rankUp' }, { type: 'rankUp' }]);
    expect(run.grimoire.towers.shooter).toBe(3);
    applyEffects(run, [
      { type: 'relic', id: 'charm' },
      { type: 'spell', id: 'blast' },
      { type: 'reliquary', rarity: 'rare' },
    ]);
    expect([run.grimoire.relics, run.grimoire.spells]).toEqual([['charm'], ['blast']]);
    expect(run.reliquaries[0]?.rarity).toBe('rare');
  });
});

describe('a wounding choice', () => {
  it('never takes the Star Core below one point', () => {
    const run = startRun(TEST_RUN_SETUP, 4);
    run.coreHp = 3;
    applyEffects(run, [{ type: 'heal', amount: -10 }]);
    expect(run.coreHp).toBe(1);
  });
});
