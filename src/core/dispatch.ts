/**
 * Typed handler tables for tagged unions (`{ type: ... }`), used for simulation commands and for
 * render effects: each handler receives its item already narrowed. Missing handlers are skipped.
 */
export type Handlers<T extends { type: string }, C> = {
  readonly [K in T['type']]?: (item: Extract<T, { type: K }>, context: C) => void;
};

export function dispatch<T extends { type: string }, C>(
  handlers: Handlers<T, C>,
  item: T,
  context: C,
): void {
  // TypeScript cannot correlate a union key with its handler: the mapped type guarantees the match.
  const handler = handlers[item.type as T['type']] as ((item: T, context: C) => void) | undefined;
  handler?.(item, context);
}
