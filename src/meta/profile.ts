import type { CharacterDef } from '@/run/definitions';
import type { SlotSpec } from '@/save/saveSlot';

/**
 * What the player keeps from Night to Night (GDD §10), saved apart from the run. For now only
 * what unlocks the Astromancers; the Stardust, the Mechanism and the Atlas come with P8.
 */
export interface Profile {
  readonly nightsEnded: number;
}

export const NEW_PROFILE: Profile = { nightsEnded: 0 };

export const PROFILE_SLOT: SlotSpec = { key: 'profile', migrations: [] };

export function isUnlocked(profile: Profile, character: CharacterDef): boolean {
  return character.unlock === 'start' || profile.nightsEnded > 0;
}

/** A Night ended, won or lost. */
export function afterNight(profile: Profile): Profile {
  return { ...profile, nightsEnded: profile.nightsEnded + 1 };
}
