import type { Profile } from './profile';

/**
 * The hub's dialogues (GDD §2.3): every line is data, with the conditions under which it may be
 * said, a priority, and whether it is said only once. A speaker says its best line that holds.
 */
export const SPEAKERS = ['clockmaker', 'cartographer', 'peddler', 'captive'] as const;
export type Speaker = (typeof SPEAKERS)[number];

export type Condition =
  | { readonly kind: 'nightsEnded'; readonly atLeast: number }
  | { readonly kind: 'nightsWon'; readonly atLeast: number }
  | { readonly kind: 'lastNight'; readonly outcome: 'victory' | 'defeat' }
  | { readonly kind: 'lastCharacter'; readonly id: string }
  | { readonly kind: 'milestone'; readonly id: string }
  | { readonly kind: 'heard'; readonly id: string };

export interface DialogueLine {
  readonly id: string;
  readonly speaker: Speaker;
  readonly priority: number;
  /** Said once; repeatable lines are the fallback of their speaker. */
  readonly once?: boolean;
  readonly when?: readonly Condition[];
}

function holds(condition: Condition, profile: Profile): boolean {
  switch (condition.kind) {
    case 'nightsEnded':
      return profile.nightsEnded >= condition.atLeast;
    case 'nightsWon':
      return profile.nightsWon >= condition.atLeast;
    case 'lastNight':
      return profile.lastNight?.outcome === condition.outcome;
    case 'lastCharacter':
      return profile.lastNight?.character === condition.id;
    case 'milestone':
      return profile.milestones.includes(condition.id);
    case 'heard':
      return profile.heard.includes(condition.id);
  }
}

/** The line a speaker says now: the highest priority among those that hold. */
export function lineOf(
  profile: Profile,
  lines: readonly DialogueLine[],
  speaker: Speaker,
): DialogueLine | undefined {
  return lines
    .filter((line) => line.speaker === speaker)
    .filter((line) => !(line.once && profile.heard.includes(line.id)))
    .filter((line) => (line.when ?? []).every((condition) => holds(condition, profile)))
    .sort((a, b) => b.priority - a.priority)[0];
}

/** A line said is kept, for the Archives and so that a once-only line is not said again. */
export function hear(profile: Profile, line: DialogueLine): Profile {
  return profile.heard.includes(line.id)
    ? profile
    : { ...profile, heard: [...profile.heard, line.id] };
}

/** A speaker has something new to say: its best line is one it says only once. */
export function hasNews(
  profile: Profile,
  lines: readonly DialogueLine[],
  speaker: Speaker,
): boolean {
  return lineOf(profile, lines, speaker)?.once === true;
}

/** The story told so far, oldest first: the Archives keep the lines said once (GDD §10). */
export function archived(profile: Profile, lines: readonly DialogueLine[]): DialogueLine[] {
  return profile.heard.flatMap((id) => lines.filter((line) => line.id === id && line.once));
}
