import type { CombatSetup } from '@/sim/definitions';
import { ENEMIES } from './enemies';
import { act1Trail } from './sanctuaries';
import { TOWERS } from './towers';
import { ACT1_WAVES } from './waves';

/** The P1 grey-box combat (GDD §15): one sanctuary, ten waves, values from GDD §9. */
export const ACT1_COMBAT: CombatSetup = {
  sanctuary: act1Trail,
  towers: TOWERS,
  enemies: ENEMIES,
  waves: ACT1_WAVES,
  rules: {
    startingGlimmer: 150,
    coreHp: 30,
    waveBonus: { base: 20, perWave: 5 },
    earlyCallPerSecond: 1,
    firstCountdown: 10,
    betweenWaves: 8,
  },
};
