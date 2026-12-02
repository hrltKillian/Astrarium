import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import { AimButton } from './AimButton';
import { RichText } from './RichText';
import styles from './hud.module.css';

/** The avatar's ability (GDD §4.7): aimed like a spell, with its key, then cooling down. */
export function AbilityButton({ actions }: { actions: UiActions }) {
  const ability = combatView.ability.value;
  if (!ability) return null;
  const roll = combatView.roll.value;
  const name = t(nameKey('ability', ability.id));
  const ready = ability.cooldown === 0;
  const dice = roll && t('hud.dice', { first: roll[0], second: roll[1] });
  const label = dice ? t('hud.abilityRoll', { name, dice }) : name;
  return (
    <AimButton
      aim={{ kind: 'ability', id: ability.id }}
      label={label}
      detail={ready ? t('hud.abilityKey') : t('hud.cooldown', { seconds: ability.cooldown })}
      unavailable={!ready}
      actions={actions}
      tooltip={
        <>
          <span class={styles.tooltipTitle}>{name}</span>
          <RichText text={t(descriptionKey('ability', ability.id))} />
        </>
      }
      tooltipSide="left"
    />
  );
}
