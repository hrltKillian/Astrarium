import { defineSpell } from '@/sim/definitions';

/** The two P1 spells (GDD §4.6), pure data on the shared actions. */
export const starRain = defineSpell({
  id: 'star_rain',
  cost: 40,
  cooldown: 8,
  radius: 1.5,
  actions: [{ type: 'damage', amount: 35 }],
});

/** Freezing arrives with the statuses of P2; until then the nova slows as much as allowed. */
export const frostNova = defineSpell({
  id: 'frost_nova',
  school: 'rime',
  cost: 30,
  cooldown: 12,
  radius: 1.8,
  actions: [
    { type: 'damage', amount: 5 },
    { type: 'applyStatus', status: 'slow', magnitude: 0.8, duration: 2.5 },
  ],
});

/** Spell slots, in order (Q, W… by physical position). */
export const SPELLS = [starRain, frostNova];
