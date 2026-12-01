import { towerRelic } from '@/sim/relics';

/** Ember Crown (GDD §8): the Pyre's towers strike 15% harder. */
export default towerRelic('ember_crown', {
  school: 'pyre',
  modifiers: [{ stat: 'damage', op: 'increased', value: 0.15 }],
});
