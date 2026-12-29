import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CHASSIS } from '../../data/catalog';
import {
  PARTS,
  createStarterLoadout,
  getLoadoutPartId,
} from '../../data/parts';
import { PDAT_MOUNTS } from '../../data/weapons';
import type { ChassisId } from '../../types/game';
import type { LoadoutConfig, PartSlot } from '../../types/hangar';

interface RigPartsPreviewProps {
  chassisId: ChassisId;
  loadout: LoadoutConfig;
  selectedSlot: PartSlot | null;
  massTons: number;
  weightLimitTons: number;
  isOverweight: boolean;
  onSelectSlot: (slot: PartSlot) => void;
}

interface CalloutDef {
  slot: PartSlot;
  label: string;
  side: 'left' | 'right';
  topPct: number;
}

interface ImageAnchor {
  xPct: number;
  yPct: number;
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

// Anchors measured as x% / y% from the actual rendered chassis image's top-left corner.
// (The mech's right side is on the viewer's left.)
const SCOUT_ANCHORS: Partial<Record<PartSlot, ImageAnchor>> = {
  HEAD: { xPct: 51, yPct: 12 },
  TORSO: { xPct: 54, yPct: 24 },
  ARMS: { xPct: 64, yPct: 18 },
  SHOULDER_R: { xPct: 43, yPct: 17 },
  SHOULDER_L: { xPct: 68, yPct: 14 },
  RIGHT_ARM: { xPct: 38, yPct: 50 },
  LEFT_ARM: { xPct: 68, yPct: 50 },
  GENERATOR: { xPct: 63, yPct: 7 },
  THRUSTERS: { xPct: 66, yPct: 25 },
  LEGS: { xPct: 46, yPct: 66 },
};

const SCOUT_CALLOUTS: CalloutDef[] = [
  { slot: 'HEAD', label: 'HEAD', side: 'left', topPct: 14 },
  { slot: 'SHOULDER_R', label: 'SHLD R', side: 'left', topPct: 32 },
  { slot: 'RIGHT_ARM', label: 'R-ARM', side: 'left', topPct: 54 },
  { slot: 'LEGS', label: 'LEGS', side: 'left', topPct: 78 },

  { slot: 'GENERATOR', label: 'GEN (BACK)', side: 'right', topPct: 10 },
  { slot: 'SHOULDER_L', label: 'SHLD L', side: 'right', topPct: 24 },
  { slot: 'ARMS', label: 'ARMS', side: 'right', topPct: 38 },
  { slot: 'TORSO', label: 'TORSO', side: 'right', topPct: 52 },
  { slot: 'THRUSTERS', label: 'THRUST (B)', side: 'right', topPct: 68 },
  { slot: 'LEFT_ARM', label: 'L-ARM', side: 'right', topPct: 84 },
];

const DEFAULT_CALLOUTS: CalloutDef[] = [
  { slot: 'HEAD', label: 'HEAD', side: 'left', topPct: 12 },
  { slot: 'SHOULDER_R', label: 'SHLD R', side: 'left', topPct: 30 },
  { slot: 'RIGHT_ARM', label: 'R-ARM', side: 'left', topPct: 48 },
  { slot: 'GENERATOR', label: 'GEN (BACK)', side: 'left', topPct: 66 },
  { slot: 'LEGS', label: 'LEGS', side: 'left', topPct: 84 },

  { slot: 'PDAT', label: 'PDAT', side: 'right', topPct: 10 },
  { slot: 'SHOULDER_L', label: 'SHLD L', side: 'right', topPct: 25 },
  { slot: 'ARMS', label: 'ARMS', side: 'right', topPct: 40 },
  { slot: 'TORSO', label: 'TORSO', side: 'right', topPct: 55 },
  { slot: 'LEFT_ARM', label: 'L-ARM', side: 'right', topPct: 70 },
  { slot: 'THRUSTERS', label: 'THRUST (B)', side: 'right', topPct: 85 },
];

export function RigPartsPreview({
  chassisId,
  loadout,
  selectedSlot,
  massTons,
  weightLimitTons,
  isOverweight,
  onSelectSlot,
}: RigPartsPreviewProps) {
  const frame = CHASSIS[chassisId];
  const starter = createStarterLoadout(chassisId);
  const maxPdat = PDAT_MOUNTS[chassisId];
  const [imgError, setImgError] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const chipRefs = useRef<Partial<Record<PartSlot, HTMLButtonElement | null>>>({});

  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [imgBox, setImgBox] = useState<BoxRect | null>(null);
  const [lineStart, setLineStart] = useState<{ x: number; y: number } | null>(null);

  const anchors = chassisId === 'SCOUT' ? SCOUT_ANCHORS : null;
  const callouts = useMemo(
    () =>
      (chassisId === 'SCOUT' ? SCOUT_CALLOUTS : DEFAULT_CALLOUTS).filter(
        (c) => c.slot !== 'PDAT' || maxPdat > 0
      ),
    [chassisId, maxPdat]
  );

  useEffect(() => {
    setImgError(false);
    setImgBox(null);
  }, [frame.imageSrc]);

  const measureImageBox = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    setContainerSize({ width: cw, height: ch });

    const img = imgRef.current;
    if (!img || imgError || cw <= 0 || ch <= 0 || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      setImgBox(null);
      return;
    }

    const containerRatio = cw / ch;
    const imageRatio = img.naturalWidth / img.naturalHeight;
    if (imageRatio > containerRatio) {
      const width = cw;
      const height = cw / imageRatio;
      setImgBox({ left: 0, top: (ch - height) / 2, width, height });
    } else {
      const height = ch;
      const width = ch * imageRatio;
      setImgBox({ left: (cw - width) / 2, top: 0, width, height });
    }
  }, [imgError]);

  useEffect(() => {
    measureImageBox();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measureImageBox());
    observer.observe(container);
    return () => observer.disconnect();
  }, [measureImageBox]);

  useLayoutEffect(() => {
    if (!selectedSlot || !anchors || !anchors[selectedSlot]) {
      setLineStart(null);
      return;
    }
    const container = containerRef.current;
    const chip = chipRefs.current[selectedSlot];
    const def = callouts.find((c) => c.slot === selectedSlot);
    if (!container || !chip || !def) {
      setLineStart(null);
      return;
    }
    const cRect = container.getBoundingClientRect();
    const bRect = chip.getBoundingClientRect();
    const x = def.side === 'left' ? bRect.right - cRect.left : bRect.left - cRect.left;
    const y = bRect.top + bRect.height / 2 - cRect.top;
    setLineStart((prev) => (prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.y - y) < 0.5 ? prev : { x, y }));
  }, [selectedSlot, anchors, callouts, containerSize, loadout]);

  const isSwapped = (slot: PartSlot): boolean => {
    if (slot === 'PDAT') return loadout.pdatCount !== starter.pdatCount;
    return getLoadoutPartId(loadout, slot) !== getLoadoutPartId(starter, slot);
  };

  const getShortTag = (slot: PartSlot): string | null => {
    if (!isSwapped(slot)) return null;
    if (slot === 'PDAT') return `x${loadout.pdatCount}`;
    const id = getLoadoutPartId(loadout, slot);
    if (!id) return 'EMPTY';
    return PARTS[id]?.shortName ?? null;
  };

  const activeAnchor =
    selectedSlot && anchors && imgBox ? anchors[selectedSlot] ?? null : null;
  const activeDot =
    activeAnchor && imgBox
      ? {
          x: imgBox.left + (activeAnchor.xPct / 100) * imgBox.width,
          y: imgBox.top + (activeAnchor.yPct / 100) * imgBox.height,
        }
      : null;

  return (
    <div className="relative overflow-hidden rounded-sm border border-[#4E5B45] bg-[#0E110E]">
      {/* Viewport image or layered SVG rig fallback */}
      <div
        ref={containerRef}
        className="relative h-64 w-full overflow-hidden sm:h-72"
      >
        {!imgError ? (
          <>
            <img
              src={frame.imageSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-md brightness-[0.28]"
            />
            <img
              ref={imgRef}
              src={frame.imageSrc}
              alt={`${frame.designation} loadout diagram`}
              referrerPolicy="no-referrer"
              onLoad={measureImageBox}
              onError={() => setImgError(true)}
              className="relative z-10 h-full w-full object-contain opacity-95"
            />
          </>
        ) : (
          <div className="relative z-10 flex h-full w-full items-center justify-center bg-[#151914]">
            <svg viewBox="0 0 120 140" className="h-52 w-44" role="img" aria-label="Fallback layered mech diagram">
              <rect x="46" y="10" width="28" height="20" fill={isSwapped('HEAD') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
              <rect x="38" y="34" width="44" height="42" fill={isSwapped('TORSO') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
              <rect x="16" y="38" width="18" height="44" fill={isSwapped('ARMS') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
              <rect x="86" y="38" width="18" height="44" fill={isSwapped('ARMS') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
              <rect x="38" y="80" width="18" height="48" fill={isSwapped('LEGS') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
              <rect x="64" y="80" width="18" height="48" fill={isSwapped('LEGS') ? '#D69A3A' : '#4E5B45'} fillOpacity="0.35" stroke="#7DA36B" strokeWidth="1" />
            </svg>
          </div>
        )}

        {/* Single selected-slot leader line anchored to the actual rendered image box */}
        {activeDot && lineStart && containerSize.width > 0 && containerSize.height > 0 ? (
          <svg
            viewBox={`0 0 ${containerSize.width} ${containerSize.height}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          >
            <line
              x1={lineStart.x}
              y1={lineStart.y}
              x2={activeDot.x}
              y2={activeDot.y}
              stroke="#D69A3A"
              strokeWidth="1.5"
              strokeOpacity="0.95"
            />
            <circle
              cx={activeDot.x}
              cy={activeDot.y}
              r="5"
              fill="#0E110E"
              fillOpacity="0.7"
              stroke="#D69A3A"
              strokeWidth="1.5"
            />
            <circle
              cx={activeDot.x}
              cy={activeDot.y}
              r="2.25"
              fill="#D69A3A"
            />
          </svg>
        ) : null}

        {/* Tappable edge callout chips */}
        {callouts.map((c) => {
          const swapped = isSwapped(c.slot);
          const active = selectedSlot === c.slot;
          const shortTag = getShortTag(c.slot);
          return (
            <button
              key={c.slot}
              ref={(el) => {
                chipRefs.current[c.slot] = el;
              }}
              type="button"
              onClick={() => onSelectSlot(c.slot)}
              style={{ top: `${c.topPct}%` }}
              className={`absolute z-30 min-h-[24px] -translate-y-1/2 rounded-sm border px-1.5 py-0.5 text-left font-mono text-[9px] leading-none transition-colors ${
                c.side === 'left' ? 'left-1.5' : 'right-1.5 text-right'
              } ${
                active
                  ? 'border-[#D69A3A] bg-[#2D3628] text-[#D69A3A]'
                  : swapped
                    ? 'border-[#D69A3A]/75 bg-[#0E110E]/90 text-[#D69A3A]'
                    : 'border-[#4E5B45]/80 bg-[#0E110E]/82 text-[#D8D7C8] hover:border-[#D69A3A]/70'
              }`}
            >
              <span className="font-semibold tracking-[0.06em]">{c.label}</span>
              {shortTag ? (
                <span className="ml-1 text-[8px] opacity-90">· {shortTag}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Caption strip below art showing live derived MASS */}
      <div className="flex items-center justify-between border-t border-[#343B32] bg-[#151914] px-3 py-1.5 text-[11px]">
        <span className="font-stencil font-semibold text-[#D8D7C8]">
          {frame.designation}
        </span>
        <span
          className={`tabular-telemetry ${
            isOverweight ? 'font-semibold text-[#D69A3A]' : 'text-[#A2A496]'
          }`}
        >
          {massTons.toFixed(1)} / {weightLimitTons.toFixed(1)}T
        </span>
      </div>
    </div>
  );
}
