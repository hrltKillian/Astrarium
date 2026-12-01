import { describe, expect, it } from 'vitest';
import type { RelicDef } from '@/sim/definitions';
import { enemyStat } from '@/sim/enemyStats';
import { addEnemy } from '@/sim/spawn';
import { createWorld, queueCommand, stepWorld, type World } from '@/sim/world';
import { ACT1_COMBAT } from './combat';
import { CURSES } from './registry';

/** The curses (GDD §8) bend the combat through the same extension points as the relics. */
function cursed(id?: string): World {
  const curse: RelicDef | undefined = id ? CURSES[id] : undefined;
  if (id && !curse) throw new Error(`No curse "${id}"`);
  return createWorld({
    ...ACT1_COMBAT,
    relics: curse ? [curse] : [],
    rules: { ...ACT1_COMBAT.rules, startingGlimmer: 1000, firstCountdown: 1000 },
  });
}

const prowler = ACT1_COMBAT.enemies.prowler;
if (!prowler) throw new Error('No prowler');

function rangeOfBuilt(world: World): number | undefined {
  queueCommand(world, { type: 'build', tower: 'penitent_lantern', tile: [12, 9] });
  stepWorld(world);
  return world.towers[0]?.stats.range;
}

describe('curses', () => {
  it('Cracked Lens shortens every range', () => {
    const plain = rangeOfBuilt(cursed()) ?? 0;
    expect(rangeOfBuilt(cursed('cracked_lens'))).toBeCloseTo(plain * 0.9);
  });

  it('Restless Dark hurries the Hollow', () => {
    const world = cursed('restless_dark');
    const enemy = addEnemy(world, prowler);
    expect(enemyStat(world, enemy, 'speed')).toBeCloseTo(prowler.speed * 1.1);
  });

  it('Heavy Toll makes every leak cost one more Star Core point', () => {
    const world = cursed('heavy_toll');
    addEnemy(world, prowler, world.routes[0].length - 0.01);
    const core = world.coreHp;
    stepWorld(world);
    expect(core - world.coreHp).toBe(prowler.leakDamage + 1);
  });
});
