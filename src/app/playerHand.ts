import type { Branch } from '@/sim/definitions';
import type { Game } from './game';
import { publishAim } from './uiBridge';

/**
 * What the player holds (GDD §13): a tower or spell to place with the next left click, or a
 * tower chosen on the map to upgrade or sell. Holding one lets go of the other.
 */
export function setAim(game: Game, aim: Game['aim']): void {
  game.aim = aim;
  if (aim) game.selected = null;
  publishAim(aim);
}

export function selectTower(game: Game, towerId: number | null): void {
  game.selected = towerId;
  if (towerId !== null) setAim(game, null);
}

export function letGo(game: Game): void {
  setAim(game, null);
  game.selected = null;
}

export function upgradeSelected(game: Game, branch?: Branch): void {
  if (game.selected === null) return;
  game.combat?.command({ type: 'upgrade', towerId: game.selected, branch }, game.loop.paused);
}

export function sellSelected(game: Game): void {
  if (game.selected === null) return;
  game.combat?.command({ type: 'sell', towerId: game.selected }, game.loop.paused);
  game.selected = null;
}
