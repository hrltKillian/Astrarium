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
  showTitle,
  unseal,
} from './flow';
import type { Game } from './game';
import { loadNight } from './nightSave';
import { sellSelected, setAim, upgradeSelected } from './playerHand';

/** What the UI may ask of the game (GDD §14.8): the steps of the Night, then the combat. */
type NightActions = Omit<UiActions, keyof CombatActions>;
type CombatActions = Pick<UiActions, 'callWave' | 'invokeRite' | 'aim' | 'upgrade' | 'sell'>;

function nightActions(game: Game): NightActions {
  return {
    beginNight: () => {
      beginNight(game);
    },
    chooseCharacter: (id) => {
      chooseCharacter(game, id);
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
