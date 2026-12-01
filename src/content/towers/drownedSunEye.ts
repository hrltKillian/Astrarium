import { defineTower } from '@/sim/definitions';

/** Eye of the Drowned Sun (beam, GDD §4.5): a ray that burns hotter the longer it stares. */
export default defineTower({
  id: 'drowned_sun_eye',
  archetype: 'beam',
  school: 'pyre',
  cost: 110,
  range: 3,
  cooldown: 0.25,
  onHit: [{ type: 'damage', amount: 2.5 }],
  beam: { rampPerSecond: 0.75, maxRamp: 4 },
  visual: 'tower/drowned_sun_eye',
});
