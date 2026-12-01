import type { UiActions } from '@/ui/store';
import {
  beginNight,
  chooseCharacter,
  chooseOffer,
  chooseOption,
  leaveCombat,
  leaveVisit,
  rerollOffers,
  resumeNight,
  setVolume,
  showHub,
  showOptions,
  showTitle,
  unseal,
} from './flow';
import type { Game } from './game';
import { loadNight } from './nightSave';
import { sellSelected, setAim, upgradeSelected } from './playerHand';

/** Each seal rings a whole tone above the one before (GDD §12: the motif rises with rarity). */
const SEAL_STEP = 2 ** (2 / 12);

/** What the UI may ask of the game (GDD §14.8): the steps of the Night, then the combat. */
type NightActions = Omit<UiActions, keyof CombatActions>;
type CombatActions = Pick<
  UiActions,
  'callWave' | 'invokeRite' | 'useVial' | 'aim' | 'upgrade' | 'sell'
>;

function nightActions(game: Game): NightActions {
  return {
    beginNight: () => {
      beginNight(game);
    },
    chooseCharacter: (id) => {
      chooseCharacter(game, id);
    },
    enterHub: () => {
      showHub(game);
    },
    openOptions: () => {
      showOptions(game);
    },
    setVolume: (volume, value) => {
      setVolume(game, { volume, value });
    },
    continueNight: () => {
      void loadNight(game.runSlot).then((run) => {
        if (run) resumeNight(game, run);
      });
    },
    leaveCombat: () => {
      leaveCombat(game);
    },
    backToTitle: () => {
      showTitle(game);
    },
    unseal: () => {
      unseal(game);
    },
    chooseOffer: (index) => {
      chooseOffer(game, index);
    },
    rerollReliquary: () => {
      rerollOffers(game);
    },
    ritualStep: (step, seals) => {
      if (step > seals) game.audio.playSfx('reveal');
      else game.audio.playSfx('seal', SEAL_STEP ** (step - 1));
    },
    chooseOption: (id) => {
      chooseOption(game, id);
    },
    leaveVisit: () => {
      leaveVisit(game);
    },
  };
}

function combatActions(game: Game): CombatActions {
  return {
    callWave: () => {
      game.combat?.command({ type: 'callWave' }, game.loop.paused);
    },
    invokeRite: () => {
      game.combat?.command({ type: 'invokeRite' }, game.loop.paused);
    },
    useVial: (slot) => {
      game.combat?.command({ type: 'useVial', slot }, game.loop.paused);
    },
    aim: (aim) => {
      setAim(game, aim);
    },
    upgrade: (branch) => {
      upgradeSelected(game, branch);
    },
    sell: () => {
      sellSelected(game);
    },
  };
}

export function createUiActions(game: Game): UiActions {
  return { ...nightActions(game), ...combatActions(game) };
}
