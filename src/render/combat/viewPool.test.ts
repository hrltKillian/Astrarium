import { describe, expect, it } from 'vitest';
import { createViewPool } from './viewPool';

describe('viewPool', () => {
  it('creates, updates and destroys views to match the entities', () => {
    const log: string[] = [];
    const pool = createViewPool<{ id: number }, { id: number }, null>({
      create: (entity) => (log.push(`create ${entity.id}`), { id: entity.id }),
      update: (view) => log.push(`update ${view.id}`),
      destroy: (view) => log.push(`destroy ${view.id}`),
    });
    pool.sync([{ id: 1 }, { id: 2 }], null);
    pool.sync([{ id: 2 }], null);
    expect(log).toEqual(['create 1', 'update 1', 'create 2', 'update 2', 'update 2', 'destroy 1']);
    expect(pool.get(1)).toBeUndefined();
    expect(pool.views()).toEqual([{ id: 2 }]);
  });
});
