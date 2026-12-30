import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ORIGINS } from '../data/catalog';
import { PROLOGUE_SLIDES } from '../data/prologue';
import { useGame } from '../store/gameStore';
import { StoryViewportImage } from '../components/StoryViewportImage';
import { displayName, fillPlayerPronouns } from '../engine/pronouns';

const CHARS_PER_TICK = 1;
const TICK_MS = 33; // ~30 chars/sec

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function IntroPrologueScreen() {
  const { activeCampaign, finishPrologue } = useGame();
  const [slideIdx, setSlideIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const total = PROLOGUE_SLIDES.length;
  const slide = PROLOGUE_SLIDES[slideIdx] ?? PROLOGUE_SLIDES[0];
  const rawText =
    slide.originBody && activeCampaign
      ? slide.originBody[activeCampaign.origin]
      : slide.body;
  const fullText = activeCampaign
    ? fillPlayerPronouns(rawText, activeCampaign.playerSex, displayName(activeCampaign))
    : rawText;

  const [visibleChars, setVisibleChars] = useState(() =>
    reducedMotion ? fullText.length : 0
  );

  useEffect(() => {
    if (reducedMotion) {
      setVisibleChars(fullText.length);
      return;
    }

    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return fullText.length;
        }
        return Math.min(fullText.length, prev + CHARS_PER_TICK);
      });
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [slideIdx, fullText, reducedMotion]);

  const isTyping = !reducedMotion && visibleChars < fullText.length;
  const isFirst = slideIdx === 0;
  const isLast = slideIdx === total - 1;
  const displayedText = isTyping ? fullText.slice(0, visibleChars) : fullText;

  const handleFinishTyping = () => {
    if (isTyping) {
      setVisibleChars(fullText.length);
    }
  };

  const handleNext = () => {
    if (isTyping) {
      setVisibleChars(fullText.length);
      return;
    }
    if (isLast) {
      finishPrologue();
    } else {
      setSlideIdx((prev) => Math.min(total - 1, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (isFirst) return;
    setSlideIdx((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#0E110E] text-[#D8D7C8]">
      {/* Top progress header */}
      <header className="flex items-center justify-between gap-3 border-b border-[#343B32] bg-[#151914] px-4 py-2.5 pt-safe">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="tabular-telemetry shrink-0 text-xs font-semibold text-[#D69A3A]">
              PROLOGUE {slide.code} / 0{total}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5" aria-hidden="true">
            {PROLOGUE_SLIDES.map((s) => (
              <span
                key={s.code}
                className={`h-1 flex-1 transition-colors ${
                  s.index < slideIdx
                    ? 'bg-[#7DA36B]'
                    : s.index === slideIdx
                      ? 'bg-[#D69A3A]'
                      : 'bg-[#343B32]'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={finishPrologue}
          className="min-h-[44px] shrink-0 rounded-sm border border-[#4E5B45] bg-[#1F251C] px-3.5 font-stencil text-xs font-semibold tracking-[0.12em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
        >
          SKIP
        </button>
      </header>

      <main className="flex flex-1 flex-col justify-between px-4 py-4 pb-safe">
        <div className="space-y-4">
          {/* Upper still — whole image uncropped, no center-screen text */}
          <StoryViewportImage
            src={slide.imageSrc}
            alt={slide.imageAlt}
            orientation={slide.orientation}
            heightClass={slide.orientation === 'portrait' ? 'h-60 sm:h-72' : 'h-48 sm:h-56'}
            drift={!reducedMotion}
          />

          {/* Text panel below still */}
          <section
            onClick={handleFinishTyping}
            role="region"
            aria-label={slide.title}
            className="min-h-[210px] cursor-pointer select-none rounded-sm border border-[#343B32] bg-[#151914] p-4 transition-colors hover:border-[#4E5B45]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#343B32] pb-2">
              <span className="font-stencil text-[11px] font-semibold tracking-[0.14em] text-[#D69A3A]">
                {slide.code === '04' && activeCampaign
                  ? `PERSONNEL FILE // ${ORIGINS[activeCampaign.origin].label.toUpperCase()}`
                  : slide.tag}
              </span>
              {slide.showCallsign && activeCampaign ? (
                <span className="tabular-telemetry text-[11px] text-[#7DA36B]">
                  {activeCampaign.callsign}
                </span>
              ) : null}
            </div>

            <h1 className="font-stencil mt-2.5 text-2xl font-bold leading-tight tracking-[0.06em] text-[#D8D7C8]">
              {slide.title}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-[#D8D7C8]/92">
              {displayedText}
              {isTyping ? (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-[2px] bg-[#D69A3A]"
                />
              ) : null}
            </p>
          </section>
        </div>

        {/* Bottom navigation row */}
        <footer className="mt-5 flex items-center gap-2.5">
          {!isFirst ? (
            <button
              type="button"
              onClick={handleBack}
              className="flex min-h-[48px] items-center justify-center gap-1 rounded-sm border border-[#4E5B45] bg-[#1F251C] px-4 font-stencil text-sm font-semibold tracking-[0.1em] text-[#D8D7C8] transition-colors hover:border-[#D69A3A]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>BACK</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleNext}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-sm border border-[#D69A3A] bg-[#D69A3A] px-4 font-stencil text-base font-bold tracking-[0.12em] text-[#0E110E] transition-opacity hover:opacity-90"
          >
            <span>{isLast && !isTyping ? 'ENTER BAY 2' : 'NEXT'}</span>
            {!isLast || isTyping ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : null}
          </button>
        </footer>
      </main>
    </div>
  );
}
