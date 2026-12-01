import { describe, expect, it } from 'vitest';
import { createRng } from '@/core/rng';
import { defineAct } from './definitions';
import { generateConstellation, starById, type Constellation } from './constellation';

const ACT = defineAct({
  id: 'test',
  rows: 7,
  width: [2, 3],
  kinds: [
    { kind: 'combat', weight: 5 },
    { kind: 'elite', weight: 2, fromRow: 2 },
    { kind: 'omen', weight: 2 },
  ],
  restKinds: ['altar', 'merchant'],
  influences: ['ley_line', 'nebula'],
  families: ['prowler', 'ink_crow', 'colossus'],
});

const maps = Array.from({ length: 40 }, (_, seed) => generateConstellation(ACT, createRng(seed)));

function reachableFrom(map: Constellation, starts: readonly string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...starts];
  for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...(starById(map, id)?.next ?? []));
  }
  return seen;
}

describe('constellations', () => {
  it('start with combats and end with a lone boss, after a row of rest', () => {
    for (const map of maps) {
      const row = (index: number) => map.stars.filter((star) => star.row === index);
      expect(row(0).every((star) => star.kind === 'combat')).toBe(true);
      expect(row(6).map((star) => star.kind)).toEqual(['boss']);
      expect(row(5).every((star) => ['altar', 'merchant'].includes(star.kind))).toBe(true);
      expect(map.stars.filter((star) => star.kind === 'elite' && star.row < 2)).toEqual([]);
    }
  });

  it('reach every star from the first row, and the boss from every star', () => {
    for (const map of maps) {
      const firstRow = map.stars.filter((star) => star.row === 0).map((star) => star.id);
      expect(reachableFrom(map, firstRow).size).toBe(map.stars.length);
      const boss = map.stars.find((star) => star.kind === 'boss');
      for (const star of map.stars)
        expect(reachableFrom(map, [star.id]).has(boss?.id ?? '')).toBe(true);
    }
  });

  it('never cross their links, and hold about fifteen stars', () => {
    for (const map of maps) {
      expect(map.stars.length).toBeGreaterThanOrEqual(12);
      expect(map.stars.length).toBeLessThanOrEqual(19);
      for (const star of map.stars) {
        const targets = star.next.map((id) => starById(map, id)?.x ?? 0);
        const later = map.stars.filter((other) => other.row === star.row && other.x > star.x);
        for (const other of later) {
          const otherTargets = other.next.map((id) => starById(map, id)?.x ?? 0);
          expect(Math.max(...targets)).toBeLessThanOrEqual(Math.min(...otherTargets));
        }
      }
    }
  });

  it('are the same for the same seed', () => {
    expect(generateConstellation(ACT, createRng(7))).toEqual(
      generateConstellation(ACT, createRng(7)),
    );
  });
});
