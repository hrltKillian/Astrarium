import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { runView, type UiActions } from '../store';
import styles from './screens.module.css';
import { Unlocked } from './Unlocked';

/** The end of the Night, won or lost (GDD §3). */
export function RunEndScreen({ actions }: { actions: UiActions }) {
  const won = runView.outcome.value === 'victory';
  return (
    <div class={styles.center}>
      <h1 class={styles.title}>{t(won ? 'end.victory' : 'end.defeat')}</h1>
      <span class={hud.gold}>{t('end.stardust', { stardust: runView.stardust.value })}</span>
      <Unlocked />
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('end.back')}
      </button>
    </div>
  );
}
