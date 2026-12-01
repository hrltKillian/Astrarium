import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { runActions } from './actions';
import { enemyStat } from './enemyStats';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, stepWorld, type World } from './world';

function setting(): { world: World; target: ReturnType<typeof addEnemy> } {
  const world = createWorld(QUIET_SETUP);
  return { world, target: addEnemy(world, DUMMY, 2) };
}

const ids = (enemy: { statuses: { def: { id: string } }[] }): string[] =>
  enemy.statuses.map((status) => status.def.id);

describe('statuses', () => {
  it('stack up to their maximum, each stack adding its damage', () => {
    const { world, target } = setting();
    for (let i = 0; i < 5; i++)
      runActions(world, target, [{ type: 'applyStatus', status: 'scorch' }]);
    expect(target.statuses[0]?.stacks).toBe(3);
    stepWorld(world);
    expect(DUMMY.hp - target.hp).toBeCloseTo((3 * 4) / TICK_RATE, 9);
  });

  it('turn into another once full: the chill becomes ice, which stops and weakens', () => {
    const { world, target } = setting();
    runActions(world, target, [{ type: 'applyStatus', status: 'chill' }]);
    expect(enemyStat(world, target, 'speed')).toBeCloseTo(DUMMY.speed * 0.75, 9);
    runActions(world, target, [{ type: 'applyStatus', status: 'chill' }]);
    expect(ids(target)).toEqual(['ice']);
    expect(enemyStat(world, target, 'speed')).toBe(0);
    runActions(world, target, [{ type: 'damage', amount: 10 }]);
    expect(DUMMY.hp - target.hp).toBe(15);
  });

  it('end when their time runs out', () => {
    const { world, target } = setting();
    runActions(world, target, [{ type: 'applyStatus', status: 'ice' }]);
    for (let i = 0; i < TICK_RATE; i++) stepWorld(world);
    expect(target.statuses).toEqual([]);
  });

  it('can relay the next direct hit to the nearest other enemy, once', () => {
    const { world, target } = setting();
    const neighbour = addEnemy(world, DUMMY, 3);
    runActions(world, target, [{ type: 'applyStatus', status: 'spark' }]);
    runActions(world, target, [{ type: 'damage', amount: 10 }]);
    expect(DUMMY.hp - neighbour.hp).toBe(5);
    expect(world.fx).toContainEqual({
      type: 'discharge',
      from: target.position,
      to: neighbour.position,
      school: 'tempest',
    });
    runActions(world, target, [{ type: 'damage', amount: 10 }]);
    expect(DUMMY.hp - neighbour.hp).toBe(5);
  });
});

describe('reactions', () => {
  it('consume a status and strike the enemy when two statuses meet', () => {
    const { world, target } = setting();
    runActions(world, target, [{ type: 'applyStatus', status: 'ice' }]);
    runActions(world, target, [{ type: 'applyStatus', status: 'scorch' }]);
    expect(ids(target)).toEqual(['scorch']);
    // Consumed before it strikes, so the ice no longer makes the blow heavier.
    expect(DUMMY.hp - target.hp).toBe(10);
    expect(world.fx).toContainEqual({
      type: 'reaction',
      reaction: 'shock',
      at: target.position,
      radius: 0,
      schools: ['rime', 'pyre'],
    });
  });

  it('may strike every enemy around, whatever the order the statuses came in', () => {
    const { world, target } = setting();
    const neighbour = addEnemy(world, DUMMY, 3);
    runActions(world, target, [{ type: 'applyStatus', status: 'spark' }]);
    runActions(world, target, [{ type: 'applyStatus', status: 'ice' }]);
    expect(target.statuses).toEqual([]);
    expect(DUMMY.hp - target.hp).toBe(6);
    expect(DUMMY.hp - neighbour.hp).toBe(6);
  });
});
