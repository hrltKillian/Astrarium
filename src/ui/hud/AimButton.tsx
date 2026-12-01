import type { ComponentChildren } from 'preact';
import { combatView, type Aim, type UiActions } from '../store';
import styles from './hud.module.css';
import { Tooltip } from './Tooltip';

interface AimButtonProps {
  /** What the button aims: a tower to build or a spell to cast. */
  aim: Aim;
  label: string;
  /** Cost, or time left before it is ready. */
  detail: string;
  /** Dimmed when it cannot be afforded or is not ready; the simulation still has the last word. */
  unavailable: boolean;
  actions: UiActions;
  /** What it does, with live values, shown on hover. */
  tooltip: ComponentChildren;
  tooltipSide: 'above' | 'left';
}

/** A choice of the build bar or the spell panel; choosing it again puts it down (GDD §13). */
export function AimButton(props: AimButtonProps) {
  const { aim, actions } = props;
  const current = combatView.aim.value;
  const pressed = current?.kind === aim.kind && current.id === aim.id;
  return (
    <Tooltip content={props.tooltip} side={props.tooltipSide}>
      <button
        type="button"
        class={`interactive ${styles.button} ${styles.option}`}
        aria-pressed={pressed}
        data-unavailable={props.unavailable}
        onClick={() => {
          actions.aim(pressed ? null : aim);
        }}
      >
        <span>{props.label}</span>
        <span class={styles.gold}>{props.detail}</span>
      </button>
    </Tooltip>
  );
}
