import { hollowRelic } from '@/sim/relics';

/** Restless Dark (GDD §8, a curse): the Hollow hurry. */
export default hollowRelic('restless_dark', [{ stat: 'speed', op: 'increased', value: 0.1 }]);
