import type { RiteDef } from '@/sim/sanctuaryDefinitions';

/**
 * The Rites of the sigil (GDD §5.2), at power 1; the sigil multiplies them. Crown is power,
 * Serpent control, Chalice fortune, Eye spells; Harmony is a little of everything.
 */
export const RITES: Readonly<Record<string, RiteDef>> = {
  crown: { id: 'crown', power: 1, actions: [{ type: 'damage', amount: 40 }] },
  serpent: {
    id: 'serpent',
    power: 1,
    actions: [{ type: 'applyStatus', status: 'slow', stacks: 2 }],
  },
  chalice: { id: 'chalice', power: 1, glimmer: 50 },
  eye: { id: 'eye', power: 1, mana: 30, refresh: true },
  harmony: {
    id: 'harmony',
    power: 1,
    actions: [
      { type: 'damage', amount: 15 },
      { type: 'applyStatus', status: 'slow', stacks: 1 },
    ],
    glimmer: 20,
    mana: 10,
  },
};
