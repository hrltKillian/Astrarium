import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import { AimButton } from './AimButton';
import { SpellFacts } from './Facts';
import { RichText } from './RichText';
import styles from './hud.module.css';

/** Mana and the spells of the Grimoire, in slot order (GDD §4.6, §13). */
function ManaGauge() {
  const mana = combatView.mana.value;
  const max = combatView.manaMax.value;
  const fill = max > 0 ? (mana / max) * 100 : 0;
  return (
    <div class={styles.mana}>
      <span>{t('hud.mana', { mana, max })}</span>
      <div class={styles.manaBar}>
        <div class={styles.manaFill} style={{ width: `${String(fill)}%` }} />
      </div>
    </div>
  );
}

/** Past three spells, they sit two by two, so a full Grimoire stays within the panel. */
const ONE_COLUMN = 3;

export function SpellPanel({ actions }: { actions: UiActions }) {
  const mana = combatView.mana.value;
  const cooldowns = combatView.spellCooldowns.value;
  const options = combatView.spellOptions.value;
  return (
    <>
      <ManaGauge />
      <div class={options.length > ONE_COLUMN ? styles.spellGrid : styles.spellList}>
        {options.map((option, slot) => {
          const cooldown = cooldowns[slot] ?? 0;
          const detail =
            cooldown > 0
              ? t('hud.cooldown', { seconds: cooldown })
              : t('hud.manaCost', { cost: option.cost });
          return (
            <AimButton
              key={option.id}
              aim={{ kind: 'spell', id: option.id }}
              label={t(nameKey('spell', option.id))}
              detail={detail}
              unavailable={cooldown > 0 || option.cost > mana}
              actions={actions}
              tooltip={
                <>
                  <span class={styles.tooltipTitle}>{t(nameKey('spell', option.id))}</span>
                  <RichText text={t(descriptionKey('spell', option.id))} />
                  <SpellFacts summary={option.summary} />
                </>
              }
              tooltipSide="left"
            />
          );
        })}
      </div>
    </>
  );
}
