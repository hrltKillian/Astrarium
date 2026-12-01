import { branchKey, nameKey, t } from '@/i18n/i18n';
import { combatView, type SelectionView, type UiActions } from '../store';
import { TowerFacts } from './Facts';
import styles from './hud.module.css';
import { RichText } from './RichText';
import { Tooltip } from './Tooltip';

/** One of the two branches offered at level 3, with what the tower would become. */
function BranchButton({
  tower,
  option,
  actions,
}: {
  tower: string;
  option: SelectionView['branches'][number];
  actions: UiActions;
}) {
  const tooltip = (
    <>
      <span class={styles.tooltipTitle}>{t(branchKey(tower, option.branch))}</span>
      <RichText text={t(branchKey(tower, option.branch, 'description'))} />
      <TowerFacts summary={option.summary} />
    </>
  );
  return (
    <Tooltip content={tooltip} side="left">
      <button
        type="button"
        class={`interactive ${styles.button} ${styles.option}`}
        data-unavailable={!option.available}
        onClick={() => {
          actions.upgrade(option.branch);
        }}
      >
        <span>{t(branchKey(tower, option.branch))}</span>
        <span class={styles.gold}>{t('hud.cost', { cost: option.cost })}</span>
      </button>
    </Tooltip>
  );
}

/** The tower chosen on the map: its stage and live numbers, its next step or branches, its sale. */
export function SelectionPanel({ actions }: { actions: UiActions }) {
  const selection = combatView.selection.value;
  if (!selection) return null;
  const { tower, branch, upgrade } = selection;
  const stage = branch ? t(branchKey(tower, branch)) : t('hud.level', { level: selection.level });
  return (
    <section class={styles.selection}>
      <h3 class={styles.selectionTitle}>{t(nameKey('tower', tower))}</h3>
      <span>{stage}</span>
      <TowerFacts summary={selection.summary} />
      {upgrade && (
        <button
          type="button"
          class={`interactive ${styles.button}`}
          data-unavailable={!upgrade.available}
          onClick={() => {
            actions.upgrade();
          }}
        >
          {t('hud.upgrade', { cost: upgrade.cost })}
        </button>
      )}
      {selection.branches.map((option) => (
        <BranchButton key={option.branch} tower={tower} option={option} actions={actions} />
      ))}
      <button
        type="button"
        class={`interactive ${styles.button}`}
        onClick={() => {
          actions.sell();
        }}
      >
        {t('hud.sell', { value: selection.sellValue })}
      </button>
    </section>
  );
}
