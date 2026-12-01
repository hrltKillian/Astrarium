import { describe, expect, it } from 'vitest';
import { PALETTE } from '@/core/tokens';
import { ornamentTier, TOWER_STAGES } from './towerFrame';
import { rankMetal } from './towerRank';

describe('towerFrame', () => {
  it('gives each level its own tier and both branches the top tier', () => {
    expect(TOWER_STAGES.map(ornamentTier)).toEqual([1, 2, 3, 4, 4]);
  });

  it('engraves rank 1 in silver and higher ranks in gold', () => {
    expect(rankMetal(1)).toBe(PALETTE.silver);
    expect(rankMetal(2)).toBe(PALETTE.gold);
    expect(rankMetal(3)).toBe(PALETTE.gold);
  });
});
