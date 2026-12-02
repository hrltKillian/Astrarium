import { contentKey, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type SpeechView, type UiActions } from '../store';
import styles from './screens.module.css';

/** A line of the hub's people, with who says it (GDD §2.3). */
export function Quote({ speech }: { speech: SpeechView }) {
  return (
    <blockquote class={styles.quote}>
      <cite class={hud.gold}>{t(nameKey('speaker', speech.speaker))}</cite>
      <p>{t(contentKey(`dialogue.${speech.line}`))}</p>
    </blockquote>
  );
}

/**
 * The Astrarium's people (GDD §2.3): one may be spoken to at a time; a mark shows who has
 * something new to say.
 */
export function HubVoices({ actions }: { actions: UiActions }) {
  const speech = flowView.speech.value;
  return (
    <div class={styles.voices}>
      <section class={`${hud.panel} ${styles.station}`}>
        {flowView.voices.value.map(({ speaker, news }) => (
          <button
            key={speaker}
            type="button"
            class={`interactive ${hud.button}`}
            onClick={() => {
              actions.speak(speaker);
            }}
          >
            {t(nameKey('speaker', speaker))}
            {news && <span class={styles.news}>{t('hub.news')}</span>}
          </button>
        ))}
      </section>
      {speech && (
        <section class={`${hud.panel} ${styles.speech}`}>
          <Quote speech={speech} />
        </section>
      )}
    </div>
  );
}
