import { defineTower } from '@/sim/definitions';

/** The towers of the P1 combat (GDD §4.4, §4.9): pure data on the shooter, chain and pulse archetypes. */
export const penitentLantern = defineTower({
  id: 'penitent_lantern',
  archetype: 'shooter',
  school: 'pyre',
  cost: 60,
  range: 2.5,
  cooldown: 0.9,
  onHit: [
    { type: 'damage', amount: 8 },
    { type: 'applyStatus', status: 'burn', magnitude: 4, duration: 2 },
  ],
  projectile: {
    motion: 'straight',
    aim: 'lead',
    speed: 9,
    persistence: 0,
    radius: 0.15,
    visual: 'projectile/ember',
  },
  visual: 'tower/penitent_lantern',
});

export const votiveRod = defineTower({
  id: 'votive_rod',
  archetype: 'chain',
  school: 'tempest',
  cost: 80,
  range: 2.5,
  cooldown: 1.4,
  onHit: [{ type: 'damage', amount: 14 }],
  chain: { jumps: 3, jumpRange: 1.6, falloff: 0.75 },
  visual: 'tower/votive_rod',
});

export const paleMoonWolf = defineTower({
  id: 'pale_moon_wolf',
  archetype: 'pulse',
  school: 'rime',
  cost: 70,
  range: 1.6,
  cooldown: 1.8,
  onHit: [
    { type: 'damage', amount: 3 },
    { type: 'applyStatus', status: 'slow', magnitude: 0.4, duration: 1.5 },
  ],
  visual: 'tower/pale_moon_wolf',
});

export const TOWERS = {
  [penitentLantern.id]: penitentLantern,
  [votiveRod.id]: votiveRod,
  [paleMoonWolf.id]: paleMoonWolf,
};
