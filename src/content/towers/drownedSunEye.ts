import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Eye of the Drowned Sun (beam, GDD §4.5): a ray that burns hotter the longer it stares.
 * Branch A, Zenith: a much higher ceiling. Branch B, Searing Gaze: ramps up fast and sets alight.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'legendary';

export default defineTower({
  id: 'drowned_sun_eye',
  archetype: 'beam',
  school: 'pyre',
  cost: 110,
  range: 3,
  cooldown: 0.25,
  onHit: [{ type: 'damage', amount: 2.5 }],
  beam: { rampPerSecond: 0.75, maxRamp: 4 },
  branches: {
    A: { changes: { beam: { rampPerSecond: 0.75, maxRamp: 7 } } },
    B: {
      changes: {
        beam: { rampPerSecond: 1.5, maxRamp: 4 },
        onHit: [
          { type: 'damage', amount: 2.5 },
          { type: 'applyStatus', status: 'burn' },
        ],
      },
    },
  },
  visual: 'tower/drowned_sun_eye',
});
