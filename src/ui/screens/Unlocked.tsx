import { formatList, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { runView } from '../store';

/** What a milestone just added to the reliquaries (GDD §10), on the map and at the Night's end. */
export function Unlocked() {
  const items = runView.unlocked.value;
  if (items.length === 0) return null;
  const names = formatList(items.map(({ kind, id }) => t(nameKey(kind, id))));
  return <span class={hud.gold}>{t('unlocked.items', { names })}</span>;
}
