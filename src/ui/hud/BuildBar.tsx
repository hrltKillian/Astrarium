import { nameKey, t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import { AimButton } from './AimButton';
import styles from './hud.module.css';

/** The towers that can be built (GDD §13). */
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
        />
      ))}
    </nav>
  );
}
