import type { CombatSetup } from '@/sim/definitions';
import { AFFIXES } from './affixes';
import { astromancer } from './avatars';
import { act1Trail } from './sanctuaries';
import { SPELLS } from './spells';
import { PROGRESSION } from './progression';
import { REACTIONS } from './reactions';
import { RESONANCES } from './resonances';
import { ENEMIES, TOWERS } from './registry';
import { STATUSES } from './statuses';
import { ACT1_WAVES } from './waves';

/** Act 1's combat content (GDD §4, §9): its sanctuary, towers, enemies, spells and rules. */
export const ACT1_COMBAT: CombatSetup = {
  sanctuary: act1Trail,
  towers: TOWERS,
  enemies: ENEMIES,
  waves: ACT1_WAVES,
  avatar: astromancer,
  spells: SPELLS,
  statuses: STATUSES,
  reactions: REACTIONS,
  resonances: RESONANCES,
  affixes: AFFIXES,
  rules: {
    startingGlimmer: 150,
    coreHp: 30,
    waveBonus: { base: 20, perWave: 5 },
    earlyCallPerSecond: 1,
    firstCountdown: 10,
    betweenWaves: 8,
    mana: { max: 100, start: 50, perSecond: 2, perKill: 1 },
    progression: PROGRESSION,
  },
};
