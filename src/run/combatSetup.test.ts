import { describe, expect, it } from 'vitest';
import { defineRelic, defineTower } from '@/sim/definitions';
import { QUIET_SETUP, SHOOTER } from '@/sim/testSetup';
import { combatFor } from './combatSetup';
import { defineAct } from './definitions';
import { startRun } from './runState';

const ACT = defineAct({
  id: 'a',
  rows: 3,
  width: [1, 1],
  kinds: [{ kind: 'combat', weight: 1 }],
  restKinds: ['altar'],
  influences: ['nebula'],
  families: ['runner'],
});

describe('combat of a star', () => {
  it('keeps only what the Grimoire holds, and the Star Core as the run left it', () => {
    const other = defineTower({ ...SHOOTER, id: 'other' });
    const charm = defineRelic({ id: 'charm', equip: () => undefined });
    const run = startRun(
      {
        acts: [ACT],
        grimoire: { towers: { shooter: 2 }, spells: [], relics: ['charm'] },
        coreHp: 20,
      },
      1,
    );
    run.coreHp = 12;
    const base = { ...QUIET_SETUP, towers: { shooter: SHOOTER, other } };
    const setup = combatFor({ base, relics: { charm } }, run);
    expect(Object.keys(setup.towers)).toEqual(['shooter']);
    expect([setup.spells, setup.relics, setup.ranks, setup.coreStart]).toEqual([
      [],
      [charm],
      { shooter: 2 },
      12,
    ]);
  });
});
