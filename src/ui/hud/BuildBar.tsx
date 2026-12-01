import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type BuildOption, type UiActions } from '../store';
import { AimButton } from './AimButton';
import { TowerFacts } from './Facts';
import styles from './hud.module.css';
import { RichText } from './RichText';

/** The towers that can be built (GDD §13), each with what it would do if built now. */
function TowerTooltip({ option }: { option: BuildOption }) {
  return (
    <>
      <span class={styles.tooltipTitle}>{t(nameKey('tower', option.id))}</span>
      <RichText text={t(descriptionKey('tower', option.id))} />
      <TowerFacts summary={option.summary} />
    </>
  );
}

export function BuildBar({ actions }: { actions: UiActions }) {
  const glimmer = combatView.glimmer.value;
  return (
    <nav class={`${styles.panel} ${styles.buildBar}`}>
      {combatView.buildOptions.value.map((option) => (
        <AimButton
          key={option.id}
          aim={{ kind: 'build', id: option.id }}
          label={t(nameKey('tower', option.id))}
          detail={t('hud.cost', { cost: option.cost })}
          unavailable={option.cost > glimmer}
          actions={actions}
          tooltip={<TowerTooltip option={option} />}
          tooltipSide="above"
        />
      ))}
    </nav>
  );
}
