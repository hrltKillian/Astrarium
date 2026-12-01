import { contentKey, descriptionKey, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { runView, type UiActions } from '../store';
import { Ritual } from './Ritual';
import { RunStatus } from './RunStatus';
import { Unlocked } from './Unlocked';
import { Visit } from './Visit';
import styles from './screens.module.css';

/** The omen of the star under the pointer (GDD §5.2): its kind, House, influence and Hollow. */
function Omen() {
  const omen = runView.omen.value;
  if (!omen) return <span class={styles.muted}>{t('map.hint')}</span>;
  const enemies = omen.families.map((id) => t(nameKey('enemy', id))).join(', ');
  return (
    <>
      <h2 class={styles.omenTitle}>{t(nameKey('star', omen.kind))}</h2>
      {omen.fogged && <span class={styles.muted}>{t('map.fogged')}</span>}
      {omen.house && <span>{t('map.house', { house: t(nameKey('house', omen.house)) })}</span>}
      {omen.influence && (
        <>
          <span>{t('map.influence', { influence: t(nameKey('influence', omen.influence)) })}</span>
          <span class={styles.muted}>{t(descriptionKey('influence', omen.influence))}</span>
        </>
      )}
      {enemies && <span>{t('map.enemies', { enemies })}</span>}
      {!omen.reachable && <span class={styles.muted}>{t('map.outOfReach')}</span>}
    </>
  );
}

/** What the last won star gave. */
function SpoilsLine() {
  const spoils = runView.spoils.value;
  if (!spoils) return null;
  const { starshards, corruption, reliquary } = spoils;
  return (
    <section class={styles.spoils}>
      <span class={hud.gold}>{t('map.spoils', { starshards })}</span>
      {corruption > 0 && <span>{t('map.spoilsCorruption', { corruption })}</span>}
      {reliquary && (
        <span>
          {t('map.spoilsReliquary', { rarity: t(contentKey(`rarity.${reliquary}.name`)) })}
        </span>
      )}
    </section>
  );
}

export function MapScreen({ actions }: { actions: UiActions }) {
  const count = runView.reliquaries.value;
  const ritual = runView.ritual.value;
  const visit = runView.visit.value;
  return (
    <>
      <RunStatus />
      <aside class={`${hud.panel} ${styles.omen}`}>
        <SpoilsLine />
        <Unlocked />
        {count > 0 && !visit && (
          <button type="button" class={`interactive ${hud.button}`} onClick={actions.unseal}>
            {t('ritual.unseal', { count })}
          </button>
        )}
        <Omen />
      </aside>
      {visit && <Visit visit={visit} actions={actions} />}
      {ritual && <Ritual ritual={ritual} actions={actions} />}
    </>
  );
}
