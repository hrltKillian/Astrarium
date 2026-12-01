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
  {
    id: 'drowned_bell',
    choices: [
      { id: 'pay', cost: 25, effects: [{ type: 'heal', amount: 8 }] },
      {
        id: 'follow',
        effects: [
          { type: 'reliquary', rarity: 'rare' },
          { type: 'corruption', amount: 8 },
        ],
      },
    ],
  },
  {
    id: 'fallen_astronomer',
    choices: [
      { id: 'tend', effects: [{ type: 'corruption', amount: -8 }] },
      {
        id: 'take',
        effects: [
          { type: 'starshards', amount: 45 },
          { type: 'corruption', amount: 6 },
        ],
      },
    ],
  },
  {
    id: 'mirror_pool',
    choices: [
      { id: 'gaze', effects: [{ type: 'rankUp' }, { type: 'heal', amount: -4 }] },
      { id: 'drink', effects: [{ type: 'heal', amount: 6 }, { type: 'curse' }] },
    ],
  },
  {
    id: 'ink_merchant',
    choices: [
      {
        id: 'trade',
        effects: [
          { type: 'reliquary', rarity: 'epic' },
          { type: 'corruption', amount: 12 },
        ],
      },
      { id: 'refuse', effects: [{ type: 'starshards', amount: 15 }] },
    ],
  },
  {
    id: 'shrine_of_ash',
    choices: [
      { id: 'kneel', effects: [{ type: 'cleanse' }] },
      { id: 'feed', cost: 20, effects: [{ type: 'rankUp' }] },
    ],
  },
  {
    id: 'lost_caravan',
    choices: [
      {
        id: 'guide',
        effects: [
          { type: 'starshards', amount: 30 },
          { type: 'corruption', amount: -5 },
        ],
      },
      {
        id: 'rob',
        effects: [
          { type: 'starshards', amount: 70 },
          { type: 'corruption', amount: 15 },
        ],
      },
    ],
  },
  {
    id: 'seventh_seal',
    choices: [
      {
        id: 'break',
        effects: [
          { type: 'reliquary', rarity: 'legendary' },
          { type: 'curse' },
          { type: 'corruption', amount: 20 },
        ],
      },
      { id: 'mend', effects: [{ type: 'corruption', amount: -12 }] },
    ],
  },
  {
    id: 'starfall_garden',
    choices: [
      { id: 'pick', effects: [{ type: 'reliquary', rarity: 'common' }] },
      { id: 'rest', effects: [{ type: 'heal', amount: 10 }] },
    ],
  },
  {
    id: 'hollow_choir',
    choices: [
      {
        id: 'listen',
        effects: [
          { type: 'corruption', amount: 10 },
          { type: 'starshards', amount: 35 },
        ],
      },
      { id: 'silence', effects: [{ type: 'corruption', amount: -6 }] },
    ],
  },
];
