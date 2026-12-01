import { nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { runView } from '../store';
import { RunStatus } from './RunStatus';
import styles from './screens.module.css';

/** The omen of the star under the pointer (GDD §5.2): its kind, House, influence and Hollow. */
function Omen() {
  const omen = runView.omen.value;
  if (!omen) return <span class={styles.muted}>{t('map.hint')}</span>;
  const enemies = omen.families.map((id) => t(nameKey('enemy', id))).join(', ');
  return (
    <>
      <h2 class={styles.omenTitle}>{t(nameKey('star', omen.kind))}</h2>
      {omen.house && <span>{t('map.house', { house: t(nameKey('house', omen.house)) })}</span>}
      {omen.influence && (
        <span>{t('map.influence', { influence: t(nameKey('influence', omen.influence)) })}</span>
      )}
      {enemies && <span>{t('map.enemies', { enemies })}</span>}
      {!omen.reachable && <span class={styles.muted}>{t('map.outOfReach')}</span>}
    </>
  );
}

export function MapScreen() {
  return (
    <>
      <RunStatus />
      <aside class={`${hud.panel} ${styles.omen}`}>
        <Omen />
      </aside>
    </>
  );
}
