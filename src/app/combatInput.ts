import type { FederatedPointerEvent } from 'pixi.js';
import type { Point } from '@/core/vec2';
import { isInsideGrid, tileCenter, type Tile } from '@/sim/grid';
import { buildRefusal } from '@/sim/systems/building';
import type { Command } from '@/sim/commands';
import { abilityRadius, abilityRefusal, abilityTarget } from '@/sim/systems/ability';
import { castRefusal } from '@/sim/systems/spells';
import type { Tower, World } from '@/sim/world';
import type { AimPreview } from '@/render/combat/aimPreview';
import { toSimulation } from '@/render/layout';
import type { Aim } from '@/ui/store';
import type { Game } from './game';
import { selectTower } from './playerHand';

/**
 * Mouse on the sanctuary (GDD §13): left click builds the chosen tower, casts the chosen spell
 * or, with nothing in hand, picks the tower under the pointer; right click sends the avatar.
 * What a left click would do is previewed under the pointer, and a picked tower shows its reach.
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
  const ability = world.avatar.def.ability;
  if (aim.kind === 'ability' && ability) {
    const valid = abilityRefusal(world) === undefined;
    const center = abilityTarget(world, pointer);
    const from = ability.kind === 'line' ? world.avatar.position : undefined;
    return { center, radius: abilityRadius(ability), valid, ...(from && { from }) };
  }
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

function towerAt(world: World, tile: Tile): Tower | undefined {
  return world.towers.find((tower) => tower.tile[0] === tile[0] && tower.tile[1] === tile[1]);
}

/** The chosen tower's reach, shown like a placement preview. */
function selectedReach(game: Game): AimPreview | null {
  const tower = game.combat?.world.towers.find((candidate) => candidate.id === game.selected);
  if (!tower) return null;
  return { center: tower.position, radius: tower.stats.range, valid: true, tile: tower.tile };
}

function commandOf(aim: Aim, pointer: Point): Command {
  switch (aim.kind) {
    case 'build':
      return { type: 'build', tower: aim.id, tile: tileOf(pointer) };
    case 'spell':
      return { type: 'castSpell', spell: aim.id, at: pointer };
    case 'ability':
      return { type: 'useAbility', at: pointer };
  }
}

function act(game: Game, aim: Aim, pointer: Point): void {
  game.combat?.command(commandOf(aim, pointer), game.loop.paused);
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
    const world = game.combat?.world;
    if (event.button !== 0 || !pointer || !world) return;
    if (game.aim) act(game, game.aim, pointer);
    else selectTower(game, towerAt(world, tileOf(pointer))?.id ?? null);
  });
  stage.on('rightdown', (event) => {
    pointer = pointedAt(game, event);
    if (pointer)
      game.combat?.command({ type: 'moveAvatar', tile: tileOf(pointer) }, game.loop.paused);
  });
  return {
    preview() {
      const world = game.combat?.world;
      if (pointer && game.aim && world) return previewOf(world, game.aim, pointer);
      return selectedReach(game);
    },
  };
}
