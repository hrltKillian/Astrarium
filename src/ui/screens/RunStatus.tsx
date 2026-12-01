import { t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { runView } from '../store';

/** What the Night carries from star to star (GDD §5): Star Core, Starshards, Corruption. */
export function RunStatus() {
  return (
    <header class={`${hud.panel} ${hud.topBar}`}>
      <span>{t('run.act', { act: runView.act.value })}</span>
      <span>{t('hud.core', { hp: runView.coreHp.value, max: runView.coreMax.value })}</span>
      <span class={hud.gold}>{t('run.starshards', { starshards: runView.starshards.value })}</span>
      <span>{t('run.corruption', { value: runView.corruption.value })}</span>
    </header>
  );
}
