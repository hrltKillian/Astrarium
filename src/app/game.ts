import type { Application } from 'pixi.js';
import { advanceFrame, createFixedLoop, type FixedLoop } from '@/core/fixedLoop';
import { createAudioService, unlockOnFirstGesture, type AudioService } from '@/audio/audioService';
import type { Action } from '@/input/bindings';
import { listenToActions } from '@/input/keyboard';
import { createLocalStorageBackend } from '@/platform/web/localStorageBackend';
import { createRenderer } from '@/render/createRenderer';
import { createPlaceholderSigil } from '@/render/placeholderSigil';
import { createSaveSlot, type SaveSlot } from '@/save/saveSlot';
import { ACT1_COMBAT } from '@/content/combat';
import { createWorld, stepWorld, type World } from '@/sim/world';
import { applyLoopAction } from './loopControls';
import { loadSettings, SETTINGS_SLOT, type Settings } from './settings';
import { publishLoopState } from './uiBridge';

export interface Game {
  app: Application;
  loop: FixedLoop;
  world: World;
  audio: AudioService;
  settingsSlot: SaveSlot<Partial<Settings>>;
  /** Single entry point for player actions, whatever their source (keyboard, UI, debug panel). */
  dispatch: (action: Action) => void;
}

function handleAction(game: Game, action: Action): void {
  applyLoopAction(game.loop, action);
  publishLoopState(game.loop);
  game.audio.playSfx('uiChime');
}

function startFrameLoop(game: Game): void {
  const sigil = createPlaceholderSigil();
  game.app.stage.addChild(sigil.view);
  game.app.ticker.add((ticker) => {
    const { ticks, alpha } = advanceFrame(game.loop, ticker.deltaMS);
    for (let i = 0; i < ticks; i++) stepWorld(game.world);
    sigil.update(game.world.tick + alpha, game.app.screen);
  });
}

export async function startGame(host: HTMLElement): Promise<Game> {
  const settingsSlot = createSaveSlot<Partial<Settings>>(
    createLocalStorageBackend(),
    SETTINGS_SLOT,
  );
  const settings = await loadSettings(settingsSlot);
  const audio = createAudioService(settings.masterVolume);
  const game: Game = {
    app: await createRenderer(host),
    loop: createFixedLoop(),
    world: createWorld(ACT1_COMBAT),
    audio,
    settingsSlot,
    dispatch: (action) => {
      handleAction(game, action);
    },
  };
  unlockOnFirstGesture(audio);
  listenToActions(() => settings.bindings, game.dispatch);
  startFrameLoop(game);
  return game;
}
