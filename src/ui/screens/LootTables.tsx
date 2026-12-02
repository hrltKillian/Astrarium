import { formatList, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type AtlasEntryView, type LootView } from '../store';
import styles from './screens.module.css';

/** The loot tables (GDD §6): what each star gives, how reliquaries rise, what each rarity holds. */
const percent = (chance: number): number => Math.round(chance * 100);

function Sources({ loot }: { loot: LootView }) {
  return (
    <ul class={styles.rules}>
      {loot.sources.map(({ star, rarity, chance }) => (
        <li key={star}>
          {t(chance < 1 ? 'atlas.sourceChance' : 'atlas.source', {
            star: t(nameKey('star', star)),
            rarity: t(nameKey('rarity', rarity)),
            value: percent(chance),
          })}
        </li>
      ))}
      <li>{t('atlas.pity', { count: loot.pity })}</li>
      {loot.rises.map(({ at, chance, divine }) => (
        <li key={at}>
          {chance > 0 && t('atlas.rise', { at, value: percent(chance) })}
          {divine && t('atlas.divine', { at })}
        </li>
      ))}
    </ul>
  );
}

/** The items of a rarity: those met by name, the others counted. */
function heldText(held: readonly AtlasEntryView[]): string {
  const met = held.filter((entry) => entry.open).map((entry) => t(nameKey(entry.kind, entry.id)));
  const unmet = held.length - met.length;
  return formatList([...met, ...(unmet > 0 ? [t('atlas.unmet', { count: unmet })] : [])]);
}

/** Each rarity that holds something: its seals, its choices, and its items. */
function Rarities({ loot }: { loot: LootView }) {
  const items = flowView.atlas.value.filter((entry) => entry.rarity !== null);
  return (
    <div class={styles.rarities}>
      {loot.rarities.map(({ rarity, seals, choices }) => {
        const held = items.filter((entry) => entry.rarity === rarity);
        if (held.length === 0) return null;
        return (
          <section key={rarity}>
            <span class={hud.gold}>{t(nameKey('rarity', rarity))}</span>
            <span>{t('atlas.rarity', { seals, choices, count: held.length })}</span>
            <span>{heldText(held)}</span>
          </section>
        );
      })}
    </div>
  );
}

export function LootTables() {
  const loot = flowView.loot.value;
  if (!loot) return null;
  return (
    <div class={`${hud.panel} ${styles.loot}`}>
      <Sources loot={loot} />
      <Rarities loot={loot} />
    </div>
  );
}
