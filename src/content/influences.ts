import type { TerrainEffect } from '@/sim/sanctuaryDefinitions';

/**
 * What each influence does to the sanctuary tiles it wakes (GDD §5.2); where it acts comes from
 * the dormant slots of the act's sanctuary.
 */
export const INFLUENCES: Readonly<Record<string, TerrainEffect>> = {
  secondary_breach: { breach: true },
  ley_line: { towerModifiers: [{ stat: 'damage', op: 'increased', value: 0.2 }] },
  stone_altar: { rankBonus: 1 },
  nebula: {
    towerModifiers: [{ stat: 'range', op: 'increased', value: -0.15 }],
    enemyModifiers: [{ stat: 'speed', op: 'increased', value: -0.2 }],
  },
  ink_rift: { blocked: true },
  star_well: { killGlimmer: 3 },
};
