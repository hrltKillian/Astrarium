import { Container, type Application, type Ticker } from 'pixi.js';
import { createFixedLoop, type FixedLoop } from '@/core/fixedLoop';
import { createAudioService, unlockOnFirstGesture, type AudioService } from '@/audio/audioService';
import { createIntensityDirector, type IntensityDirector } from '@/audio/intensity';
import { RUN_SETUP } from '@/content/run';
import type { Action } from '@/input/bindings';
import { listenToActions } from '@/input/keyboard';
import { createLocalStorageBackend } from '@/platform/web/localStorageBackend';
import { createRenderer } from '@/render/createRenderer';
import { fitToScreen } from '@/render/layout';
import { createConstellationView, type ConstellationView } from '@/render/map/constellationView';
import { PROFILE_SLOT, type Profile } from '@/meta/profile';
import { RUN_SLOT, type RunSave } from '@/run/save';
import { createSaveSlot, type SaveSlot } from '@/save/saveSlot';
import type { UiActions } from '@/ui/store';
import type { Aim } from '@/ui/store';
import { listenToCombatPointer, type CombatInput } from './combatInput';
import type { CombatSession, FrameStats } from './combatSession';
import {
  beginNight,
  chooseCharacter,
  chooseOffer,
  chooseOption,
  chooseStar,
  hoverStar,
  leaveCombat,
  leaveVisit,
  resumeNight,
  showTitle,
  unseal,
  type Flow,
} from './flow';
import { applyLoopAction } from './loopControls';
import { letGo, sellSelected, setAim, upgradeSelected } from './playerHand';
import { loadSettings, SETTINGS_SLOT, type Settings } from './settings';
import { loadNight, loadProfile } from './nightSave';
import { publishCanContinue, publishCombat, publishLoopState, publishSelection } from './uiBridge';

export interface Game {
  app: Application;
  /** The logical 1920×1080 stage, fitted to the screen with letterboxing. */
  root: Container;
  loop: FixedLoop;
  /** The screen shown and the Night in progress (GDD §14.8). */
  flow: Flow;
  /** The combat of the current star, while one is fought. */
  combat: CombatSession | null;
  /** The constellation, drawn once and shown on the map, title and end screens. */
  mapView: ConstellationView;
  audio: AudioService;
  settingsSlot: SaveSlot<Partial<Settings>>;
  /** The Night's autosave (GDD §14.9). */
  runSlot: SaveSlot<RunSave>;
  /** What the player keeps from Night to Night (GDD §10). */
  profile: Profile;
  profileSlot: SaveSlot<Profile>;
  /** What a left click on the combat map will do. */
  aim: Aim | null;
  /** The tower chosen on the combat map. */
  selected: number | null;
  /** Timings of the last frame, for the performance overlay. */
  frameStats: FrameStats;
  /** Single entry point for key actions, whatever their source (keyboard, debug panel). */
  dispatch: (action: Action) => void;
}

const SPELL_SLOTS: Partial<Record<Action, number>> = { spell1: 0, spell2: 1, spell3: 2, spell4: 3 };

/** A spell key aims the spell of its slot, or puts it down when it is already aimed. */
function aimSpell(game: Game, slot: number): void {
  const spell = game.combat?.world.setup.spells[slot];
  if (!spell) return;
  const aimed = game.aim?.kind === 'spell' && game.aim.id === spell.id;
  setAim(game, aimed ? null : { kind: 'spell', id: spell.id });
}

/** The ability key aims the avatar's ability, or puts it down (GDD §4.7). */
function aimAbility(game: Game): void {
  const ability = game.combat?.world.avatar.def.ability;
  if (!ability) return;
  const aimed = game.aim?.kind === 'ability';
  setAim(game, aimed ? null : { kind: 'ability', id: ability.id });
}

const HAND_ACTIONS: Partial<Record<Action, (game: Game) => void>> = {
  cancel: letGo,
  ability: aimAbility,
  upgrade: (game) => {
    upgradeSelected(game);
  },
  sell: sellSelected,
};

function handleAction(game: Game, action: Action): void {
  const slot = SPELL_SLOTS[action];
  const hand = HAND_ACTIONS[action];
  if (slot !== undefined) aimSpell(game, slot);
  else if (hand) hand(game);
  else applyLoopAction(game.loop, action);
  publishLoopState(game.loop);
  game.audio.playSfx('uiChime');
}

/** What the UI may ask of the game (GDD §14.8). */
export function createUiActions(game: Game): UiActions {
  return {
    beginNight: () => {
      beginNight(game);
    },
    chooseCharacter: (id) => {
      chooseCharacter(game, id);
    },
    continueNight: () => {
      void loadNight(game.runSlot).then((run) => {
        if (run) resumeNight(game, run);
      });
    },
    leaveCombat: () => {
      leaveCombat(game);
    },
    backToTitle: () => {
      showTitle(game);
    },
    unseal: () => {
      unseal(game);
    },
    chooseOffer: (index) => {
      chooseOffer(game, index);
    },
    chooseOption: (id) => {
      chooseOption(game, id);
    },
    leaveVisit: () => {
      leaveVisit(game);
    },
    callWave: () => {
      game.combat?.command({ type: 'callWave' }, game.loop.paused);
    },
    invokeRite: () => {
      game.combat?.command({ type: 'invokeRite' }, game.loop.paused);
    },
    aim: (aim) => {
      setAim(game, aim);
    },
    upgrade: (branch) => {
      upgradeSelected(game, branch);
    },
    sell: () => {
      sellSelected(game);
    },
  };
}

/** The music follows the combat; away from it, the sky is calm. */
const CALM = 0.05;

/** What the frame loop keeps from one frame to the next. */
interface FrameTools {
  input: CombatInput;
  intensity: IntensityDirector;
}

function frame(game: Game, ticker: Ticker, tools: FrameTools): void {
  fitToScreen(game.root, game.app.screen);
  const { combat } = game;
  if (!combat) {
    game.mapView.update(ticker.lastTime);
    game.audio.setMusicIntensity(CALM);
    return;
  }
  combat.scene.setPreview(tools.input.preview());
  game.frameStats = combat.frame(game.loop, ticker);
  publishCombat(combat.world);
  publishSelection(combat.world, game.selected);
  game.audio.setMusicIntensity(tools.intensity.update(combat.world, ticker.deltaMS));
}

function startFrameLoop(game: Game, input: CombatInput): void {
  const tools = { input, intensity: createIntensityDirector() };
  game.app.stage.addChild(game.root);
  game.app.ticker.add((ticker) => {
    frame(game, ticker, tools);
  });
}

export async function startGame(host: HTMLElement): Promise<Game> {
  const storage = createLocalStorageBackend();
  const settingsSlot = createSaveSlot<Partial<Settings>>(storage, SETTINGS_SLOT);
  const runSlot = createSaveSlot<RunSave>(storage, RUN_SLOT);
  const profileSlot = createSaveSlot<Profile>(storage, PROFILE_SLOT);
  const settings = await loadSettings(settingsSlot);
  const audio = createAudioService(settings.masterVolume, RUN_SETUP.acts[0]?.id ?? 'act1');
  const game: Game = {
    app: await createRenderer(host),
    root: new Container(),
    loop: createFixedLoop(),
    flow: { screen: 'title' },
    combat: null,
    mapView: createConstellationView({
      onChoose: (starId) => {
        chooseStar(game, starId);
      },
      onHover: (starId) => {
        hoverStar(game, starId);
      },
    }),
    audio,
    settingsSlot,
    runSlot,
    profile: await loadProfile(profileSlot),
    profileSlot,
    aim: null,
    selected: null,
    frameStats: { ticks: 0, simMs: 0, renderMs: 0 },
    dispatch: (action) => {
      handleAction(game, action);
    },
  };
  unlockOnFirstGesture(audio);
  listenToActions(() => settings.bindings, game.dispatch);
  startFrameLoop(game, listenToCombatPointer(game));
  showTitle(game);
  void loadNight(runSlot).then((run) => {
    publishCanContinue(run !== null);
  });
  return game;
}
