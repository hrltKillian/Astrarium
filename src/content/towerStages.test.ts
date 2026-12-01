import { describe, expect, it } from 'vitest';
import { isMessageKey } from '@/i18n/i18n';
import type { TowerDef } from '@/sim/definitions';
import { summarizeTower } from '@/sim/summary';
import { everyStage } from '@/sim/towerStages';
import { baseStats, strikeOf } from '@/sim/towerStats';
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

  it('name and describe every branch', () => {
    for (const tower of Object.values(ACT1_COMBAT.towers)) {
      for (const branch of Object.keys(tower.branches ?? {})) {
        for (const field of ['name', 'description']) {
          expect(isMessageKey(`tower.${tower.id}.branch${branch}.${field}`), tower.id).toBe(true);
        }
      }
    }
  });
});

describe('tooltip texts', () => {
  it('word every fact a tower can show, at every stage', () => {
    for (const def of ALL_STAGES) {
      const preview = { def, stats: baseStats(def), strike: strikeOf(def, baseStats(def)) };
      for (const fact of summarizeTower(preview).facts) {
        expect(isMessageKey(`fact.${fact.key}`), `${def.id} ${fact.key}`).toBe(true);
      }
    }
  });

  it('describe every tower, spell and status, and name every archetype', () => {
    const keys = [
      ...Object.keys(ACT1_COMBAT.towers).map((id) => `tower.${id}.description`),
      ...ACT1_COMBAT.spells.map((spell) => `spell.${spell.id}.description`),
      ...Object.keys(ACT1_COMBAT.statuses).flatMap((id) => [
        `status.${id}.name`,
        `status.${id}.description`,
      ]),
      ...Object.keys(ARCHETYPE_FIELD).map((id) => `archetype.${id}.name`),
    ];
    for (const key of keys) expect(isMessageKey(key), key).toBe(true);
  });
});
