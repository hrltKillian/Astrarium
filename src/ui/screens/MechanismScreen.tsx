import { contentKey, descriptionKey, nameKey, t } from '@/i18n/i18n';
import hud from '../hud/hud.module.css';
import { flowView, type TalentView, type UiActions } from '../store';
import choices from './choices.module.css';
import styles from './screens.module.css';

/** The Mechanism (GDD §10): its four branches of talents, each learnt with Stardust. */
const BRANCHES = ['rampart', 'arcana', 'fortune', 'cartography'] as const;

function TalentCard({ talent, actions }: { talent: TalentView; actions: UiActions }) {
  return (
    <button
      type="button"
      class={`interactive ${hud.panel} ${choices.card} ${styles.talent}`}
      disabled={!talent.available}
      onClick={() => {
        actions.learnTalent(talent.id);
      }}
    >
      <span class={choices.cardTitle}>{t(nameKey('talent', talent.id))}</span>
      <span>{t(descriptionKey('talent', talent.id))}</span>
      <span class={hud.gold}>
        {talent.learnt ? t('mechanism.learnt') : t('mechanism.learn', { cost: talent.cost })}
      </span>
    </button>
  );
}

export function MechanismScreen({ actions }: { actions: UiActions }) {
  const talents = flowView.talents.value;
  return (
    <div class={`interactive ${choices.overlay}`}>
      <h2 class={styles.omenTitle}>{t('mechanism.title')}</h2>
      <span class={hud.gold}>{t('hub.stardust', { stardust: flowView.stardust.value })}</span>
      <div class={styles.branches}>
        {BRANCHES.map((branch) => (
          <section key={branch} class={styles.branch}>
            <span class={choices.hint}>{t(contentKey(`mechanism.branch.${branch}`))}</span>
            {talents
              .filter((talent) => talent.branch === branch)
              .map((talent) => (
                <TalentCard key={talent.id} talent={talent} actions={actions} />
              ))}
          </section>
        ))}
      </div>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.enterHub}>
        {t('mechanism.back')}
      </button>
    </div>
  );
}
