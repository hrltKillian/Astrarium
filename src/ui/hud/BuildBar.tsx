import { nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import styles from './hud.module.css';

/** The towers that can be built; choosing one again puts it down (GDD §13). */
export function BuildBar({ actions }: { actions: UiActions }) {
  const selected = combatView.selected.value;
  const glimmer = combatView.glimmer.value;
  return (
    <nav class={`${styles.panel} ${styles.buildBar}`}>
      {combatView.buildOptions.value.map((option) => (
        <button
          key={option.id}
          type="button"
          class={`interactive ${styles.button} ${styles.buildOption}`}
          aria-pressed={option.id === selected}
          data-unaffordable={option.cost > glimmer}
          onClick={() => {
            actions.select(option.id === selected ? null : option.id);
          }}
        >
          <span>{t(nameKey('tower', option.id))}</span>
          <span class={styles.gold}>{t('hud.cost', { cost: option.cost })}</span>
        </button>
      ))}
    </nav>
  );
}
