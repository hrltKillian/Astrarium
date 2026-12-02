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
import { CharacterScreen } from './screens/CharacterScreen';
import { HubScreen } from './screens/HubScreen';
import { MapScreen } from './screens/MapScreen';
import { MechanismScreen } from './screens/MechanismScreen';
import { OptionsScreen } from './screens/OptionsScreen';
import { RunEndScreen } from './screens/RunEndScreen';
import { TitleScreen } from './screens/TitleScreen';
import { flowView, type UiActions } from './store';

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

/** One screen at a time, as the game flow says (GDD §14.8). */
export function App({ actions }: { actions: UiActions }) {
  switch (flowView.screen.value) {
    case 'title':
      return <TitleScreen actions={actions} />;
    case 'hub':
      return <HubScreen actions={actions} />;
    case 'mechanism':
      return <MechanismScreen actions={actions} />;
    case 'archives':
      return <ArchivesScreen actions={actions} />;
    case 'options':
      return <OptionsScreen actions={actions} />;
    case 'characters':
      return <CharacterScreen actions={actions} />;
    case 'map':
      return <MapScreen actions={actions} />;
    case 'combat':
      return <CombatHud actions={actions} />;
    case 'end':
      return <RunEndScreen actions={actions} />;
  }
}
