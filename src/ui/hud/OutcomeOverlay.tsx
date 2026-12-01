import { t, type MessageKey } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import styles from './hud.module.css';

const TITLES: Readonly<Record<'victory' | 'defeat', MessageKey>> = {
  victory: 'combat.victory',
  defeat: 'combat.defeat',
};

/** End of the combat: the verdict and a way to play again. It blocks the map behind it. */
export function OutcomeOverlay({ actions }: { actions: UiActions }) {
  const outcome = combatView.outcome.value;
  if (outcome === 'playing') return null;
  return (
    <div class={styles.outcome}>
      <div class={`${styles.panel} ${styles.outcomeCard}`}>
        <h2 class={styles.outcomeTitle} data-outcome={outcome}>
          {t(TITLES[outcome])}
        </h2>
        <button type="button" class={styles.button} onClick={actions.leaveCombat}>
          {t('combat.continue')}
        </button>
      </div>
    </div>
  );
}
