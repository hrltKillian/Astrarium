import { BuildBar } from './hud/BuildBar';
import { OutcomeOverlay } from './hud/OutcomeOverlay';
import { SpellPanel } from './hud/SpellPanel';
import { Toast } from './hud/Toast';
import { TopBar } from './hud/TopBar';
import type { UiActions } from './store';

export function App({ actions }: { actions: UiActions }) {
  return (
    <>
      <TopBar actions={actions} />
      <BuildBar actions={actions} />
      <SpellPanel actions={actions} />
      <Toast />
      <OutcomeOverlay actions={actions} />
    </>
  );
}
