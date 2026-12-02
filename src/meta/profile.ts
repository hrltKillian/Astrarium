import type { CharacterDef } from '@/run/definitions';
import type { SlotSpec } from '@/save/saveSlot';

/**
 * What the player keeps from Night to Night (GDD §10), saved apart from the run: the Nights
 * played and won, and the Stardust they brought. A saved profile is laid over this one, so a
 * field added later starts from its default.
 */
export interface Profile {
  readonly nightsEnded: number;
  readonly nightsWon: number;
  readonly stardust: number;
  /** Talents of the Mechanism learnt (GDD §10). */
  readonly talents: readonly string[];
  /** Milestones reached, which unlock content (GDD §10). */
  readonly milestones: readonly string[];
  /** Dialogue lines already said in the hub (GDD §2.3). */
  readonly heard: readonly string[];
  /** Entries of the Atlas opened, as `kind:id` (GDD §10). */
  readonly atlas: readonly string[];
  /** Moments the Clockmaker already gave a hint for (GDD §13: onboarding). */
  readonly hinted: readonly string[];
  /** How the last Night ended, and with whom: the hub's people speak of it. */
  readonly lastNight?: { readonly outcome: 'victory' | 'defeat'; readonly character: string };
}

export const NEW_PROFILE: Profile = {
  nightsEnded: 0,
  nightsWon: 0,
  stardust: 0,
  talents: [],
  milestones: [],
  heard: [],
  atlas: [],
  hinted: [],
};

export const PROFILE_SLOT: SlotSpec = { key: 'profile', migrations: [] };

export function isUnlocked(profile: Profile, character: CharacterDef): boolean {
  return character.unlock === 'start' || profile.nightsEnded > 0;
}

/** A Night ended, won or lost, bringing its Stardust. */
export function afterNight(
  profile: Profile,
  night: { won: boolean; stardust: number; character: string },
): Profile {
  return {
    ...profile,
    lastNight: { outcome: night.won ? 'victory' : 'defeat', character: night.character },
    nightsEnded: profile.nightsEnded + 1,
    nightsWon: profile.nightsWon + (night.won ? 1 : 0),
    stardust: profile.stardust + night.stardust,
  };
}
