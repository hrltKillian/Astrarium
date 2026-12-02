import { describe, expect, it } from 'vitest';
import { defineTower } from './definitions';
import { QUIET_SETUP, SHOOTER } from './testSetup';
import { lendTowerModifiers } from './owned';
import { emit } from './triggers';
import { createWorld, queueCommand, stepWorld } from './world';

/** The Wheel of Augurs (GDD §7.2): its school turns at every wave, among the Grimoire's. */
const WHEEL = defineTower({
  ...SHOOTER,
  id: 'wheel',
  school: 'tempest',
  turns: [
    { school: 'pyre', onHit: [{ type: 'damage', amount: 1 }] },
    { school: 'rime', onHit: [{ type: 'damage', amount: 2 }] },
    { school: 'void', onHit: [{ type: 'damage', amount: 3 }] },
  ],
});

describe('turning towers', () => {
  it('take a school of the Grimoire at every wave, and hit as that school', () => {
    const towers = {
      wheel: WHEEL,
      shooter: SHOOTER,
      frost: defineTower({ ...SHOOTER, id: 'frost', school: 'rime' }),
    };
    const world = createWorld({
      ...QUIET_SETUP,
      towers,
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'wheel', tile: [2, 2] });
    stepWorld(world);
    const seen = new Set<string>();
    for (let wave = 1; wave <= 12; wave++) {
      emit(world, { type: 'waveStarted', wave });
      const tower = world.towers[0];
      if (tower)
        seen.add(
          `${tower.def.school}:${'onHit' in tower.def ? String(tower.def.onHit[0]?.type) : ''}`,
        );
    }
    expect([...seen].sort()).toEqual(['pyre:damage', 'rime:damage']);
  });

  it('count for the resonance of the school they took this wave', () => {
    const frost = defineTower({ ...SHOOTER, id: 'frost', school: 'rime' });
    const world = createWorld({
      ...QUIET_SETUP,
      towers: { wheel: WHEEL, frost },
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'wheel', tile: [2, 2] });
    queueCommand(world, { type: 'build', tower: 'frost', tile: [3, 2] });
    stepWorld(world);
    for (let wave = 1; wave <= 6; wave++) {
      emit(world, { type: 'waveStarted', wave });
      expect(world.schoolCounts.get('rime')).toBe(2);
    }
  });

  it("take the school relics' loans of the school they turned to", () => {
    const frost = defineTower({ ...SHOOTER, id: 'frost', school: 'rime' });
    const world = createWorld({
      ...QUIET_SETUP,
      towers: { wheel: WHEEL, frost },
      rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    });
    lendTowerModifiers(world, 'rime_charm', {
      school: 'rime',
      modifiers: [{ stat: 'range', op: 'add', value: 1 }],
    });
    queueCommand(world, { type: 'build', tower: 'wheel', tile: [2, 2] });
    stepWorld(world);
    emit(world, { type: 'waveStarted', wave: 1 });
    const wheel = world.towers[0];
    expect(wheel?.def.school).toBe('rime');
    expect(wheel?.stats.range).toBe(WHEEL.range + 1);
  });
});
