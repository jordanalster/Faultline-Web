import { useEffect } from 'react';
import { soundEngine, type MusicTrack } from './audio/soundEngine';
import { getSortieScript } from './data/ops';
import { getCurrentBeat } from './engine/storyEngine';
import { GameProvider, useGame } from './store/gameStore';
import { AudioToggle } from './components/AudioToggle';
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

  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  let musicTrack: MusicTrack = 'bay';
  if (state.screen === 'SORTIE' && state.liveSortie) {
    const snapshot = state.liveSortie;
    const script = getSortieScript(snapshot.contractId);
    if (
      script &&
      !script.skipWarRoomDebrief &&
      snapshot.phase !== 'WAR_ROOM' &&
      snapshot.phase !== 'FINISHED'
    ) {
      const beat = getCurrentBeat(script, snapshot);
      if (beat.phase === 'COMBAT') {
        musicTrack = 'combat';
      }
    }
  }

  useEffect(() => {
    soundEngine.setTrack(musicTrack);
  }, [musicTrack]);

  return (
    <div className="min-h-dvh w-full bg-[#0E110E] text-[#D8D7C8]">
      <div className="hidden lg:fixed lg:top-3 lg:right-3 lg:z-40 lg:flex">
        <AudioToggle />
      </div>
      <div className="mx-auto min-h-dvh w-full max-w-xl bg-[#0E110E] md:border-x md:border-[#343B32]">
        <div className="flex items-center justify-end border-b border-[#252B23] bg-[#0E110E] px-3 py-1 lg:hidden">
          <AudioToggle />
        </div>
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
