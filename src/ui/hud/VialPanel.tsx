import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import { RichText } from './RichText';
import { Tooltip } from './Tooltip';
import styles from './hud.module.css';

/** The vials carried (GDD §8): one button each, used at once on every Hollow. */
export function VialPanel({ actions }: { actions: UiActions }) {
  const vials = combatView.vials.value;
  if (vials.length === 0) return null;
  return (
    <section>
      <span class={styles.tooltipTitle}>{t('hud.vials')}</span>
      {vials.map((id, slot) => (
        <Tooltip
          key={`${id}-${String(slot)}`}
          side="left"
          content={<RichText text={t(descriptionKey('vial', id))} />}
        >
          <button
            type="button"
            class={`interactive ${styles.button} ${styles.option}`}
            onClick={() => {
              actions.useVial(slot);
            }}
          >
            {t(nameKey('vial', id))}
          </button>
        </Tooltip>
      ))}
    </section>
  );
}
