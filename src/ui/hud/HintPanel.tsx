import { contentKey, nameKey, t } from '@/i18n/i18n';
import { flowView, type UiActions } from '../store';
import styles from './hud.module.css';

/** The Clockmaker's hint (GDD §13: onboarding), over whatever screen it came on. */
export function HintPanel({ actions }: { actions: UiActions }) {
  const moment = flowView.hint.value;
  if (!moment) return null;
  return (
    <aside class={`interactive ${styles.panel} ${styles.hint}`}>
      <cite class={styles.gold}>{t(nameKey('speaker', 'clockmaker'))}</cite>
      <p>{t(contentKey(`hint.${moment}`))}</p>
      <button type="button" class={`interactive ${styles.button}`} onClick={actions.dismissHint}>
        {t('hint.dismiss')}
      </button>
    </aside>
  );
}
