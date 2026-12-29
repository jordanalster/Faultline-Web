import type { ArmorSections } from '../../types/combat';

interface RigArmorOutlineProps {
  sections: ArmorSections;
}

function fillFor(value: number): string {
  if (value <= 0) return '#151914';
  if (value < 30) return '#B84537';
  if (value < 65) return '#D69A3A';
  return '#7DA36B';
}

function strokeFor(value: number): string {
  if (value <= 0) return '#5C3A36';
  return '#0E110E';
}

export function RigArmorOutline({ sections }: RigArmorOutlineProps) {
  const { head, core, leftArm, rightArm, legs } = sections;

  return (
    <div className="flex w-[64px] shrink-0 flex-col items-center justify-center rounded-sm border border-[#343B32] bg-[#0E110E] py-1">
      <svg
        viewBox="0 0 64 78"
        className="h-[72px] w-[58px]"
        role="img"
        aria-label="5-section rig armor outline"
      >
        {/* Head */}
        <g>
          <rect
            x="24"
            y="4"
            width="16"
            height="12"
            rx="1"
            fill={fillFor(head)}
            stroke={strokeFor(head)}
            strokeWidth="1.2"
          />
          {head <= 0 ? (
            <line x1="25" y1="15" x2="39" y2="5" stroke="#B84537" strokeWidth="1.4" />
          ) : null}
        </g>

        {/* Core */}
        <g>
          <rect
            x="20"
            y="18"
            width="24"
            height="24"
            rx="1"
            fill={fillFor(core)}
            stroke={strokeFor(core)}
            strokeWidth="1.2"
          />
          {core <= 0 ? (
            <line x1="21" y1="41" x2="43" y2="19" stroke="#B84537" strokeWidth="1.6" />
          ) : null}
        </g>

        {/* Left Arm */}
        <g>
          <rect
            x="6"
            y="19"
            width="12"
            height="26"
            rx="1"
            fill={fillFor(leftArm)}
            stroke={strokeFor(leftArm)}
            strokeWidth="1.2"
          />
          {leftArm <= 0 ? (
            <line x1="7" y1="44" x2="17" y2="20" stroke="#B84537" strokeWidth="1.4" />
          ) : null}
        </g>

        {/* Right Arm */}
        <g>
          <rect
            x="46"
            y="19"
            width="12"
            height="26"
            rx="1"
            fill={fillFor(rightArm)}
            stroke={strokeFor(rightArm)}
            strokeWidth="1.2"
          />
          {rightArm <= 0 ? (
            <line x1="47" y1="44" x2="57" y2="20" stroke="#B84537" strokeWidth="1.4" />
          ) : null}
        </g>

        {/* Legs */}
        <g>
          <path
            d="M20 44 H44 V50 H35 V70 H29 V50 H20 Z M20 50 H28 V70 H20 Z M36 50 H44 V70 H36 Z"
            fill={fillFor(legs)}
            stroke={strokeFor(legs)}
            strokeWidth="1.1"
          />
          {legs <= 0 ? (
            <line x1="20" y1="69" x2="44" y2="45" stroke="#B84537" strokeWidth="1.6" />
          ) : null}
        </g>

        {/* Compact section labels */}
        <text x="32" y="13" textAnchor="middle" fill="#0E110E" fontSize="6" fontWeight="700" fontFamily="monospace">
          {head <= 0 ? '' : 'HD'}
        </text>
        <text x="32" y="33" textAnchor="middle" fill="#0E110E" fontSize="6" fontWeight="700" fontFamily="monospace">
          {core <= 0 ? '' : 'CORE'}
        </text>
        <text x="12" y="34" textAnchor="middle" fill="#0E110E" fontSize="6" fontWeight="700" fontFamily="monospace">
          {leftArm <= 0 ? '' : 'LA'}
        </text>
        <text x="52" y="34" textAnchor="middle" fill="#0E110E" fontSize="6" fontWeight="700" fontFamily="monospace">
          {rightArm <= 0 ? '' : 'RA'}
        </text>
        <text x="32" y="77" textAnchor="middle" fill="#A2A496" fontSize="6" fontWeight="600" fontFamily="monospace">
          LG
        </text>
      </svg>
    </div>
  );
}
