import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions } from '../store';
import choices from './choices.module.css';
import { Quote } from './HubVoices';
import styles from './screens.module.css';

/** The Archives (GDD §10): what the Astrarium's people told, oldest first. */
export function ArchivesScreen({ actions }: { actions: UiActions }) {
  const told = flowView.archives.value;
  return (
    <div class={`interactive ${choices.overlay}`}>
      <h2 class={styles.omenTitle}>{t('archives.title')}</h2>
      <div class={`${hud.panel} ${styles.archives}`}>
        {told.length === 0 && <p class={choices.hint}>{t('archives.empty')}</p>}
        {told.map((speech) => (
          <Quote key={speech.line} speech={speech} />
        ))}
      </div>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('archives.back')}
      </button>
    </div>
  );
}
