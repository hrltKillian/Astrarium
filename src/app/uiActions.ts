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
  nightSetup,
  showTitle,
  unseal,
} from './flow';
import {
  learnTalent,
  setOption,
  showArchives,
  showAtlas,
  showHub,
  showMechanism,
  showOptions,
  speak,
} from './hubFlow';
import type { Game } from './game';
import { dismissHint } from './hints';
import { loadNight } from './nightSave';
import { sellSelected, setAim, upgradeSelected } from './playerHand';

/** Each seal rings a whole tone above the one before (GDD §12: the motif rises with rarity). */
const SEAL_STEP = 2 ** (2 / 12);

/** What the UI may ask of the game (GDD §14.8): the Astrarium, the Night, then the combat. */
type HubActions = Pick<
  UiActions,
  | 'enterHub'
  | 'openMechanism'
  | 'learnTalent'
  | 'speak'
  | 'openArchives'
  | 'openAtlas'
  | 'openOptions'
  | 'setOption'
  | 'backToTitle'
>;
type NightActions = Omit<UiActions, keyof CombatActions | keyof HubActions>;
type CombatActions = Pick<
  UiActions,
  'callWave' | 'invokeRite' | 'useVial' | 'aim' | 'upgrade' | 'sell'
>;

function hubActions(game: Game): HubActions {
  return {
    enterHub: () => {
      showHub(game);
    },
    openMechanism: () => {
      showMechanism(game);
    },
    learnTalent: (id) => {
      learnTalent(game, id);
    },
    speak: (speaker) => {
      speak(game, speaker);
    },
    openArchives: () => {
      showArchives(game);
    },
    openAtlas: () => {
      showAtlas(game);
    },
    openOptions: () => {
      showOptions(game);
    },
    setOption: (option, value) => {
      setOption(game, option, value);
    },
    backToTitle: () => {
      showTitle(game);
    },
  };
}

function nightActions(game: Game): NightActions {
  return {
    beginNight: () => {
      beginNight(game);
    },
    chooseCharacter: (id) => {
      chooseCharacter(game, id);
    },
    continueNight: () => {
      void loadNight(game.runSlot, (save) => nightSetup(game, save.boons)).then((run) => {
        if (run) resumeNight(game, run);
      });
    },
    leaveCombat: () => {
      leaveCombat(game);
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
    dismissHint: () => {
      dismissHint(game);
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
  return { ...hubActions(game), ...nightActions(game), ...combatActions(game) };
}
