import { Pane, type FolderApi } from 'tweakpane';
import type { Game } from '@/app/game';
import type { Action } from '@/input/bindings';
import { redrawMap } from '@/app/flow';
import { publishRun } from '@/app/uiBridge';
import { RELICS, TOWERS } from '@/content/registry';
import { grantReliquary } from '@/run/reliquaries';
import type { RunState } from '@/run/runState';
import type { Rank } from '@/sim/definitions';
import { equipRelic, unequipRelic } from '@/sim/relics';
import { setRank } from '@/sim/towerProgress';
import { addPerfMonitor } from './perfMonitor';

/** Developer-only panel (loaded with a dynamic import in DEV builds). Labels here are not player-facing. */
const LOOP_BUTTONS: ReadonlyArray<[string, Action]> = [
  ['Toggle pause', 'togglePause'],
  ['Speed x1', 'speed1'],
  ['Speed x2', 'speed2'],
  ['Speed x3', 'speed3'],
];

/** The Night in play, when there is one. */
function runOf(game: Game): RunState | null {
  return 'run' in game.flow ? game.flow.run : null;
}

export function mountDebugPanel(game: Game): void {
  const pane = new Pane({ title: 'Debug' });
  addPerfMonitor(pane.addFolder({ title: 'Performance' }), game.app.ticker, {
    frame: () => game.frameStats,
    world: () => game.combat?.world ?? null,
    particles: () => game.combat?.scene.particleCount() ?? 0,
  });
  const stats = { tick: 0, musicIntensity: 0 };
  game.app.ticker.add(() => {
    stats.tick = game.combat?.world.tick ?? 0;
    stats.musicIntensity = game.audio.musicIntensity();
  });
  pane.addBinding(stats, 'tick', { readonly: true, format: (value: number) => value.toFixed(0) });
  pane.addBinding(stats, 'musicIntensity', { readonly: true, view: 'graph', min: 0, max: 1 });
  for (const [title, action] of LOOP_BUTTONS) {
    pane.addButton({ title }).on('click', () => {
      game.dispatch(action);
    });
  }
  pane.addButton({ title: 'Play chime' }).on('click', () => {
    game.audio.unlock();
    game.audio.playSfx('uiChime');
  });
  pane.addButton({ title: 'Reset settings' }).on('click', () => {
    void game.settingsSlot.clear();
  });
  pane.addButton({ title: 'Grant a rare reliquary' }).on('click', () => {
    const run = runOf(game);
    if (!run) return;
    grantReliquary(run, 'rare');
    publishRun(run);
  });
  pane.addButton({ title: 'Corruption +25' }).on('click', () => {
    const run = runOf(game);
    if (!run) return;
    run.corruption = Math.min(100, run.corruption + 25);
    publishRun(run);
    redrawMap(game);
  });
  addRankControls(pane.addFolder({ title: 'Ranks', expanded: false }), game);
  addRelicControls(pane.addFolder({ title: 'Relics', expanded: false }), game);
}

/** Relics and ranks come with the run (P3); during a combat they can still be forced from here. */
function addRelicControls(folder: FolderApi, game: Game): void {
  const worn: Record<string, boolean> = {};
  for (const relic of Object.values(RELICS)) {
    worn[relic.id] = false;
    folder.addBinding(worn, relic.id).on('change', (event) => {
      const world = game.combat?.world;
      if (!world) return;
      if (event.value) equipRelic(world, relic);
      else unequipRelic(world, relic.id);
    });
  }
}

function addRankControls(folder: FolderApi, game: Game): void {
  const ranks: Record<string, Rank> = {};
  for (const id of Object.keys(TOWERS)) {
    ranks[id] = 1;
    folder
      .addBinding(ranks, id, { options: { '★1': 1, '★2': 2, '★3': 3 } })
      .on('change', (event) => {
        if (game.combat) setRank(game.combat.world, id, event.value);
      });
  }
}
