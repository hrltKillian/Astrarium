import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import { RichText } from './RichText';
import { Tooltip } from './Tooltip';
import styles from './hud.module.css';

/** The sigil's Rite at the boss (GDD §5.2): one button, usable once, its strength in the tooltip. */
export function RiteButton({ actions }: { actions: UiActions }) {
  const rite = combatView.rite.value;
  if (!rite) return null;
  const name = t(nameKey('rite', rite.id));
  const { damage, stacks, glimmer, mana } = rite;
  return (
    <Tooltip
      side="left"
      content={
        <>
          <span class={styles.tooltipTitle}>{name}</span>
          <RichText text={t(descriptionKey('rite', rite.id), { damage, stacks, glimmer, mana })} />
        </>
      }
    >
      <button
        type="button"
        class={`interactive ${styles.button}`}
        data-unavailable={!rite.ready}
        disabled={!rite.ready}
        onClick={actions.invokeRite}
      >
        {rite.ready ? t('hud.rite', { rite: name, power: rite.power }) : t('hud.riteSpent')}
      </button>
    </Tooltip>
  );
}
