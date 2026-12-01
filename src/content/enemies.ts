import { defineEnemy } from '@/sim/definitions';

/** The Hollow of the P1 combat (GDD §4.8): pure data on the walker and flyer archetypes. */
export const prowler = defineEnemy({
  id: 'prowler',
  archetype: 'walker',
  hp: 30,
  speed: 1.2,
  armor: 0,
  radius: 0.3,
  leakDamage: 1,
  reward: 4,
  visual: 'enemy/prowler',
});

export const colossus = defineEnemy({
  id: 'colossus',
  archetype: 'walker',
  hp: 160,
  speed: 0.6,
  armor: 3,
  radius: 0.45,
  leakDamage: 3,
  reward: 15,
  visual: 'enemy/colossus',
});

export const inkCrow = defineEnemy({
  id: 'ink_crow',
  archetype: 'flyer',
  hp: 20,
  speed: 1.6,
  armor: 0,
  radius: 0.25,
  leakDamage: 1,
  reward: 5,
  visual: 'enemy/ink_crow',
});

export const ENEMIES = { [prowler.id]: prowler, [colossus.id]: colossus, [inkCrow.id]: inkCrow };
