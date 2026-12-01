import { Pane } from 'tweakpane';
import type { Game } from '@/app/game';
import type { Action } from '@/input/bindings';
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
}
