import { t } from '@/i18n/i18n';
import { combatView, type UiActions } from '../store';
import styles from './hud.module.css';
import { LoopIndicator } from './LoopIndicator';
import { ResonanceChips } from './ResonanceChips';

/** Star Core, Glimmer, wave and countdown, with the early call (GDD §4.2, §4.3, §13). */
function WaveCall({ seconds, onCall }: { seconds: number; onCall: () => void }) {
  return (
    <>
      <span>{t('hud.nextWave', { seconds })}</span>
      <button type="button" class={`interactive ${styles.button}`} onClick={onCall}>
        {t('hud.callWave')}
      </button>
    </>
  );
}

export function TopBar({ actions }: { actions: UiActions }) {
  const countdown = combatView.countdown.value;
  return (
    <header class={`${styles.panel} ${styles.topBar}`}>
      <span>{t('hud.core', { hp: combatView.coreHp.value, max: combatView.coreMax.value })}</span>
      <span class={styles.gold}>{t('hud.glimmer', { glimmer: combatView.glimmer.value })}</span>
      <span>
        {t('hud.wave', { wave: combatView.wave.value, total: combatView.waveCount.value })}
      </span>
      {countdown !== null && <WaveCall seconds={countdown} onCall={actions.callWave} />}
      <ResonanceChips />
      <LoopIndicator />
    </header>
  );
}
