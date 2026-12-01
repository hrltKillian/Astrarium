import { describe, expect, it } from 'vitest';
import { isMessageKey } from '@/i18n/i18n';
import type { TowerDef } from '@/sim/definitions';
import { everyStage } from '@/sim/towerStages';
import { ACT1_COMBAT } from './combat';

/**
 * Every stage of every tower is a valid tower (GDD §4.4, §14.6): stages only replace fields,
 * so a mistake would only show once a player reaches it.
 */
const { progression } = ACT1_COMBAT.rules;

const ALL_STAGES = Object.values(ACT1_COMBAT.towers).flatMap((tower) =>
  everyStage(tower, progression),
);

const ARCHETYPE_FIELD: Readonly<Record<TowerDef['archetype'], string>> = {
  shooter: 'projectile',
  artillery: 'projectile',
  chain: 'chain',
  pulse: 'onHit',
  cone: 'cone',
  beam: 'beam',
  support: 'buffs',
};

describe('tower stages', () => {
  it('always carry what their archetype needs', () => {
    for (const def of ALL_STAGES) {
      expect(ARCHETYPE_FIELD[def.archetype] in def, `${def.id} ${def.archetype}`).toBe(true);
      if (def.archetype === 'artillery') expect(def.projectile.motion, def.id).toBe('lob');
    }
  });

  it('only apply statuses that exist', () => {
    for (const def of ALL_STAGES) {
      const actions = [
        ...('onHit' in def ? def.onHit : []),
        ...('projectile' in def ? (def.projectile.zone?.actions ?? []) : []),
      ];
      for (const action of actions) {
        if (action.type === 'applyStatus') {
          expect(ACT1_COMBAT.statuses[action.status], `${def.id} ${action.status}`).toBeDefined();
        }
      }
    }
  });

  it('name every branch', () => {
    for (const tower of Object.values(ACT1_COMBAT.towers)) {
      for (const branch of Object.keys(tower.branches ?? {})) {
        expect(isMessageKey(`tower.${tower.id}.branch${branch}`), tower.id).toBe(true);
      }
    }
  });
});
