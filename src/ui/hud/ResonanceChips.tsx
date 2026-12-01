import { nameKey, t } from '@/i18n/i18n';
import { combatView } from '../store';
import styles from './hud.module.css';

/** Each school on the map, in its colour: its towers and the next resonance tier (GDD §4.5). */
export function ResonanceChips() {
  return (
    <span class={styles.resonances}>
      {combatView.resonances.value.map(({ school, count, next }) => (
        <span
          key={school}
          class={styles.resonance}
          style={{ color: `var(--school-${school})` }}
          data-full={count >= next}
        >
          {t('hud.resonance', { school: t(nameKey('school', school)), count, next })}
        </span>
      ))}
    </span>
  );
}
