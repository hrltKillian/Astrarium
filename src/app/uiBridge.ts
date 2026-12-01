import type { Signal } from '@preact/signals';
import { TICK_RATE, type FixedLoop } from '@/core/fixedLoop';
import { isMessageKey } from '@/i18n/i18n';
import type { World } from '@/sim/world';
import { combatView, loopView, type Aim } from '@/ui/store';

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

/** Lists are new objects every frame: they only reach the signal when their content changed. */
function publishList(target: Signal<readonly number[]>, values: readonly number[]): void {
  if (values.join() !== target.value.join()) target.value = values;
}

/** Called every frame: only values that changed reach the components. */
export function publishCombat(world: World): void {
  combatView.coreHp.value = world.coreHp;
  combatView.glimmer.value = world.glimmer;
  combatView.mana.value = Math.floor(world.mana);
  combatView.wave.value = world.waves.next;
  combatView.countdown.value = countdownSeconds(world);
  combatView.outcome.value = world.outcome;
  const cooldowns = world.setup.spells.map((spell) =>
    Math.ceil((world.spellCooldowns.get(spell.id) ?? 0) / TICK_RATE),
  );
  publishList(combatView.spellCooldowns, cooldowns);
}

/** Called once per combat: what does not change while it lasts. */
export function publishCombatSetup(world: World): void {
  const { setup } = world;
  combatView.coreMax.value = setup.rules.coreHp;
  combatView.manaMax.value = setup.rules.mana.max;
  combatView.waveCount.value = setup.waves.length;
  const option = ({ id, cost }: { id: string; cost: number }) => ({ id, cost });
  const towers = Object.values(setup.towers).sort((a, b) => a.cost - b.cost);
  combatView.buildOptions.value = towers.map(option);
  combatView.spellOptions.value = setup.spells.map(option);
  publishCombat(world);
}

export function publishAim(aim: Aim | null): void {
  combatView.aim.value = aim;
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
