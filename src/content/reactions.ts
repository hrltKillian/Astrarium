import { defineReaction } from '@/sim/definitions';

/** Reactions between the demo schools (GDD §4.5), pure data. */
export const REACTIONS = [
  /** Burn meets Frozen: a heavy blow, and the ice cracks away. */
  defineReaction({
    id: 'thermal_shock',
    requires: ['burn', 'frozen'],
    consumes: ['frozen'],
    actions: [{ type: 'damage', amount: 30 }],
  }),
  /** Frozen meets Electrified: the enemy shatters and wounds its neighbours. */
  defineReaction({
    id: 'fracture',
    requires: ['frozen', 'electrified'],
    consumes: ['frozen', 'electrified'],
    radius: 1.3,
    actions: [{ type: 'damage', amount: 20 }],
  }),
  /** Burn meets Electrified: a burst of fire all around. */
  defineReaction({
    id: 'conflagration',
    requires: ['burn', 'electrified'],
    consumes: ['electrified'],
    radius: 1.5,
    actions: [
      { type: 'damage', amount: 12 },
      { type: 'applyStatus', status: 'burn' },
    ],
  }),
];
