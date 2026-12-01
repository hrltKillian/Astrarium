import { towerRelic } from '@/sim/relics';

/** Storm Glass (GDD §8): the Tempest's towers gain 10% critical chance. */
export default towerRelic('storm_glass', {
  school: 'tempest',
  modifiers: [{ stat: 'critChance', op: 'add', value: 0.1 }],
});
