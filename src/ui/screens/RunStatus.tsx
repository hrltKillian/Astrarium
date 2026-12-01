import { descriptionKey, nameKey, t } from '@/i18n/i18n';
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

/** What the Night carries from star to star (GDD §5): Star Core, Starshards, Corruption, curses. */
export function RunStatus() {
  return (
    <header class={`${hud.panel} ${hud.topBar}`}>
      <span>{t('run.act', { act: runView.act.value })}</span>
      <span>{t('hud.core', { hp: runView.coreHp.value, max: runView.coreMax.value })}</span>
      <span class={hud.gold}>{t('run.starshards', { starshards: runView.starshards.value })}</span>
      <span>{t('run.corruption', { value: runView.corruption.value })}</span>
      <Curses />
    </header>
  );
}
