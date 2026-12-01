import { contentKey, descriptionKey, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { RichText } from '../hud/RichText';
import { Tooltip } from '../hud/Tooltip';
import { runView } from '../store';
import styles from './screens.module.css';

/** The curses the Grimoire carries (GDD §8), each telling what it does when hovered. */
function Curses() {
  return (
    <>
      {runView.curses.value.map((id) => (
        <Tooltip key={id} content={<RichText text={t(descriptionKey('curse', id))} />}>
          <span class={styles.curses}>{t(nameKey('curse', id))}</span>
        </Tooltip>
      ))}
    </>
  );
}

/** The Corruption and its tiers (GDD §5.2): the reached ones shine, the others wait. */
function Corruption() {
  const reached = runView.corruptionTier.value;
  const tiers = (
    <>
      <span class={hud.tooltipTitle}>{t('run.corruptionTitle')}</span>
      {runView.corruptionTiers.value.map((at, index) => (
        <span key={at} class={index <= reached ? hud.gold : styles.muted}>
          {t('corruption.at', { at, text: t(contentKey(`corruption.tier.${String(index)}`)) })}
        </span>
      ))}
    </>
  );
  return (
    <Tooltip content={tiers}>
      <span>{t('run.corruption', { value: runView.corruption.value })}</span>
    </Tooltip>
  );
}

function Sigil() {
  const sigil = runView.sigil.value;
  if (!sigil) return null;
  const rite = t(nameKey('rite', sigil.rite));
  return (
    <Tooltip content={t('run.sigilHint')}>
      <span>{t('run.sigil', { rite, power: sigil.power })}</span>
    </Tooltip>
  );
}

/**
 * What the Night carries from star to star (GDD §5): Star Core, Starshards, Corruption, the
 * sigil, the curses.
 */
export function RunStatus() {
  return (
    <header class={`${hud.panel} ${hud.topBar}`}>
      <span>{t('run.act', { act: runView.act.value })}</span>
      <span>{t('hud.core', { hp: runView.coreHp.value, max: runView.coreMax.value })}</span>
      <span class={hud.gold}>{t('run.starshards', { starshards: runView.starshards.value })}</span>
      <Corruption />
      {runView.fortune.value !== null && (
        <span class={hud.gold}>{t('run.fortune', { value: runView.fortune.value })}</span>
      )}
      <Sigil />
      <Curses />
    </header>
  );
}
