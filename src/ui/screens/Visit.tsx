import { contentKey, descriptionKey, nameKey, signed, t, type MessageKey } from '@/i18n/i18n';
import type { RunEffect } from '@/run/definitions';
import hud from '../hud/hud.module.css';
import { RichText } from '../hud/RichText';
import type { ChoiceView, UiActions, VisitView } from '../store';
import choices from './choices.module.css';
import styles from './screens.module.css';

/**
 * A star that is not fought (GDD §5.1): its story, then its choices as cards, each saying what
 * it costs and what it does. The Peddler stays open until the player leaves.
 */
type EffectOf<K extends RunEffect['type']> = Extract<RunEffect, { type: K }>;

const EFFECT_TEXT: { readonly [K in RunEffect['type']]: (effect: EffectOf<K>) => string } = {
  starshards: ({ amount }) => t('effect.starshards', { amount: signed(amount) }),
  corruption: ({ amount }) => t('effect.corruption', { amount: signed(amount) }),
  heal: ({ amount }) =>
    amount < 0 ? t('effect.wound', { amount: -amount }) : t('effect.heal', { amount }),
  reliquary: ({ rarity }) =>
    t('effect.reliquary', { rarity: t(contentKey(`rarity.${rarity}.name`)) }),
  curse: () => t('effect.curse'),
  rankUp: () => t('effect.rankUp'),
  relic: ({ id }) => t('effect.relic', { name: t(nameKey('relic', id)) }),
  spell: ({ id }) => t('effect.spell', { name: t(nameKey('spell', id)) }),
  vial: ({ id }) => t('effect.vial', { name: t(nameKey('vial', id)) }),
  cleanse: ({ id }) =>
    id ? t('effect.cleanse', { name: t(nameKey('curse', id)) }) : t('effect.cleanseOldest'),
};

/** What the item of an effect does, when it names one. */
function detailOf(effect: RunEffect): MessageKey | null {
  if (effect.type === 'relic' || effect.type === 'spell' || effect.type === 'vial') {
    return descriptionKey(effect.type, effect.id);
  }
  if (effect.type === 'cleanse' && effect.id) return descriptionKey('curse', effect.id);
  return null;
}

/** One line per effect; at the Peddler, the first effect names the item and titles its card. */
function Effect({ effect, asTitle }: { effect: RunEffect; asTitle: boolean }) {
  const detail = detailOf(effect);
  const text = (EFFECT_TEXT[effect.type] as (effect: RunEffect) => string)(effect);
  return (
    <>
      <span class={asTitle ? choices.cardTitle : undefined}>{text}</span>
      {detail && <RichText text={t(detail)} />}
    </>
  );
}

/** The Omen names its choices; the Crypt and the Altar name theirs; the Peddler shows its goods. */
function labelOf(visit: VisitView, choice: ChoiceView): string | null {
  if (visit.event) return t(contentKey(`event.${visit.event}.${choice.id}`));
  if (visit.kind === 'merchant') return null;
  return t(contentKey(`visit.${visit.kind}.${choice.id}`));
}

function costOf(choice: ChoiceView): string | null {
  if (choice.taken) return t('visit.sold');
  return choice.cost > 0 ? t('visit.cost', { cost: choice.cost }) : null;
}

function ChoiceCard({
  visit,
  choice,
  onChoose,
}: {
  visit: VisitView;
  choice: ChoiceView;
  onChoose: () => void;
}) {
  const label = labelOf(visit, choice);
  const cost = costOf(choice);
  return (
    <button
      type="button"
      class={`interactive ${hud.panel} ${choices.card}`}
      disabled={!choice.available}
      onClick={onChoose}
    >
      {label && <span class={choices.cardTitle}>{label}</span>}
      {choice.effects.map((effect, index) => (
        <Effect key={index} effect={effect} asTitle={!label && index === 0} />
      ))}
      {cost && <span class={hud.gold}>{cost}</span>}
    </button>
  );
}

function storyOf(visit: VisitView): { title: string; text: string } {
  if (visit.event) {
    return {
      title: t(contentKey(`event.${visit.event}.name`)),
      text: t(contentKey(`event.${visit.event}.text`)),
    };
  }
  return { title: t(nameKey('star', visit.kind)), text: t(contentKey(`visit.${visit.kind}.text`)) };
}

export function Visit({ visit, actions }: { visit: VisitView; actions: UiActions }) {
  const { title, text } = storyOf(visit);
  return (
    <div class={`interactive ${choices.overlay}`}>
      <h2 class={styles.omenTitle}>{title}</h2>
      <p class={styles.story}>{text}</p>
      <div class={choices.cards}>
        {visit.choices.map((choice) => (
          <ChoiceCard
            key={choice.id}
            visit={visit}
            choice={choice}
            onChoose={() => {
              actions.chooseOption(choice.id);
            }}
          />
        ))}
      </div>
      <button type="button" class={`interactive ${hud.button}`} onClick={actions.leaveVisit}>
        {t('visit.leave')}
      </button>
    </div>
  );
}
