import { defineCharacter } from '@/run/definitions';
import { astromancer } from '../avatars';

/**
 * Aléa, the Augur (GDD §7.2): the mastery of chance, unlocked after a first Night. Prophecies,
 * Fortune, the Knucklebones and the Wheel of Augurs come with P4.3; for now the Lucky Star aura
 * and the starting Grimoire.
 */
export default defineCharacter({
  id: 'alea',
  avatar: {
    ...astromancer,
    id: 'alea',
    aura: { radius: 2, modifiers: [{ stat: 'critChance', op: 'add', value: 0.1 }] },
  },
  grimoire: {
    towers: { votive_rod: 1, penitent_lantern: 1 },
    spells: ['targeted_bolt'],
    relics: [],
    curses: [],
  },
  unlock: 'firstNight',
});
