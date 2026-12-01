import type { Progression } from '@/sim/definitions';

/** How every tower grows (GDD §4.3, §4.4, §9): its own stages come on top of these. */
export const PROGRESSION: Progression = {
  levelCosts: [0.8, 1.2],
  levels: [
    { modifiers: [{ stat: 'damage', op: 'increased', value: 0.3 }] },
    {
      modifiers: [
        { stat: 'damage', op: 'increased', value: 0.3 },
        { stat: 'range', op: 'increased', value: 0.1 },
      ],
    },
  ],
  branchCost: 1.8,
  refund: 0.7,
  copySurcharge: 0.1,
  ranks: {
    2: [
      { stat: 'damage', op: 'increased', value: 0.2 },
      { stat: 'attackSpeed', op: 'increased', value: 0.1 },
    ],
    3: [
      { stat: 'damage', op: 'increased', value: 0.4 },
      { stat: 'attackSpeed', op: 'increased', value: 0.2 },
    ],
  },
};
