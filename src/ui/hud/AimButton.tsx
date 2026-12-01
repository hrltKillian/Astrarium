import { combatView, type Aim, type UiActions } from '../store';
import styles from './hud.module.css';

interface AimButtonProps {
  /** What the button aims: a tower to build or a spell to cast. */
  aim: Aim;
  label: string;
  /** Cost, or time left before it is ready. */
  detail: string;
  /** Dimmed when it cannot be afforded or is not ready; the simulation still has the last word. */
  unavailable: boolean;
  actions: UiActions;
}

/** A choice of the build bar or the spell panel; choosing it again puts it down (GDD §13). */
export function AimButton({ aim, label, detail, unavailable, actions }: AimButtonProps) {
  const current = combatView.aim.value;
  const pressed = current?.kind === aim.kind && current.id === aim.id;
  return (
    <button
      type="button"
      class={`interactive ${styles.button} ${styles.option}`}
      aria-pressed={pressed}
      data-unavailable={unavailable}
      onClick={() => {
        actions.aim(pressed ? null : aim);
      }}
    >
      <span>{label}</span>
      <span class={styles.gold}>{detail}</span>
    </button>
  );
}
