import { describe, expect, it } from 'vitest';
import { isMessageKey, nameKey } from '@/i18n/i18n';
import { ACT1_COMBAT } from './combat';

/** Content validation (GDD §14.6): every piece of content has its texts (visuals: render/visuals.test). */
const towers = Object.values(ACT1_COMBAT.towers);

describe('content', () => {
  it('names every school with a resonance', () => {
    for (const { school } of ACT1_COMBAT.resonances) {
      expect(() => nameKey('school', school)).not.toThrow();
    }
  });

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

  it('only applies statuses that exist, and every status turns into one that exists', () => {
    const actions = [
      ...Object.values(ACT1_COMBAT.towers).flatMap((tower) =>
        'onHit' in tower ? tower.onHit : [],
      ),
      ...ACT1_COMBAT.spells.flatMap((spell) => spell.actions),
      ...ACT1_COMBAT.reactions.flatMap((reaction) => reaction.actions),
    ];
    const statuses = ACT1_COMBAT.statuses;
    for (const action of actions) {
      if (action.type === 'applyStatus')
        expect(statuses[action.status], action.status).toBeDefined();
    }
    for (const status of Object.values(statuses)) {
      if (status.becomes) expect(statuses[status.becomes], status.id).toBeDefined();
    }
  });

  it('gives every reaction existing statuses, and makes it consume at least one of them', () => {
    for (const reaction of ACT1_COMBAT.reactions) {
      for (const id of reaction.requires) expect(ACT1_COMBAT.statuses[id], id).toBeDefined();
      expect(
        reaction.consumes.some((id) => reaction.requires.includes(id)),
        reaction.id,
      ).toBe(true);
    }
  });

  it('only gives affixes that exist, and traits that bring forth enemies that exist', () => {
    const groups = ACT1_COMBAT.waves.flatMap((wave) => wave.groups);
    for (const id of groups.flatMap((group) => group.affixes ?? [])) {
      expect(ACT1_COMBAT.affixes[id], id).toBeDefined();
    }
    const traits = [
      ...Object.values(ACT1_COMBAT.enemies).flatMap((enemy) => enemy.traits ?? []),
      ...Object.values(ACT1_COMBAT.affixes).flatMap((affix) => affix.traits),
    ];
    for (const trait of traits) {
      const brought =
        trait.type === 'split' ? trait.into : trait.type === 'spawner' ? trait.enemy : null;
      if (brought) expect(ACT1_COMBAT.enemies[brought], brought).toBeDefined();
    }
  });
});
