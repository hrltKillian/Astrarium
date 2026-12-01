/** Single list of player actions; bindings use physical keys (`KeyboardEvent.code`) so AZERTY and QWERTY both work. */
export const ACTIONS = [
  'togglePause',
  'speed1',
  'speed2',
  'speed3',
  'cancel',
  'spell1',
  'spell2',
  'spell3',
  'spell4',
  'ability',
  'upgrade',
  'sell',
] as const;
export type Action = (typeof ACTIONS)[number];
export type Bindings = Readonly<Record<Action, readonly string[]>>;

export const DEFAULT_BINDINGS: Bindings = {
  togglePause: ['Space'],
  speed1: ['Digit1', 'Numpad1'],
  speed2: ['Digit2', 'Numpad2'],
  speed3: ['Digit3', 'Numpad3'],
  cancel: ['Escape'],
  // Q W E R on QWERTY, A Z E R on AZERTY: the same physical keys (GDD §4.6).
  spell1: ['KeyQ'],
  spell2: ['KeyW'],
  spell3: ['KeyE'],
  spell4: ['KeyR'],
  ability: ['KeyF'],
  upgrade: ['KeyU'],
  sell: ['KeyS'],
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
