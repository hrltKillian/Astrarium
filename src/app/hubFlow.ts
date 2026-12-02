import { DIALOGUES } from '@/content/dialogues';
import { TALENTS } from '@/content/talents';
import { hasNews, hear, lineOf, type Speaker } from '@/meta/dialogues';
import { learn } from '@/meta/talents';
import { clearScreen, enter } from './flow';
import { publishAtlas } from './atlasBridge';
import type { Game } from './game';
import type { OptionsView } from '@/ui/store';
import {
  publishArchives,
  publishMechanism,
  publishProfile,
  publishSpeech,
  publishVoices,
  publishOptions,
} from './hubBridge';
import { saveProfile } from './nightSave';

/**
 * The Astrarium between Nights (GDD §10): its stations over the turning clock, and its people
 * (GDD §2.3). The Clockmaker says what is new as soon as the player comes in.
 */
export function showHub(game: Game): void {
  clearScreen(game);
  game.root.addChild(game.hubView.view);
  publishProfile(game.profile);
  publishSpeech(null);
  enter(game, { screen: 'hub' });
  if (hasNews(game.profile, DIALOGUES, 'clockmaker')) speak(game, 'clockmaker');
  else publishVoices(game.profile);
}

/** One of the hub's people says its line, which the profile keeps. */
export function speak(game: Game, speaker: Speaker): void {
  const line = lineOf(game.profile, DIALOGUES, speaker);
  if (game.flow.screen !== 'hub' || !line) return;
  game.profile = hear(game.profile, line);
  saveProfile(game.profileSlot, game.profile);
  publishSpeech(line);
  publishVoices(game.profile);
}

/** The Archives: the story heard so far. */
export function showArchives(game: Game): void {
  publishArchives(game.profile);
  enter(game, { screen: 'archives' });
}

/** The Atlas: what was met, and the loot tables. */
export function showAtlas(game: Game): void {
  publishAtlas(game.profile);
  enter(game, { screen: 'atlas' });
}

/** The Mechanism: a talent is learnt with Stardust. */
export function showMechanism(game: Game): void {
  publishMechanism(game.profile);
  enter(game, { screen: 'mechanism' });
}

export function learnTalent(game: Game, id: string): void {
  const talent = TALENTS.find((candidate) => candidate.id === id);
  if (!talent) return;
  game.profile = learn(game.profile, talent);
  saveProfile(game.profileSlot, game.profile);
  publishProfile(game.profile);
  publishMechanism(game.profile);
}

export function showOptions(game: Game): void {
  publishOptions(game.settings);
  enter(game, { screen: 'options' });
}

/**
 * An option changes, saved with the settings (GDD §13): volumes are heard at once, the look
 * of the combat applies from the next combat.
 */
export function setOption<K extends keyof OptionsView>(
  game: Game,
  option: K,
  value: OptionsView[K],
): void {
  game.settings = { ...game.settings, [option]: value };
  game.audio.setVolumes(game.settings);
  publishOptions(game.settings);
  game.settingsSlot.save(game.settings).catch((error: unknown) => {
    console.warn('Settings not saved', error);
  });
}
