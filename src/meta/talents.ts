import type { RunSetup } from '@/run/definitions';
import type { Profile } from './profile';

/**
 * The Mechanism (GDD §10): talents bought with Stardust, each a modest bonus laid over the
 * Night's setup before it starts. Four branches; a talent may require the one before it.
 */
export type TalentBranch = 'rampart' | 'arcana' | 'fortune' | 'cartography';

export type TalentEffect =
  | { readonly kind: 'coreHp'; readonly amount: number }
  | { readonly kind: 'startingGlimmer'; readonly share: number }
  | {
      readonly kind: 'mana';
      readonly max?: number;
      readonly start?: number;
      readonly regen?: number;
    }
  | { readonly kind: 'prices'; readonly share: number }
  | { readonly kind: 'pity'; readonly amount: number }
  | { readonly kind: 'starshards'; readonly share: number }
  | { readonly kind: 'omenRange'; readonly amount: number }
  | { readonly kind: 'avatar'; readonly speed?: number; readonly aura?: number };

export interface TalentDef {
  readonly id: string;
  readonly branch: TalentBranch;
  /** Stardust. */
  readonly cost: number;
  readonly requires?: string;
  readonly effect: TalentEffect;
}

export function canLearn(profile: Profile, talent: TalentDef): boolean {
  if (profile.talents.includes(talent.id) || profile.stardust < talent.cost) return false;
  return !talent.requires || profile.talents.includes(talent.requires);
}

export function learn(profile: Profile, talent: TalentDef): Profile {
  if (!canLearn(profile, talent)) return profile;
  return {
    ...profile,
    stardust: profile.stardust - talent.cost,
    talents: [...profile.talents, talent.id],
  };
}

const times = (value: number, share: number) => Math.round(value * (1 + share));

type Patch<K extends TalentEffect['kind']> = (
  setup: RunSetup,
  effect: Extract<TalentEffect, { kind: K }>,
) => RunSetup;

const PATCHES: { readonly [K in TalentEffect['kind']]: Patch<K> } = {
  coreHp: (setup, { amount }) => ({ ...setup, coreHp: setup.coreHp + amount }),
  startingGlimmer: (setup, { share }) => ({
    ...setup,
    glimmer: { ...setup.glimmer, start: times(setup.glimmer.start, share) },
  }),
  mana: (setup, { max = 0, start = 0, regen = 0 }) => {
    const mana = setup.mana ?? { max: 0, start: 0, regen: 0 };
    return {
      ...setup,
      mana: { max: mana.max + max, start: mana.start + start, regen: mana.regen + regen },
    };
  },
  prices: (setup, { share }) => {
    const { prices } = setup;
    const item = Object.fromEntries(
      Object.entries(prices.item).map(([rarity, cost]) => [rarity, times(cost, -share)]),
    );
    return {
      ...setup,
      prices: {
        reliquary: times(prices.reliquary, -share),
        item: item as typeof prices.item,
        cleanse: times(prices.cleanse, -share),
        vial: times(prices.vial, -share),
      },
    };
  },
  pity: (setup, { amount }) => ({
    ...setup,
    reliquaries: { ...setup.reliquaries, pity: setup.reliquaries.pity - amount },
  }),
  starshards: (setup, { share }) => {
    const { rewards } = setup;
    const [least, most] = rewards.combat;
    return {
      ...setup,
      rewards: {
        ...rewards,
        combat: [times(least, share), times(most, share)],
        elite: times(rewards.elite, share),
        boss: times(rewards.boss, share),
        blackStar: times(rewards.blackStar, share),
      },
    };
  },
  omenRange: (setup, { amount }) => ({ ...setup, omenRange: setup.omenRange + amount }),
  avatar: (setup, { speed = 0, aura = 0 }) => ({
    ...setup,
    characters: setup.characters.map((character) => {
      const { avatar } = character;
      const widened = avatar.aura && { ...avatar.aura, radius: avatar.aura.radius + aura };
      return {
        ...character,
        avatar: { ...avatar, speed: avatar.speed * (1 + speed), aura: widened },
      };
    }),
  }),
};

/** The Night's setup with every talent learnt laid over it. */
export function withTalents(
  setup: RunSetup,
  learnt: readonly string[],
  talents: readonly TalentDef[],
): RunSetup {
  return talents
    .filter((talent) => learnt.includes(talent.id))
    .reduce(
      (patched, { effect }) =>
        (PATCHES[effect.kind] as Patch<TalentEffect['kind']>)(patched, effect as never),
      setup,
    );
}
