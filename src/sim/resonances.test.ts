import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { runActions } from './actions';
import { defineResonance } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { addHook, emit, MAX_TRIGGER_DEPTH, removeByOwner } from './triggers';
import { createWorld, queueCommand, stepWorld, type World } from './world';

describe('trigger bus', () => {
  it('runs hooks by priority, and takes down everything an owner hung', () => {
    const world = createWorld(QUIET_SETUP);
    const calls: string[] = [];
    const hang = (owner: string, priority: number): void => {
      addHook(world, { owner, on: 'enemyKilled', priority, handle: () => calls.push(owner) });
    };
    hang('late', 2);
    hang('early', 1);
    const enemy = addEnemy(world, DUMMY, 2);
    emit(world, { type: 'enemyKilled', enemy });
    removeByOwner(world, 'early');
    emit(world, { type: 'enemyKilled', enemy });
    expect(calls).toEqual(['early', 'late', 'late']);
  });

  it('stops chains of triggers at a fixed depth', () => {
    const world = createWorld(QUIET_SETUP);
    let depth = 0;
    addHook(world, {
      owner: 'echo',
      on: 'enemyKilled',
      priority: 0,
      handle: (current, trigger) => {
        depth += 1;
        emit(current, trigger);
      },
    });
    emit(world, { type: 'enemyKilled', enemy: addEnemy(world, DUMMY, 2) });
    expect(depth).toBe(MAX_TRIGGER_DEPTH);
  });
});

describe('resonances', () => {
  const resonance = defineResonance({
    school: 'pyre',
    tiers: {
      2: {
        towerModifiers: [{ stat: 'damage', op: 'increased', value: 1 }],
        statusPower: { status: 'scorch', power: 1 },
        onKill: { status: 'scorch', radius: 2, actions: [{ type: 'damage', amount: 7 }] },
      },
    },
  });

  function withTwoShooters(): World {
    const world = createWorld({
      ...QUIET_SETUP,
      resonances: [resonance],
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 3] });
    stepWorld(world);
    return world;
  }

  it('lend their modifiers to the towers of the school once enough stand on the map', () => {
    const world = withTwoShooters();
    expect(world.towers.map((tower) => tower.stats.damage)).toEqual([2, 2]);
    queueCommand(world, { type: 'sell', towerId: world.towers[0]?.id ?? 0 });
    stepWorld(world);
    expect(world.towers.map((tower) => tower.stats.damage)).toEqual([1]);
  });

  it('strengthen their status, and set off effects when an enemy carrying it dies', () => {
    const world = withTwoShooters();
    world.towers = [];
    const burning = addEnemy(world, { ...DUMMY, hp: 1000 }, 2);
    const neighbour = addEnemy(world, DUMMY, 3);
    runActions(world, burning, [{ type: 'applyStatus', status: 'scorch' }]);
    stepWorld(world);
    expect(1000 - burning.hp).toBeCloseTo(8 / TICK_RATE, 9);
    runActions(world, burning, [{ type: 'damage', amount: 2000 }]);
    expect(DUMMY.hp - neighbour.hp).toBe(7);
  });
});
