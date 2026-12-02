import { describe, expect, it } from 'vitest';
import { contentKey, descriptionKey, nameKey } from '@/i18n/i18n';
import { HOUSES, type Choice, type RunEffect } from '@/run/definitions';
import { isInsideGrid } from '@/sim/grid';
import { ACT1_COMBAT } from './combat';
import { INFLUENCES } from './influences';
import { CURSES, RELICS } from './registry';
import { MILESTONES } from './milestones';
import { RITES } from './rites';
import { TALENTS } from './talents';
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
  it('gives each Astromancer a starting Grimoire of the combat content, and a name', () => {
    expect(RUN_SETUP.characters[0]?.unlock).toBe('start');
    for (const character of RUN_SETUP.characters) {
      expect(() => [
        nameKey('character', character.id),
        descriptionKey('character', character.id),
      ]).not.toThrow();
      for (const id of Object.keys(character.grimoire.towers)) {
        expect(ACT1_COMBAT.towers[id], id).toBeDefined();
      }
      for (const id of character.grimoire.spells) {
        expect(
          ACT1_COMBAT.spells.some((spell) => spell.id === id),
          id,
        ).toBe(true);
      }
    }
  });

  it('brings only enemy families that exist', () => {
    for (const act of RUN_SETUP.acts) {
      const families = [...act.families, ...(act.laterFamilies?.families ?? [])];
      for (const family of families) expect(ACT1_COMBAT.enemies[family], family).toBeDefined();
    }
  });

  it('gives each act a boss, elites and distinct affixes that exist', () => {
    for (const act of RUN_SETUP.acts) {
      expect(ACT1_COMBAT.enemies[act.boss], act.boss).toBeDefined();
      for (const id of act.elites ?? []) expect(ACT1_COMBAT.enemies[id], id).toBeDefined();
      expect(new Set(act.affixes).size).toBe(act.affixes.length);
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

  it('lets every tower be found: in the reliquaries, or in a starting Grimoire', () => {
    const starting = new Set(
      RUN_SETUP.characters.flatMap(({ grimoire }) => Object.keys(grimoire.towers)),
    );
    for (const id of Object.keys(ACT1_COMBAT.towers)) {
      expect(id in RUN_SETUP.loot.towers || starting.has(id), id).toBe(true);
    }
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

  it('gives every influence an effect, a text and a dormant slot in each sanctuary', () => {
    for (const act of RUN_SETUP.acts) {
      for (const influence of act.influences) {
        expect(INFLUENCES[influence], influence).toBeDefined();
        expect(() => [
          nameKey('influence', influence),
          descriptionKey('influence', influence),
        ]).not.toThrow();
        for (const sanctuary of act.sanctuaries) {
          expect(
            sanctuary.dormant?.[influence]?.length,
            `${sanctuary.id} ${influence}`,
          ).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keeps dormant slots on the grid, second breaches ending at the Star Core', () => {
    const slots = RUN_SETUP.acts
      .flatMap((act) => act.sanctuaries)
      .flatMap((sanctuary) =>
        Object.entries(sanctuary.dormant ?? {}).flatMap(([influence, tiles]) =>
          tiles.map((slot) => ({ influence, slot, core: sanctuary.path.at(-1) })),
        ),
      );
    for (const { influence, slot, core } of slots) {
      if (INFLUENCES[influence]?.breach) expect(slot.at(-1), influence).toEqual(core);
      else expect(slot.every(isInsideGrid), influence).toBe(true);
    }
  });

  it('has a Rite for each House and for Harmony, named, told, striking with known statuses', () => {
    for (const id of [...HOUSES, 'harmony']) {
      const rite = RITES[id];
      expect(rite?.id, id).toBe(id);
      expect(() => [nameKey('rite', id), descriptionKey('rite', id)], id).not.toThrow();
      for (const action of rite?.actions ?? []) {
        if (action.type === 'applyStatus')
          expect(ACT1_COMBAT.statuses[action.status]).toBeDefined();
      }
    }
  });

  it('tells every Corruption tier, in rising order', () => {
    const thresholds = RUN_SETUP.corruption.map((tier) => tier.at);
    expect(thresholds).toEqual([...thresholds].sort((a, b) => a - b));
    RUN_SETUP.corruption.forEach((_, index) => {
      expect(() => contentKey(`corruption.tier.${String(index)}`)).not.toThrow();
    });
  });

  it('names every talent of the Mechanism, whose requirements exist', () => {
    const ids = new Set(TALENTS.map((talent) => talent.id));
    for (const talent of TALENTS) {
      expect(() => [
        nameKey('talent', talent.id),
        descriptionKey('talent', talent.id),
      ]).not.toThrow();
      if (talent.requires) expect(ids.has(talent.requires), talent.requires).toBe(true);
    }
  });

  it('unlocks with its milestones only content of the loot', () => {
    const { loot } = RUN_SETUP;
    for (const id of MILESTONES.flatMap((milestone) => milestone.unlocks)) {
      expect(id in loot.towers || id in loot.spells || id in loot.relics, id).toBe(true);
    }
  });
});
