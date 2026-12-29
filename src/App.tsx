import { GameProvider, useGame } from './store/gameStore';
import { PlayerSexPrompt } from './components/PlayerSexPrompt';
import { StartMenuScreen } from './screens/StartMenuScreen';
import { NewCampaignScreen } from './screens/NewCampaignScreen';
import { IntroPrologueScreen } from './screens/IntroPrologueScreen';
import { HangarScreen } from './screens/HangarScreen';
import { SortieStoryScreen } from './screens/SortieStoryScreen';

function FaultlineShell() {
  const { state, activeCampaign, setPlayerSex } = useGame();
  const showSexPrompt = Boolean(
    activeCampaign &&
      !activeCampaign.playerSex &&
      state.screen !== 'START_MENU' &&
      state.screen !== 'NEW_CAMPAIGN'
  );

  return (
    <div className="min-h-dvh w-full bg-[#0E110E] text-[#D8D7C8]">
      <div className="mx-auto min-h-dvh w-full max-w-xl bg-[#0E110E] md:border-x md:border-[#343B32]">
        {state.screen === 'START_MENU' ? <StartMenuScreen /> : null}
        {state.screen === 'NEW_CAMPAIGN' ? <NewCampaignScreen /> : null}
        {state.screen === 'PROLOGUE' ? <IntroPrologueScreen /> : null}
        {state.screen === 'HANGAR' ? <HangarScreen /> : null}
        {state.screen === 'SORTIE' ? <SortieStoryScreen /> : null}
      </div>
      {showSexPrompt ? <PlayerSexPrompt onConfirm={setPlayerSex} /> : null}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <FaultlineShell />
    </GameProvider>
  );
}
