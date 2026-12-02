import { describe, expect, it } from 'vitest';
import type { Star } from './constellation';
import { combatFor } from './combatSetup';
import { corruptionEffects, corruptionTier } from './corruption';
import { isFogged, visibleMap } from './omens';
import { grantReliquary } from './reliquaries';
import { reachableStars, startRun, travel } from './runState';
import { TEST_RUN_SETUP } from './testSetup';
import { QUIET_SETUP } from '@/sim/testSetup';

const fresh = () => startRun(TEST_RUN_SETUP, 5);
const CONTENT = { base: QUIET_SETUP, relics: {}, influences: {}, rites: {}, vials: {} };

function blackStarOf(run: ReturnType<typeof fresh>): Star {
  const star = run.map.stars.find((candidate) => candidate.kind === 'blackStar');
  if (!star) throw new Error('No black star');
  return star;
}

describe('Corruption', () => {
  it('adds up the tiers reached', () => {
    const run = fresh();
    expect(corruptionTier(run)).toBe(-1);
    run.corruption = 60;
    expect(corruptionTier(run)).toBe(1);
    expect(corruptionEffects(run)).toEqual({
      enemyHp: 0.5,
      reliquaryRise: 1,
      affixedCombats: true,
      blackStars: true,
      eclipse: 0,
      divine: false,
    });
  });

  it('thickens the Hollow and lifts reliquaries, up to the divine at 100 once loot is divine', () => {
    const run = fresh();
    run.corruption = 30;
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    const hp = QUIET_SETUP.enemies.runner?.hp ?? 0;
    expect(combatFor(CONTENT, run, star).enemies.runner?.hp).toBe(hp * 1.5);
    expect(grantReliquary(run, 'common').rarity).toBe('rare');
    expect(grantReliquary(run, 'legendary').rarity).toBe('legendary');
    run.corruption = 100;
    expect(grantReliquary(run, 'legendary').rarity).toBe('legendary');
    const { loot } = run.setup;
    const divine = {
      ...run,
      setup: { ...run.setup, loot: { ...loot, relics: { relic: 'divine' as const } } },
    };
    expect(grantReliquary(divine, 'legendary').rarity).toBe('divine');
  });

  it('affixes plain combats from the second tier, and brings an Eclipse from the third', () => {
    const run = fresh();
    const star = run.map.stars[0];
    if (!star) throw new Error('No star');
    const affixed = () =>
      combatFor(CONTENT, run, star).waves.flatMap((wave) =>
        wave.groups.filter((group) => group.affixes),
      );
    expect(affixed()).toEqual([]);
    run.corruption = 50;
    expect(affixed().every((group) => group.affixes?.length === 1)).toBe(true);
    run.corruption = 75;
    const doubled = affixed().filter((group) => group.affixes?.length === 2);
    expect(doubled.length).toBeGreaterThan(0);
    expect(doubled.every(({ affixes = [] }) => affixes[0] !== affixes[1])).toBe(true);
  });

  it('hides the black star until the second tier', () => {
    const run = fresh();
    const black = blackStarOf(run);
    expect(visibleMap(run).stars.some((star) => star.id === black.id)).toBe(false);
    expect(visibleMap(run).stars.every((star) => !star.next.includes(black.id))).toBe(true);
    run.corruption = 50;
    expect(visibleMap(run)).toBe(run.map);
    const before = run.map.stars.find((star) => star.next.includes(black.id));
    expect(before).toBeDefined();
  });

  it('lets the black star be reached once revealed', () => {
    const run = fresh();
    const black = blackStarOf(run);
    const before = run.map.stars.find((star) => star.next.includes(black.id));
    run.path = before ? [before.id] : [];
    expect(reachableStars(run).some((star) => star.id === black.id)).toBe(false);
    expect(travel(run, black.id)).toBe(false);
    run.corruption = 50;
    expect(travel(run, black.id)).toBe(true);
  });
});

describe('omens', () => {
  it('fog the rows beyond reading range', () => {
    const run = fresh();
    const row = (index: number) => run.map.stars.find((star) => star.row === index);
    const [near, far] = [row(1), row(2)];
    expect(near && isFogged(run, near)).toBe(false);
    expect(far && isFogged(run, far)).toBe(true);
    const first = row(0);
    if (first) travel(run, first.id);
    expect(far && isFogged(run, far)).toBe(false);
  });
});
