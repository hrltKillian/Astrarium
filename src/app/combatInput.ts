import type { FederatedPointerEvent } from 'pixi.js';
import { isInsideGrid, type Tile } from '@/sim/grid';
import { buildRefusal } from '@/sim/systems/building';
import type { PlacementPreview } from '@/render/combat/combatScene';
import { toTile } from '@/render/layout';
import type { Game } from './game';

/**
 * Mouse on the sanctuary (GDD §13): left click builds the tower chosen in the build bar on the
 * tile under the pointer. Range and validity are previewed before clicking.
 */
export interface CombatInput {
  /** Placement preview under the pointer for the selected tower, or null. */
  preview(): PlacementPreview | null;
}

export function listenToCombatPointer(game: Game): CombatInput {
  const { stage, canvas, screen } = game.app;
  let hovered: Tile | null = null;
  stage.eventMode = 'static';
  stage.hitArea = screen;
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });
  const tileUnder = (event: FederatedPointerEvent): Tile | null => {
    const tile = toTile(game.root.toLocal(event.global));
    return isInsideGrid(tile) ? tile : null;
  };
  stage.on('pointermove', (event) => {
    hovered = tileUnder(event);
  });
  stage.on('pointerleave', () => {
    hovered = null;
  });
  stage.on('pointertap', (event) => {
    hovered = tileUnder(event);
    if (event.button !== 0 || !hovered || game.selected === null) return;
    game.combat.command({ type: 'build', tower: game.selected, tile: hovered }, game.loop.paused);
  });
  return {
    preview() {
      const def =
        game.selected === null ? undefined : game.combat.world.setup.towers[game.selected];
      if (!hovered || !def) return null;
      const refusal = buildRefusal(game.combat.world, { tower: def.id, tile: hovered });
      return { tile: hovered, range: def.range, valid: refusal === undefined };
    },
  };
}
