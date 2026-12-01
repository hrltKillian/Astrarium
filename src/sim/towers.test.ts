import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { defineTower, type ProjectileDef, type TowerDef } from './definitions';
import { addEnemy } from './spawn';
import { enemyStat } from './enemyStats';
import { DUMMY, HARP, QUIET_SETUP, SHOOTER, TEST_SETUP } from './testSetup';
import { createWorld, queueCommand, stepWorld, type World } from './world';

function run(world: World, ticks: number): void {
  for (let i = 0; i < ticks; i++) stepWorld(world);
}

function worldWith(tower: TowerDef): World {
  return createWorld({ ...QUIET_SETUP, towers: { [tower.id]: tower } });
}

function build(world: World, tower: string, tile: readonly [number, number]): void {
  queueCommand(world, { type: 'build', tower, tile });
  stepWorld(world);
}

function shooterWith(projectile: Partial<ProjectileDef>): TowerDef {
  return defineTower({ ...SHOOTER, projectile: { ...SHOOTER.projectile, ...projectile } });
}

describe('building', () => {
  it('places a tower on a free tile and spends its cost', () => {
    const world = createWorld(QUIET_SETUP);
    build(world, 'shooter', [2, 2]);
    expect(world.towers).toHaveLength(1);
    expect(world.towers[0]?.position).toEqual({ x: 2.5, y: 2.5 });
    expect(world.glimmer).toBe(100 - 50);
  });

  it('refuses the path, occupied tiles, tiles off the map and unaffordable towers', () => {
    const world = createWorld(QUIET_SETUP);
    const reasons = (): string[] =>
      world.fx.flatMap((fx) => (fx.type === 'commandRejected' ? [fx.reason] : []));
    build(world, 'shooter', [1, 0]);
    expect(reasons()).toEqual(['combat.reject.tileBlocked']);
    build(world, 'shooter', [30, 2]);
    expect(reasons()).toEqual(['combat.reject.tileBlocked']);
    build(world, 'shooter', [2, 2]);
    build(world, 'shooter', [2, 2]);
    expect(reasons()).toEqual(['combat.reject.tileBlocked']);
    build(world, 'shooter', [1, 2]);
    build(world, 'shooter', [3, 2]);
    expect(reasons()).toEqual(['combat.reject.notEnoughGlimmer']);
  });
});

describe('projectiles', () => {
  it('kill a standing enemy and pay its reward', () => {
    const world = createWorld(QUIET_SETUP);
    addEnemy(world, DUMMY, 2);
    build(world, 'shooter', [2, 2]);
    run(world, 12 * TICK_RATE);
    expect(world.enemies).toHaveLength(0);
    expect(world.glimmer).toBe(100 - 50 + DUMMY.reward);
  });

  it('fly straight: a slow shot aimed at the current position misses a moving enemy', () => {
    const world = worldWith(shooterWith({ speed: 3 }));
    build(world, 'shooter', [2, 2]);
    addEnemy(world, TEST_SETUP.enemies.runner ?? DUMMY, 1);
    run(world, TICK_RATE);
    expect(world.enemies[0]?.hp).toBe(10);
  });

  it('hit that same enemy with lead aim', () => {
    const world = worldWith(shooterWith({ speed: 3, aim: 'lead' }));
    build(world, 'shooter', [2, 2]);
    addEnemy(world, TEST_SETUP.enemies.runner ?? DUMMY, 1);
    run(world, TICK_RATE);
    expect(world.enemies[0]?.hp).toBeLessThan(10);
  });

  it('hit that same enemy when homing, even aimed at its current position', () => {
    const world = worldWith(shooterWith({ speed: 3, motion: 'homing' }));
    build(world, 'shooter', [2, 2]);
    addEnemy(world, TEST_SETUP.enemies.runner ?? DUMMY, 1);
    run(world, TICK_RATE);
    expect(world.enemies[0]?.hp).toBeLessThan(10);
  });

  it('keep travelling past the aimed point by their Persistence', () => {
    const world = worldWith(shooterWith({ speed: 1, persistence: 2 }));
    build(world, 'shooter', [2, 2]);
    addEnemy(world, DUMMY, 2);
    stepWorld(world);
    const projectile = world.projectiles[0];
    // Built first, the tower fires on the next tick: one step travelled so far.
    expect(projectile?.remaining).toBeCloseTo(2 + 2 - 1 / TICK_RATE, 9);
  });
});

describe('chain and pulse', () => {
  it('chain jumps from enemy to enemy, weakening at each jump', () => {
    const chain = defineTower({
      ...SHOOTER,
      archetype: 'chain',
      onHit: [{ type: 'damage', amount: 8 }],
      chain: { jumps: 2, jumpRange: 1.5, falloff: 0.5 },
    });
    const world = worldWith(chain);
    const enemies = [1, 2, 3].map((travelled) => addEnemy(world, DUMMY, travelled));
    build(world, 'shooter', [2, 1]);
    stepWorld(world);
    expect(enemies.map((e) => DUMMY.hp - e.hp).sort((a, b) => b - a)).toEqual([8, 4, 2]);
  });

  it('pulse slows every enemy around the tower', () => {
    const wolf = defineTower({
      ...SHOOTER,
      archetype: 'pulse',
      range: 2,
      onHit: [{ type: 'applyStatus', status: 'chill' }],
    });
    const world = worldWith(wolf);
    const enemy = addEnemy(world, TEST_SETUP.enemies.runner ?? DUMMY, 2);
    build(world, 'shooter', [2, 1]);
    stepWorld(world);
    expect(enemyStat(world, enemy, 'speed')).toBeCloseTo(enemy.def.speed * 0.75, 9);
  });
});

describe('statuses and armour', () => {
  it('burn deals its damage per second over its duration, through armour', () => {
    const burner = defineTower({
      ...SHOOTER,
      archetype: 'pulse',
      cooldown: 100,
      onHit: [{ type: 'applyStatus', status: 'scorch' }],
    });
    const world = worldWith(burner);
    const enemy = addEnemy(world, { ...DUMMY, armor: 50 }, 2);
    build(world, 'shooter', [2, 1]);
    run(world, 3 * TICK_RATE);
    expect(DUMMY.hp - enemy.hp).toBeCloseTo(8, 6);
  });

  it('armour reduces hits but never below one damage', () => {
    const tank = { ...DUMMY, id: 'tank', armor: 5 };
    const weak = defineTower({
      ...SHOOTER,
      archetype: 'pulse',
      cooldown: 100,
      onHit: [{ type: 'damage', amount: 2 }],
    });
    const world = createWorld({ ...QUIET_SETUP, towers: { shooter: weak }, enemies: { tank } });
    const enemy = addEnemy(world, tank, 2);
    build(world, 'shooter', [2, 1]);
    stepWorld(world);
    expect(DUMMY.hp - enemy.hp).toBe(1);
  });
});

describe('supports', () => {
  const setup = {
    ...QUIET_SETUP,
    towers: { shooter: SHOOTER, harp: HARP },
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
  };

  it('lend their modifiers to the attacking towers within their range only', () => {
    const world = createWorld(setup);
    build(world, 'harp', [2, 2]);
    build(world, 'shooter', [2, 3]);
    build(world, 'shooter', [6, 2]);
    const [harp, near, far] = world.towers;
    expect(near?.stats.attackSpeed).toBe(1.25);
    expect(near?.boostedBy).toEqual([harp?.id]);
    expect(far?.stats.attackSpeed).toBe(1);
    expect(harp?.boostedBy).toEqual([]);
  });

  it('make a quickened tower fire more often', () => {
    const shots = (withHarp: boolean): number => {
      const world = createWorld(setup);
      addEnemy(world, DUMMY, 3);
      if (withHarp) build(world, 'harp', [2, 1]);
      build(world, 'shooter', [2, 2]);
      let count = 0;
      for (let i = 0; i < 8 * TICK_RATE; i++) {
        stepWorld(world);
        count += world.fx.filter((fx) => fx.type === 'shot').length;
      }
      return count;
    };
    expect(shots(true)).toBeGreaterThan(shots(false));
  });
});
