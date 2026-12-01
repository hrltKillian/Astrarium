import { describe, expect, it } from 'vitest';
import { runActions } from './actions';
import type { PlacedTower, Terrain } from './sanctuaryDefinitions';
import { enemyStat } from './enemyStats';
import { addEnemy } from './spawn';
import { placedTowers } from './systems/building';
import { outOfService } from './terrain';
import { DUMMY, QUIET_SETUP, TEST_SETUP } from './testSetup';
import { sellValue } from './towerProgress';
import { towerRank } from './towerStages';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/** The woken terrain of a sanctuary (GDD §5.2) and the towers an act keeps (GDD §5.3). */
const LEY: Terrain = {
  influence: 'ley_line',
  tiles: [[2, 2]],
  effect: { towerModifiers: [{ stat: 'damage', op: 'increased', value: 0.2 }] },
};
const RIFT: Terrain = { influence: 'ink_rift', tiles: [[2, 3]], effect: { blocked: true } };
const ALTAR: Terrain = { influence: 'stone_altar', tiles: [[1, 2]], effect: { rankBonus: 1 } };
const HAZE: Terrain = {
  influence: 'nebula',
  tiles: [[1, 0]],
  effect: { enemyModifiers: [{ stat: 'speed', op: 'increased', value: -0.5 }] },
};
const WELL: Terrain = { influence: 'star_well', tiles: [[1, 0]], effect: { killGlimmer: 3 } };
const BREACH: Terrain = {
  influence: 'secondary_breach',
  tiles: [
    [8, 4],
    [4, 4],
  ],
  effect: { breach: true },
};

function ground(terrain: Terrain[], placed: PlacedTower[] = []): World {
  return createWorld({
    ...QUIET_SETUP,
    terrain,
    placed,
    rules: { ...QUIET_SETUP.rules, startingGlimmer: 1000 },
  });
}

function build(world: World, tile: [number, number]): void {
  queueCommand(world, { type: 'build', tower: 'shooter', tile });
  stepWorld(world);
}

describe('terrain', () => {
  it('lends its modifiers to the towers standing on it', () => {
    const world = ground([LEY]);
    build(world, [2, 2]);
    build(world, [2, 1]);
    expect(world.towers.map((tower) => tower.stats.damage)).toEqual([1.2, 1]);
  });

  it('raises the rank of a tower on a stone altar', () => {
    const world = ground([ALTAR]);
    build(world, [1, 2]);
    const tower = world.towers[0];
    expect(tower && [towerRank(world, tower), tower.stats.damage]).toEqual([2, 1.5]);
  });

  it('refuses building on an ink rift, and silences what already stands there', () => {
    const shooter = { tower: 'shooter', tile: [2, 3], level: 1, branch: null, spent: 50 } as const;
    const world = ground([RIFT], [shooter]);
    build(world, [2, 3]);
    expect(world.fx).toContainEqual({
      type: 'commandRejected',
      reason: 'combat.reject.tileBlocked',
    });
    const tower = world.towers[0];
    expect(tower && outOfService(world, tower)).toBe(true);
  });

  it('slows the enemies passing through a nebula, and pays for deaths in a star well', () => {
    const world = ground([HAZE, WELL]);
    const enemy = addEnemy(world, DUMMY, 1.2);
    const elsewhere = addEnemy(world, DUMMY, 3);
    expect(enemyStat(world, enemy, 'speed')).toBe(DUMMY.speed * 0.5);
    const paid = (victim: typeof enemy): number => {
      const before = world.glimmer;
      runActions(world, victim, [{ type: 'damage', amount: 1000 }]);
      return world.glimmer - before;
    };
    const plain = paid(elsewhere);
    expect(paid(enemy) - plain).toBe(3);
  });

  it('opens a second breach that the spawns take in turns', () => {
    const world = createWorld({ ...TEST_SETUP, terrain: [BREACH] });
    expect([world.routes.length, world.pathKeys.has('6,4')]).toEqual([2, true]);
    queueCommand(world, { type: 'callWave' });
    for (let i = 0; i < 40; i++) stepWorld(world);
    expect(world.enemies.map((enemy) => enemy.route)).toEqual([0, 1]);
    expect(world.enemies[1]?.position.x).toBeGreaterThan(5);
  });
});

describe('towers the act keeps', () => {
  it('stand before the first wave, as they were left, never refunded in full', () => {
    const placed: PlacedTower[] = [
      { tower: 'shooter', tile: [2, 2], level: 2, branch: null, spent: 90 },
    ];
    const world = ground([], placed);
    const tower = world.towers[0];
    expect(tower && [tower.level, world.glimmer, sellValue(world, tower)]).toEqual([2, 1000, 45]);
    expect(placedTowers(world)).toEqual(placed);
  });
});
