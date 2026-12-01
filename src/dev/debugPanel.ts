import { Pane, type FolderApi } from 'tweakpane';
import type { Game } from '@/app/game';
import type { Action } from '@/input/bindings';
import { RELICS } from '@/content/registry';
import type { Rank } from '@/sim/definitions';
import { equipRelic, unequipRelic } from '@/sim/relics';
import { setRank } from '@/sim/towerProgress';
import { rankOf } from '@/sim/towerStages';
import { addPerfMonitor } from './perfMonitor';

/** Developer-only panel (loaded with a dynamic import in DEV builds). Labels here are not player-facing. */
const LOOP_BUTTONS: ReadonlyArray<[string, Action]> = [
  ['Toggle pause', 'togglePause'],
  ['Speed x1', 'speed1'],
  ['Speed x2', 'speed2'],
  ['Speed x3', 'speed3'],
];

export function mountDebugPanel(game: Game): void {
  const pane = new Pane({ title: 'Debug' });
  addPerfMonitor(pane.addFolder({ title: 'Performance' }), game.app.ticker, {
    frame: () => game.frameStats,
    world: () => game.combat.world,
    particles: () => game.combat.scene.particleCount(),
  });
  const stats = { tick: 0, musicIntensity: 0 };
  game.app.ticker.add(() => {
    stats.tick = game.combat.world.tick;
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
  addRankControls(pane.addFolder({ title: 'Ranks', expanded: false }), game);
  addRelicControls(pane.addFolder({ title: 'Relics', expanded: false }), game);
}

/** Relics come from reliquaries and merchants (P3); until then they are worn from here. */
function addRelicControls(folder: FolderApi, game: Game): void {
  const worn: Record<string, boolean> = {};
  for (const relic of Object.values(RELICS)) {
    worn[relic.id] = game.combat.world.relics.includes(relic.id);
    folder.addBinding(worn, relic.id).on('change', (event) => {
      if (event.value) equipRelic(game.combat.world, relic);
      else unequipRelic(game.combat.world, relic.id);
    });
  }
}

/** Ranks come from fusing reliquary duplicates (P3); until then they are set here. */
function addRankControls(folder: FolderApi, game: Game): void {
  const ranks: Record<string, Rank> = {};
  for (const id of Object.keys(game.combat.world.setup.towers)) {
    ranks[id] = rankOf(game.combat.world, id);
    folder
      .addBinding(ranks, id, { options: { '★1': 1, '★2': 2, '★3': 3 } })
      .on('change', (event) => {
        setRank(game.combat.world, id, event.value);
      });
  }
}
