import { hollowRelic } from '@/sim/relics';

/** Iron Root (GDD §8): roots from the sanctuary slow every Hollow a little. */
export default hollowRelic('iron_root', [{ stat: 'speed', op: 'increased', value: -0.08 }]);
