import { drawOffers } from './reliquaries';
import { characterOf, type RunState } from './runState';

/**
 * Aléa's Fortune (GDD §7.2), from 0 to its maximum, only for an Astromancer who reads omens.
 * Won by prophecies, escaping Hollow and common finds; spent to draw a reliquary anew.
 */
export function usesFortune(run: RunState): boolean {
  return characterOf(run.setup, run.character).augury !== undefined;
}

export function gainFortune(run: RunState, amount: number): void {
  if (!usesFortune(run)) return;
  run.fortune = Math.min(run.setup.fortune.max, Math.max(0, run.fortune + amount));
}

export function canReroll(run: RunState): boolean {
  return usesFortune(run) && run.reliquaries.length > 0 && run.fortune >= run.setup.fortune.reroll;
}

/** The first waiting reliquary is drawn anew, of the same rarity, for its price in Fortune. */
export function rerollReliquary(run: RunState): boolean {
  const reliquary = run.reliquaries[0];
  if (!reliquary || !canReroll(run)) return false;
  run.fortune -= run.setup.fortune.reroll;
  run.reliquaries[0] = { rarity: reliquary.rarity, offers: drawOffers(run, reliquary.rarity) };
  return true;
}
