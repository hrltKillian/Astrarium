import { defineTower } from '@/sim/definitions';

/** Wind Harp (support, GDD §4.5): quickens the towers around it. */
export default defineTower({
  id: 'wind_harp',
  archetype: 'support',
  school: 'tempest',
  cost: 90,
  range: 1.5,
  buffs: [{ stat: 'attackSpeed', op: 'increased', value: 0.25 }],
  visual: 'tower/wind_harp',
});
