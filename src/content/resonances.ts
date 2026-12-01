import { defineResonance } from '@/sim/definitions';

/** Resonances of the three demo schools (GDD §4.5): tiers at 2, 4 and 6 towers, which add up. */
export const RESONANCES = [
  /** Pyre: burns hurt more, spread when the burning die, then make them burst. */
  defineResonance({
    school: 'pyre',
    tiers: {
      2: { statusPower: { status: 'burn', power: 0.2 } },
      4: {
        onKill: { status: 'burn', radius: 1.2, actions: [{ type: 'applyStatus', status: 'burn' }] },
      },
      6: { onKill: { status: 'burn', radius: 1.2, actions: [{ type: 'damage', amount: 20 }] } },
    },
  }),
  /** Rime: slows bite deeper, rime towers see further, the frozen shatter when they die. */
  defineResonance({
    school: 'rime',
    tiers: {
      2: { statusPower: { status: 'slow', power: 0.2 } },
      4: { towerModifiers: [{ stat: 'range', op: 'increased', value: 0.15 }] },
      6: {
        onKill: {
          status: 'frozen',
          radius: 1.3,
          actions: [
            { type: 'damage', amount: 25 },
            { type: 'applyStatus', status: 'slow' },
          ],
        },
      },
    },
  }),
  /** Tempest: more critical hits, quicker towers, the electrified die in a burst of lightning. */
  defineResonance({
    school: 'tempest',
    tiers: {
      2: { towerModifiers: [{ stat: 'critChance', op: 'add', value: 0.1 }] },
      4: { towerModifiers: [{ stat: 'attackSpeed', op: 'increased', value: 0.15 }] },
      6: {
        onKill: {
          status: 'electrified',
          radius: 1.5,
          actions: [
            { type: 'damage', amount: 15 },
            { type: 'applyStatus', status: 'electrified' },
          ],
        },
      },
    },
  }),
];
