import { describe, expect, it } from 'vitest';
import { CURSES, ENEMIES, RELICS, TOWERS } from './registry';

/** A registry keys its files by id (GDD §14.6): two files with the same id would hide one. */
describe('content registries', () => {
  it('hold one entry per file, so every id is unique', () => {
    const files = {
      towers: import.meta.glob('./towers/*.ts'),
      enemies: import.meta.glob('./enemies/*.ts'),
      relics: import.meta.glob('./relics/*.ts'),
      curses: import.meta.glob('./curses/*.ts'),
    };
    expect(Object.keys(TOWERS)).toHaveLength(Object.keys(files.towers).length);
    expect(Object.keys(ENEMIES)).toHaveLength(Object.keys(files.enemies).length);
    expect(Object.keys(RELICS)).toHaveLength(Object.keys(files.relics).length);
    expect(Object.keys(CURSES)).toHaveLength(Object.keys(files.curses).length);
  });
});
