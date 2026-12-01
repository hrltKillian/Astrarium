import { t } from '@/i18n/i18n';
import { loopView } from '../store';
import styles from './hud.module.css';

export function LoopIndicator() {
  const label = loopView.paused.value
    ? t('hud.paused')
    : t('hud.speed', { speed: loopView.speed.value });
  return <span class={styles.loop}>{label}</span>;
}
