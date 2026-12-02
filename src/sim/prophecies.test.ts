import { describe, expect, it } from 'vitest';
import { runActions } from './actions';
import type { ProphecyDef } from './prophecies';
import { addEnemy } from './spawn';
import { defineTower } from './definitions';
import { DUMMY, QUIET_SETUP, SHOOTER } from './testSetup';
import { emit } from './triggers';
import { createWorld, stepWorld, type World } from './world';

/** Aléa's prophecies (GDD §7.2): a goal per wave, paid at once when met. */
const MIXER = defineTower({
  ...SHOOTER,
  id: 'mixer',
  onHit: ['scorch', 'chill', 'spark'].map((status) => ({ type: 'applyStatus', status }) as const),
});

function foreseeing(prophecy: ProphecyDef): World {
  return createWorld({
    ...QUIET_SETUP,
    towers: { mixer: MIXER },
    augury: { prophecies: [prophecy], leakFortune: 3 },
  });
}

const kill = (world: World, statuses = false) => {
  const enemy = addEnemy(world, DUMMY, 2);
  if (statuses) runActions(world, enemy, [{ type: 'applyStatus', status: 'chill' }]);
  runActions(world, enemy, [{ type: 'damage', amount: 1000 }]);
};

describe('prophecies', () => {
  it('pay their Glimmer and Fortune as soon as the kills are made', () => {
    const world = foreseeing({
      id: 'p',
      goal: { kind: 'kills', count: 2 },
      reward: { glimmer: 7, fortune: 5 },
    });
    emit(world, { type: 'waveStarted', wave: 1 });
    const glimmer = world.glimmer;
    kill(world);
    kill(world);
    expect(world.prophecy?.state).toBe('fulfilled');
    expect([world.fortune, world.glimmer - glimmer - 2 * DUMMY.reward]).toEqual([5, 7]);
  });

  it('count only the kills of Hollow bearing the named status', () => {
    const world = foreseeing({
      id: 'p',
      goal: { kind: 'kills', count: 1, status: 'chill' },
      reward: {},
    });
    emit(world, { type: 'waveStarted', wave: 1 });
    kill(world);
    expect(world.prophecy?.progress).toBe(0);
    kill(world, true);
    expect(world.prophecy?.state).toBe('fulfilled');
  });

  it('fail an unmet goal at the next wave, and hold out for a goal of no leak', () => {
    const world = foreseeing({ id: 'p', goal: { kind: 'noLeak' }, reward: { fortune: 10 } });
    emit(world, { type: 'waveStarted', wave: 1 });
    emit(world, { type: 'waveStarted', wave: 2 });
    expect(world.fortune).toBe(10);
    const leaking = addEnemy(world, DUMMY, world.routes[0].length - 0.01);
    leaking.reachedCore = true;
    stepWorld(world);
    expect([world.prophecy?.state, world.fortune]).toEqual(['failed', 13]);
  });

  it('count reactions', () => {
    const world = foreseeing({ id: 'p', goal: { kind: 'reactions', count: 1 }, reward: {} });
    emit(world, { type: 'waveStarted', wave: 1 });
    emit(world, { type: 'reactionTriggered', reaction: 'shock' });
    expect(world.prophecy?.state).toBe('fulfilled');
  });
});

describe('the prophecies drawn', () => {
  it('are only those the combat can fulfil', () => {
    const burning: ProphecyDef = {
      id: 'b',
      goal: { kind: 'kills', count: 1, status: 'never' },
      reward: {},
    };
    const world = createWorld({
      ...QUIET_SETUP,
      augury: {
        prophecies: [burning, { id: 'held', goal: { kind: 'noLeak' }, reward: {} }],
        leakFortune: 0,
      },
    });
    for (let wave = 1; wave <= 10; wave++) {
      emit(world, { type: 'waveStarted', wave });
      expect(world.prophecy?.def.id).toBe('held');
    }
  });

  it('leave out what a turning tower cannot turn to with this Grimoire', () => {
    const wheel = defineTower({
      ...SHOOTER,
      id: 'wheel',
      school: 'tempest',
      turns: [
        { school: 'pyre', onHit: [{ type: 'applyStatus', status: 'scorch' }] },
        { school: 'rime', onHit: [{ type: 'applyStatus', status: 'chill' }] },
      ],
    });
    const goal = (status: string) => ({ kind: 'kills' as const, count: 1, status });
    const world = createWorld({
      ...QUIET_SETUP,
      towers: { wheel, shooter: SHOOTER },
      spells: [],
      augury: {
        prophecies: [
          { id: 'scorched', goal: goal('scorch'), reward: {} },
          { id: 'chilled', goal: goal('chill'), reward: {} },
        ],
        leakFortune: 0,
      },
    });
    for (let wave = 1; wave <= 10; wave++) {
      emit(world, { type: 'waveStarted', wave });
      expect(world.prophecy?.def.id).toBe('scorched');
    }
  });
});
