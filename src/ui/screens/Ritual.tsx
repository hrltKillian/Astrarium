import { useEffect, useState } from 'preact/hooks';
import { contentKey, descriptionKey, nameKey, t } from '@/i18n/i18n';
import { RARITIES } from '@/run/reliquaries';
import hud from '../hud/hud.module.css';
import { RichText } from '../hud/RichText';
import { flowView, type RitualView, type UiActions } from '../store';
import choices from './choices.module.css';
import styles from './ritual.module.css';

/**
 * The unsealing ritual, v1 (GDD §6): the reliquary floats, its seals break one by one and its
 * glass climbs from rarity to rarity up to its own, then a flash shows the offers. A click
 * breaks every seal at once; the fast ritual of the options breaks them three times faster.
 */
const SEAL_MS = 650;
const FAST_SEAL_MS = 220;

function useBrokenSeals(ritual: RitualView): [number, () => void] {
  const [broken, setBroken] = useState(0);
  const sealMs = flowView.options.value?.fastRitual ? FAST_SEAL_MS : SEAL_MS;
  useEffect(() => {
    setBroken(0);
    const timer = setInterval(() => {
      setBroken((count) => Math.min(ritual.seals + 1, count + 1));
    }, sealMs);
    return () => {
      clearInterval(timer);
    };
  }, [ritual, sealMs]);
  return [
    broken,
    () => {
      setBroken(ritual.seals + 1);
    },
  ];
}

function Shrine({ ritual, broken }: { ritual: RitualView; broken: number }) {
  const reached = RARITIES[Math.max(0, Math.min(broken, ritual.seals) - 1)] ?? 'common';
  return (
    <div class={styles.shrine} style={{ color: `var(--rarity-${reached})` }}>
      <svg viewBox="-60 -80 120 160" class={styles.glass} aria-hidden="true">
        <path d="M0 -70 L40 -30 L40 50 L-40 50 L-40 -30 Z" />
        <path d="M0 -70 L0 50 M-40 -30 L40 50 M40 -30 L-40 50" class={styles.lead} />
      </svg>
      <div class={styles.seals}>
        {Array.from({ length: ritual.seals }, (_, index) => (
          <span key={index} class={styles.seal} data-broken={index < broken} />
        ))}
      </div>
    </div>
  );
}

interface OfferCardProps {
  offer: RitualView['offers'][number];
  starshards: number;
  onChoose: () => void;
}

function OfferCard({ offer, starshards, onChoose }: OfferCardProps) {
  const note =
    offer.outcome === 'new'
      ? t('ritual.new')
      : offer.outcome === 'rankUp'
        ? t('ritual.rankUp', { rank: offer.rank })
        : t('ritual.duplicate', { starshards });
  return (
    <button
      type="button"
      class={`interactive ${hud.panel} ${choices.card}`}
      style={{ borderColor: `var(--rarity-${offer.rarity})` }}
      onClick={onChoose}
    >
      <span class={choices.hint}>{t(contentKey(`ritual.kind.${offer.kind}`))}</span>
      <span class={choices.cardTitle}>{t(nameKey(offer.kind, offer.id))}</span>
      <span style={{ color: `var(--rarity-${offer.rarity})` }}>
        {t(nameKey('rarity', offer.rarity))}
      </span>
      <RichText text={t(descriptionKey(offer.kind, offer.id))} />
      <span class={hud.gold}>{note}</span>
    </button>
  );
}

export function Ritual({ ritual, actions }: { ritual: RitualView; actions: UiActions }) {
  const [broken, breakAll] = useBrokenSeals(ritual);
  useEffect(() => {
    if (broken > 0) actions.ritualStep(broken, ritual.seals);
  }, [broken, ritual.seals, actions]);
  const revealed = broken > ritual.seals;
  return (
    <div class={`interactive ${choices.overlay}`} onClick={revealed ? undefined : breakAll}>
      {revealed ? (
        <>
          <span class={choices.hint}>{t('ritual.choose')}</span>
          {ritual.reroll && (
            <button
              type="button"
              class={`interactive ${hud.button}`}
              disabled={!ritual.reroll.affordable}
              data-unavailable={!ritual.reroll.affordable}
              onClick={actions.rerollReliquary}
            >
              {t('ritual.reroll', { cost: ritual.reroll.cost })}
            </button>
          )}
          <div class={choices.cards}>
            {ritual.offers.map((offer, index) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                starshards={ritual.duplicateStarshards}
                onChoose={() => {
                  actions.chooseOffer(index);
                }}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <Shrine ritual={ritual} broken={broken} />
          <span class={choices.hint}>{t('ritual.skip')}</span>
        </>
      )}
    </div>
  );
}
