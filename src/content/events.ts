import type { EventDef } from '@/run/definitions';

/**
 * The Omens (GDD §5.1), provisional until the content phase (P7): each is a small story whose
 * texts are keyed by its id and its choices' ids. Walking away is always possible.
 */
export const EVENTS: readonly EventDef[] = [
  {
    id: 'falling_star',
    choices: [
      {
        id: 'catch',
        effects: [
          { type: 'starshards', amount: 40 },
          { type: 'corruption', amount: 5 },
        ],
      },
      { id: 'wish', effects: [{ type: 'heal', amount: 6 }] },
    ],
  },
  {
    id: 'ink_pool',
    choices: [
      {
        id: 'drink',
        effects: [{ type: 'reliquary', rarity: 'epic' }, { type: 'curse' }],
      },
    ],
  },
  {
    id: 'wandering_choir',
    choices: [
      { id: 'listen', cost: 30, effects: [{ type: 'rankUp' }] },
      { id: 'hum_along', effects: [{ type: 'corruption', amount: -10 }] },
    ],
  },
];
