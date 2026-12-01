import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { tileCenter } from './grid';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

function run(world: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(world);
}

function rejections(world: World): string[] {
  return world.fx.flatMap((fx) => (fx.type === 'commandRejected' ? [fx.reason] : []));
}

describe('avatar', () => {
  it('starts at the Star Core and walks around towers to the tile it is sent to', () => {
    const world = createWorld(QUIET_SETUP);
    expect(world.avatar.position).toEqual(tileCenter([4, 4]));
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [3, 4] });
    queueCommand(world, { type: 'moveAvatar', tile: [2, 4] });
    const visited = new Set<string>();
    for (let i = 0; i < 3 * TICK_RATE; i++) {
      stepWorld(world);
      visited.add(
        `${String(Math.floor(world.avatar.position.x))},${String(Math.floor(world.avatar.position.y))}`,
      );
    }
    expect(world.avatar.position).toEqual(tileCenter([2, 4]));
    expect(visited.has('3,4')).toBe(false);
  });

  it('refuses tiles it cannot reach', () => {
    const world = createWorld(QUIET_SETUP);
    queueCommand(world, { type: 'moveAvatar', tile: [30, 2] });
    stepWorld(world);
    expect(rejections(world)).toEqual(['combat.reject.unreachable']);
  });

  it('shoots the first enemy in range on its own, with the shooter code', () => {
    const world = createWorld(QUIET_SETUP);
    const dummy = addEnemy(world, DUMMY, 7.5);
    stepWorld(world);
    expect(world.fx).toContainEqual({ type: 'shot', sourceId: world.avatar.id });
    run(world, 3 * TICK_RATE);
    expect(dummy.hp).toBeLessThan(DUMMY.hp);
  });
});
