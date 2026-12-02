import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Boreal Mirror (support, GDD §4.5): its aurora echoes the shots of the towers around it, each
 * shot having a chance to be fired twice. Branch A, Twin Mirror: echoes more often. Branch B,
 * Northern Lights: reaches further and sharpens the shots too.
 */
const echo = (value: number) => [{ stat: 'echo', op: 'add', value }] as const;

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'epic';

export default defineTower({
  id: 'boreal_mirror',
  archetype: 'support',
  school: 'rime',
  cost: 100,
  range: 1.5,
  buffs: echo(0.2),
  levels: [{ changes: { buffs: echo(0.25) } }, { changes: { buffs: echo(0.3) } }],
  branches: {
    A: { changes: { buffs: echo(0.5) } },
    B: {
      modifiers: [{ stat: 'range', op: 'add', value: 1 }],
      changes: { buffs: [...echo(0.3), { stat: 'critChance', op: 'add', value: 0.1 }] },
    },
  },
  visual: 'tower/boreal_mirror',
});
