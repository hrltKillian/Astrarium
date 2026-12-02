import type { Profile } from './profile';

/**
 * The tutorial (GDD §13: onboarding): the Clockmaker says one short hint the first time each
 * moment of play comes, then never again. A hint's text is keyed by its moment.
 */
export type HintMoment =
  'map' | 'combat' | 'wave1' | 'wave2' | 'leak' | 'reliquary' | 'visit' | 'corruption';

export const HINT_MOMENTS: readonly HintMoment[] = [
  'map',
  'combat',
  'wave1',
  'wave2',
  'leak',
  'reliquary',
  'visit',
  'corruption',
];

export function isHinted(profile: Profile, moment: HintMoment): boolean {
  return profile.hinted.includes(moment);
}

/** A hint given is kept, so that it is not given again. */
export function hinted(profile: Profile, moment: HintMoment): Profile {
  return isHinted(profile, moment) ? profile : { ...profile, hinted: [...profile.hinted, moment] };
}
