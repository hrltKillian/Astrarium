import { dispatch, type Handlers } from '@/core/dispatch';
import { magicColor, PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import type { FxEvent } from '@/sim/fxEvents';
import { corePosition } from '@/sim/terrain';
import type { Tower, World } from '@/sim/world';
import { TILE_SIZE, toScreen } from '../layout';
import type { CombatFx } from './combatFx';
import type { GroundMarks } from './groundMarks';
import type { EntityViews } from './entityViews';
import type { FloatingNumbers } from './floatingNumbers';
import type { Particles } from './particles';
import type { ScreenShake } from './screenShake';

/**
 * What each simulation event looks like (GDD §11: juice): flashes, rings, bolts and sparks,
 * one handler per event, read from the world and never written back.
 */
export interface FxContext {
  world: World;
  fx: CombatFx;
  particles: Particles;
  entities: EntityViews;
  marks: GroundMarks;
  shake: ScreenShake;
  numbers: FloatingNumbers;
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
  // Shots of grown towers strike with a wider spray of sparks (GDD §4.9).
  hit: (event, { world, fx, particles }) => {
    const at = toScreen(event.at);
    const level = towerOf(world, event.sourceId)?.level ?? 1;
    const color = magicColor(event.school);
    fx.flash(at, 12 + 4 * level, color);
    particles.burst({ at, count: 4 + 4 * level, color, speed: 70 + 20 * level });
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
  explosion: (event, { fx, particles, shake }) => {
    const at = toScreen(event.at);
    const radius = event.radius * TILE_SIZE;
    shake.kick(event.radius / 2);
    const color = magicColor(event.school);
    fx.flash(at, radius, color);
    fx.pulse(at, radius, color);
    particles.burst({ at, count: 16, color, speed: radius * 2 });
  },
  // The Ink Shepherd tears a second breach open and blots the ground out.
  breach: (event, { world, marks, fx, shake }) => {
    shake.kick(10);
    const route = world.routes[event.route];
    if (!route) return;
    const points = route.points.map(toScreen);
    marks.route(points);
    if (points[0]) fx.pulse(points[0], 90, PALETTE.inkRim);
  },
  inkErase: (event, { marks }) => {
    marks.ink(event.tiles);
  },
  // A Snuffer's breath of ink strips the towers around it.
  dispel: (event, { fx }) => {
    const at = toScreen(event.at);
    fx.pulse(at, event.radius * TILE_SIZE, PALETTE.inkRim);
  },
  sabotage: (event, { fx }) => {
    const at = toScreen(event.at);
    const radius = Math.max(event.radius * TILE_SIZE, 20);
    fx.flash(at, radius * 0.6, PALETTE.alarm);
    fx.pulse(at, radius, PALETTE.alarm);
  },
  bossPhase: (event, { fx, particles, shake }) => {
    shake.kick(10);
    const at = toScreen(event.at);
    fx.flash(at, 90, PALETTE.starlight);
    fx.pulse(at, 140, PALETTE.inkRim);
    particles.burst({ at, count: 40, color: PALETTE.starlight, speed: 220 });
  },
  // The Knucklebones land: a gold ring, brighter on a double.
  dice: (event, { fx, particles, shake }) => {
    const at = toScreen(event.at);
    const radius = event.radius * TILE_SIZE;
    const double = event.faces[0] === event.faces[1];
    shake.kick(double ? 6 : 2);
    fx.flash(at, radius * 0.6, PALETTE.gold);
    fx.pulse(at, radius, double ? PALETTE.starlight : PALETTE.gold);
    particles.burst({ at, count: double ? 40 : 14, color: PALETTE.gold, speed: radius * 2 });
  },
  ability: (event, { fx }) => {
    fx.chain([toScreen(event.from), toScreen(event.to)], PALETTE.gold);
  },
  // The sigil burns over the whole sanctuary, from the Star Core.
  rite: (_event, { world, fx, particles, shake }) => {
    shake.kick(8);
    const at = toScreen(corePosition(world));
    fx.flash(at, 220, PALETTE.gold);
    fx.pulse(at, 900, PALETTE.gold);
    particles.burst({ at, count: 60, color: PALETTE.starlight, speed: 420 });
  },
  vial: (_event, { world, fx }) => {
    const at = toScreen(corePosition(world));
    fx.flash(at, 120, PALETTE.starlight);
    fx.pulse(at, 600, PALETTE.starlight);
  },
  relic: (event, { fx, particles }) => {
    const at = toScreen(event.at);
    fx.flash(at, 30, PALETTE.gold);
    particles.burst({ at, count: 10, color: PALETTE.gold, speed: 80 });
  },
  crit: (event, { fx, particles, numbers }) => {
    const at = toScreen(event.at);
    numbers.show(at, event.amount, PALETTE.gold);
    fx.flash(at, 22, PALETTE.gold);
    particles.burst({ at, count: 8, color: PALETTE.gold, speed: 120 });
  },
  cone: (event, context) => {
    const tower = attackFrom(context, event.towerId);
    if (!tower) return;
    const at = context.entities.muzzleOf(tower.id, tower.position);
    const breath = {
      at,
      direction: event.direction,
      radius: event.range * TILE_SIZE,
      angle: event.angle,
    };
    context.fx.cone(breath, SCHOOL_COLORS[tower.def.school]);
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
  leak: (event, { fx, shake }) => {
    shake.kick(5);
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

/** Plays the events of the tick that just ran. */
export function playFx(world: World, scene: Omit<FxContext, 'world'>): void {
  for (const event of world.fx) dispatch(FX_HANDLERS, event, { ...scene, world });
}
