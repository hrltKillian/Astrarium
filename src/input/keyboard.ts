import { resolveAction, type Action, type Bindings } from './bindings';

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

/**
 * Turns key presses into actions. Bound keys never reach the page,
 * which also stops Space from scrolling the itch.io page around the game.
 * Returns a function that removes the listener.
 */
export function listenToActions(
  getBindings: () => Bindings,
  onAction: (action: Action) => void,
): () => void {
  const handleKeyDown = (event: KeyboardEvent): void => {
    // Browser shortcuts (Ctrl/Cmd+S, +R, +F…) stay the browser's: they never sell or aim.
    const shortcut = event.ctrlKey || event.metaKey || event.altKey;
    if (event.repeat || shortcut || isTyping(event.target)) return;
    const action = resolveAction(getBindings(), event.code);
    if (action === undefined) return;
    event.preventDefault();
    onAction(action);
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}
