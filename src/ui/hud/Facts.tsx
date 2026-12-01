import { factKey, nameKey, t } from '@/i18n/i18n';
import type { TowerSummary } from '@/sim/summary';
import type { SpellOption } from '../store';
import { Keyword } from './RichText';
import styles from './hud.module.css';

/** Live numbers of a tower or a spell, as the simulation computed them (GDD §14.9). */
const round = (value: number, digits = 1): number => Number(value.toFixed(digits));

function Applies({ statuses }: { statuses: readonly string[] }) {
  if (statuses.length === 0) return null;
  return (
    <span>
      {t('tooltip.applies')}{' '}
      {statuses.map((status) => (
        <Keyword key={status} status={status} />
      ))}
    </span>
  );
}

export function TowerFacts({ summary }: { summary: TowerSummary }) {
  const { damage, rate, critChance } = summary;
  return (
    <span class={styles.facts}>
      <span class={styles.muted}>{t(nameKey('archetype', summary.archetype))}</span>
      {damage > 0 && <span>{t('tooltip.damage', { value: round(damage) })}</span>}
      {rate > 0 && <span>{t('tooltip.rate', { value: round(rate, 2) })}</span>}
      <span>{t('tooltip.range', { value: round(summary.range) })}</span>
      {critChance > 0 && <span>{t('tooltip.crit', { value: Math.round(critChance * 100) })}</span>}
      {summary.facts.map((fact) => (
        <span key={fact.key}>{t(factKey(fact.key), { value: fact.value ?? 0 })}</span>
      ))}
      <Applies statuses={summary.statuses} />
    </span>
  );
}

export function SpellFacts({ summary }: { summary: SpellOption['summary'] }) {
  return (
    <span class={styles.facts}>
      {summary.damage > 0 && <span>{t('tooltip.damage', { value: round(summary.damage) })}</span>}
      <span>{t('tooltip.radius', { value: round(summary.radius) })}</span>
      <span>{t('tooltip.cooldown', { value: round(summary.cooldown) })}</span>
      <Applies statuses={summary.statuses} />
    </span>
  );
}
