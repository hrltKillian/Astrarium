import { contentKey, t } from '@/i18n/i18n';
import type { BloomQuality } from '@/render/combat/lightLayer';
import hud from '../hud/hud.module.css';
import { flowView, type OptionsView, type UiActions } from '../store';
import styles from './screens.module.css';

/**
 * The options (GDD §13): the volumes; how the combat looks (bloom, sparks, flashes, shaking);
 * the ritual's pace (GDD §6).
 */
type Slider = 'masterVolume' | 'musicVolume' | 'sfxVolume' | 'particles';
type Toggle = 'reduceFlashes' | 'screenShake' | 'fastRitual';

const SLIDERS: readonly { option: Slider; least: number }[] = [
  { option: 'masterVolume', least: 0 },
  { option: 'musicVolume', least: 0 },
  { option: 'sfxVolume', least: 0 },
  { option: 'particles', least: 25 },
];
const TOGGLES: readonly Toggle[] = ['reduceFlashes', 'screenShake', 'fastRitual'];
const BLOOMS: readonly BloomQuality[] = ['off', 'low', 'high'];

interface RowProps {
  options: OptionsView;
  actions: UiActions;
}

function Sliders({ options, actions }: RowProps) {
  return SLIDERS.map(({ option, least }) => {
    const percent = Math.round(options[option] * 100);
    return (
      <label key={option} class={styles.option}>
        <span>{t(contentKey(`options.${option}`))}</span>
        <input
          type="range"
          min={least}
          max={100}
          step={5}
          value={percent}
          onInput={(event) => {
            actions.setOption(option, Number(event.currentTarget.value) / 100);
          }}
        />
        <span class={hud.gold}>{t('options.percent', { value: percent })}</span>
      </label>
    );
  });
}

function Bloom({ options, actions }: RowProps) {
  return (
    <div class={styles.option}>
      <span>{t('options.bloom')}</span>
      <span class={styles.choices}>
        {BLOOMS.map((quality) => (
          <button
            key={quality}
            type="button"
            class={`interactive ${hud.button}`}
            disabled={options.bloom === quality}
            onClick={() => {
              actions.setOption('bloom', quality);
            }}
          >
            {t(contentKey(`options.bloom.${quality}`))}
          </button>
        ))}
      </span>
    </div>
  );
}

function Toggles({ options, actions }: RowProps) {
  return TOGGLES.map((option) => (
    <label key={option} class={styles.option}>
      <span>{t(contentKey(`options.${option}`))}</span>
      <input
        type="checkbox"
        checked={options[option]}
        onChange={(event) => {
          actions.setOption(option, event.currentTarget.checked);
        }}
      />
    </label>
  ));
}

export function OptionsScreen({ actions }: { actions: UiActions }) {
  const options = flowView.options.value;
  return (
    <div class={`interactive ${styles.center}`}>
      <h2 class={styles.omenTitle}>{t('options.title')}</h2>
      {options && (
        <div class={`${hud.panel} ${styles.options}`}>
          <Sliders options={options} actions={actions} />
          <Bloom options={options} actions={actions} />
          <Toggles options={options} actions={actions} />
        </div>
      )}
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('options.back')}
      </button>
    </div>
  );
}
