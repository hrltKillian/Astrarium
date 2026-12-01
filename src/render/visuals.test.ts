import { describe, expect, it } from 'vitest';
import { ACT1_COMBAT } from '@/content/combat';
import { CREATURE_VISUALS, TOWER_VISUALS } from './visuals';

/** Content validation, rendering side (GDD §14.6): every tower and enemy has its visual recipe. */
describe('visuals', () => {
  it('give every tower and enemy of the content a recipe', () => {
    for (const tower of Object.values(ACT1_COMBAT.towers)) {
      expect(TOWER_VISUALS[tower.visual], tower.id).toBeDefined();
    }
    for (const enemy of Object.values(ACT1_COMBAT.enemies)) {
      expect(CREATURE_VISUALS[enemy.visual], enemy.id).toBeDefined();
    }
  });
});
