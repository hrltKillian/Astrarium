import type { Grimoire } from '@/run/definitions';
import type { Profile } from './profile';

/**
 * The Atlas (GDD §10): its entries open the first time their tower, spell, relic or enemy is
 * met, and stay open from Night to Night.
 */
export type AtlasKind = 'tower' | 'spell' | 'relic' | 'enemy';

export function entryOf(kind: AtlasKind, id: string): string {
  return `${kind}:${id}`;
}

export function isDiscovered(profile: Profile, kind: AtlasKind, id: string): boolean {
  return profile.atlas.includes(entryOf(kind, id));
}

/** What a combat showed: the enemies that came, and what the Grimoire carried. */
export function sightings(met: readonly string[], grimoire: Grimoire): string[] {
  return [
    ...Object.keys(grimoire.towers).map((id) => entryOf('tower', id)),
    ...grimoire.spells.map((id) => entryOf('spell', id)),
    ...grimoire.relics.map((id) => entryOf('relic', id)),
    ...met.map((id) => entryOf('enemy', id)),
  ];
}

/** Opens the entries not open yet, keeping the order they were met in. */
export function discover(profile: Profile, entries: readonly string[]): Profile {
  const fresh = [...new Set(entries)].filter((entry) => !profile.atlas.includes(entry));
  return fresh.length === 0 ? profile : { ...profile, atlas: [...profile.atlas, ...fresh] };
}
