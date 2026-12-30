import { useEffect, useState } from 'react';
import { soundEngine, type SoundEngineState } from '../audio/soundEngine';

export function AudioToggle() {
  const [audio, setAudio] = useState<SoundEngineState>(() => soundEngine.getState());
  const [showSlider, setShowSlider] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe(setAudio);
  }, []);

  const isOff = audio.muted || audio.volume <= 0;

  return (
    <div
      className="flex items-center gap-2"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <div
        className={`flex items-center overflow-hidden transition-all duration-150 ${
          showSlider ? 'w-20 opacity-100' : 'w-0 opacity-0 sm:w-20 sm:opacity-100'
        }`}
      >
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={audio.muted ? 0 : Math.round(audio.volume * 100)}
          aria-label="Audio volume"
          onChange={(e) => {
            soundEngine.setVolume(Number(e.target.value) / 100);
          }}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-sm bg-[#252B23] accent-[#D69A3A]"
        />
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.toggleMute();
        }}
        aria-pressed={!isOff}
        aria-label={isOff ? 'Unmute audio' : 'Mute audio'}
        title={isOff ? 'Unmute audio' : 'Mute audio'}
        className={`flex min-h-[28px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-stencil text-[10px] font-semibold tracking-[0.12em] transition-colors ${
          isOff
            ? 'border-[#343B32] bg-[#151914] text-[#8C9187] hover:border-[#4E5B45] hover:text-[#D8D7C8]'
            : 'border-[#D69A3A]/60 bg-[#151914] text-[#D69A3A] hover:border-[#D69A3A]'
        }`}
      >
        {isOff ? (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
        <span>{isOff ? 'MUTED' : 'SOUND'}</span>
      </button>
    </div>
  );
}
