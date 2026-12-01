import { branchKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import styles from './hud.module.css';

/** The tower chosen on the map: its stage, its next step or its two branches, and its sale. */
export function SelectionPanel({ actions }: { actions: UiActions }) {
  const selection = combatView.selection.value;
  if (!selection) return null;
  const { tower, branch, upgrade } = selection;
  const stage = branch ? t(branchKey(tower, branch)) : t('hud.level', { level: selection.level });
  return (
    <section class={styles.selection}>
      <h3 class={styles.selectionTitle}>{t(nameKey('tower', tower))}</h3>
      <span>{stage}</span>
      {upgrade && (
        <button
          type="button"
          class={`interactive ${styles.button}`}
          data-unavailable={!upgrade.available}
          onClick={() => {
            actions.upgrade();
          }}
        >
          {t('hud.upgrade', { cost: upgrade.cost })}
        </button>
      )}
      {selection.branches.map((option) => (
        <button
          key={option.branch}
          type="button"
          class={`interactive ${styles.button} ${styles.option}`}
          data-unavailable={!option.available}
          onClick={() => {
            actions.upgrade(option.branch);
          }}
        >
          <span>{t(branchKey(tower, option.branch))}</span>
          <span class={styles.gold}>{t('hud.cost', { cost: option.cost })}</span>
        </button>
      ))}
      <button
        type="button"
        class={`interactive ${styles.button}`}
        onClick={() => {
          actions.sell();
        }}
      >
        {t('hud.sell', { value: selection.sellValue })}
      </button>
    </section>
  );
}
