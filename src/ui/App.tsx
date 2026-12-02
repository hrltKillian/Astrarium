import type { ComponentType } from 'preact';
import { AbilityButton } from './hud/AbilityButton';
import { BuildBar } from './hud/BuildBar';
import styles from './hud/hud.module.css';
import { OutcomeOverlay } from './hud/OutcomeOverlay';
import { ProphecyPanel } from './hud/ProphecyPanel';
import { RiteButton } from './hud/RiteButton';
import { SelectionPanel } from './hud/SelectionPanel';
import { SpellPanel } from './hud/SpellPanel';
import { Toast } from './hud/Toast';
import { TopBar } from './hud/TopBar';
import { VialPanel } from './hud/VialPanel';
import { ArchivesScreen } from './screens/ArchivesScreen';
import { AtlasScreen } from './screens/AtlasScreen';
import { HintPanel } from './hud/HintPanel';
import { CharacterScreen } from './screens/CharacterScreen';
import { HubScreen } from './screens/HubScreen';
import { MapScreen } from './screens/MapScreen';
import { MechanismScreen } from './screens/MechanismScreen';
import { OptionsScreen } from './screens/OptionsScreen';
import { RunEndScreen } from './screens/RunEndScreen';
import { TitleScreen } from './screens/TitleScreen';
import { flowView, type Screen, type UiActions } from './store';

function CombatHud({ actions }: { actions: UiActions }) {
  return (
    <>
      <TopBar actions={actions} />
      <BuildBar actions={actions} />
      <aside class={`${styles.panel} ${styles.rightPanel}`}>
        <RiteButton actions={actions} />
        <SpellPanel actions={actions} />
        <AbilityButton actions={actions} />
        <ProphecyPanel />
        <VialPanel actions={actions} />
        <SelectionPanel actions={actions} />
      </aside>
      <Toast />
      <OutcomeOverlay actions={actions} />
    </>
  );
}

type ScreenView = ComponentType<{ actions: UiActions }>;

/** One screen at a time, as the game flow says (GDD §14.8). */
const SCREENS: Readonly<Record<Screen, ScreenView>> = {
  title: TitleScreen,
  hub: HubScreen,
  mechanism: MechanismScreen,
  archives: ArchivesScreen,
  atlas: AtlasScreen,
  options: OptionsScreen,
  characters: CharacterScreen,
  map: MapScreen,
  combat: CombatHud,
  end: RunEndScreen,
};

export function App({ actions }: { actions: UiActions }) {
  const View = SCREENS[flowView.screen.value];
  return (
    <>
      <View actions={actions} />
      <HintPanel actions={actions} />
    </>
  );
}
