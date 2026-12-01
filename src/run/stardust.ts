import type { RunState } from './runState';

/**
 * The Stardust a Night brings to the Astrarium when it ends (GDD §9, §10): something for every
 * fight won, more for elites and Mother Stars, a bonus for a Night won.
 */
export interface StardustRates {
  readonly combat: number;
  readonly elite: number;
  readonly boss: number;
  readonly victory: number;
}

export function stardustOf(run: RunState): number {
  const rates = run.setup.stardust;
  const { combats, elites, bosses } = run.tally;
  const won = run.outcome === 'victory' ? rates.victory : 0;
  return combats * rates.combat + elites * rates.elite + bosses * rates.boss + won;
}
