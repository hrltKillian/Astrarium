import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions } from '../store';
import { HubVoices } from './HubVoices';
import styles from './screens.module.css';

/**
 * The Astrarium (GDD §10): its people, and its stations around the clock. The Observatory
 * begins a Night or resumes the saved one; the Mechanism and the Archives open their screens.
 */
export function HubScreen({ actions }: { actions: UiActions }) {
  return (
    <div class={`interactive ${styles.hub}`}>
      <header class={styles.hubHeader}>
        <h2 class={styles.omenTitle}>{t('hub.title')}</h2>
        <span class={hud.gold}>{t('hub.stardust', { stardust: flowView.stardust.value })}</span>
      </header>
      <HubVoices actions={actions} />
      <nav class={styles.stations}>
        <section class={`${hud.panel} ${styles.station}`}>
          <h3 class={styles.omenTitle}>{t('hub.observatory')}</h3>
          {flowView.canContinue.value && (
            <button
              type="button"
              class={`interactive ${hud.button}`}
              onClick={actions.continueNight}
            >
              {t('title.continue')}
            </button>
          )}
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.beginNight}>
            {t('title.begin')}
          </button>
        </section>
        <section class={`${hud.panel} ${styles.station}`}>
          <h3 class={styles.omenTitle}>{t('hub.mechanism')}</h3>
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.openMechanism}>
            {t('hub.mechanism')}
          </button>
        </section>
        <section class={`${hud.panel} ${styles.station}`}>
          <h3 class={styles.omenTitle}>{t('hub.archives')}</h3>
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.openArchives}>
            {t('hub.archives')}
          </button>
        </section>
        <section class={`${hud.panel} ${styles.station}`}>
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.openOptions}>
            {t('title.options')}
          </button>
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.backToTitle}>
            {t('hub.leave')}
          </button>
        </section>
      </nav>
    </div>
  );
}
