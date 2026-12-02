import { DIALOGUES } from '@/content/dialogues';
import { TALENTS } from '@/content/talents';
import { archived, hasNews, SPEAKERS, type DialogueLine } from '@/meta/dialogues';
import type { HintMoment } from '@/meta/hints';
import type { Profile } from '@/meta/profile';
import { canLearn } from '@/meta/talents';
import { flowView, type OptionsView } from '@/ui/store';
import { publishIfChanged } from './uiBridge';

/** Publishes what the Astrarium shows between Nights (GDD §10) to the UI signals. */

/** The Astromancers to choose from, and whether each is playable yet. */
export function publishCharacters(characters: readonly { id: string; unlocked: boolean }[]): void {
  publishIfChanged(flowView.characters, characters);
}

/** The options, out of the settings (which also keep the key bindings). */
export function publishOptions(settings: OptionsView): void {
  const { masterVolume, musicVolume, sfxVolume, fastRitual } = settings;
  const { bloom, particles, reduceFlashes, screenShake } = settings;
  publishIfChanged(flowView.options, {
    masterVolume,
    musicVolume,
    sfxVolume,
    bloom,
    particles,
    reduceFlashes,
    screenShake,
    fastRitual,
  });
}

/** What the player keeps from Night to Night, as the hub shows it. */
export function publishProfile(profile: Profile): void {
  flowView.stardust.value = profile.stardust;
}

/** The Mechanism's talents: learnt, within reach, or out of it. */
export function publishMechanism(profile: Profile): void {
  const talents = TALENTS.map((talent) => ({
    id: talent.id,
    branch: talent.branch,
    cost: talent.cost,
    learnt: profile.talents.includes(talent.id),
    available: canLearn(profile, talent),
  }));
  publishIfChanged(flowView.talents, talents);
}

/** The hub's people, and whether each has something new to say (GDD §2.3). */
export function publishVoices(profile: Profile): void {
  const voices = SPEAKERS.map((speaker) => ({
    speaker,
    news: hasNews(profile, DIALOGUES, speaker),
  }));
  publishIfChanged(flowView.voices, voices);
}

/** The Clockmaker's hint on screen, or none (GDD §13: onboarding). */
export function publishHint(moment: HintMoment | null): void {
  flowView.hint.value = moment;
}

/** The line just said in the hub, or none. */
export function publishSpeech(line: DialogueLine | null): void {
  flowView.speech.value = line && { speaker: line.speaker, line: line.id };
}

/** The Archives: the story told so far, oldest first. */
export function publishArchives(profile: Profile): void {
  const told = archived(profile, DIALOGUES).map((line) => ({
    speaker: line.speaker,
    line: line.id,
  }));
  publishIfChanged(flowView.archives, told);
}
