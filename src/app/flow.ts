import { RUN_COMBAT, RUN_SETUP } from '@/content/run';
import type { Star } from '@/run/constellation';
import { combatFor } from '@/run/combatSetup';
import { rerollReliquary } from '@/run/fortune';
import { openReliquary } from '@/run/reliquaries';
import { corruptionTier } from '@/run/corruption';
import { isFogged, visibleMap } from '@/run/omens';
import { placedTowers } from '@/sim/systems/building';
import { settleCombat } from '@/run/rewards';
import { isVisit, leave, staysOpen, take } from '@/run/visits';
import { currentStar, reachableStars, startRun, travel, type RunState } from '@/run/runState';
import { createCombatSession } from './combatSession';
import type { Game } from './game';
import { saveNight, saveProfile } from './nightSave';
import { letGo } from './playerHand';
import { afterNight, isUnlocked } from '@/meta/profile';
import { learn, withTalents } from '@/meta/talents';
import { reach, reachedAt, withUnlocks, type Moment } from '@/meta/milestones';
import { MILESTONES } from '@/content/milestones';
import { TALENTS } from '@/content/talents';
import type { RunSetup } from '@/run/definitions';
import { stardustOf } from '@/run/stardust';
import type { Volumes } from '@/audio/audioService';
import {
  publishCanContinue,
  publishCharacters,
  publishVolumes,
  publishOmen,
  publishRitual,
  publishRun,
  publishScreen,
  publishMechanism,
  publishProfile,
  publishSpoils,
  publishStardust,
  publishUnlocked,
  publishVisit,
} from './uiBridge';

/**
 * The game flow (GDD §14.8), written by hand: Title, then a Night across the constellation,
 * a combat at each fighting star, and the end of the Night. Hub and character choice come
 * with their phases.
 */
export type Flow =
  | { screen: 'title' }
  /** The Astrarium, between Nights (GDD §10). */
  | { screen: 'hub' }
  /** The options, from the title (GDD §13). */
  | { screen: 'options' }
  /** The Mechanism's talents, from the hub (GDD §10). */
  | { screen: 'mechanism' }
  /** Choosing the Astromancer of a new Night (GDD §7, §14.8). */
  | { screen: 'characters' }
  /** On the map, maybe visiting a star that is not fought (GDD §5.1). */
  | { screen: 'map'; run: RunState; visit: Star | null }
  | { screen: 'combat'; run: RunState; star: Star }
  | { screen: 'end'; run: RunState };

function clearScreen(game: Game): void {
  letGo(game);
  game.combat?.destroy();
  game.combat = null;
  game.root.removeChildren();
  publishOmen(null);
  publishVisit(null);
}

/** Each step of a Night is saved; its end clears the save (GDD §14.9). */
function enter(game: Game, flow: Flow): void {
  game.flow = flow;
  publishScreen(flow.screen);
  if (!('run' in flow)) return;
  publishRun(flow.run);
  saveNight(game.runSlot, flow.run);
  publishCanContinue(flow.run.outcome === 'playing');
}

export function showTitle(game: Game): void {
  clearScreen(game);
  game.mapView.show({
    map: { act: '', stars: [] },
    path: [],
    reachable: [],
    darkness: 0,
    fogged: [],
  });
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'title' });
}

/** The map; while a star is visited, no other star can be chosen. */
function showMap(game: Game, run: RunState, visit: Star | null = null): void {
  clearScreen(game);
  const reachable = visit ? [] : reachableStars(run).map((star) => star.id);
  const darkness = (corruptionTier(run) + 1) / run.setup.corruption.length;
  const map = visibleMap(run);
  const fogged = map.stars.filter((star) => isFogged(run, star)).map((star) => star.id);
  game.mapView.show({ map, path: run.path, reachable, darkness, fogged });
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'map', run, visit });
  if (visit) publishVisit({ run, star: visit });
}

/** The end of a Night counts for the profile (GDD §10: Aléa unlocks after the first). */
function showEnd(game: Game, run: RunState): void {
  clearScreen(game);
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'end', run });
  const stardust = stardustOf(run);
  publishStardust(stardust);
  game.profile = afterNight(game.profile, { won: run.outcome === 'victory', stardust });
  saveProfile(game.profileSlot, game.profile);
  progress(game, { kind: 'nightEnded', corruption: run.corruption });
}

/**
 * The Night's setup with the Mechanism's talents learnt laid over it, and the loot the
 * milestones still lock taken out (GDD §10).
 */
export function nightSetup(game: Game): RunSetup {
  const talented = withTalents(RUN_SETUP, game.profile.talents, TALENTS);
  return withUnlocks(talented, game.profile, MILESTONES);
}

/** Milestones a moment of play reaches: the profile keeps them, the player sees what opened. */
function progress(game: Game, moment: Moment): void {
  const reached = reachedAt(game.profile, MILESTONES, moment);
  if (reached.length === 0) return;
  game.profile = reach(game.profile, reached);
  saveProfile(game.profileSlot, game.profile);
  publishUnlocked(reached.flatMap((milestone) => milestone.unlocks));
}

/** The Mechanism: a talent is learnt with Stardust (GDD §10). */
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

/** The Astrarium: its stations over the turning clock (GDD §10). */
export function showHub(game: Game): void {
  clearScreen(game);
  game.root.addChild(game.hubView.view);
  publishProfile(game.profile);
  enter(game, { screen: 'hub' });
}

export function showOptions(game: Game): void {
  publishVolumes(game.settings);
  enter(game, { screen: 'options' });
}

/** A volume of the options changes: heard at once, saved with the settings. */
export function setVolume(game: Game, change: { volume: keyof Volumes; value: number }): void {
  game.settings = { ...game.settings, [change.volume]: Math.min(1, Math.max(0, change.value)) };
  game.audio.setVolumes(game.settings);
  publishVolumes(game.settings);
  game.settingsSlot.save(game.settings).catch((error: unknown) => {
    console.warn('Settings not saved', error);
  });
}

/** A new Night starts with the choice of its Astromancer; the locked ones show as such. */
export function beginNight(game: Game): void {
  const characters = RUN_SETUP.characters.map((character) => ({
    id: character.id,
    unlocked: isUnlocked(game.profile, character),
  }));
  publishCharacters(characters);
  enter(game, { screen: 'characters' });
}

export function chooseCharacter(game: Game, id: string): void {
  const character = RUN_SETUP.characters.find((candidate) => candidate.id === id);
  if (game.flow.screen !== 'characters' || !character || !isUnlocked(game.profile, character)) {
    return;
  }
  publishSpoils(null);
  showMap(game, startRun(nightSetup(game), Date.now() % 1_000_000_000, id));
}

/** A saved Night resumes where it stood: on the map, at its visit, or at the start of its combat. */
export function resumeNight(game: Game, run: RunState): void {
  publishSpoils(null);
  const star = currentStar(run);
  if (!star || run.resolved) showMap(game, run);
  else if (isVisit(star)) showMap(game, run, star);
  else startCombat(game, run, star);
}

function startCombat(game: Game, run: RunState, star: Star): void {
  clearScreen(game);
  const setup = combatFor(RUN_COMBAT, run, star);
  game.combat = createCombatSession(setup, game.root, {
    listen: (world) => {
      game.audio.hear(world);
    },
  });
  enter(game, { screen: 'combat', run, star });
}

export function chooseStar(game: Game, starId: string): void {
  const { flow } = game;
  if (flow.screen !== 'map' || flow.visit || !travel(flow.run, starId)) return;
  publishSpoils(null);
  publishUnlocked([]);
  const star = currentStar(flow.run);
  if (!star) return;
  if (isVisit(star)) showMap(game, flow.run, star);
  else startCombat(game, flow.run, star);
}

/** Takes a choice of the visited star; it ends the visit, except at the Peddler. */
export function chooseOption(game: Game, choiceId: string): void {
  const { flow } = game;
  if (flow.screen !== 'map' || !flow.visit || !take(flow.run, flow.visit, choiceId)) return;
  if (!staysOpen(flow.visit)) {
    showMap(game, flow.run);
    return;
  }
  publishRun(flow.run);
  saveNight(game.runSlot, flow.run);
  publishVisit({ run: flow.run, star: flow.visit });
}

export function leaveVisit(game: Game): void {
  if (game.flow.screen !== 'map' || !game.flow.visit) return;
  leave(game.flow.run);
  showMap(game, game.flow.run);
}

/** Draws the map again after the run changed outside the flow (the debug panel). */
export function redrawMap(game: Game): void {
  if (game.flow.screen === 'map' && !game.flow.visit) showMap(game, game.flow.run);
}

/** Unseals the first waiting reliquary (GDD §6); the ritual shows on the map, between visits. */
export function unseal(game: Game): void {
  if (game.flow.screen === 'map' && !game.flow.visit) publishRitual(game.flow.run);
}

/** Aléa draws the waiting reliquary anew with Fortune (GDD §7.2); the ritual starts again. */
export function rerollOffers(game: Game): void {
  const { flow } = game;
  if (flow.screen !== 'map' || flow.visit || !rerollReliquary(flow.run)) return;
  publishRun(flow.run);
  saveNight(game.runSlot, flow.run);
  publishRitual(flow.run);
}

export function chooseOffer(game: Game, index: number): void {
  const { flow } = game;
  if (flow.screen !== 'map' || !openReliquary(flow.run, index)) return;
  publishRitual(null);
  showMap(game, flow.run);
}

export function hoverStar(game: Game, starId: string | null): void {
  const { flow } = game;
  if (flow.screen !== 'map') return;
  const star = visibleMap(flow.run).stars.find((candidate) => candidate.id === starId);
  const reachable = reachableStars(flow.run).some((candidate) => candidate.id === starId);
  if (!star) publishOmen(null);
  else if (isFogged(flow.run, star)) {
    publishOmen({
      kind: star.kind,
      house: null,
      influence: null,
      families: [],
      reachable,
      fogged: true,
    });
  } else publishOmen({ ...star, reachable, fogged: false });
}

/** A finished combat: the Star Core and the sanctuary carry on, won or lost. */
export function leaveCombat(game: Game): void {
  const { flow, combat } = game;
  if (flow.screen !== 'combat' || !combat || combat.world.outcome === 'playing') return;
  const { run, star } = flow;
  const { world } = combat;
  const result = {
    won: world.outcome === 'victory',
    fortune: world.fortune,
    found: world.found,
    vials: world.vials,
    coreHp: world.coreHp,
    towers: placedTowers(world),
    glimmer: world.glimmer,
  };
  publishUnlocked([]);
  publishSpoils(settleCombat(run, star, result));
  if (result.won)
    progress(game, { kind: 'combatWon', schools: world.towers.map((tower) => tower.base.school) });
  if (run.outcome === 'playing') showMap(game, run);
  else showEnd(game, run);
}
