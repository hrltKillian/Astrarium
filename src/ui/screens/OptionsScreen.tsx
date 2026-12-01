import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions, type VolumesView } from '../store';
import styles from './screens.module.css';

/** The options (GDD §13): the three volumes for now; the rest comes with the polish (P9). */
const VOLUMES: readonly (keyof VolumesView)[] = ['masterVolume', 'musicVolume', 'sfxVolume'];

export function OptionsScreen({ actions }: { actions: UiActions }) {
  const volumes = flowView.volumes.value;
  return (
    <div class={`interactive ${styles.center}`}>
      <h2 class={styles.omenTitle}>{t('options.title')}</h2>
      {VOLUMES.map((volume) => (
        <label key={volume} class={styles.option}>
          <span>{t(`options.${volume}`)}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(volumes[volume] * 100)}
            onInput={(event) => {
              actions.setVolume(volume, Number(event.currentTarget.value) / 100);
            }}
          />
          <span class={hud.gold}>
            {t('options.percent', { value: Math.round(volumes[volume] * 100) })}
          </span>
        </label>
      ))}
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.backToTitle}>
        {t('options.back')}
      </button>
    </div>
  );
}
