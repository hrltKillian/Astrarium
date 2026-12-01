import { RUN_COMBAT, RUN_SETUP } from '@/content/run';
import type { Star } from '@/run/constellation';
import { combatFor } from '@/run/combatSetup';
import { openReliquary } from '@/run/reliquaries';
import { corruptionTier } from '@/run/corruption';
import { isFogged, visibleMap } from '@/run/omens';
import { keepSanctuary } from '@/run/sanctuary';
import { placedTowers } from '@/sim/systems/building';
import { claim, spoilsOf } from '@/run/rewards';
import { isVisit, staysOpen, take } from '@/run/visits';
import {
  currentStar,
  nextAct,
  reachableStars,
  startRun,
  travel,
  type RunState,
} from '@/run/runState';
import { createCombatSession } from './combatSession';
import type { Game } from './game';
import { letGo } from './playerHand';
import {
  publishOmen,
  publishRitual,
  publishRun,
  publishScreen,
  publishSpoils,
  publishVisit,
} from './uiBridge';

/**
 * The game flow (GDD §14.8), written by hand: Title, then a Night across the constellation,
 * a combat at each fighting star, and the end of the Night. Hub and character choice come
 * with their phases.
 */
export type Flow =
  | { screen: 'title' }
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

function enter(game: Game, flow: Flow): void {
  game.flow = flow;
  publishScreen(flow.screen);
  if (flow.screen !== 'title') publishRun(flow.run);
}

export function showTitle(game: Game): void {
  clearScreen(game);
  game.mapView.show({ map: { act: '', stars: [] }, path: [], reachable: [], darkness: 0 });
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'title' });
}

/** The map; while a star is visited, no other star can be chosen. */
function showMap(game: Game, run: RunState, visit: Star | null = null): void {
  clearScreen(game);
  const reachable = visit ? [] : reachableStars(run).map((star) => star.id);
  const darkness = (corruptionTier(run) + 1) / run.setup.corruption.length;
  game.mapView.show({ map: visibleMap(run), path: run.path, reachable, darkness });
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'map', run, visit });
  if (visit) publishVisit({ run, star: visit });
}

function showEnd(game: Game, run: RunState): void {
  clearScreen(game);
  game.root.addChild(game.mapView.view);
  enter(game, { screen: 'end', run });
}

export function beginNight(game: Game): void {
  publishSpoils(null);
  showMap(game, startRun(RUN_SETUP, Date.now() % 1_000_000_000));
}

function startCombat(game: Game, run: RunState, star: Star): void {
  clearScreen(game);
  const setup = combatFor(RUN_COMBAT, run, star);
  game.combat = createCombatSession(setup, game.root);
  enter(game, { screen: 'combat', run, star });
}

export function chooseStar(game: Game, starId: string): void {
  const { flow } = game;
  if (flow.screen !== 'map' || flow.visit || !travel(flow.run, starId)) return;
  publishSpoils(null);
  const star = currentStar(flow.run);
  if (!star) return;
  if (isVisit(star)) showMap(game, flow.run, star);
  else startCombat(game, flow.run, star);
}

/** Takes a choice of the visited star; it ends the visit, except at the Peddler. */
export function chooseOption(game: Game, choiceId: string): void {
  const { flow } = game;
  if (flow.screen !== 'map' || !flow.visit || !take(flow.run, flow.visit, choiceId)) return;
  publishRun(flow.run);
  if (staysOpen(flow.visit)) publishVisit({ run: flow.run, star: flow.visit });
  else showMap(game, flow.run);
}

export function leaveVisit(game: Game): void {
  if (game.flow.screen === 'map' && game.flow.visit) showMap(game, game.flow.run);
}

/** Draws the map again after the run changed outside the flow (the debug panel). */
export function redrawMap(game: Game): void {
  if (game.flow.screen === 'map' && !game.flow.visit) showMap(game, game.flow.run);
}

/** Unseals the first waiting reliquary (GDD §6); the ritual shows on the map, between visits. */
export function unseal(game: Game): void {
  if (game.flow.screen === 'map' && !game.flow.visit) publishRitual(game.flow.run);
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

/** A won star pays its spoils; the boss opens the next act. */
function win(run: RunState, star: Star): void {
  const spoils = spoilsOf(run, star);
  claim(run, spoils);
  publishSpoils(spoils);
  if (star.kind === 'boss') nextAct(run);
}

/** A finished combat: the Star Core carries on, won or lost. */
export function leaveCombat(game: Game): void {
  const { flow, combat } = game;
  if (flow.screen !== 'combat' || !combat || combat.world.outcome === 'playing') return;
  const { run, star } = flow;
  run.coreHp = combat.world.coreHp;
  keepSanctuary(run, { towers: placedTowers(combat.world), glimmer: combat.world.glimmer });
  if (combat.world.outcome === 'defeat') run.outcome = 'defeat';
  else win(run, star);
  if (run.outcome === 'playing') showMap(game, run);
  else showEnd(game, run);
}
