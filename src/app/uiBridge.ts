import { TICK_RATE, type FixedLoop } from '@/core/fixedLoop';
import { isMessageKey } from '@/i18n/i18n';
import type { World } from '@/sim/world';
import { combatView, loopView } from '@/ui/store';

/** Publishes the game state to the UI signals (the UI never reads game objects directly). */
export function publishLoopState(loop: FixedLoop): void {
  loopView.paused.value = loop.paused;
  loopView.speed.value = loop.speed;
}

function countdownSeconds(world: World): number | null {
  const { waves, setup } = world;
  const waiting = world.outcome === 'playing' && waves.schedule.length === 0;
  if (!waiting || waves.next >= setup.waves.length) return null;
  return Math.ceil(waves.countdown / TICK_RATE);
}

/** Called every frame: only values that changed reach the components. */
export function publishCombat(world: World): void {
  combatView.coreHp.value = world.coreHp;
  combatView.glimmer.value = world.glimmer;
  combatView.wave.value = world.waves.next;
  combatView.countdown.value = countdownSeconds(world);
  combatView.outcome.value = world.outcome;
}

/** Called once per combat: what does not change while it lasts. */
export function publishCombatSetup(world: World): void {
  combatView.coreMax.value = world.setup.rules.coreHp;
  combatView.waveCount.value = world.setup.waves.length;
  combatView.buildOptions.value = Object.values(world.setup.towers).map((tower) => ({
    id: tower.id,
    cost: tower.cost,
  }));
  publishCombat(world);
}

export function publishSelection(towerId: string | null): void {
  combatView.selected.value = towerId;
}

let toastSerial = 0;

/** Refused commands become a toast (GDD §14.8). */
export function publishFx(world: World): void {
  for (const event of world.fx) {
    if (event.type !== 'commandRejected' || !isMessageKey(event.reason)) continue;
    toastSerial += 1;
    combatView.toast.value = { key: event.reason, serial: toastSerial };
  }
}
