import { towerRelic } from '@/sim/relics';

/** Glass Heart (GDD §8): critical hits of every tower strike harder. */
export default towerRelic('glass_heart', {
  modifiers: [{ stat: 'critMultiplier', op: 'add', value: 0.5 }],
});
