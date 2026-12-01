import { describe, expect, it } from 'vitest';
import type { Star } from './constellation';
import type { NodeKind } from './definitions';
import { startRun, type RunState } from './runState';
import { TEST_RUN_SETUP } from './testSetup';
import { choicesAt, eventAt, isVisit, take } from './visits';

const fresh = () => startRun(TEST_RUN_SETUP, 6);

function starOf(kind: NodeKind, id = 's'): Star {
  return { id, row: 1, x: 0, kind, house: null, influence: null, families: [], next: [] };
}

const ids = (run: RunState, star: Star) => choicesAt(run, star).map((choice) => choice.id);

describe('visits', () => {
  it('are the stars that are not fought', () => {
    expect(
      ['crypt', 'altar', 'omen', 'merchant'].every((kind) => isVisit(starOf(kind as NodeKind))),
    ).toBe(true);
    expect(isVisit(starOf('combat'))).toBe(false);
  });

  it('take a choice once, paid in Starshards', () => {
    const run = fresh();
    const omen = starOf('omen');
    expect(eventAt(run, omen)?.id).toBe('well');
    expect(take(run, omen, 'drink')).toBe(false);
    run.starshards = 10;
    expect(take(run, omen, 'drink')).toBe(true);
    expect(run.starshards).toBe(30);
    expect(take(run, omen, 'drink')).toBe(false);
    expect(take(run, omen, 'nothing')).toBe(false);
  });

  it('open the Crypt: a sealed reliquary, or a forbidden one with a curse', () => {
    const run = fresh();
    const crypt = starOf('crypt');
    expect(take(run, crypt, 'forbidden')).toBe(true);
    expect([run.reliquaries.length, run.grimoire.curses.length]).toEqual([1, 1]);
  });

  it('stock the Peddler from the seed and the star, steady after a purchase', () => {
    const run = fresh();
    run.grimoire = { ...run.grimoire, curses: ['hex'] };
    const shop = starOf('merchant');
    const stock = ids(run, shop);
    expect(stock).toEqual(ids(fresh(), shop).concat('cleanse:hex'));
    expect(stock[0]).toBe('reliquary');
    expect(stock.some((id) => id.startsWith('relics:'))).toBe(true);
    expect(stock.some((id) => id.startsWith('spells:'))).toBe(true);
    run.starshards = 500;
    const relic = stock.find((id) => id.startsWith('relics:')) ?? '';
    expect(take(run, shop, relic)).toBe(true);
    expect(take(run, shop, 'cleanse:hex')).toBe(true);
    expect(ids(run, shop)).toEqual(stock.filter((id) => id !== 'cleanse:hex'));
    expect(run.grimoire.curses).toEqual([]);
    expect(run.grimoire.relics).toEqual([relic.slice('relics:'.length)]);
  });
});

describe('the Peddler’s vials', () => {
  it('are sold while a slot is free, and carried by the Night', () => {
    const run = startRun(TEST_RUN_SETUP, 6);
    const shop = {
      id: 'v',
      row: 1,
      x: 0,
      kind: 'merchant' as const,
      house: null,
      influence: null,
      families: [],
      next: [],
    };
    run.starshards = 100;
    expect(take(run, shop, 'vials:tonic')).toBe(true);
    expect(run.vials).toEqual(['tonic']);
    run.vials = ['tonic', 'tonic'];
    run.taken = [];
    expect(choicesAt(run, { ...shop, id: 'w' }).some((choice) => choice.id === 'vials:tonic')).toBe(
      false,
    );
  });
});
