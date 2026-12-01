import { describe, expect, it } from 'vitest';
import { addEnemy } from '@/sim/spawn';
import { DUMMY, QUIET_SETUP } from '@/sim/testSetup';
import { createWorld } from '@/sim/world';
import { createIntensityDirector, enemyPressure } from './intensity';

describe('music intensity', () => {
  it('grows with the number of enemies and their closeness to the Star Core', () => {
    const world = createWorld(QUIET_SETUP);
    expect(enemyPressure(world)).toBe(0);
    addEnemy(world, DUMMY, 0);
    const far = enemyPressure(world);
    addEnemy(world, DUMMY, 7.5);
    expect(far).toBeGreaterThan(0);
    expect(enemyPressure(world) - far).toBeGreaterThan(far);
  });

  it('swells smoothly and jolts when the Star Core is hit', () => {
    const director = createIntensityDirector();
    const world = createWorld(QUIET_SETUP);
    const calm = director.update(world, 16);
    for (let i = 0; i < 12; i++) addEnemy(world, DUMMY, 7);
    const first = director.update(world, 16);
    expect(first).toBeGreaterThan(calm);
    expect(first).toBeLessThan(0.1);
    let settled = first;
    for (let i = 0; i < 600; i++) settled = director.update(world, 16);
    world.coreHp -= 1;
    expect(director.update(world, 500)).toBeGreaterThan(settled);
  });

  it('rises to the boss level while a boss is on the field', () => {
    const director = createIntensityDirector();
    const world = createWorld(QUIET_SETUP);
    addEnemy(world, { ...DUMMY, id: 'lord', archetype: 'boss' }, 0);
    let intensity = 0;
    for (let i = 0; i < 600; i++) intensity = director.update(world, 16);
    expect(intensity).toBeGreaterThan(0.7);
  });
});
