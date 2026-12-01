import type { Signal } from '@preact/signals';
import { TICK_RATE, type FixedLoop } from '@/core/fixedLoop';
import { isMessageKey } from '@/i18n/i18n';
import type { Branch } from '@/sim/definitions';
import { nextTier } from '@/sim/resonances';
import { buildCost } from '@/sim/systems/building';
import { sellValue, upgradeCost, upgradeRefusal } from '@/sim/towerProgress';
import type { World } from '@/sim/world';
import { summarizeActions, summarizeTower } from '@/sim/summary';
import { previewTower } from '@/sim/towerStats';
import type { Star } from '@/run/constellation';
import { corruptionTier } from '@/run/corruption';
import { RUN_SETUP } from '@/content/run';
import { TALENTS } from '@/content/talents';
import type { Profile } from '@/meta/profile';
import { canLearn } from '@/meta/talents';
import { canReroll, usesFortune } from '@/run/fortune';
import { outcomeOf, sealsOf } from '@/run/reliquaries';
import { sigilOf } from '@/run/sigil';
import type { Spoils } from '@/run/rewards';
import type { RunState } from '@/run/runState';
import { canTake, choicesAt, eventAt } from '@/run/visits';
import {
  combatView,
  flowView,
  loopView,
  runView,
  type Aim,
  type BuildOption,
  type OmenView,
  type Screen,
  type SelectionView,
  type VolumesView,
} from '@/ui/store';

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

/** Objects are new every frame: they only reach the signal when their content changed. */
function publishIfChanged<T>(target: Signal<T>, value: T): void {
  if (JSON.stringify(value) !== JSON.stringify(target.value)) target.value = value;
}

function buildOptions(world: World): BuildOption[] {
  return Object.values(world.setup.towers)
    .sort((a, b) => a.cost - b.cost)
    .map((tower) => ({
      id: tower.id,
      cost: buildCost(world, tower),
      summary: summarizeTower(previewTower(world, { base: tower, level: 1, branch: null })),
    }));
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
  publishIfChanged(combatView.spellCooldowns, cooldowns);
  publishIfChanged(combatView.buildOptions, buildOptions(world));
  const resonant = new Set(world.setup.resonances.map((resonance) => resonance.school));
  const counted = [...world.schoolCounts].filter(([school]) => resonant.has(school));
  const resonances = counted.map(([school, count]) => ({
    school,
    count,
    next: nextTier(count),
  }));
  publishIfChanged(combatView.resonances, resonances);
  publishRite(world);
  publishProphecy(world);
  publishIfChanged(combatView.vials, [...world.vials]);
  const ability = world.avatar.def.ability;
  const cooldown = Math.ceil(world.abilityCooldown / TICK_RATE);
  publishIfChanged(combatView.ability, ability ? { id: ability.id, cooldown } : null);
}

function publishProphecy(world: World): void {
  const prophecy = world.prophecy;
  const goal = prophecy?.def.goal;
  const view = prophecy &&
    goal && {
      id: prophecy.def.id,
      count: goal.kind === 'noLeak' ? 0 : goal.count,
      progress: prophecy.progress,
      state: prophecy.state,
      glimmer: prophecy.def.reward.glimmer ?? 0,
      fortune: prophecy.def.reward.fortune ?? 0,
    };
  publishIfChanged(combatView.prophecy, view ?? null);
}

function publishRite(world: World): void {
  const rite = world.setup.rite;
  const actions = rite?.actions ?? [];
  const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);
  const view = rite && {
    id: rite.id,
    power: rite.power,
    ready: world.riteReady,
    damage: sum(actions.map((action) => (action.type === 'damage' ? action.amount : 0))),
    stacks: sum(
      actions.map((action) => (action.type === 'applyStatus' ? (action.stacks ?? 1) : 0)),
    ),
    glimmer: rite.glimmer ?? 0,
    mana: rite.mana ?? 0,
  };
  publishIfChanged(combatView.rite, view ?? null);
}

/** Called once per combat: what does not change while it lasts. */
export function publishCombatSetup(world: World): void {
  const { setup } = world;
  combatView.roll.value = null;
  combatView.coreMax.value = setup.rules.coreHp;
  combatView.manaMax.value = setup.rules.mana.max;
  combatView.waveCount.value = setup.waves.length;
  combatView.spellOptions.value = setup.spells.map(({ id, cost, radius, cooldown, actions }) => ({
    id,
    cost,
    summary: { ...summarizeActions(actions), radius, cooldown },
  }));
  publishCombat(world);
}

function selectionOf(world: World, towerId: number | null): SelectionView | null {
  const tower = world.towers.find((candidate) => candidate.id === towerId);
  if (!tower) return null;
  const step = (branch?: Branch) => ({
    cost: upgradeCost(world, tower, branch) ?? 0,
    available: upgradeRefusal(world, { towerId: tower.id, branch }) === undefined,
  });
  const offersBranches = tower.level === 3 && !tower.branch && tower.base.branches;
  const branchView = (branch: Branch) => ({
    branch,
    ...step(branch),
    summary: summarizeTower(previewTower(world, { base: tower.base, level: 3, branch })),
  });
  return {
    towerId: tower.id,
    tower: tower.base.id,
    level: tower.level,
    branch: tower.branch,
    upgrade: tower.level < 3 ? step() : null,
    branches: offersBranches ? (['A', 'B'] as const).map(branchView) : [],
    sellValue: sellValue(world, tower),
    summary: summarizeTower(tower),
  };
}

/** The selected tower, or null once it is gone. */
export function publishSelection(world: World, towerId: number | null): void {
  publishIfChanged(combatView.selection, selectionOf(world, towerId));
}

export function publishScreen(screen: Screen): void {
  flowView.screen.value = screen;
}

/** The Astromancers to choose from, and whether each is playable yet. */
export function publishCharacters(characters: readonly { id: string; unlocked: boolean }[]): void {
  publishIfChanged(flowView.characters, characters);
}

export function publishVolumes(volumes: VolumesView): void {
  const { masterVolume, musicVolume, sfxVolume } = volumes;
  publishIfChanged(flowView.volumes, { masterVolume, musicVolume, sfxVolume });
}

/** What the player keeps from Night to Night, as the hub shows it (GDD §10). */
export function publishProfile(profile: { stardust: number; nightsWon: number }): void {
  flowView.stardust.value = profile.stardust;
}

/** The Mechanism's talents: learnt, within reach, or out of it (GDD §10). */
export function publishMechanism(profile: Profile): void {
  const talents = TALENTS.map((talent) => ({
    id: talent.id,
    branch: talent.branch,
    cost: talent.cost,
    learnt: profile.talents.includes(talent.id),
    available: canLearn(profile, talent),
  }));
  publishIfChanged(flowView.talents, talents);
}

const LOOT_KINDS = [
  ['towers', 'tower'],
  ['spells', 'spell'],
  ['relics', 'relic'],
] as const;

/** What the milestones just reached added to the reliquaries (GDD §10), named by kind. */
export function publishUnlocked(ids: readonly string[]): void {
  const items = ids.flatMap((id) =>
    LOOT_KINDS.flatMap(([table, kind]) => (id in RUN_SETUP.loot[table] ? [{ kind, id }] : [])),
  );
  publishIfChanged(runView.unlocked, items);
}

/** The Stardust the Night just brought (GDD §10). */
export function publishStardust(stardust: number): void {
  runView.stardust.value = stardust;
}

/** Whether a saved Night waits on the title screen. */
export function publishCanContinue(canContinue: boolean): void {
  flowView.canContinue.value = canContinue;
}

export function publishRun(run: RunState): void {
  runView.coreHp.value = run.coreHp;
  runView.coreMax.value = run.setup.coreHp;
  runView.starshards.value = run.starshards;
  runView.corruption.value = run.corruption;
  runView.act.value = run.act + 1;
  runView.outcome.value = run.outcome;
  runView.reliquaries.value = run.reliquaries.length;
  runView.fortune.value = usesFortune(run) ? run.fortune : null;
  publishIfChanged(runView.curses, [...run.grimoire.curses]);
  publishIfChanged(runView.sigil, sigilOf(run));
  runView.corruptionTier.value = corruptionTier(run);
  publishIfChanged(
    runView.corruptionTiers,
    run.setup.corruption.map((tier) => tier.at),
  );
}

/** The star being visited (GDD §5.1), with what each choice costs and gives; null closes it. */
export function publishVisit(visit: { run: RunState; star: Star } | null): void {
  if (!visit) {
    runView.visit.value = null;
    return;
  }
  const { run, star } = visit;
  const choices = choicesAt(run, star).map((choice) => ({
    id: choice.id,
    cost: choice.cost ?? 0,
    effects: choice.effects,
    taken: run.taken.includes(choice.id),
    available: canTake(run, choice),
  }));
  runView.visit.value = { kind: star.kind, event: eventAt(run, star)?.id ?? null, choices };
}

/** The first waiting reliquary, as the ritual shows it; null closes the ritual. */
export function publishRitual(run: RunState | null): void {
  const reliquary = run?.reliquaries[0];
  if (!run || !reliquary) {
    runView.ritual.value = null;
    return;
  }
  const offers = reliquary.offers.map((offer) => ({
    ...offer,
    outcome: outcomeOf(run, offer),
    rank: Math.min(3, (run.grimoire.towers[offer.id] ?? 0) + 1),
  }));
  const { reroll } = run.setup.fortune;
  runView.ritual.value = {
    reroll: usesFortune(run) ? { cost: reroll, affordable: canReroll(run) } : null,
    rarity: reliquary.rarity,
    seals: sealsOf(reliquary.rarity),
    duplicateStarshards: run.setup.reliquaries.duplicateStarshards,
    offers,
  };
}

export function publishSpoils(spoils: Spoils | null): void {
  runView.spoils.value = spoils;
}

export function publishOmen(omen: OmenView | null): void {
  publishIfChanged(runView.omen, omen && { ...omen, families: [...omen.families] });
}

export function publishAim(aim: Aim | null): void {
  combatView.aim.value = aim;
}

let toastSerial = 0;

/** Refused commands become a toast (GDD §14.8). */
export function publishFx(world: World): void {
  for (const event of world.fx) {
    if (event.type === 'dice') combatView.roll.value = event.faces;
    if (event.type !== 'commandRejected' || !isMessageKey(event.reason)) continue;
    toastSerial += 1;
    combatView.toast.value = { key: event.reason, serial: toastSerial };
  }
}
