import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { runActions } from './actions';
import { defineEnemy, type CombatSetup, type EnemyDef, type TraitDef } from './definitions';
import { enemyStat } from './enemyStats';
import { addEnemy, spawnGroup } from './spawn';
import { DUMMY, QUIET_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** Every trait type, on standing dummies of the quiet test map (GDD §4.8). */
const IMP = defineEnemy({ ...DUMMY, id: 'imp', hp: 5 });

function worldWith(extra: Partial<CombatSetup> = {}): World {
  return createWorld({
    ...QUIET_SETUP,
    enemies: { ...QUIET_SETUP.enemies, imp: IMP },
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
    ...extra,
  });
}

const carrying = (...traits: TraitDef[]): EnemyDef => ({ ...DUMMY, traits });

function run(world: World, seconds: number): void {
  for (let i = 0; i < seconds * TICK_RATE; i++) stepWorld(world);
}

describe('traits on their own enemy', () => {
  it('change its stats, some only below a share of its life', () => {
    const world = worldWith();
    const raging = defineEnemy({
      ...DUMMY,
      speed: 1,
      traits: [
        { type: 'modifiers', modifiers: [{ stat: 'armor', op: 'add', value: 3 }] },
        {
          type: 'modifiers',
          below: 0.5,
          modifiers: [{ stat: 'speed', op: 'increased', value: 1 }],
        },
      ],
    });
    const enraged = addEnemy(world, raging, 2);
    expect([enemyStat(world, enraged, 'armor'), enemyStat(world, enraged, 'speed')]).toEqual([
      3, 1,
    ]);
    enraged.hp = 10;
    expect(enemyStat(world, enraged, 'speed')).toBe(2);
  });

  it('regenerate it, and let it shrug off part of a school', () => {
    const world = worldWith();
    const tough = addEnemy(
      world,
      carrying({ type: 'regen', perSecond: 6 }, { type: 'resist', school: 'pyre', share: 0.5 }),
      2,
    );
    runActions(world, tough, [{ type: 'damage', amount: 10, school: 'pyre' }]);
    expect(DUMMY.hp - tough.hp).toBe(5);
    run(world, 0.5);
    expect(DUMMY.hp - tough.hp).toBeCloseTo(2, 6);
  });

  it('make it immune for part of every cycle', () => {
    const world = worldWith();
    const spectre = addEnemy(world, carrying({ type: 'phase', every: 2, duration: 1 }), 2);
    run(world, 1.5);
    runActions(world, spectre, [{ type: 'damage', amount: 10 }]);
    expect(spectre.hp).toBe(DUMMY.hp);
    run(world, 1);
    runActions(world, spectre, [{ type: 'damage', amount: 10 }]);
    expect(spectre.hp).toBe(DUMMY.hp - 10);
  });
});

describe('traits that reach out', () => {
  it('hide it from towers too far to reveal it', () => {
    const world = worldWith();
    const veiled = addEnemy(world, carrying({ type: 'invisible', revealRadius: 1 }), 2);
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 3] });
    run(world, 1);
    expect([veiled.hidden, world.projectiles.length]).toEqual([true, 0]);
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 1] });
    run(world, 0.1);
    expect(veiled.hidden).toBe(false);
  });

  it('lend modifiers and life to the enemies around it', () => {
    const world = worldWith();
    const cantor = { type: 'aura', radius: 2, healPerSecond: 6 } as const;
    addEnemy(
      world,
      carrying({ ...cantor, modifiers: [{ stat: 'armor', op: 'add', value: 2 }] }),
      2,
    );
    const ally = addEnemy(world, DUMMY, 3);
    ally.hp = 10;
    run(world, 0.5);
    expect(enemyStat(world, ally, 'armor')).toBe(2);
    expect(ally.hp).toBeCloseTo(13, 9);
  });

  it('split it in two at death, and bring others forth on a rhythm', () => {
    const world = worldWith();
    const splitter = addEnemy(world, carrying({ type: 'split', into: 'imp', count: 2 }), 2);
    runActions(world, splitter, [{ type: 'damage', amount: 1000 }]);
    expect(world.enemies.filter((enemy) => enemy.def.id === 'imp')).toHaveLength(2);
    addEnemy(world, carrying({ type: 'spawner', enemy: 'imp', every: 1, count: 3 }), 2);
    run(world, 1);
    expect(world.enemies.filter((enemy) => enemy.def.id === 'imp' && enemy.alive)).toHaveLength(5);
    expect(world.met).toEqual([DUMMY.id, 'imp']);
  });

  it('silence towers when it explodes, or one by one when it sabotages', () => {
    const world = worldWith();
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 1] });
    stepWorld(world);
    const bomb = addEnemy(world, carrying({ type: 'explosive', radius: 2, disable: 1 }), 2);
    runActions(world, bomb, [{ type: 'damage', amount: 1000 }]);
    expect(world.towers[0]?.disabled).toBe(TICK_RATE);
    const target = addEnemy(world, DUMMY, 2.5);
    run(world, 0.5);
    expect(target.hp).toBe(DUMMY.hp);
    const breaker = carrying({ type: 'saboteur', radius: 2, every: 1, disable: 3 });
    addEnemy(world, breaker, 2);
    run(world, 1);
    expect(world.towers[0]?.disabled).toBeGreaterThan(2 * TICK_RATE);
  });
});

describe('the Breaker', () => {
  it('silences the nearest tower still awake', () => {
    const world = worldWith();
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [3, 2] });
    queueCommand(world, { type: 'build', tower: 'shooter', tile: [2, 1] });
    stepWorld(world);
    const [far, near] = world.towers;
    addEnemy(world, carrying({ type: 'saboteur', radius: 4, every: 1, disable: 3 }), 2);
    run(world, 1);
    expect([far?.disabled ?? 0, (near?.disabled ?? 0) > 0]).toEqual([0, true]);
    run(world, 1);
    expect((far?.disabled ?? 0) > 0).toBe(true);
  });
});

describe('swarms, bosses and elites', () => {
  it('bring a swarm as a group spread around the path', () => {
    const world = worldWith();
    const swarm = defineEnemy({ ...DUMMY, archetype: 'swarm', swarm: { size: 6, spread: 0.4 } });
    spawnGroup(world, swarm, { travelled: 2 });
    expect(world.enemies).toHaveLength(6);
    expect(world.enemies.every((enemy) => Math.abs(enemy.lateral) <= 0.4)).toBe(true);
  });

  it('pass a boss into its phases as its life falls', () => {
    const world = worldWith();
    const boss = defineEnemy({
      ...DUMMY,
      archetype: 'boss',
      phases: [{ below: 0.5, traits: [{ type: 'regen', perSecond: 60 }] }],
    });
    const shepherd = addEnemy(world, boss, 2);
    shepherd.hp = 15;
    stepWorld(world);
    expect([shepherd.phasesReached, shepherd.traits.length]).toEqual([1, 1]);
    expect(world.fx).toContainEqual({ type: 'bossPhase', at: shepherd.position, phase: 1 });
  });

  it('make elites of the enemies of a group with affixes', () => {
    const world = worldWith({
      affixes: { tough: { id: 'tough', traits: [{ type: 'regen', perSecond: 1 }] } },
      waves: [{ groups: [{ enemy: 'dummy', count: 1, every: 1, delay: 0, affixes: ['tough'] }] }],
      rules: { ...QUIET_SETUP.rules, firstCountdown: 0.1 },
    });
    run(world, 0.5);
    const elite = world.enemies[0];
    expect([elite?.affixes, elite?.traits]).toEqual([['tough'], [{ type: 'regen', perSecond: 1 }]]);
  });
});
