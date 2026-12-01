/**
 * One view per simulated entity (by id): created when the entity appears, updated every frame,
 * destroyed when it is gone. Shared by towers, creatures and projectiles.
 */
export interface ViewSpec<E extends { id: number }, V, C> {
  create(entity: E, context: C): V;
  update(view: V, entity: E, context: C): void;
  destroy(view: V): void;
}

export interface ViewPool<E extends { id: number }, V, C> {
  get(id: number): V | undefined;
  views(): V[];
  sync(entities: readonly E[], context: C): void;
}

export function createViewPool<E extends { id: number }, V, C>(
  spec: ViewSpec<E, V, C>,
): ViewPool<E, V, C> {
  const views = new Map<number, V>();
  return {
    get: (id) => views.get(id),
    views: () => [...views.values()],
    sync(entities, context) {
      const alive = new Set<number>();
      for (const entity of entities) {
        alive.add(entity.id);
        let view = views.get(entity.id);
        if (!view) {
          view = spec.create(entity, context);
          views.set(entity.id, view);
        }
        spec.update(view, entity, context);
      }
      for (const [id, view] of views) {
        if (alive.has(id)) continue;
        spec.destroy(view);
        views.delete(id);
      }
    },
  };
}
