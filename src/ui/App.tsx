import { t } from '@/i18n/i18n';
import styles from './App.module.css';
import { LoopIndicator } from './hud/LoopIndicator';

export function App() {
  return (
    <>
      <h1 class={styles.title}>{t('game.title')}</h1>
      <LoopIndicator />
    </>
  );
}
