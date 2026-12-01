import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import type { UiActions } from '../store';
import styles from './screens.module.css';

/**
 * The title (GDD §14.8): its one button enters the Astrarium, and also unlocks the audio,
 * being the first gesture.
 */
export function TitleScreen({ actions }: { actions: UiActions }) {
  return (
    <div class={styles.center}>
      <h1 class={styles.title}>{t('game.title')}</h1>
      <span class={styles.tagline}>{t('title.tagline')}</span>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('title.enter')}
      </button>
    </div>
  );
}
