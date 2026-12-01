import { Container, type Application } from 'pixi.js';
import { createFixedLoop, type FixedLoop } from '@/core/fixedLoop';
import { createAudioService, unlockOnFirstGesture, type AudioService } from '@/audio/audioService';
import { createIntensityDirector } from '@/audio/intensity';
import { ACT1_COMBAT } from '@/content/combat';
import type { Action } from '@/input/bindings';
import { listenToActions } from '@/input/keyboard';
import { createLocalStorageBackend } from '@/platform/web/localStorageBackend';
import { createRenderer } from '@/render/createRenderer';
import { fitToScreen } from '@/render/layout';
import { createSaveSlot, type SaveSlot } from '@/save/saveSlot';
import type { Aim, UiActions } from '@/ui/store';
import { listenToCombatPointer, type CombatInput } from './combatInput';
import { createCombatSession, type CombatSession, type FrameStats } from './combatSession';
import { applyLoopAction } from './loopControls';
import { loadSettings, SETTINGS_SLOT, type Settings } from './settings';
import { letGo, sellSelected, setAim, upgradeSelected } from './playerHand';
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
  /** What a left click on the map will do. */
  aim: Aim | null;
  /** The tower chosen on the map. */
  selected: number | null;
  /** Timings of the last frame, for the performance overlay. */
  frameStats: FrameStats;
  /** Single entry point for key actions, whatever their source (keyboard, debug panel). */
  dispatch: (action: Action) => void;
}

const SPELL_SLOTS: Partial<Record<Action, number>> = { spell1: 0, spell2: 1, spell3: 2, spell4: 3 };

/** A spell key aims the spell of its slot, or puts it down when it is already aimed. */
function aimSpell(game: Game, slot: number): void {
  const spell = game.combat.world.setup.spells[slot];
  if (!spell) return;
  const aimed = game.aim?.kind === 'spell' && game.aim.id === spell.id;
  setAim(game, aimed ? null : { kind: 'spell', id: spell.id });
}

const HAND_ACTIONS: Partial<Record<Action, (game: Game) => void>> = {
  cancel: letGo,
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
    aim: (aim) => {
      setAim(game, aim);
    },
    upgrade: (branch) => {
      upgradeSelected(game, branch);
    },
    sell: () => {
      sellSelected(game);
    },
    retry: () => {
      restart(game);
    },
  };
}

function startFrameLoop(game: Game, input: CombatInput): void {
  const intensity = createIntensityDirector();
  game.app.stage.addChild(game.root);
  game.app.ticker.add((ticker) => {
    fitToScreen(game.root, game.app.screen);
    game.combat.scene.setPreview(input.preview());
    game.frameStats = game.combat.frame(game.loop, ticker);
    publishCombat(game.combat.world);
    publishSelection(game.combat.world, game.selected);
    game.audio.setMusicIntensity(intensity.update(game.combat.world, ticker.deltaMS));
  });
}

export async function startGame(host: HTMLElement): Promise<Game> {
  const settingsSlot = createSaveSlot<Partial<Settings>>(
    createLocalStorageBackend(),
    SETTINGS_SLOT,
  );
  const settings = await loadSettings(settingsSlot);
  const audio = createAudioService(settings.masterVolume, ACT1_COMBAT.sanctuary.id);
  const root = new Container();
  const game: Game = {
    app: await createRenderer(host),
    root,
    loop: createFixedLoop(),
    combat: createCombatSession(ACT1_COMBAT, root),
    audio,
    settingsSlot,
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
  return game;
}
