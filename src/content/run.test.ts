import { describe, expect, it } from 'vitest';
import { contentKey, descriptionKey, nameKey } from '@/i18n/i18n';
import type { Choice, RunEffect } from '@/run/definitions';
import { ACT1_COMBAT } from './combat';
import { CURSES, RELICS } from './registry';
import { RUN_SETUP } from './run';

/** Every relic, spell or curse a choice names must exist. */
function expectEffectsExist(effects: readonly RunEffect[]): void {
  for (const effect of effects) {
    if (effect.type === 'relic') expect(RELICS[effect.id], effect.id).toBeDefined();
    if (effect.type === 'cleanse' && effect.id) expect(CURSES[effect.id], effect.id).toBeDefined();
    if (effect.type === 'spell') {
      expect(ACT1_COMBAT.spells.some((spell) => spell.id === effect.id)).toBe(true);
    }
  }
}

const textsOf = (prefix: string, list: readonly Choice[]) =>
  list.map((choice) => `${prefix}.${choice.id}`);

/** The Night's content refers only to content that exists. */
describe('run content', () => {
  it('starts with towers and spells of the combat content', () => {
    for (const id of Object.keys(RUN_SETUP.grimoire.towers)) {
      expect(ACT1_COMBAT.towers[id], id).toBeDefined();
    }
    for (const id of RUN_SETUP.grimoire.spells) {
      expect(
        ACT1_COMBAT.spells.some((spell) => spell.id === id),
        id,
      ).toBe(true);
    }
  });

  it('brings only enemy families that exist', () => {
    for (const act of RUN_SETUP.acts) {
      for (const family of act.families) expect(ACT1_COMBAT.enemies[family], family).toBeDefined();
    }
  });

  it('gives each act a boss and affixes that exist', () => {
    for (const act of RUN_SETUP.acts) {
      expect(ACT1_COMBAT.enemies[act.boss], act.boss).toBeDefined();
      for (const affix of act.affixes) expect(ACT1_COMBAT.affixes[affix], affix).toBeDefined();
    }
  });

  it('puts in its reliquaries only towers, spells and relics that exist', () => {
    const { loot } = RUN_SETUP;
    for (const id of Object.keys(loot.towers)) expect(ACT1_COMBAT.towers[id], id).toBeDefined();
    for (const id of Object.keys(loot.spells)) {
      expect(
        ACT1_COMBAT.spells.some((spell) => spell.id === id),
        id,
      ).toBe(true);
    }
    for (const id of Object.keys(loot.relics)) expect(RELICS[id], id).toBeDefined();
  });

  it('names and tells every Crypt and Altar choice and every Omen', () => {
    const keys = [
      ...['crypt', 'altar', 'merchant'].map((kind) => `visit.${kind}.text`),
      ...textsOf('visit.crypt', RUN_SETUP.crypt),
      ...textsOf('visit.altar', RUN_SETUP.altar),
      ...RUN_SETUP.events.flatMap((event) => [
        `event.${event.id}.name`,
        `event.${event.id}.text`,
        ...textsOf(`event.${event.id}`, event.choices),
      ]),
    ];
    for (const key of keys) expect(() => contentKey(key), key).not.toThrow();
    for (const choice of [...RUN_SETUP.crypt, ...RUN_SETUP.altar]) {
      expectEffectsExist(choice.effects);
    }
    for (const event of RUN_SETUP.events) {
      for (const choice of event.choices) expectEffectsExist(choice.effects);
    }
  });

  it('brings only curses that exist, each named and described', () => {
    expect(RUN_SETUP.curses.length).toBeGreaterThan(0);
    for (const id of RUN_SETUP.curses) {
      expect(CURSES[id], id).toBeDefined();
      expect(() => [nameKey('curse', id), descriptionKey('curse', id)], id).not.toThrow();
    }
  });
});
