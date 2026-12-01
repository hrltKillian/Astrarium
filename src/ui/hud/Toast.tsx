import { t } from '@/i18n/i18n';
import { combatView } from '../store';
import styles from './hud.module.css';

/** Why the last command was refused; it fades out on its own (CSS animation). */
export function Toast() {
  const toast = combatView.toast.value;
  if (!toast) return null;
  return (
    <div key={toast.serial} role="status" class={`${styles.panel} ${styles.toast}`}>
      {t(toast.key)}
    </div>
  );
}
