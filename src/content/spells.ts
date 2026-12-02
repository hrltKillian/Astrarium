import { defineSpell } from '@/sim/definitions';

/** The spells (GDD §4.6), pure data on the shared actions. */
export const starRain = defineSpell({
  id: 'star_rain',
  cost: 40,
  cooldown: 8,
  radius: 1.5,
  actions: [{ type: 'damage', amount: 35 }],
});

export const frostNova = defineSpell({
  id: 'frost_nova',
  school: 'rime',
  cost: 30,
  cooldown: 12,
  radius: 1.8,
  actions: [
    { type: 'damage', amount: 5 },
    { type: 'applyStatus', status: 'frozen' },
  ],
});

/** Targeted Lightning (GDD §4.6, Aléa's first spell): a narrow, heavy strike that electrifies. */
export const targetedBolt = defineSpell({
  id: 'targeted_bolt',
  school: 'tempest',
  cost: 35,
  cooldown: 10,
  radius: 0.7,
  actions: [
    { type: 'damage', amount: 60 },
    { type: 'applyStatus', status: 'electrified' },
  ],
});

/** Comet (GDD §4.6): a huge impact after a delay; its shadow warns where it will fall. */
export const comet = defineSpell({
  id: 'comet',
  school: 'pyre',
  cost: 60,
  cooldown: 25,
  radius: 1.6,
  actions: [],
  zone: {
    radius: 1.6,
    delay: 1.5,
    duration: 1.6,
    every: 60,
    actions: [
      { type: 'damage', amount: 150 },
      { type: 'applyStatus', status: 'burn', stacks: 3 },
    ],
  },
});

/** Seal Line (GDD §4.6): a seal on the path that slows every Hollow crossing it. */
export const sealLine = defineSpell({
  id: 'seal_line',
  school: 'rime',
  cost: 30,
  cooldown: 14,
  radius: 1.2,
  actions: [],
  zone: {
    radius: 1.2,
    duration: 8,
    every: 0.5,
    actions: [{ type: 'applyStatus', status: 'slow' }],
  },
});

/** Star Recall (GDD §4.6): sends the Hollow back along their path. */
export const starRecall = defineSpell({
  id: 'star_recall',
  cost: 45,
  cooldown: 18,
  radius: 0.9,
  actions: [{ type: 'knockback', distance: 4 }],
});

/** Blessing (GDD §4.6): the towers in the area deal more damage for ten seconds. */
export const blessing = defineSpell({
  id: 'blessing',
  school: 'dawn',
  cost: 40,
  cooldown: 20,
  radius: 2,
  actions: [],
  blessing: { duration: 10, modifiers: [{ stat: 'damage', op: 'increased', value: 0.4 }] },
});

/** Tide of Glimmer (GDD §4.6): mana turned into Glimmer. */
export const glimmerTide = defineSpell({
  id: 'glimmer_tide',
  school: 'dawn',
  cost: 50,
  cooldown: 30,
  radius: 0.5,
  actions: [],
  glimmer: 70,
});

/** The demo's eight spells; the Grimoire's first four sit on Q, W, E, R (by physical position). */
export const SPELLS = [
  starRain,
  frostNova,
  targetedBolt,
  comet,
  sealLine,
  starRecall,
  blessing,
  glimmerTide,
];
