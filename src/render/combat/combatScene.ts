import { Container, Graphics } from 'pixi.js';
import { dispatch, type Handlers } from '@/core/dispatch';
import { magicColor, PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { FxEvent } from '@/sim/fxEvents';
import type { Tile } from '@/sim/grid';
import type { Tower, World } from '@/sim/world';
import { TILE_SIZE, toScreen } from '../layout';
import { createCombatFx, type CombatFx } from './combatFx';
import { createEntityViews, type EntityViewOptions, type EntityViews } from './entityViews';
import { createInkTrail } from './inkTrail';
import { createParticles, type Particles } from './particles';
import { createSupportLinks } from './supportLinks';
import { buildSanctuaryGround } from './sanctuaryGround';

/**
 * The combat on screen: it only reads the world and its events (GDD §14.1). Layers, back to
 * front: ground, ink trail, placement preview, entities (sorted by depth), effects.
 */
/** What the pointer is about to do: build on a tile (square and range) or cast around a point. */
export interface AimPreview {
  /** Tile units. */
  center: Point;
  /** Tiles. */
  radius: number;
  valid: boolean;
  /** Present when aiming at a whole tile, to build. */
  tile?: Tile;
}

export interface CombatFrame {
  alpha: number;
  timeMs: number;
  /** Game time elapsed this frame (0 while paused). */
  deltaMs: number;
}

export interface CombatScene {
  view: Container;
  /** Plays the events of the tick that just ran. */
  handleFx(world: World): void;
  render(world: World, frame: CombatFrame): void;
  /** Cheap to call every frame: the preview is only redrawn when it changes. */
  setPreview(preview: AimPreview | null): void;
  /** Sparks alive, for the performance overlay. */
  particleCount(): number;
}

interface FxContext {
  world: World;
  fx: CombatFx;
  particles: Particles;
  entities: EntityViews;
}

function towerOf(world: World, id: number): Tower | undefined {
  return world.towers.find((tower) => tower.id === id);
}

/** A tower's attack seen from its light: its flash, then the effect drawn from there. */
function attackFrom(context: FxContext, id: number): Tower | undefined {
  context.entities.tower(id)?.fire();
  return towerOf(context.world, id);
}

const FX_HANDLERS: Handlers<FxEvent, FxContext> = {
  shot: (event, context) => {
    attackFrom(context, event.sourceId);
  },
  hit: (event, { fx, particles }) => {
    const at = toScreen(event.at);
    fx.flash(at, 16, magicColor(event.school));
    particles.burst({ at, count: 6, color: magicColor(event.school), speed: 90 });
  },
  fizzle: (event, { fx }) => {
    fx.flash(toScreen(event.at), 7, magicColor(event.school));
  },
  // Two statuses met: a white flash, sparks of both schools, a ring when it strikes around.
  reaction: (event, { fx, particles }) => {
    const at = toScreen(event.at);
    const radius = Math.max(event.radius * TILE_SIZE, 24);
    fx.flash(at, radius, PALETTE.starlight);
    for (const school of event.schools) {
      particles.burst({ at, count: 18, color: SCHOOL_COLORS[school], speed: radius * 2.5 });
    }
    if (event.radius > 0) fx.pulse(at, radius, magicColor(event.schools[0]));
  },
  discharge: (event, { fx }) => {
    fx.chain([toScreen(event.from), toScreen(event.to)], SCHOOL_COLORS[event.school]);
  },
  spell: (event, { fx, particles }) => {
    const at = toScreen(event.at);
    const radius = event.radius * TILE_SIZE;
    const color = magicColor(event.school);
    fx.flash(at, radius * 0.8, color);
    fx.pulse(at, radius, color);
    particles.burst({ at, count: 40, color, speed: radius * 2 });
  },
  // The Hollow dissolve into star dust (GDD §11).
  death: (event, { fx, particles }) => {
    const at = toScreen(event.at);
    fx.flash(at, 14, PALETTE.inkRim);
    particles.burst({ at, count: 12, color: PALETTE.starlight, speed: 70 });
  },
  leak: (event, { fx }) => {
    fx.flash(toScreen(event.at), 40, PALETTE.alarm);
  },
  towerBuilt: (event, { world, fx }) => {
    const tower = towerOf(world, event.towerId);
    if (tower) fx.flash(toScreen(tower.position), 28, PALETTE.starlight);
  },
  chain: (event, context) => {
    const tower = attackFrom(context, event.towerId);
    if (!tower) return;
    const [, ...links] = event.points.map(toScreen);
    const muzzle = context.entities.muzzleOf(tower.id, tower.position);
    context.fx.chain([muzzle, ...links], SCHOOL_COLORS[tower.def.school]);
  },
  pulse: (event, context) => {
    const tower = attackFrom(context, event.towerId);
    if (!tower) return;
    const radius = event.radius * TILE_SIZE;
    context.fx.pulse(toScreen(tower.position), radius, SCHOOL_COLORS[tower.def.school]);
  },
};

function drawPreview(graphics: Graphics, preview: AimPreview | null): void {
  graphics.clear();
  if (!preview) return;
  const center = toScreen(preview.center);
  const color = preview.valid ? PALETTE.gold : PALETTE.alarm;
  if (preview.tile) {
    const corner = toScreen({ x: preview.tile[0], y: preview.tile[1] });
    graphics.rect(corner.x, corner.y, TILE_SIZE, TILE_SIZE);
    graphics.fill({ color, alpha: 0.15 }).stroke({ width: 1.5, color, alpha: 0.8 });
  }
  graphics.circle(center.x, center.y, preview.radius * TILE_SIZE).fill({ color, alpha: 0.05 });
  graphics.stroke({ width: 1, color, alpha: 0.5 });
}

export function createCombatScene(world: World, options: EntityViewOptions = {}): CombatScene {
  const view = new Container();
  const trailLayer = new Container();
  const preview = new Graphics();
  const entityLayer = new Container({ sortableChildren: true });
  const fxLayer = new Container();
  const particles = createParticles();
  const links = createSupportLinks();
  view.addChild(
    buildSanctuaryGround(world.path.map(toScreen)),
    trailLayer,
    links.view,
    preview,
    entityLayer,
    particles.view,
    fxLayer,
  );
  const entities = createEntityViews(entityLayer, options);
  const fx = createCombatFx(fxLayer);
  const trail = createInkTrail(trailLayer);
  let shownPreview = 'null';
  return {
    view,
    handleFx(current) {
      for (const event of current.fx) {
        dispatch(FX_HANDLERS, event, { world: current, fx, particles, entities });
      }
    },
    render(current, frame) {
      links.update(current);
      entities.sync(current, frame);
      trail.update(frame.deltaMs, entities.feet());
      fx.update(frame.deltaMs);
      particles.update(frame.deltaMs);
    },
    setPreview(next) {
      const key = JSON.stringify(next);
      if (key === shownPreview) return;
      shownPreview = key;
      drawPreview(preview, next);
    },
    particleCount: () => particles.count(),
  };
}
