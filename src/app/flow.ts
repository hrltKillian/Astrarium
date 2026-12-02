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
import {
  characterOf,
  currentStar,
  reachableStars,
  startRun,
  travel,
  type RunState,
} from '@/run/runState';
import { createCombatSession } from './combatSession';
import { hint, hintsOf } from './hints';
import type { Game } from './game';
import { saveNight, saveProfile } from './nightSave';
import { letGo } from './playerHand';
import { afterNight, isUnlocked } from '@/meta/profile';
import { discover, sightings } from '@/meta/atlas';
import { withTalents } from '@/meta/talents';
import { reach, reachedAt, withUnlocks, type Moment } from '@/meta/milestones';
import { MILESTONES } from '@/content/milestones';
import { TALENTS } from '@/content/talents';
import type { RunSetup } from '@/run/definitions';
import { stardustOf } from '@/run/stardust';
import {
  publishCanContinue,
  publishLoopState,
  publishOmen,
  publishRitual,
  publishRun,
  publishScreen,
  publishSpoils,
  publishStardust,
  publishUnlocked,
  publishVisit,
} from './uiBridge';
import { publishCharacters } from './hubBridge';

/**
 * The game flow (GDD §14.8), written by hand: Title, then a Night across the constellation,
 * a combat at each fighting star, and the end of the Night. The hub's own screens are in
 * hubFlow.
 */
export type Flow =
  | { screen: 'title' }
  /** The Astrarium, between Nights (GDD §10). */
  | { screen: 'hub' }
  /** The options, from the hub (GDD §13). */
  | { screen: 'options' }
  /** The Mechanism's talents, from the hub (GDD §10). */
  | { screen: 'mechanism' }
  /** The story heard so far, from the hub (GDD §10). */
  | { screen: 'archives' }
  /** The codex of what was met, and the loot tables, from the hub (GDD §10). */
  | { screen: 'atlas' }
  /** Choosing the Astromancer of a new Night (GDD §7, §14.8). */
  | { screen: 'characters' }
  /** On the map, maybe visiting a star that is not fought (GDD §5.1). */
  | { screen: 'map'; run: RunState; visit: Star | null }
  | { screen: 'combat'; run: RunState; star: Star }
  | { screen: 'end'; run: RunState };

export function clearScreen(game: Game): void {
  letGo(game);
  game.combat?.destroy();
  game.combat = null;
  game.root.removeChildren();
  publishOmen(null);
  publishVisit(null);
}

/** Each step of a Night is saved; its end clears the save (GDD §14.9). */
export function enter(game: Game, flow: Flow): void {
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
  hint(game, 'map');
  if (visit) hint(game, 'visit');
  if (run.reliquaries.length > 0) hint(game, 'reliquary');
  if (run.corruption > 0) hint(game, 'corruption');
}

/** The end of a Night counts for the profile (GDD §10: Aléa unlocks after the first). */
/** `unlocked`: what the last combat already opened, shown with what the Night's end opens. */
function showEnd(game: Game, run: RunState, unlocked: readonly string[]): void {
  clearScreen(game);
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'end', run });
  const stardust = stardustOf(run);
  publishStardust(stardust);
  const won = run.outcome === 'victory';
  const character = characterOf(run.setup, run.character).id;
  game.profile = afterNight(game.profile, { won, stardust, character });
  saveProfile(game.profileSlot, game.profile);
  const ended = progress(game, { kind: 'nightEnded', corruption: run.corruption });
  publishUnlocked([...unlocked, ...ended]);
}

/**
 * The Night's setup with the Mechanism's talents learnt laid over it, and the loot the
 * milestones still lock taken out (GDD §10).
 */
export function nightSetup(game: Game, boons: RunState['boons'] = game.profile): RunSetup {
  const talented = withTalents(RUN_SETUP, boons.talents, TALENTS);
  return withUnlocks(talented, { ...game.profile, milestones: boons.milestones }, MILESTONES);
}

/** Milestones a moment of play reaches: the profile keeps them; returns what they unlock. */
function progress(game: Game, moment: Moment): string[] {
  const reached = reachedAt(game.profile, MILESTONES, moment);
  if (reached.length === 0) return [];
  game.profile = reach(game.profile, reached);
  saveProfile(game.profileSlot, game.profile);
  return reached.flatMap((milestone) => milestone.unlocks);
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
  publishUnlocked([]);
  const run = startRun(nightSetup(game), Date.now() % 1_000_000_000, id);
  const { talents, milestones } = game.profile;
  run.boons = { talents, milestones };
  showMap(game, run);
}

/** A saved Night resumes where it stood: on the map, at its visit, or at the start of its combat. */
export function resumeNight(game: Game, run: RunState): void {
  publishSpoils(null);
  publishUnlocked([]);
  const star = currentStar(run);
  if (!star || run.resolved) showMap(game, run);
  else if (isVisit(star)) showMap(game, run, star);
  else startCombat(game, run, star);
}

/** A combat starts running, whatever pause the last one ended in; the chosen speed stays. */
function startCombat(game: Game, run: RunState, star: Star): void {
  clearScreen(game);
  game.loop.paused = false;
  game.loop.accumulatorMs = 0;
  publishLoopState(game.loop);
  const setup = combatFor(RUN_COMBAT, run, star);
  game.combat = createCombatSession(setup, game.root, {
    look: game.settings,
    listen: (world) => {
      game.audio.hear(world);
      for (const moment of hintsOf(world)) hint(game, moment);
    },
  });
  enter(game, { screen: 'combat', run, star });
  hint(game, 'combat');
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
  publishSpoils(settleCombat(run, star, result));
  game.profile = discover(game.profile, sightings(world.met, run.grimoire));
  saveProfile(game.profileSlot, game.profile);
  const schools = world.towers.map((tower) => tower.base.school);
  const unlocked = result.won ? progress(game, { kind: 'combatWon', schools }) : [];
  publishUnlocked(unlocked);
  if (run.outcome === 'playing') showMap(game, run);
  else showEnd(game, run, unlocked);
}
