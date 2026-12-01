import type { FederatedPointerEvent } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { isInsideGrid, tileCenter, type Tile } from '@/sim/grid';
import { buildRefusal } from '@/sim/systems/building';
import { castRefusal } from '@/sim/systems/spells';
import type { World } from '@/sim/world';
import type { AimPreview } from '@/render/combat/combatScene';
import { toSimulation } from '@/render/layout';
import type { Aim } from '@/ui/store';
import type { Game } from './game';

/**
 * Mouse on the sanctuary (GDD §13): left click builds the chosen tower or casts the chosen
 * spell, right click sends the avatar. What a left click would do is previewed under the pointer.
 */
export interface CombatInput {
  preview(): AimPreview | null;
}

/** The pointer on the map, in tile units, or null when it is off the map. */
function pointedAt(game: Game, event: FederatedPointerEvent): Point | null {
  const position = toSimulation(game.root.toLocal(event.global));
  const tile: Tile = [Math.floor(position.x), Math.floor(position.y)];
  return isInsideGrid(tile) ? position : null;
}

function tileOf(position: Point): Tile {
  return [Math.floor(position.x), Math.floor(position.y)];
}

function previewOf(world: World, aim: Aim, pointer: Point): AimPreview | null {
  if (aim.kind === 'spell') {
    const spell = world.setup.spells.find((candidate) => candidate.id === aim.id);
    if (!spell) return null;
    const valid = castRefusal(world, spell) === undefined;
    return { center: pointer, radius: spell.radius, valid };
  }
  const tower = world.setup.towers[aim.id];
  if (!tower) return null;
  const tile = tileOf(pointer);
  const valid = buildRefusal(world, { tower: aim.id, tile }) === undefined;
  return { center: tileCenter(tile), radius: tower.range, valid, tile };
}

function act(game: Game, aim: Aim, pointer: Point): void {
  const command =
    aim.kind === 'build'
      ? { type: 'build' as const, tower: aim.id, tile: tileOf(pointer) }
      : { type: 'castSpell' as const, spell: aim.id, at: pointer };
  game.combat.command(command, game.loop.paused);
}

export function listenToCombatPointer(game: Game): CombatInput {
  const { stage, canvas, screen } = game.app;
  let pointer: Point | null = null;
  stage.eventMode = 'static';
  stage.hitArea = screen;
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });
  stage.on('pointermove', (event) => {
    pointer = pointedAt(game, event);
  });
  stage.on('pointerleave', () => {
    pointer = null;
  });
  stage.on('pointertap', (event) => {
    pointer = pointedAt(game, event);
    if (event.button === 0 && pointer && game.aim) act(game, game.aim, pointer);
  });
  stage.on('rightdown', (event) => {
    pointer = pointedAt(game, event);
    if (pointer)
      game.combat.command({ type: 'moveAvatar', tile: tileOf(pointer) }, game.loop.paused);
  });
  return {
    preview: () => (pointer && game.aim ? previewOf(game.combat.world, game.aim, pointer) : null),
  };
}
