import { describe, expect, it } from 'vitest';
import { ACT1_COMBAT } from '@/content/combat';
import { everyStage } from '@/sim/towerStages';
import { hasProjectileVisual } from './projectileView';
import {
  AFFIX_TINTS,
  AVATAR_VISUALS,
  CREATURE_VISUALS,
  TOWER_VISUALS,
  towerVisual,
} from './visuals';

/** Content validation, rendering side (GDD §14.6): every tower and enemy has its visual recipe. */
describe('visuals', () => {
  it('give every tower and enemy of the content a recipe', () => {
    for (const tower of Object.values(ACT1_COMBAT.towers)) {
      expect(TOWER_VISUALS[tower.visual], tower.id).toBeDefined();
      expect(towerVisual(tower).school, tower.id).toBe(tower.school);
    }
    for (const enemy of Object.values(ACT1_COMBAT.enemies)) {
      expect(CREATURE_VISUALS[enemy.visual], enemy.id).toBeDefined();
    }
    expect(AVATAR_VISUALS[ACT1_COMBAT.avatar.visual]).toBeDefined();
  });

  it('tint every affix', () => {
    for (const id of Object.keys(ACT1_COMBAT.affixes)) expect(AFFIX_TINTS[id], id).toBeDefined();
  });

  it('draw every projectile the content fires, at every stage', () => {
    const stages = Object.values(ACT1_COMBAT.towers).flatMap((tower) =>
      everyStage(tower, ACT1_COMBAT.rules.progression),
    );
    const shooters = [...stages, ACT1_COMBAT.avatar];
    for (const shooter of shooters) {
      if ('projectile' in shooter) {
        expect(hasProjectileVisual(shooter.projectile.visual), shooter.id).toBe(true);
      }
    }
  });
});
