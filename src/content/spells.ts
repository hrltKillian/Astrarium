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

/** Spell slots, in order (Q, W… by physical position). */
export const SPELLS = [starRain, frostNova, targetedBolt];
