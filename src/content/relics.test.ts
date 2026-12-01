import { describe, expect, it } from 'vitest';
import { isMessageKey } from '@/i18n/i18n';
import { runActions } from '@/sim/actions';
import type { RelicDef } from '@/sim/definitions';
import { enemyStat } from '@/sim/enemyStats';
import { unequipRelic } from '@/sim/relics';
import { emit } from '@/sim/triggers';
import { addEnemy } from '@/sim/spawn';
import { createWorld, queueCommand, stepWorld, type World } from '@/sim/world';
import { ACT1_COMBAT } from './combat';
import { RELICS } from './registry';

/** The six P2 relics (GDD §8), each bending a rule through the extension points only. */
function relic(id: string): RelicDef {
  const found = RELICS[id];
  if (!found) throw new Error(`No relic "${id}"`);
  return found;
}

function withRelic(id: string): World {
  return createWorld({
    ...ACT1_COMBAT,
    relics: [relic(id)],
    rules: { ...ACT1_COMBAT.rules, startingGlimmer: 1000, firstCountdown: 1000 },
  });
}

const prowler = ACT1_COMBAT.enemies.prowler ?? Object.values(ACT1_COMBAT.enemies)[0];
if (!prowler) throw new Error('No prowler');

function build(world: World, tower: string): void {
  queueCommand(world, { type: 'build', tower, tile: [12, 9] });
  stepWorld(world);
}

describe('relics', () => {
  it('are all named and described', () => {
    for (const id of Object.keys(RELICS)) {
      expect(isMessageKey(`relic.${id}.name`), id).toBe(true);
      expect(isMessageKey(`relic.${id}.description`), id).toBe(true);
    }
  });

  it('Hollow Tooth pays for every leak', () => {
    const world = withRelic('hollow_tooth');
    addEnemy(world, prowler, world.routes[0].length - 0.01);
    const glimmer = world.glimmer;
    stepWorld(world);
    expect(world.glimmer - glimmer).toBe(10);
  });

  it('Inverted Hourglass slows the first wave only', () => {
    const world = withRelic('inverted_hourglass');
    queueCommand(world, { type: 'callWave' });
    stepWorld(world);
    const first = world.enemies[0];
    expect(first && enemyStat(world, first, 'speed')).toBe(prowler.speed / 2);
  });

  it('Stubborn Embers make Pyre shots home in, until it is taken off', () => {
    const world = withRelic('stubborn_embers');
    build(world, 'penitent_lantern');
    const lantern = world.towers[0];
    const motion = (): string | undefined =>
      lantern && 'projectile' in lantern.def ? lantern.def.projectile.motion : undefined;
    expect(motion()).toBe('homing');
    unequipRelic(world, 'stubborn_embers');
    expect(motion()).toBe('straight');
  });

  it('Knell Bell slows the Hollow around each death', () => {
    const world = withRelic('knell_bell');
    const [victim, neighbour] = [5, 5.5].map((travelled) => addEnemy(world, prowler, travelled));
    if (!victim || !neighbour) throw new Error('No enemies');
    runActions(world, victim, [{ type: 'damage', amount: 1000 }]);
    expect(neighbour.statuses.map((status) => status.def.id)).toEqual(['slow']);
  });

  it("Cartographer's Eye trades damage for reach", () => {
    const world = withRelic('cartographer_eye');
    build(world, 'penitent_lantern');
    const stats = world.towers[0]?.stats;
    expect([stats?.range, stats?.damage]).toEqual([3.5, 0.85]);
  });

  it('Hungry Moon mends the Star Core every 25 kills', () => {
    const world = withRelic('hungry_moon');
    world.coreHp = 20;
    for (let i = 0; i < 25; i++) {
      runActions(world, addEnemy(world, prowler, 5), [{ type: 'damage', amount: 1000 }]);
    }
    expect(world.coreHp).toBe(21);
  });

  it('Gilded Scales pay for every wave that begins', () => {
    const world = withRelic('gilded_scales');
    const glimmer = world.glimmer;
    emit(world, { type: 'waveStarted', wave: 1 });
    expect(world.glimmer - glimmer).toBe(15);
  });

  it("Pilgrim's Bell spares the Star Core the first leak of each wave", () => {
    const world = withRelic('pilgrims_bell');
    emit(world, { type: 'waveStarted', wave: 1 });
    const core = world.coreHp;
    for (let i = 0; i < 2; i++) {
      addEnemy(world, prowler, world.routes[0].length - 0.01).reachedCore = true;
      stepWorld(world);
    }
    expect(core - world.coreHp).toBe(prowler.leakDamage);
  });

  it('Comet Dust strikes every Hollow once enough have fallen', () => {
    const world = withRelic('comet_dust');
    const witness = addEnemy(world, { ...prowler, hp: 500 }, 1);
    for (let i = 0; i < 20; i++) {
      runActions(world, addEnemy(world, prowler, 5), [{ type: 'damage', amount: 1000 }]);
    }
    expect(witness.hp).toBe(460);
  });
});
