import { descriptionKey, nameKey, t } from '@/i18n/i18n';
import styles from './hud.module.css';
import { Tooltip } from './Tooltip';

/** A status named in a text: hovering it tells what it does (GDD §13: keywords to the lexicon). */
export function Keyword({ status }: { status: string }) {
  return (
    <Tooltip content={t(descriptionKey('status', status))} inline>
      <span class={styles.keyword}>{t(nameKey('status', status))}</span>
    </Tooltip>
  );
}

const MARKUP = /\{status:(\w+)\}/;

/** A text whose `{status:id}` markers become keywords. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(MARKUP);
  return (
    <span>
      {parts.map((part, index) => (index % 2 === 1 ? <Keyword key={part} status={part} /> : part))}
    </span>
  );
}
