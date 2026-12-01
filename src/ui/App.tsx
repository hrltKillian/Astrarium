import { BuildBar } from './hud/BuildBar';
import styles from './hud/hud.module.css';
import { OutcomeOverlay } from './hud/OutcomeOverlay';
import { SelectionPanel } from './hud/SelectionPanel';
import { SpellPanel } from './hud/SpellPanel';
import { Toast } from './hud/Toast';
import { TopBar } from './hud/TopBar';
import type { UiActions } from './store';

export function App({ actions }: { actions: UiActions }) {
  return (
    <>
      <TopBar actions={actions} />
      <BuildBar actions={actions} />
      <aside class={`${styles.panel} ${styles.rightPanel}`}>
        <SpellPanel actions={actions} />
        <SelectionPanel actions={actions} />
      </aside>
      <Toast />
      <OutcomeOverlay actions={actions} />
    </>
  );
}
