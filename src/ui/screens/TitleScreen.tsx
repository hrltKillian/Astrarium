import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions } from '../store';
import styles from './screens.module.css';

/**
 * The title (GDD §14.8): begin a Night, or resume the saved one (GDD §14.9). Its buttons also
 * unlock the audio, being the first gesture.
 */
export function TitleScreen({ actions }: { actions: UiActions }) {
  return (
    <div class={styles.center}>
      <h1 class={styles.title}>{t('game.title')}</h1>
      <span class={styles.tagline}>{t('title.tagline')}</span>
      {flowView.canContinue.value && (
        <button type="button" class={`interactive ${hud.button}`} onClick={actions.continueNight}>
          {t('title.continue')}
        </button>
      )}
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.beginNight}>
        {t('title.begin')}
      </button>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.openOptions}>
        {t('title.options')}
      </button>
    </div>
  );
}
