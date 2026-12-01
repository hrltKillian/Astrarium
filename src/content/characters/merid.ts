import { defineCharacter } from '@/run/definitions';
import { astromancer } from '../avatars';

/**
 * Merid, the Meridian (GDD §7.1): the tactician of placement. Their constellation lines and the
 * Meridian tower come with P4.2; for now the Compass aura and the starting Grimoire.
 */
export default defineCharacter({
  id: 'merid',
  avatar: {
    ...astromancer,
    id: 'merid',
    aura: { radius: 2, modifiers: [{ stat: 'attackSpeed', op: 'increased', value: 0.15 }] },
  },
  grimoire: {
    towers: { penitent_lantern: 1, frost_vigil: 1 },
    spells: ['star_rain'],
    relics: [],
    curses: [],
  },
  unlock: 'start',
});
