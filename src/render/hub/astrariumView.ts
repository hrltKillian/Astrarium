import { Container, Graphics } from 'pixi.js';
import { PALETTE, RARITY_COLORS, SCHOOL_COLORS } from '@/core/tokens';
import { drawAtlas } from '../atlasBackground';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, MAP_AREA, TILE_SIZE } from '../layout';

/**
 * The Astrarium (GDD §2.1, §10, §11): a colossal astronomical clock seen from below, engraved
 * rings and hours around a rose window of stained glass; its outer ring and its hand turn
 * slowly. The hub's stations are laid over it by the interface.
 */
export interface AstrariumView {
  view: Container;
  update(timeMs: number): void;
}

const CENTER = { x: LOGICAL_WIDTH / 2, y: LOGICAL_HEIGHT / 2 + 20 };
const OUTER = 400;
const PETALS = 12;
const GLASS = [
  SCHOOL_COLORS.pyre,
  RARITY_COLORS.rare,
  SCHOOL_COLORS.dawn,
  RARITY_COLORS.epic,
  SCHOOL_COLORS.rime,
  RARITY_COLORS.legendary,
];

function drawRings(graphics: Graphics): void {
  for (const [radius, alpha] of [
    [OUTER, 0.7],
    [OUTER - 34, 0.45],
    [OUTER - 120, 0.5],
    [150, 0.7],
  ] as const) {
    graphics.circle(CENTER.x, CENTER.y, radius).stroke({ width: 1.5, color: PALETTE.gold, alpha });
  }
}

function drawHours(graphics: Graphics): void {
  for (let hour = 0; hour < 24; hour++) {
    const angle = (hour / 24) * Math.PI * 2;
    const inner = OUTER - (hour % 2 === 0 ? 30 : 18);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    graphics.moveTo(CENTER.x + cos * inner, CENTER.y + sin * inner);
    graphics.lineTo(CENTER.x + cos * (OUTER - 4), CENTER.y + sin * (OUTER - 4));
  }
  graphics.stroke({ width: 1.2, color: PALETTE.gold, alpha: 0.6 });
}

/** The outer ring of stars, turning slowly. */
function drawStarRing(): Container {
  const ring = new Container();
  ring.position.set(CENTER.x, CENTER.y);
  const stars = new Graphics();
  for (let index = 0; index < 12; index++) {
    const angle = (index / 12) * Math.PI * 2;
    const radius = OUTER - 78;
    stars.star(Math.cos(angle) * radius, Math.sin(angle) * radius, 5, 7, 3);
  }
  ring.addChild(stars.fill({ color: PALETTE.starlight, alpha: 0.75 }));
  return ring;
}

/** The rose window: petals of jewel glass in lead, around a golden heart. */
function drawRose(): Graphics {
  const rose = new Graphics();
  for (let petal = 0; petal < PETALS; petal++) {
    const from = (petal / PETALS) * Math.PI * 2;
    const to = ((petal + 1) / PETALS) * Math.PI * 2;
    rose.moveTo(CENTER.x, CENTER.y);
    rose.arc(CENTER.x, CENTER.y, 140, from, to);
    rose.closePath();
    rose.fill({ color: GLASS[petal % GLASS.length] ?? PALETTE.gold, alpha: 0.32 });
    rose.stroke({ width: 3, color: PALETTE.nightDeep, alpha: 0.9 });
  }
  rose.circle(CENTER.x, CENTER.y, 40).fill({ color: PALETTE.gold, alpha: 0.5 });
  return rose.circle(CENTER.x, CENTER.y, 40).stroke({ width: 2, color: PALETTE.gold });
}

function drawHand(): Graphics {
  const hand = new Graphics().poly([0, -OUTER + 60, 6, 0, 0, 24, -6, 0]);
  hand.fill({ color: PALETTE.gold, alpha: 0.85 });
  hand.position.set(CENTER.x, CENTER.y);
  return hand;
}

export function createAstrariumView(): AstrariumView {
  const view = new Container();
  const night = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night);
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  atlas.alpha = 0.5;
  const face = new Graphics();
  drawRings(face);
  drawHours(face);
  const ring = drawStarRing();
  const hand = drawHand();
  view.addChild(night, atlas, face, drawRose(), ring, hand);
  return {
    view,
    update(timeMs) {
      ring.rotation = timeMs * 0.00002;
      hand.rotation = timeMs * 0.00005;
    },
  };
}
