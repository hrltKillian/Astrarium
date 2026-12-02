import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { beamRamp } from './archetypes/towers/beam';
import { defineTower, type TowerDef } from './definitions';
import { addEnemy } from './spawn';
import { DUMMY, QUIET_SETUP, SHOOTER } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** Each new archetype and projectile property, alone on the quiet test map. */
function run(world: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(world);
}

function worldWith(tower: TowerDef, tile: readonly [number, number]): World {
  const world = createWorld({
    ...QUIET_SETUP,
    towers: { [tower.id]: tower },
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
  });
  queueCommand(world, { type: 'build', tower: tower.id, tile });
  return world;
}

const lost = (enemy: { hp: number }): number => DUMMY.hp - enemy.hp;

describe('cone', () => {
  it('breathes on every enemy inside its angle, towards the first one', () => {
    const cone = defineTower({
      ...SHOOTER,
      id: 'cone',
      archetype: 'cone',
      range: 2.5,
      onHit: [{ type: 'damage', amount: 5 }],
      cone: { angle: 90 },
    });
    const world = worldWith(cone, [2, 2]);
    const [first, beside, behind] = [7, 6, 2].map((travelled) => addEnemy(world, DUMMY, travelled));
    stepWorld(world);
    expect([first, beside, behind].map((enemy) => lost(enemy ?? DUMMY))).toEqual([5, 5, 0]);
  });
});

describe('beam', () => {
  const ray = defineTower({
    ...SHOOTER,
    id: 'ray',
    archetype: 'beam',
    cooldown: 0.25,
    onHit: [{ type: 'damage', amount: 2 }],
    beam: { rampPerSecond: 1, maxRamp: 3 },
  });

  it('hurts more the longer it stays on the same enemy, up to its ceiling', () => {
    const world = worldWith(ray, [2, 1]);
    const target = addEnemy(world, { ...DUMMY, hp: 1000 }, 2);
    const perSecond: number[] = [];
    for (let second = 0; second < 4; second++) {
      const before = target.hp;
      run(world, TICK_RATE);
      perSecond.push(before - target.hp);
    }
    expect(perSecond[1]).toBeGreaterThan(perSecond[0] ?? 0);
    expect(perSecond[3]).toBe(4 * 2 * 3);
  });

  it('starts again from the bottom on a new enemy', () => {
    const world = worldWith(ray, [2, 1]);
    const target = addEnemy(world, { ...DUMMY, hp: 1000 }, 2);
    run(world, 2 * TICK_RATE);
    const tower = world.towers[0];
    expect(tower && beamRamp(tower, world.tick)).toBeGreaterThan(2);
    target.alive = false;
    addEnemy(world, { ...DUMMY, hp: 1000 }, 3);
    run(world, 15);
    expect(tower && beamRamp(tower, world.tick)).toBeLessThan(1.3);
  });
});

describe('artillery', () => {
  it('lands on the aimed point, strikes all around and leaves a zone that runs out', () => {
    const mortar = defineTower({
      ...SHOOTER,
      id: 'mortar',
      archetype: 'artillery',
      cooldown: 100,
      onHit: [{ type: 'damage', amount: 10 }],
      projectile: {
        ...SHOOTER.projectile,
        motion: 'lob',
        speed: 4,
        explosion: 1,
        zone: { radius: 1, duration: 1, every: 0.5, actions: [{ type: 'damage', amount: 1 }] },
      },
    });
    const world = worldWith(mortar, [2, 2]);
    const [target, neighbour] = [2, 2.8].map((travelled) => addEnemy(world, DUMMY, travelled));
    run(world, 20);
    expect(lost(target ?? DUMMY)).toBe(0);
    run(world, 15);
    expect(world.zones).toHaveLength(1);
    run(world, 2 * TICK_RATE);
    expect([lost(target ?? DUMMY), lost(neighbour ?? DUMMY)]).toEqual([12, 12]);
    expect(world.zones).toEqual([]);
  });
});

describe('projectile properties', () => {
  it('pierce through as many enemies as allowed, each struck once', () => {
    const lancer = defineTower({
      ...SHOOTER,
      id: 'lancer',
      cooldown: 100,
      onHit: [{ type: 'damage', amount: 10 }],
      projectile: { ...SHOOTER.projectile, speed: 20, persistence: 3, pierce: 1 },
    });
    const world = worldWith(lancer, [5, 0]);
    const enemies = [3, 2, 1].map((travelled) => addEnemy(world, DUMMY, travelled));
    run(world, TICK_RATE);
    expect(enemies.map(lost)).toEqual([10, 10, 0]);
  });

  it('strike critically as often as their chance says, with the combat seed', () => {
    const critter = defineTower({ ...SHOOTER, id: 'critter', crit: { chance: 1, multiplier: 3 } });
    const world = worldWith(critter, [2, 1]);
    const target = addEnemy(world, DUMMY, 2);
    const crits: number[] = [];
    for (let i = 0; i < 20; i++) {
      stepWorld(world);
      for (const fx of world.fx) if (fx.type === 'crit') crits.push(fx.amount);
    }
    expect([lost(target), crits]).toEqual([12, [12]]);
  });
});
