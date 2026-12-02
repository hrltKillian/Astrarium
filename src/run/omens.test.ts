import { describe, expect, it } from 'vitest';
import { omenFamilies } from './omens';
import { startRun } from './runState';
import { TEST_ACT, TEST_RUN_SETUP } from './testSetup';

describe('omens', () => {
  it("name the act's elite-only Hollow at red and black stars only", () => {
    const run = startRun({ ...TEST_RUN_SETUP, acts: [{ ...TEST_ACT, elites: ['mother'] }] }, 1);
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    expect(omenFamilies(run, { ...star, kind: 'combat' })).not.toContain('mother');
    expect(omenFamilies(run, { ...star, kind: 'elite' })).toContain('mother');
    expect(omenFamilies(run, { ...star, kind: 'blackStar' })).toContain('mother');
  });
});
