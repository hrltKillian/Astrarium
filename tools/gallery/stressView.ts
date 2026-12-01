import { Pane } from 'tweakpane';
import { createCombatSession, type CombatSession } from '@/app/combatSession';
import { ACT1_COMBAT } from '@/content/combat';
import prowler from '@/content/enemies/prowler';
import penitentLantern from '@/content/towers/penitentLantern';
import { addPerfMonitor } from '@/dev/perfMonitor';
import type { Container } from 'pixi.js';
import { defineEnemy, defineTower, type CombatSetup } from '@/sim/definitions';
import { pathLength } from '@/core/polyline';
import { GRID_COLUMNS, tileCenter, type Tile } from '@/sim/grid';
import { addEnemy } from '@/sim/spawn';
import { playInLoop } from './playInLoop';
import type { GalleryView, MountView } from './settings';

/**
 * Fixed stress scene (GDD §15, P1: 500 enemies, 1,000 projectiles, 3,000 particles at 60 FPS),
 * replayed at each phase; its numbers go to docs/perf-log.md. Enemies never die and start
 * spread along a long winding path under a forest of fast-firing towers; the wave replaces
 * those that get through, so the load holds steady.
 */
const ENEMY_COUNT = 500;
const ENEMY_SPEED = 0.5;

const tireless = defineEnemy({
  ...prowler,
  id: 'stress_prowler',
  hp: 1e9,
  speed: ENEMY_SPEED,
  reward: 0,
});

const rapidLantern = defineTower({
  ...penitentLantern,
  id: 'stress_lantern',
  cost: 0,
  cooldown: 1 / 30,
  onHit: [{ type: 'damage', amount: 1 }],
  projectile: { ...penitentLantern.projectile, speed: 3, persistence: 3 },
});

/** A long winding path; towers stand on the rows in between. */
const WINDING_PATH: readonly Tile[] = [
  [24, 1],
  [1, 1],
  [1, 4],
  [22, 4],
  [22, 7],
  [1, 7],
  [1, 10],
  [22, 10],
  [22, 13],
  [1, 13],
];
const TOWER_ROWS = [2, 5, 8, 11];
const PATH_LENGTH = pathLength(WINDING_PATH.map(tileCenter));
/** One newcomer each time an enemy is expected to get through. */
const SPAWN_EVERY = PATH_LENGTH / ENEMY_COUNT / ENEMY_SPEED;

const STRESS_SETUP: CombatSetup = {
  ...ACT1_COMBAT,
  sanctuary: { id: 'stress', path: WINDING_PATH },
  towers: { [rapidLantern.id]: rapidLantern },
  enemies: { [tireless.id]: tireless },
  waves: [{ groups: [{ enemy: tireless.id, count: 1e5, every: SPAWN_EVERY, delay: 0 }] }],
  rules: { ...ACT1_COMBAT.rules, coreHp: 1e9, firstCountdown: 0.5 },
};

function startStress(layer: Container): CombatSession {
  const session = createCombatSession(STRESS_SETUP, layer);
  for (const row of TOWER_ROWS) {
    for (let column = 2; column < GRID_COLUMNS - 2; column++) {
      session.command({ type: 'build', tower: rapidLantern.id, tile: [column, row] }, true);
    }
  }
  // Dev-only shortcut past the wave rules: the whole path is crowded from the first frame.
  for (let i = 0; i < ENEMY_COUNT; i++) {
    addEnemy(session.world, tireless, (i / ENEMY_COUNT) * PATH_LENGTH);
  }
  return session;
}

export const mountStress: MountView = (app, settings): GalleryView => {
  const combat = playInLoop(app, settings, startStress);
  const host = document.createElement('div');
  host.style.cssText = 'position: fixed; top: 8px; left: 8px; width: 280px;';
  document.body.appendChild(host);
  const pane = new Pane({ title: 'Stress', container: host });
  const stopSampling = addPerfMonitor(pane, app.ticker, {
    frame: combat.frame,
    world: () => combat.session().world,
    particles: () => combat.session().scene.particleCount(),
  });
  return {
    destroy() {
      stopSampling();
      pane.dispose();
      host.remove();
      combat.stop();
    },
  };
};
