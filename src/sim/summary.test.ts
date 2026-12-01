import { describe, expect, it } from 'vitest';
import { defineTower } from './definitions';
import { summarizeTower } from './summary';
import { QUIET_SETUP, SHOOTER } from './testSetup';
import { previewTower } from './towerStats';
import { createWorld } from './world';

describe('tower summaries', () => {
  it('give the live numbers of a tower at a stage, with its properties as facts', () => {
    const world = createWorld(QUIET_SETUP);
    const lance = defineTower({
      ...SHOOTER,
      onHit: [
        { type: 'damage', amount: 4 },
        { type: 'applyStatus', status: 'chill' },
      ],
      projectile: { ...SHOOTER.projectile, pierce: 2 },
    });
    const summary = summarizeTower(previewTower(world, { base: lance, level: 2, branch: null }));
    expect(summary).toEqual({
      archetype: 'shooter',
      damage: 8,
      statuses: ['chill'],
      rate: 1,
      range: SHOOTER.range,
      critChance: 0,
      facts: [{ key: 'pierce', value: 2 }],
    });
  });
});
