import { describe, expect, it } from 'vitest';
import { descriptionKey, nameKey } from '@/i18n/i18n';
import type { Action } from '@/sim/definitions';
import { createWorld, queueCommand, stepWorld } from '@/sim/world';
import { ACT1_COMBAT } from './combat';
import { CHARACTERS } from './registry';

/** The Astromancers' content (GDD §7) refers only to what exists, and is named. */
function statusesOf(actions: readonly Action[] | undefined): string[] {
  return (actions ?? []).flatMap((action) =>
    action.type === 'applyStatus' ? [action.status] : [],
  );
}

describe('Astromancers', () => {
  it('name their ability and use statuses that exist', () => {
    for (const { avatar } of CHARACTERS) {
      const ability = avatar.ability;
      if (!ability) continue;
      expect(() => [
        nameKey('ability', ability.id),
        descriptionKey('ability', ability.id),
      ]).not.toThrow();
      const actions =
        ability.kind === 'line'
          ? ability.zone.actions
          : ability.doubles.flatMap((burst) => burst.actions ?? []);
      for (const status of statusesOf(actions))
        expect(ACT1_COMBAT.statuses[status], status).toBeDefined();
    }
  });

  it('name their prophecies, whose statuses exist', () => {
    for (const { augury } of CHARACTERS) {
      for (const { id, goal } of augury?.prophecies ?? []) {
        expect(() => [nameKey('prophecy', id), descriptionKey('prophecy', id)]).not.toThrow();
        if (goal.kind === 'kills' && goal.status)
          expect(ACT1_COMBAT.statuses[goal.status]).toBeDefined();
      }
    }
  });

  it("make Aléa's own towers pay her toll", () => {
    const alea = CHARACTERS.find((character) => character.id === 'alea');
    const world = createWorld({
      ...ACT1_COMBAT,
      relics: alea?.passive ? [alea.passive] : [],
      rules: { ...ACT1_COMBAT.rules, startingGlimmer: 1000 },
    });
    queueCommand(world, { type: 'build', tower: 'votive_rod', tile: [12, 9] });
    queueCommand(world, { type: 'build', tower: 'penitent_lantern', tile: [12, 6] });
    stepWorld(world);
    expect(world.towers.map((tower) => tower.stats.damage)).toEqual([0.9, 1]);
  });
});
