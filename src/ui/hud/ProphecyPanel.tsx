import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import { combatView } from '../store';
import { RichText } from './RichText';
import styles from './hud.module.css';

/** Aléa's prophecy of the wave (GDD §7.2): its goal, how far it is, what it pays. */
const STATE_TEXT = { fulfilled: 'hud.prophecyFulfilled', failed: 'hud.prophecyFailed' } as const;

export function ProphecyPanel() {
  const prophecy = combatView.prophecy.value;
  if (!prophecy) return null;
  const { id, count, progress, state, glimmer, fortune } = prophecy;
  return (
    <section class={styles.prophecy} data-state={state}>
      <span class={styles.tooltipTitle}>
        {t('hud.prophecy', { name: t(nameKey('prophecy', id)) })}
      </span>
      <RichText text={t(descriptionKey('prophecy', id), { count })} />
      {state === 'open' ? (
        count > 0 && <span>{t('hud.prophecyProgress', { progress, count })}</span>
      ) : (
        <span class={styles.gold}>{t(STATE_TEXT[state])}</span>
      )}
      <span class={styles.gold}>{t('hud.prophecyReward', { glimmer, fortune })}</span>
    </section>
  );
}
