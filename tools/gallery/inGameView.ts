import { Container, Graphics, Text } from 'pixi.js';
import { createCombatSession, type CombatSession } from '@/app/combatSession';
import { ACT1_COMBAT } from '@/content/combat';
import { PALETTE, SERIF_FONT } from '@/core/tokens';
import type { Rank, TowerLook, TowerStage } from '@/render/art/towerFrame';
import type { EntityViewOptions } from '@/render/combat/entityViews';
import { HUD_ZONES } from '@/render/layout';
import type { CombatSetup } from '@/sim/definitions';
import { tileKey, type Tile } from '@/sim/grid';
import { playInLoop } from './playInLoop';
import { haloMotion, type GallerySettings, type GalleryView, type MountView } from './settings';

/** The real combat at in-game size (GDD §11), with every tower stage and rank on show. */
interface Showcase {
  tower: string;
  tile: Tile;
  stage: TowerStage;
  rank: Rank;
}

/** A row, a column and a 2×2 block test how adjacent towers overlap; singles show other states. */
const SHOWCASE: readonly Showcase[] = [
  { tower: 'penitent_lantern', tile: [13, 8], stage: 'level1', rank: 1 },
  { tower: 'penitent_lantern', tile: [14, 8], stage: 'level2', rank: 2 },
  { tower: 'penitent_lantern', tile: [15, 8], stage: 'level3', rank: 3 },
  { tower: 'penitent_lantern', tile: [18, 8], stage: 'branchA', rank: 1 },
  { tower: 'penitent_lantern', tile: [18, 9], stage: 'branchB', rank: 2 },
  { tower: 'penitent_lantern', tile: [18, 10], stage: 'level3', rank: 3 },
  { tower: 'penitent_lantern', tile: [7, 6], stage: 'level1', rank: 2 },
  { tower: 'penitent_lantern', tile: [8, 6], stage: 'branchA', rank: 3 },
  { tower: 'penitent_lantern', tile: [7, 7], stage: 'branchB', rank: 1 },
  { tower: 'penitent_lantern', tile: [8, 7], stage: 'level2', rank: 1 },
  { tower: 'penitent_lantern', tile: [18, 1], stage: 'level2', rank: 3 },
  { tower: 'votive_rod', tile: [13, 5], stage: 'level1', rank: 1 },
  { tower: 'votive_rod', tile: [3, 7], stage: 'level3', rank: 2 },
  { tower: 'pale_moon_wolf', tile: [20, 10], stage: 'level1', rank: 1 },
  { tower: 'pale_moon_wolf', tile: [12, 10], stage: 'level2', rank: 3 },
  { tower: 'wind_harp', tile: [14, 9], stage: 'level1', rank: 1 },
  { tower: 'crowned_salamander', tile: [17, 3], stage: 'level1', rank: 1 },
  { tower: 'drowned_sun_eye', tile: [19, 4], stage: 'level1', rank: 1 },
  { tower: 'censer', tile: [9, 7], stage: 'level1', rank: 1 },
  { tower: 'thunderbird', tile: [15, 5], stage: 'level1', rank: 1 },
  { tower: 'ice_lancer', tile: [22, 9], stage: 'level1', rank: 1 },
  { tower: 'frost_vigil', tile: [10, 9], stage: 'level1', rank: 1 },
  { tower: 'frost_vigil', tile: [6, 10], stage: 'level3', rank: 3 },
  { tower: 'votive_rod', tile: [4, 3], stage: 'level2', rank: 3 },
  { tower: 'meridian', tile: [2, 5], stage: 'level1', rank: 3 },
  { tower: 'augurs_wheel', tile: [20, 2], stage: 'level1', rank: 1 },
  { tower: 'censer', tile: [9, 2], stage: 'level2', rank: 2 },
  { tower: 'frozen_bell', tile: [6, 2], stage: 'level2', rank: 3 },
  { tower: 'boreal_mirror', tile: [15, 10], stage: 'level1', rank: 1 },
  { tower: 'comet_maker', tile: [22, 6], stage: 'level3', rank: 2 },
  { tower: 'storm_drum', tile: [10, 12], stage: 'level2', rank: 1 },
  { tower: 'tempest_bow', tile: [17, 12], stage: 'level1', rank: 3 },
];

/** Plenty of everything: the combat plays all its waves, then starts again. */
const GALLERY_SETUP: CombatSetup = {
  ...ACT1_COMBAT,
  rules: { ...ACT1_COMBAT.rules, startingGlimmer: 1e6, coreHp: 1e6, firstCountdown: 1 },
};

function showcaseLooks(seed: number): (tower: { tile: Tile }) => TowerLook {
  const byTile = new Map(SHOWCASE.map((entry) => [tileKey(entry.tile), entry]));
  return (tower) => {
    const entry = byTile.get(tileKey(tower.tile));
    return { stage: entry?.stage ?? 'level1', rank: entry?.rank ?? 1, seed };
  };
}

function startShowcase(layer: Container, options: EntityViewOptions): CombatSession {
  const session = createCombatSession(GALLERY_SETUP, layer, options);
  for (const { tower, tile } of SHOWCASE) {
    session.command({ type: 'build', tower, tile }, true);
  }
  return session;
}

/** Where the DOM HUD sits in the game, to judge the map with its frame. */
function drawHud(): Container {
  const hud = new Container();
  const panels = new Graphics();
  hud.addChild(panels);
  for (const [name, zone] of Object.entries(HUD_ZONES)) {
    panels.rect(zone.x + 4, zone.y + 4, zone.width - 8, zone.height - 8);
    panels
      .fill({ color: PALETTE.nightDeep, alpha: 0.85 })
      .stroke({ width: 1, color: PALETTE.silver, alpha: 0.25 });
    const style = { fontFamily: SERIF_FONT, fontSize: 16, fill: PALETTE.silver };
    const caption = new Text({ text: `HUD ${name}`, style });
    caption.alpha = 0.4;
    caption.position.set(zone.x + 16, zone.y + 16);
    hud.addChild(caption);
  }
  return hud;
}

function viewOptions(settings: GallerySettings): EntityViewOptions {
  return { haloMotion: haloMotion(settings), lookOf: showcaseLooks(settings.seed) };
}

export const mountInGame: MountView = (app, settings): GalleryView => {
  const options = viewOptions(settings);
  const combat = playInLoop(app, settings, (layer) => startShowcase(layer, options));
  if (settings.showHud) combat.root.addChild(drawHud());
  return { destroy: combat.stop };
};
