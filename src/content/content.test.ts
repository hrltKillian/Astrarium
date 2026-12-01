import { describe, expect, it } from 'vitest';
import { isMessageKey, nameKey } from '@/i18n/i18n';
import { ACT1_COMBAT } from './combat';

/** Content validation (GDD §14.6): every piece of content has its texts (visuals: render/visuals.test). */
const towers = Object.values(ACT1_COMBAT.towers);

describe('content', () => {
  it('names every tower and spell', () => {
    for (const tower of towers) expect(() => nameKey('tower', tower.id)).not.toThrow();
    for (const spell of ACT1_COMBAT.spells) expect(() => nameKey('spell', spell.id)).not.toThrow();
  });

  it('only spawns enemies that exist', () => {
    const spawned = ACT1_COMBAT.waves.flatMap((wave) => wave.groups.map((group) => group.enemy));
    for (const id of spawned) expect(ACT1_COMBAT.enemies[id], id).toBeDefined();
  });

  it('has a text for every refusal the simulation can give', () => {
    const reasons = [
      'waveInProgress',
      'tileBlocked',
      'notEnoughGlimmer',
      'unknownTower',
      'notEnoughMana',
      'spellNotReady',
      'unknownSpell',
      'unreachable',
    ];
    for (const reason of reasons) expect(isMessageKey(`combat.reject.${reason}`)).toBe(true);
  });
});
