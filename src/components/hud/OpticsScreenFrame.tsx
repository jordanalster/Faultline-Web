import type { ArmorSections } from '../../types/combat';

interface OpticsScreenFrameProps {
  children: React.ReactNode;
  beatCode: string;
  armorSections: ArmorSections;
  contacts?: string[];
  headLost: boolean;
}

function tickColor(value: number): string {
  if (value <= 0) return 'bg-[#2A2624]';
  if (value < 30) return 'bg-[#B84537]';
  if (value < 65) return 'bg-[#D69A3A]';
  return 'bg-[#7DA36B]';
}

export function OpticsScreenFrame({
  children,
  beatCode,
  armorSections,
  contacts = [],
  headLost,
}: OpticsScreenFrameProps) {
  const sections: { label: string; value: number }[] = [
    { label: 'H', value: armorSections.head },
    { label: 'C', value: armorSections.core },
    { label: 'L', value: armorSections.leftArm },
    { label: 'R', value: armorSections.rightArm },
    { label: 'G', value: armorSections.legs },
  ];

  return (
    <div className="relative overflow-hidden rounded-sm border border-[#4E5B45] bg-[#0B0E0B] p-1">
      {/* Inner monitor bezel */}
      <div className="relative overflow-hidden border border-[#343B32] bg-[#0E110E]">
        {children}

        {/* Faint horizontal monitor scanlines */}
        <div
          aria-hidden="true"
          className="optics-scanlines pointer-events-none absolute inset-0 z-20 opacity-45"
        />

        {/* Backup cam monochrome static when head section === 0 */}
        {headLost ? (
          <div
            aria-hidden="true"
            className="backup-cam-static pointer-events-none absolute inset-0 z-20 opacity-50 mix-blend-screen grayscale"
          />
        ) : null}

        {/* Subtle bezel corner brackets */}
        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 z-30 h-3 w-3 border-t border-l border-[#A2A496]/60" />
        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 z-30 h-3 w-3 border-t border-r border-[#A2A496]/60" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 z-30 h-3 w-3 border-b border-l border-[#A2A496]/60" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 z-30 h-3 w-3 border-b border-r border-[#A2A496]/60" />

        {/* Top bezel edge labels */}
        <div className="pointer-events-none absolute top-2 left-3 right-3 z-30 flex items-center justify-between gap-2 font-mono text-[9px] font-medium tracking-[0.08em] text-[#D8D7C8]/85">
          <span className="bg-[#0E110E]/75 px-1 py-0.5">OPTICS // FWD CAM</span>
          <span className="bg-[#0E110E]/75 px-1 py-0.5 text-[#D69A3A]">{beatCode}</span>
        </div>

        {/* Backup cam top-edge badge only (never centered over scene) */}
        {headLost ? (
          <div className="pointer-events-none absolute top-7 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border border-[#B84537] bg-[#0E110E]/92 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-[#E08A7E]">
            OPTICS LOST // BACKUP CAM
          </div>
        ) : null}

        {/* Left-edge vertical 5-section armor ticks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2 z-30 flex -translate-y-1/2 flex-col gap-1 bg-[#0E110E]/70 px-1 py-1.5"
        >
          {sections.map((s) => (
            <div key={s.label} className="flex items-center gap-1">
              <span className={`h-2.5 w-1 ${tickColor(s.value)}`} />
              <span className="font-mono text-[8px] leading-none text-[#A2A496]">
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Right-edge compact contact list */}
        {contacts.length > 0 ? (
          <div className="pointer-events-none absolute right-2 bottom-2.5 z-30 flex flex-col items-end gap-0.5">
            {contacts.map((contact) => {
              const isFriendly = contact === 'ROSS-02' || contact === 'ROSSI-02' || contact === 'TIG-09';
              return (
                <span
                  key={contact}
                  className={`bg-[#0E110E]/82 px-1.5 py-0.5 font-mono text-[9px] leading-none tracking-[0.06em] ${
                    isFriendly ? 'text-[#7DA36B]' : 'text-[#D69A3A]'
                  }`}
                >
                  {contact}
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
