import { describe, expect, it } from 'vitest';
import { grantReliquary, openReliquary, outcomeOf, sealsOf } from './reliquaries';
import { startRun } from './runState';
import { TEST_RUN_SETUP } from './testSetup';

const fresh = () => startRun(TEST_RUN_SETUP, 9);

describe('reliquaries', () => {
  it('hold more offers the rarer they are, one of their own rarity first', () => {
    const run = fresh();
    expect(grantReliquary(run, 'common').offers).toHaveLength(1);
    expect(grantReliquary(run, 'rare').offers).toHaveLength(2);
    const legendary = grantReliquary(run, 'legendary');
    expect(legendary.offers).toHaveLength(3);
    expect(legendary.offers[0]?.rarity).toBe('legendary');
    expect(new Set(legendary.offers.map((offer) => offer.id)).size).toBe(3);
    expect([sealsOf('common'), sealsOf('legendary')]).toEqual([1, 4]);
  });

  it('lift the next one to Epic after too many below it (pity)', () => {
    const run = fresh();
    const rarities = Array.from({ length: 10 }, () => grantReliquary(run, 'common').rarity);
    expect(rarities.slice(0, 8).every((rarity) => rarity === 'common')).toBe(true);
    expect(rarities[8]).toBe('epic');
    expect(rarities[9]).toBe('common');
  });

  it('pay Starshards for a relic another reliquary already gave', () => {
    const run = fresh();
    run.grimoire = { ...run.grimoire, relics: ['charm'] };
    expect(outcomeOf(run, { kind: 'relic', id: 'charm', rarity: 'rare' })).toBe('starshards');
    expect(outcomeOf(run, { kind: 'relic', id: 'crown', rarity: 'rare' })).toBe('new');
  });

  it('never offer a relic already owned', () => {
    const run = fresh();
    run.grimoire = { ...run.grimoire, relics: ['charm', 'crown'] };
    for (let i = 0; i < 20; i++) {
      const offers = grantReliquary(run, 'legendary').offers;
      expect(offers.some((offer) => offer.kind === 'relic')).toBe(false);
    }
  });

  it('give the chosen offer: a new item, a higher rank, then Starshards', () => {
    const run = fresh();
    run.reliquaries.push({
      rarity: 'common',
      offers: [{ kind: 'tower', id: 'shooter', rarity: 'common' }],
    });
    expect(outcomeOf(run, { kind: 'tower', id: 'shooter', rarity: 'common' })).toBe('rankUp');
    openReliquary(run, 0);
    expect(run.grimoire.towers.shooter).toBe(3);
    const again = { kind: 'tower' as const, id: 'shooter', rarity: 'common' as const };
    expect(outcomeOf(run, again)).toBe('starshards');
    run.reliquaries.push({
      rarity: 'rare',
      offers: [{ kind: 'relic', id: 'charm', rarity: 'rare' }],
    });
    openReliquary(run, 0);
    expect([run.grimoire.relics, run.reliquaries]).toEqual([['charm'], []]);
  });
});
