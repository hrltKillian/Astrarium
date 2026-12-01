import { describe, expect, it } from 'vitest';
import { ACT1_COMBAT } from './combat';
import { RUN_SETUP } from './run';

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
});
