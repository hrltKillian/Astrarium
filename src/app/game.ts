import { Container, type Application } from 'pixi.js';
import { createFixedLoop, type FixedLoop } from '@/core/fixedLoop';
import { createAudioService, unlockOnFirstGesture, type AudioService } from '@/audio/audioService';
import { ACT1_COMBAT } from '@/content/combat';
import type { Action } from '@/input/bindings';
import { listenToActions } from '@/input/keyboard';
import { createLocalStorageBackend } from '@/platform/web/localStorageBackend';
import { createRenderer } from '@/render/createRenderer';
import { fitToScreen } from '@/render/layout';
import { createSaveSlot, type SaveSlot } from '@/save/saveSlot';
import type { UiActions } from '@/ui/store';
import { listenToCombatPointer, type CombatInput } from './combatInput';
import { createCombatSession, type CombatSession } from './combatSession';
import { applyLoopAction } from './loopControls';
import { loadSettings, SETTINGS_SLOT, type Settings } from './settings';
import { publishCombat, publishLoopState, publishSelection } from './uiBridge';

export interface Game {
  app: Application;
  /** The logical 1920×1080 stage, fitted to the screen with letterboxing. */
  root: Container;
  loop: FixedLoop;
  /** Replaced when the combat is played again. */
  combat: CombatSession;
  audio: AudioService;
  settingsSlot: SaveSlot<Partial<Settings>>;
  /** Tower chosen in the build bar. */
  selected: string | null;
  /** Single entry point for key actions, whatever their source (keyboard, debug panel). */
  dispatch: (action: Action) => void;
}

function select(game: Game, towerId: string | null): void {
  game.selected = towerId;
  publishSelection(towerId);
}

function handleAction(game: Game, action: Action): void {
  if (action === 'cancel') select(game, null);
  else applyLoopAction(game.loop, action);
  publishLoopState(game.loop);
  game.audio.playSfx('uiChime');
}

function restart(game: Game): void {
  game.combat.destroy();
  game.combat = createCombatSession(ACT1_COMBAT, game.root);
}

/** What the UI may ask of the game (GDD §14.8). */
export function createUiActions(game: Game): UiActions {
  return {
    callWave: () => {
      game.combat.command({ type: 'callWave' }, game.loop.paused);
    },
    select: (towerId) => {
      select(game, towerId);
    },
    retry: () => {
      restart(game);
    },
  };
}

function startFrameLoop(game: Game, input: CombatInput): void {
  game.app.stage.addChild(game.root);
  game.app.ticker.add((ticker) => {
    fitToScreen(game.root, game.app.screen);
    game.combat.scene.setPreview(input.preview());
    game.combat.frame(game.loop, ticker);
    publishCombat(game.combat.world);
  });
}

export async function startGame(host: HTMLElement): Promise<Game> {
  const settingsSlot = createSaveSlot<Partial<Settings>>(
    createLocalStorageBackend(),
    SETTINGS_SLOT,
  );
  const settings = await loadSettings(settingsSlot);
  const audio = createAudioService(settings.masterVolume);
  const root = new Container();
  const game: Game = {
    app: await createRenderer(host),
    root,
    loop: createFixedLoop(),
    combat: createCombatSession(ACT1_COMBAT, root),
    audio,
    settingsSlot,
    selected: null,
    dispatch: (action) => {
      handleAction(game, action);
    },
  };
  unlockOnFirstGesture(audio);
  listenToActions(() => settings.bindings, game.dispatch);
  startFrameLoop(game, listenToCombatPointer(game));
  return game;
}
