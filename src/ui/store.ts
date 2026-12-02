import { signal } from '@preact/signals';
import type { GameSpeed } from '@/core/fixedLoop';
import type { SchoolId } from '@/core/tokens';
import type { House, NodeKind, Rarity, RunEffect } from '@/run/definitions';
import type { Offer, Outcome } from '@/run/reliquaries';
import type { Spoils } from '@/run/rewards';
import type { ActionsSummary, TowerSummary } from '@/sim/summary';
import type { Volumes } from '@/audio/audioService';
import type { MessageKey } from '@/i18n/i18n';
import type { AtlasKind } from '@/meta/atlas';
import type { SceneLook } from '@/render/combat/combatScene';
import type { Speaker } from '@/meta/dialogues';
import type { HintMoment } from '@/meta/hints';

/** UI-facing snapshot of the game. Only the app layer writes these signals; components only read them. */
export const loopView = {
  paused: signal(false),
  speed: signal<GameSpeed>(1),
};

/** Something the player can choose in the HUD: a tower to build or a spell to cast. */
export interface Option {
  id: string;
  /** Glimmer for a tower, mana for a spell. */
  cost: number;
}

/** A tower to build, with what it would do if built now (GDD §14.9: live values). */
export interface BuildOption extends Option {
  summary: TowerSummary;
}

export interface SpellOption extends Option {
  summary: ActionsSummary & { radius: number; cooldown: number };
}

/** The tower chosen on the map, with what can be done to it (GDD §4.3, §4.4). */
export interface SelectionView {
  towerId: number;
  /** Content id of the tower. */
  tower: string;
  level: number;
  branch: 'A' | 'B' | null;
  /** The next level, while there is one. */
  upgrade: { cost: number; available: boolean } | null;
  /** The two branches, offered at level 3, with what the tower would become. */
  branches: readonly {
    branch: 'A' | 'B';
    cost: number;
    available: boolean;
    summary: TowerSummary;
  }[];
  sellValue: number;
  /** What it does now, every modifier included. */
  summary: TowerSummary;
}

/** What a left click on the map will do (GDD §13). */
export type Aim =
  { kind: 'build'; id: string } | { kind: 'spell'; id: string } | { kind: 'ability'; id: string };

export interface Toast {
  key: MessageKey;
  /** Changes with every toast, so the same message shown twice still restarts its animation. */
  serial: number;
}

/** Primitive values only, so a signal re-renders its readers only when the value really changes. */
export const combatView = {
  coreHp: signal(0),
  coreMax: signal(0),
  glimmer: signal(0),
  /** Waves started so far. */
  wave: signal(0),
  waveCount: signal(0),
  /** Whole seconds before the next wave, or null while a wave is spawning or none is left. */
  countdown: signal<number | null>(null),
  outcome: signal<'playing' | 'victory' | 'defeat'>('playing'),
  mana: signal(0),
  manaMax: signal(0),
  buildOptions: signal<readonly BuildOption[]>([]),
  spellOptions: signal<readonly SpellOption[]>([]),
  /** Whole seconds before each spell is ready again, in slot order. */
  spellCooldowns: signal<readonly number[]>([]),
  aim: signal<Aim | null>(null),
  selection: signal<SelectionView | null>(null),
  /** Schools with towers on the map: how many, and the next resonance tier (GDD §4.5). */
  resonances: signal<readonly { school: SchoolId; count: number; next: number }[]>([]),
  toast: signal<Toast | null>(null),
  /** The avatar's ability (GDD §4.7), and whole seconds before it is ready again. */
  ability: signal<{ id: string; cooldown: number } | null>(null),
  /** The vials carried, by slot (GDD §8). */
  vials: signal<readonly string[]>([]),
  /** The last throw of the Knucklebones (GDD §7.2). */
  roll: signal<readonly [number, number] | null>(null),
  /** Aléa's prophecy of the wave (GDD §7.2). */
  prophecy: signal<ProphecyView | null>(null),
  /** The sigil's Rite at the boss (GDD §5.2), with its scaled strength for the tooltip. */
  rite: signal<RiteView | null>(null),
};

export interface ProphecyView {
  id: string;
  /** What the goal counts; 0 for a goal met by holding out. */
  count: number;
  progress: number;
  state: 'open' | 'fulfilled' | 'failed';
  glimmer: number;
  fortune: number;
}

export interface RiteView {
  id: string;
  power: number;
  ready: boolean;
  damage: number;
  stacks: number;
  glimmer: number;
  mana: number;
}

/** The screens of the game flow (GDD §14.8). */
export type Screen =
  | 'title'
  | 'hub'
  | 'mechanism'
  | 'archives'
  | 'atlas'
  | 'options'
  | 'characters'
  | 'map'
  | 'combat'
  | 'end';

/** An entry of the Atlas (GDD §10); a closed one shows nothing of what it holds. */
export interface AtlasEntryView {
  kind: AtlasKind;
  id: string;
  open: boolean;
  /** Its rarity in the reliquaries, when they hold it. */
  rarity: Rarity | null;
}

/** The loot tables, as the Atlas shows them (GDD §6: they are always open to read). */
export interface LootView {
  rarities: readonly { rarity: Rarity; seals: number; choices: number }[];
  /** The reliquary each kind of fighting star gives, and its chance. */
  sources: readonly {
    star: 'combat' | 'elite' | 'boss' | 'blackStar';
    rarity: Rarity;
    chance: number;
  }[];
  /** Openings below Epic after which the next is Epic at least. */
  pity: number;
  /** Corruption thresholds from which a reliquary may rise one rarity. */
  rises: readonly { at: number; chance: number; divine: boolean }[];
}

/** A line said in the hub (GDD §2.3), named by its id. */
export interface SpeechView {
  speaker: Speaker;
  line: string;
}

/** A talent of the Mechanism, as its screen shows it (GDD §10). */
export interface TalentView {
  id: string;
  branch: string;
  cost: number;
  learnt: boolean;
  available: boolean;
}

/**
 * The options (GDD §13): the volumes, from 0 to 1; how the combat looks; the ritual's pace
 * (GDD §6: a fast ritual).
 */
export type OptionsView = Volumes & SceneLook & { fastRitual: boolean };

/** A star of the constellation under the pointer, with its omen (GDD §5.2). */
export interface OmenView {
  kind: NodeKind;
  house: House | null;
  influence: string | null;
  families: readonly string[];
  reachable: boolean;
  /** Too far ahead to read (GDD §5.2: the fog of the sky): only its kind shows. */
  fogged: boolean;
}

export const flowView = {
  screen: signal<Screen>('title'),
  /** A saved Night can be resumed (GDD §14.9). */
  canContinue: signal(false),
  options: signal<OptionsView | null>(null),
  /** The Stardust the player owns (GDD §10). */
  stardust: signal(0),
  talents: signal<readonly TalentView[]>([]),
  /** The hub's people, and whether each has something new to say (GDD §2.3). */
  voices: signal<readonly { speaker: Speaker; news: boolean }[]>([]),
  /** The Clockmaker's hint on screen (GDD §13: onboarding). */
  hint: signal<HintMoment | null>(null),
  /** The line just said in the hub. */
  speech: signal<SpeechView | null>(null),
  /** The story heard so far, oldest first (GDD §10: the Archives). */
  archives: signal<readonly SpeechView[]>([]),
  atlas: signal<readonly AtlasEntryView[]>([]),
  loot: signal<LootView | null>(null),
  /** The Astromancers of the choice screen (GDD §7). */
  characters: signal<readonly { id: string; unlocked: boolean }[]>([]),
};

/** The Night in progress, as the map and the end screen show it. */
export const runView = {
  coreHp: signal(0),
  coreMax: signal(0),
  starshards: signal(0),
  corruption: signal(0),
  /** Counted from 1. */
  act: signal(1),
  outcome: signal<'playing' | 'victory' | 'defeat'>('playing'),
  omen: signal<OmenView | null>(null),
  /** What the last won star gave, shown on the map until the next star. */
  spoils: signal<Spoils | null>(null),
  /** Reliquaries waiting to be unsealed. */
  reliquaries: signal(0),
  /** The reliquary being unsealed (GDD §6: the ritual), with what each offer would do. */
  ritual: signal<RitualView | null>(null),
  /** The star being visited, when it is not fought (GDD §5.1). */
  visit: signal<VisitView | null>(null),
  /** The Stardust the ended Night brought (GDD §10). */
  stardust: signal(0),
  /** What milestones just added to the reliquaries (GDD §10). */
  unlocked: signal<readonly { kind: 'tower' | 'spell' | 'relic'; id: string }[]>([]),
  /** Aléa's Fortune, or null for an Astromancer without it (GDD §7.2). */
  fortune: signal<number | null>(null),
  /** Curses the Grimoire carries (GDD §8). */
  curses: signal<readonly string[]>([]),
  /** The sigil of the act's path so far (GDD §5.2). */
  sigil: signal<{ rite: string; power: number } | null>(null),
  /** Index of the highest Corruption tier reached, -1 below the first. */
  corruptionTier: signal(-1),
  corruptionTiers: signal<readonly number[]>([]),
};

export interface VisitView {
  kind: NodeKind;
  /** The Omen's story, whose texts tell it and name its choices. */
  event: string | null;
  choices: readonly ChoiceView[];
}

export interface ChoiceView {
  id: string;
  /** In Starshards; 0 when free. */
  cost: number;
  effects: readonly RunEffect[];
  /** Already taken here (an item the Peddler sold). */
  taken: boolean;
  available: boolean;
}

export interface RitualView {
  rarity: Rarity;
  seals: number;
  /** What a duplicate that raises nothing gives. */
  duplicateStarshards: number;
  offers: readonly (Offer & { outcome: Outcome; rank: number })[];
  /** Drawing the reliquary anew with Fortune, when the Astromancer has it (GDD §7.2). */
  reroll: { cost: number; affordable: boolean } | null;
}

/** What the UI may ask of the game; the app layer implements it (GDD §14.8). */
export interface UiActions {
  beginNight: () => void;
  /** Goes to the Astrarium, the hub between Nights. */
  enterHub: () => void;
  openMechanism: () => void;
  learnTalent: (id: string) => void;
  /** One of the hub's people says its line. */
  speak: (speaker: Speaker) => void;
  openArchives: () => void;
  dismissHint: () => void;
  openAtlas: () => void;
  continueNight: () => void;
  openOptions: () => void;
  setOption: <K extends keyof OptionsView>(option: K, value: OptionsView[K]) => void;
  chooseCharacter: (id: string) => void;
  /** Leaves a finished combat: back to the map, or to the end of the Night. */
  leaveCombat: () => void;
  backToTitle: () => void;
  /** Starts the ritual of the first waiting reliquary. */
  unseal: () => void;
  /** Keeps one offer of the reliquary being unsealed. */
  chooseOffer: (index: number) => void;
  rerollReliquary: () => void;
  /** A seal of the ritual breaks (counted from 1), or past the last, the reliquary opens. */
  ritualStep: (step: number, seals: number) => void;
  /** Takes a choice of the star being visited. */
  chooseOption: (id: string) => void;
  leaveVisit: () => void;
  callWave: () => void;
  invokeRite: () => void;
  useVial: (slot: number) => void;
  aim: (aim: Aim | null) => void;
  /** Upgrades the selected tower (naming the branch at level 3). */
  upgrade: (branch?: 'A' | 'B') => void;
  sell: () => void;
}
