import { useState } from 'preact/hooks';
import { contentKey, descriptionKey, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { RichText } from '../hud/RichText';
import { flowView, type AtlasEntryView, type UiActions } from '../store';
import choices from './choices.module.css';
import { LootTables } from './LootTables';
import styles from './screens.module.css';

/**
 * The Atlas (GDD §10), kept by the blind Cartographer: one page per kind of entry, each entry
 * open once met; the last page holds the loot tables, always open (GDD §6).
 */
const PAGES = ['tower', 'spell', 'relic', 'enemy', 'loot'] as const;
type Page = (typeof PAGES)[number];

function Entry({ entry }: { entry: AtlasEntryView }) {
  return (
    <div class={`${hud.panel} ${styles.entry}`}>
      <span class={choices.cardTitle}>
        {entry.open ? t(nameKey(entry.kind, entry.id)) : t('atlas.unknown')}
      </span>
      {entry.rarity && <span class={choices.hint}>{t(nameKey('rarity', entry.rarity))}</span>}
      {entry.open && <RichText text={t(descriptionKey(entry.kind, entry.id))} />}
    </div>
  );
}

export function AtlasScreen({ actions }: { actions: UiActions }) {
  const [page, setPage] = useState<Page>('tower');
  const entries = flowView.atlas.value.filter((entry) => entry.kind === page);
  const open = entries.filter((entry) => entry.open).length;
  return (
    <div class={`interactive ${choices.overlay}`}>
      <h2 class={styles.omenTitle}>{t('atlas.title')}</h2>
      <nav class={styles.pages}>
        {PAGES.map((candidate) => (
          <button
            key={candidate}
            type="button"
            class={`interactive ${hud.button}`}
            disabled={candidate === page}
            onClick={() => {
              setPage(candidate);
            }}
          >
            {t(contentKey(`atlas.page.${candidate}`))}
          </button>
        ))}
      </nav>
      {page === 'loot' ? (
        <LootTables />
      ) : (
        <>
          <span class={choices.hint}>{t('atlas.count', { open, total: entries.length })}</span>
          <div class={styles.entries}>
            {entries.map((entry) => (
              <Entry key={entry.id} entry={entry} />
            ))}
          </div>
        </>
      )}
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('atlas.back')}
      </button>
    </div>
  );
}
