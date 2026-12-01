/** Single list of player actions; bindings use physical keys (`KeyboardEvent.code`) so AZERTY and QWERTY both work. */
export const ACTIONS = ['togglePause', 'speed1', 'speed2', 'speed3', 'cancel'] as const;
export type Action = (typeof ACTIONS)[number];
export type Bindings = Readonly<Record<Action, readonly string[]>>;

export const DEFAULT_BINDINGS: Bindings = {
  togglePause: ['Space'],
  speed1: ['Digit1', 'Numpad1'],
  speed2: ['Digit2', 'Numpad2'],
  speed3: ['Digit3', 'Numpad3'],
  cancel: ['Escape'],
};

export function resolveAction(bindings: Bindings, code: string): Action | undefined {
  return ACTIONS.find((action) => bindings[action].includes(code));
}

/** Makes `code` the only key of `action` and removes it from every other action, so keys never conflict. */
export function rebind(bindings: Bindings, action: Action, code: string): Bindings {
  const next = {} as Record<Action, readonly string[]>;
  for (const other of ACTIONS) {
    next[other] = bindings[other].filter((existing) => existing !== code);
  }
  next[action] = [code];
  return next;
}
