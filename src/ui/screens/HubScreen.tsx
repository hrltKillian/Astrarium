import type { ComponentChildren } from 'preact';
import { t, type MessageKey } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions } from '../store';
import { HubVoices } from './HubVoices';
import styles from './screens.module.css';

/**
 * The Astrarium (GDD §10): its people, and its stations around the clock. The Observatory
 * begins a Night or resumes the saved one; the Mechanism, the Atlas and the Archives open
 * their screens.
 */
const ROOMS: readonly (readonly [MessageKey, 'openMechanism' | 'openAtlas' | 'openArchives'])[] = [
  ['hub.mechanism', 'openMechanism'],
  ['hub.atlas', 'openAtlas'],
  ['hub.archives', 'openArchives'],
];

function Station({ title, children }: { title?: string; children: ComponentChildren }) {
  return (
    <section class={`${hud.panel} ${styles.station}`}>
      {title && <h3 class={styles.omenTitle}>{title}</h3>}
      {children}
    </section>
  );
}

function StationButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" class={`interactive ${hud.button}`} onClick={onClick}>
      {label}
    </button>
  );
}

export function HubScreen({ actions }: { actions: UiActions }) {
  return (
    <div class={`interactive ${styles.hub}`}>
      <header class={styles.hubHeader}>
        <h2 class={styles.omenTitle}>{t('hub.title')}</h2>
        <span class={hud.gold}>{t('hub.stardust', { stardust: flowView.stardust.value })}</span>
      </header>
      <HubVoices actions={actions} />
      <nav class={styles.stations}>
        <Station title={t('hub.observatory')}>
          {flowView.canContinue.value && (
            <StationButton label={t('title.continue')} onClick={actions.continueNight} />
          )}
          <StationButton label={t('title.begin')} onClick={actions.beginNight} />
        </Station>
        {ROOMS.map(([name, open]) => (
          <Station key={name} title={t(name)}>
            <StationButton label={t(name)} onClick={actions[open]} />
          </Station>
        ))}
        <Station>
          <StationButton label={t('title.options')} onClick={actions.openOptions} />
          <StationButton label={t('hub.leave')} onClick={actions.backToTitle} />
        </Station>
      </nav>
    </div>
  );
}
