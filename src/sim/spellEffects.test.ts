import { describe, expect, it } from 'vitest';
import { defineSpell, type SpellDef } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** The spells' own effects (GDD §4.6): recall, delayed impacts, blessings, Glimmer. */
function casting(spell: SpellDef): World {
  return createWorld({
    ...QUIET_SETUP,
    spells: [spell],
    rules: {
      ...QUIET_SETUP.rules,
      startingGlimmer: 1000,
      mana: { ...QUIET_SETUP.rules.mana, start: 100, max: 100 },
    },
  });
}

const base = { cost: 10, cooldown: 1, radius: 1.5, actions: [] };
const cast = (world: World, at: { x: number; y: number }, spell = 's') => {
  queueCommand(world, { type: 'castSpell', spell, at });
  stepWorld(world);
};

describe('spell effects', () => {
  it('send the walking Hollow back along their path', () => {
    const world = casting(
      defineSpell({ ...base, id: 's', actions: [{ type: 'knockback', distance: 3 }] }),
    );
    const enemy = addEnemy(world, DUMMY, 5);
    cast(world, enemy.position);
    expect(enemy.travelled).toBeCloseTo(2);
  });

  it('strike after a delay, through a zone laid on the point', () => {
    const zone = {
      radius: 1,
      delay: 0.5,
      duration: 0.6,
      every: 60,
      actions: [{ type: 'damage', amount: 10 }],
    } as const;
    const world = casting(defineSpell({ ...base, id: 's', zone }));
    const enemy = addEnemy(world, DUMMY, 2);
    cast(world, enemy.position);
    expect(enemy.hp).toBe(DUMMY.hp);
    for (let i = 0; i < 31; i++) stepWorld(world);
    expect(enemy.hp).toBe(DUMMY.hp - 10);
  });

  it('bless the towers in the area for a while, and bring Glimmer', () => {
    const blessing = {
      duration: 1,
      modifiers: [{ stat: 'damage', op: 'increased', value: 0.5 }],
    } as const;
    const world = casting(defineSpell({ ...base, id: 's', blessing, glimmer: 20 }));
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    stepWorld(world);
    const glimmer = world.glimmer;
    cast(world, { x: 2.5, y: 2.5 });
    expect([world.towers[0]?.stats.damage, world.glimmer - glimmer]).toEqual([1.5, 20]);
    for (let i = 0; i < 61; i++) stepWorld(world);
    expect(world.towers[0]?.stats.damage).toBe(1);
  });
});
