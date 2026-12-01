import type { TalentDef } from '@/meta/talents';

/**
 * The Mechanism's talents (GDD §10): twelve modest bonuses in four branches, each requiring
 * the one before it in its branch. Costs in Stardust.
 */
export const TALENTS: readonly TalentDef[] = [
  { id: 'mended_core', branch: 'rampart', cost: 40, effect: { kind: 'coreHp', amount: 3 } },
  {
    id: 'deep_core',
    branch: 'rampart',
    cost: 90,
    requires: 'mended_core',
    effect: { kind: 'coreHp', amount: 5 },
  },
  {
    id: 'glimmer_reserve',
    branch: 'rampart',
    cost: 140,
    requires: 'deep_core',
    effect: { kind: 'startingGlimmer', share: 0.15 },
  },
  { id: 'wider_well', branch: 'arcana', cost: 40, effect: { kind: 'mana', max: 10 } },
  {
    id: 'quick_tide',
    branch: 'arcana',
    cost: 90,
    requires: 'wider_well',
    effect: { kind: 'mana', regen: 0.2 },
  },
  {
    id: 'full_well',
    branch: 'arcana',
    cost: 140,
    requires: 'quick_tide',
    effect: { kind: 'mana', start: 20 },
  },
  { id: 'lucky_purse', branch: 'fortune', cost: 40, effect: { kind: 'prices', share: 0.1 } },
  {
    id: 'kept_promise',
    branch: 'fortune',
    cost: 90,
    requires: 'lucky_purse',
    effect: { kind: 'pity', amount: 2 },
  },
  {
    id: 'golden_thread',
    branch: 'fortune',
    cost: 140,
    requires: 'kept_promise',
    effect: { kind: 'starshards', share: 0.1 },
  },
  { id: 'far_sight', branch: 'cartography', cost: 40, effect: { kind: 'omenRange', amount: 1 } },
  {
    id: 'swift_steps',
    branch: 'cartography',
    cost: 90,
    requires: 'far_sight',
    effect: { kind: 'avatar', speed: 0.15 },
  },
  {
    id: 'wide_aura',
    branch: 'cartography',
    cost: 140,
    requires: 'swift_steps',
    effect: { kind: 'avatar', aura: 0.5 },
  },
];
