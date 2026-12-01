import { defineCharacter } from '@/run/definitions';
import { defineRelic } from '@/sim/definitions';
import { lendTowerModifiers } from '@/sim/owned';
import { astromancer } from '../avatars';
import { PROPHECIES } from '../prophecies';

/**
 * Aléa, the Augur (GDD §7.2): the mastery of chance, unlocked after a first Night. A prophecy
 * at every wave pays Glimmer and Fortune; the Lucky Star aura sharpens the towers near the
 * avatar; the Knucklebones strike by their sum and bless by their doubles; the Wheel of Augurs
 * turns school at every wave. Her own towers pay for it: 10% less damage.
 */
const TOLL = 'augurs_toll';
const STARTING_TOWERS = ['votive_rod', 'augurs_wheel'];

const augursToll = defineRelic({
  id: TOLL,
  equip: (world) => {
    const modifiers = [{ stat: 'damage', op: 'increased', value: -0.1 }] as const;
    lendTowerModifiers(world, TOLL, { towers: STARTING_TOWERS, modifiers });
  },
});

export default defineCharacter({
  id: 'alea',
  avatar: {
    ...astromancer,
    id: 'alea',
    aura: { radius: 2, modifiers: [{ stat: 'critChance', op: 'add', value: 0.1 }] },
    ability: {
      kind: 'dice',
      id: 'knucklebones',
      cooldown: 12,
      radius: 1.6,
      damagePerPip: 4,
      doubles: [
        { actions: [{ type: 'applyStatus', status: 'hastened' }] },
        { actions: [{ type: 'applyStatus', status: 'frozen' }] },
        { actions: [{ type: 'applyStatus', status: 'burn', stacks: 3 }] },
        { glimmer: 40 },
        { mana: 30 },
        { actions: [{ type: 'damage', amount: 40 }], glimmer: 25, everywhere: true },
      ],
    },
  },
  passive: augursToll,
  augury: { prophecies: PROPHECIES, leakFortune: 3 },
  grimoire: {
    towers: { votive_rod: 1, augurs_wheel: 1 },
    spells: ['targeted_bolt'],
    relics: [],
    curses: [],
  },
  unlock: 'firstNight',
});
