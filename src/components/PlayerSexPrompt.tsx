import { useState } from 'react';
import type { PlayerSex } from '../types/crew';

interface PlayerSexPromptProps {
  onConfirm: (sex: PlayerSex) => void;
}

export function PlayerSexPrompt({ onConfirm }: PlayerSexPromptProps) {
  const [selected, setSelected] = useState<PlayerSex | null>(null);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0E110E]/95 p-4 pt-safe pb-safe"
      role="dialog"
      aria-modal="true"
      aria-label="Personnel File Incomplete"
    >
      <div className="w-full max-w-md rounded-sm border border-[#D69A3A] bg-[#151914] p-5">
        <p className="font-stencil text-[11px] tracking-[0.14em] text-[#D69A3A]">
          BAY 2 // INTAKE RECORD
        </p>
        <h2 className="font-stencil mt-1 text-xl font-bold tracking-[0.06em] text-[#D8D7C8]">
          PERSONNEL FILE INCOMPLETE
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A2A496]">
          Bay 2 never wrote down how the crew should refer to you. Set it once; it changes nothing about your rig or your numbers.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {(['male', 'female'] as const).map((option) => {
            const active = selected === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(option)}
                className={`min-h-[52px] rounded-sm border px-3 font-stencil text-base font-bold tracking-[0.1em] transition-colors ${
                  active
                    ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                    : 'border-[#343B32] bg-[#1F251C] text-[#D8D7C8] hover:border-[#4E5B45]'
                }`}
              >
                {option === 'male' ? 'MALE' : 'FEMALE'}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!selected}
          onClick={() => {
            if (selected) onConfirm(selected);
          }}
          className={`mt-4 min-h-[50px] w-full rounded-sm border px-4 font-stencil text-base font-bold tracking-[0.12em] transition-opacity ${
            selected
              ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E] hover:opacity-90'
              : 'cursor-not-allowed border-[#343B32] bg-[#1F251C] text-[#8C9187] opacity-65'
          }`}
        >
          CONFIRM
        </button>
      </div>
    </div>
  );
}
