import { Container, Graphics } from 'pixi.js';
import { PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { Constellation, Star } from '@/run/constellation';
import type { NodeKind } from '@/run/definitions';
import { drawAtlas } from '../atlasBackground';
import { createGlow } from '../effects';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, MAP_AREA, TILE_SIZE } from '../layout';
import { drawHouseGlyph } from './houseGlyphs';

/**
 * The act's constellation on screen (GDD §5.1, §11): stars on the engraved atlas, from the
 * first row at the bottom to the Mother Star at the top. Visited stars shine, reachable ones
 * pulse, the others wait dimmed; links are constellation threads.
 */
const STAR_LOOKS: Readonly<Record<NodeKind, { points: number; radius: number; color: number }>> = {
  combat: { points: 5, radius: 12, color: PALETTE.silver },
  elite: { points: 6, radius: 15, color: PALETTE.alarm },
  crypt: { points: 4, radius: 13, color: SCHOOL_COLORS.void },
  merchant: { points: 8, radius: 13, color: PALETTE.gold },
  omen: { points: 7, radius: 12, color: SCHOOL_COLORS.dawn },
  altar: { points: 4, radius: 12, color: SCHOOL_COLORS.rime },
  blackStar: { points: 8, radius: 14, color: PALETTE.inkRim },
  boss: { points: 12, radius: 30, color: PALETTE.gold },
};

export interface MapState {
  map: Constellation;
  path: readonly string[];
  reachable: readonly string[];
  /** 0 to 1: the Corruption's ink creeping in from the atlas edges (GDD §5.2). */
  darkness: number;
  /** Stars too far ahead to read: their House glyph stays hidden (GDD §5.2: the fog). */
  fogged: readonly string[];
}

export interface ConstellationView {
  view: Container;
  show(state: MapState): void;
  update(timeMs: number): void;
}

export interface MapHandlers {
  onChoose: (starId: string) => void;
  onHover: (starId: string | null) => void;
}

const INK_BANDS = 10;
const INK_BAND_WIDTH = 14;

/** Ink thickening toward the edges of the atlas, darker with each Corruption tier. */
function drawInkEdges(darkness: number): Graphics {
  const ink = new Graphics();
  for (let band = 0; band < INK_BANDS; band++) {
    const inset = band * INK_BAND_WIDTH + INK_BAND_WIDTH / 2;
    const alpha = darkness * 0.7 * (1 - band / INK_BANDS);
    ink.rect(
      MAP_AREA.x + inset,
      MAP_AREA.y + inset,
      MAP_AREA.width - inset * 2,
      MAP_AREA.height - inset * 2,
    );
    ink.stroke({ width: INK_BAND_WIDTH, color: PALETTE.ink, alpha });
  }
  return ink;
}

function placeOf(map: Constellation, star: Star): Point {
  const rows = Math.max(...map.stars.map((other) => other.row)) + 1;
  const rowHeight = MAP_AREA.height / rows;
  return {
    x: MAP_AREA.x + star.x * MAP_AREA.width,
    y: MAP_AREA.y + MAP_AREA.height - (star.row + 0.5) * rowHeight,
  };
}

function drawLinks(state: MapState): Graphics {
  const links = new Graphics();
  for (const star of state.map.stars) {
    const from = placeOf(state.map, star);
    for (const nextId of star.next) {
      const next = state.map.stars.find((other) => other.id === nextId);
      if (!next) continue;
      const travelled = state.path.includes(star.id) && state.path.includes(nextId);
      const to = placeOf(state.map, next);
      links.moveTo(from.x, from.y).lineTo(to.x, to.y);
      links.stroke({
        width: travelled ? 2 : 1,
        color: PALETTE.gold,
        alpha: travelled ? 0.8 : 0.25,
      });
    }
  }
  return links;
}

function drawStar(star: Star, state: MapState, handlers: MapHandlers): Container {
  const look = STAR_LOOKS[star.kind];
  const visited = state.path.includes(star.id);
  const reachable = state.reachable.includes(star.id);
  const node = new Container();
  const shape = new Graphics().star(0, 0, look.points, look.radius, look.radius * 0.45);
  shape.fill({ color: look.color, alpha: visited ? 1 : 0.25 });
  shape.stroke({ width: 1.5, color: look.color });
  node.addChild(createGlow(look.radius * 2.2, look.color), shape);
  if (star.house && !state.fogged.includes(star.id)) {
    const glyph = new Graphics();
    const at = { x: 0, y: look.radius + 13 };
    const color = visited ? PALETTE.gold : PALETTE.silver;
    drawHouseGlyph(
      glyph,
      { house: star.house, at },
      { size: 8, color, alpha: visited ? 0.95 : 0.65 },
    );
    node.addChild(glyph);
  }
  node.alpha = visited || reachable ? 1 : 0.5;
  node.eventMode = 'static';
  node.cursor = reachable ? 'pointer' : 'default';
  node.on('pointerover', () => {
    handlers.onHover(star.id);
  });
  node.on('pointerout', () => {
    handlers.onHover(null);
  });
  node.on('pointertap', () => {
    if (reachable) handlers.onChoose(star.id);
  });
  return node;
}

export function createConstellationView(handlers: MapHandlers): ConstellationView {
  const view = new Container();
  const sky = new Graphics().rect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT).fill(PALETTE.night);
  const atlas = new Graphics();
  drawAtlas(atlas, { width: MAP_AREA.width, height: MAP_AREA.height, step: TILE_SIZE });
  atlas.position.set(MAP_AREA.x, MAP_AREA.y);
  const layer = new Container();
  view.addChild(sky, atlas, layer);
  let pulsing: Container[] = [];
  return {
    view,
    show(state) {
      for (const child of layer.removeChildren()) child.destroy({ children: true });
      layer.addChild(drawLinks(state));
      pulsing = [];
      for (const star of state.map.stars) {
        const node = drawStar(star, state, handlers);
        const at = placeOf(state.map, star);
        node.position.set(at.x, at.y);
        layer.addChild(node);
        if (state.reachable.includes(star.id)) pulsing.push(node);
      }
      if (state.darkness > 0) layer.addChild(drawInkEdges(state.darkness));
    },
    update(timeMs) {
      const scale = 1 + 0.12 * Math.sin(timeMs * 0.004);
      for (const node of pulsing) node.scale.set(scale);
    },
  };
}
