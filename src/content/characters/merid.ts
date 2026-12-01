import { defineCharacter } from '@/run/definitions';
import { astromancer } from '../avatars';

/**
 * Merid, the Meridian (GDD §7.1): the tactician of placement. Aligned towers are linked by
 * constellation lines that strengthen them and graze the Hollow crossing them; the Compass aura
 * quickens the towers near the avatar; the Meridian tower links whole rows and columns.
 */
export default defineCharacter({
  id: 'merid',
  avatar: {
    ...astromancer,
    id: 'merid',
    ability: {
      kind: 'line',
      id: 'trace',
      cooldown: 15,
      length: 5,
      zone: {
        radius: 0.55,
        duration: 6,
        every: 0.5,
        actions: [
          { type: 'damage', amount: 3 },
          { type: 'applyStatus', status: 'slow' },
        ],
      },
    },
    aura: { radius: 2, modifiers: [{ stat: 'attackSpeed', op: 'increased', value: 0.15 }] },
  },
  links: {
    reach: 4,
    perTower: 3,
    modifiers: [
      { stat: 'damage', op: 'increased', value: 0.08 },
      { stat: 'range', op: 'increased', value: 0.05 },
    ],
    crossing: { every: 0.5, width: 0.3, actions: [{ type: 'damage', amount: 2 }] },
  },
  grimoire: {
    towers: { penitent_lantern: 1, frost_vigil: 1, meridian: 1 },
    spells: ['star_rain'],
    relics: [],
    curses: [],
  },
  unlock: 'start',
});
