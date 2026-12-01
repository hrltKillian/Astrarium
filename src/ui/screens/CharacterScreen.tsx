import { descriptionKey, nameKey, t, contentKey } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type UiActions } from '../store';
import choices from './choices.module.css';
import styles from './screens.module.css';

/**
 * The choice of the Astromancer of a new Night (GDD §7, §14.8): one card each, the locked ones
 * saying how they unlock.
 */
export function CharacterScreen({ actions }: { actions: UiActions }) {
  return (
    <div class={`interactive ${choices.overlay}`}>
      <h2 class={styles.omenTitle}>{t('characters.choose')}</h2>
      <div class={choices.cards}>
        {flowView.characters.value.map(({ id, unlocked }) => (
          <button
            key={id}
            type="button"
            class={`interactive ${hud.panel} ${choices.card}`}
            disabled={!unlocked}
            onClick={() => {
              actions.chooseCharacter(id);
            }}
          >
            <span class={choices.cardTitle}>{t(nameKey('character', id))}</span>
            <span class={choices.hint}>{t(contentKey(`character.${id}.title`))}</span>
            <span>{unlocked ? t(descriptionKey('character', id)) : t('characters.locked')}</span>
          </button>
        ))}
      </div>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.backToTitle}>
        {t('characters.back')}
      </button>
    </div>
  );
}
