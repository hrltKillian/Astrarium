import { describe, expect, it } from 'vitest';
import { QUIET_SETUP } from '@/sim/testSetup';
import { createWorld, queueCommand, stepWorld } from '@/sim/world';
import { soundsOf } from './fxSounds';

/** Audio only listens to the simulation's events (GDD §14.1). */
describe('the sounds of a tick', () => {
  it('follow its events: a build, a refusal, the prophecy', () => {
    const world = createWorld({
      ...QUIET_SETUP,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    stepWorld(world);
    expect(soundsOf(world)).toEqual(['towerBuilt', 'rejected']);
    world.fx = [{ type: 'prophecy', prophecy: 'p', fulfilled: false }];
    expect(soundsOf(world)).toEqual(['prophecyFailed']);
  });

  it("give a tower's shot the sound of its school, and the avatar's the starlight", () => {
    const world = createWorld({
      ...QUIET_SETUP,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    stepWorld(world);
    const tower = world.towers[0];
    world.fx = [
      { type: 'shot', sourceId: tower?.id ?? -1 },
      { type: 'shot', sourceId: world.avatar.id },
    ];
    expect(soundsOf(world)).toEqual(['shotPyre', 'shotStar']);
  });
});
