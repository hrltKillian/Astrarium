import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { defineTower, type ProjectileDef, type TowerDef } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP, SHOOTER } from './testSetup';
import { sellValue, setRank } from './towerProgress';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** Levels, branches, sales and ranks (GDD §4.3, §4.4), with the test progression. */
const BRANCHED = defineTower({
  ...SHOOTER,
  id: 'branched',
  branches: {
    A: { changes: { onHit: [{ type: 'damage', amount: 40 }] } },
    B: { modifiers: [{ stat: 'range', op: 'add', value: 2 }] },
  },
});

function worldWith(...towers: TowerDef[]): World {
  return createWorld({
    ...QUIET_SETUP,
    towers: Object.fromEntries(towers.map((tower) => [tower.id, tower])),
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
  });
}

function act(world: World, ...commands: Parameters<typeof queueCommand>[1][]): void {
  for (const command of commands) queueCommand(world, command);
  stepWorld(world);
}

const rejections = (world: World): string[] =>
  world.fx.flatMap((fx) => (fx.type === 'commandRejected' ? [fx.reason] : []));

describe('levels and branches', () => {
  it('raise the level for a share of the cost, with the shared stage modifiers', () => {
    const world = worldWith(BRANCHED);
    act(world, { type: 'build', tower: 'branched', tile: [2, 2] });
    const tower = world.towers[0];
    const id = tower?.id ?? 0;
    act(world, { type: 'upgrade', towerId: id });
    expect([tower?.level, tower?.stats.damage, world.glimmer]).toEqual([2, 2, 1000 - 50 - 25]);
    act(world, { type: 'upgrade', towerId: id });
    expect([tower?.level, tower?.stats.range]).toEqual([3, SHOOTER.range + 1]);
  });

  it('ask for a branch at level 3, which changes the tower, then stop', () => {
    const world = worldWith(BRANCHED);
    act(world, { type: 'build', tower: 'branched', tile: [2, 2] });
    const id = world.towers[0]?.id ?? 0;
    act(world, { type: 'upgrade', towerId: id }, { type: 'upgrade', towerId: id });
    act(world, { type: 'upgrade', towerId: id });
    expect(rejections(world)).toEqual(['combat.reject.chooseBranch']);
    act(world, { type: 'upgrade', towerId: id, branch: 'A' });
    const tower = world.towers[0];
    expect([tower?.branch, tower?.def.archetype === 'shooter' && tower.def.onHit]).toEqual([
      'A',
      [{ type: 'damage', amount: 40 }],
    ]);
    act(world, { type: 'upgrade', towerId: id, branch: 'B' });
    expect(rejections(world)).toEqual(['combat.reject.maxLevel']);
  });
});

describe('sales and copies', () => {
  it('give everything back during the same wave, then only the refund share', () => {
    const world = worldWith(SHOOTER);
    act(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    const tower = world.towers[0];
    expect(tower && sellValue(world, tower)).toBe(50);
    world.waves.next += 1;
    expect(tower && sellValue(world, tower)).toBe(25);
    act(world, { type: 'sell', towerId: tower?.id ?? 0 });
    expect([world.towers.length, world.glimmer]).toEqual([0, 1000 - 50 + 25]);
  });

  it('make each copy of a tower type dearer', () => {
    const world = worldWith(SHOOTER);
    act(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    act(world, { type: 'build', tower: 'shooter', tile: [2, 3] });
    expect(world.towers.map((tower) => tower.spent)).toEqual([50, 60]);
  });
});

describe('ranks', () => {
  it('raise every tower of their type', () => {
    const world = worldWith(SHOOTER);
    act(world, { type: 'build', tower: 'shooter', tile: [2, 2] });
    setRank(world, 'shooter', 3);
    expect(world.towers[0]?.stats.damage).toBe(2);
  });
});

describe('fans, shards and bounces', () => {
  const shooterWith = (projectile: Partial<ProjectileDef>): TowerDef =>
    defineTower({
      ...SHOOTER,
      id: 'gun',
      cooldown: 100,
      onHit: [{ type: 'damage', amount: 10 }],
      projectile: { ...SHOOTER.projectile, ...projectile },
    });

  it('fire a fan of projectiles', () => {
    const world = worldWith(shooterWith({ volley: { count: 3, spread: 30 } }));
    addEnemy(world, DUMMY, 2);
    act(world, { type: 'build', tower: 'gun', tile: [2, 2] });
    expect(world.projectiles).toHaveLength(3);
  });

  it('burst into shards on the first hit, which spare the enemy they burst from', () => {
    const split = { count: 2, spread: 20, share: 0.5, reach: 2 };
    const world = worldWith(shooterWith({ speed: 20, split }));
    const [first, next] = [3, 2].map((travelled) => addEnemy(world, DUMMY, travelled));
    act(world, { type: 'build', tower: 'gun', tile: [5, 0] });
    for (let i = 0; i < TICK_RATE; i++) stepWorld(world);
    expect([DUMMY.hp - (first?.hp ?? 0), DUMMY.hp - (next?.hp ?? 0)]).toEqual([10, 10]);
  });

  it('bounce on to another enemy', () => {
    const world = worldWith(shooterWith({ speed: 20, bounce: { count: 1, range: 3 } }));
    const enemies = [2, 5, 7.5].map((travelled) => addEnemy(world, DUMMY, travelled));
    act(world, { type: 'build', tower: 'gun', tile: [3, 2] });
    for (let i = 0; i < TICK_RATE; i++) stepWorld(world);
    expect(enemies.filter((enemy) => enemy.hp < DUMMY.hp)).toHaveLength(2);
  });
});
