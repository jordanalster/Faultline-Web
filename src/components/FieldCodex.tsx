import { useMemo, useState } from 'react';
import { ChevronLeft, Lock, Search, X } from 'lucide-react';
import {
  CODEX_CATEGORIES,
  FIELD_CODEX_ENTRIES,
  isCodexEntryUnlocked,
  type CodexCategory,
  type FullCodexEntry,
} from '../data/codex';
import { getRelationshipLabelForRomanceId } from '../engine/crewRelations';
import { fillPlayerPronouns } from '../engine/pronouns';
import type { PlayerSex, RomanceId, RomanceRecord } from '../types/crew';

const CODEX_ROMANCE_MAP: Record<string, { who: RomanceId; requireFlag?: string }> = {
  crew_droz: { who: 'droz', requireFlag: 'recruited_droz' },
  crew_sato: { who: 'sato', requireFlag: 'recruited_sato' },
  crew_okafor: { who: 'okafor' },
  rival_rourke: { who: 'rourke' },
};

interface FieldCodexProps {
  storyFlags: Record<string, boolean>;
  completedContractIds: string[];
  seenIds: string[];
  romance?: RomanceRecord;
  playerSex?: PlayerSex;
  onOpenEntry: (entryId: string) => void;
  onClose: () => void;
  backLabel?: string;
  onBack?: () => void;
}

export function FieldCodex({
  storyFlags,
  completedContractIds,
  seenIds,
  romance,
  playerSex,
  onOpenEntry,
  onClose,
  backLabel,
  onBack,
}: FieldCodexProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CodexCategory | 'ALL'>('ALL');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const entriesWithUnlock = useMemo(() => {
    return FIELD_CODEX_ENTRIES.map((entry) => ({
      entry,
      unlocked: isCodexEntryUnlocked(entry, storyFlags, completedContractIds),
    }));
  }, [storyFlags, completedContractIds]);

  const filteredEntries = useMemo(() => {
    return entriesWithUnlock.filter(({ entry, unlocked }) => {
      if (selectedCategory !== 'ALL' && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const inTitle = entry.title.toLowerCase().includes(normalizedQuery);
      const inKeywords = entry.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery));
      if (!unlocked) {
        return inTitle || inKeywords;
      }
      const inSummary = entry.summary.toLowerCase().includes(normalizedQuery);
      const inSections = entry.sections.some(
        (s) =>
          s.heading.toLowerCase().includes(normalizedQuery) ||
          s.body.toLowerCase().includes(normalizedQuery)
      );
      return inTitle || inKeywords || inSummary || inSections;
    });
  }, [entriesWithUnlock, selectedCategory, normalizedQuery]);

  const activeEntry: FullCodexEntry | null = useMemo(() => {
    if (!activeEntryId) return null;
    const found = entriesWithUnlock.find((item) => item.entry.id === activeEntryId);
    return found && found.unlocked ? found.entry : null;
  }, [activeEntryId, entriesWithUnlock]);

  const handleSelectEntry = (entryId: string, unlocked: boolean) => {
    if (!unlocked) return;
    setActiveEntryId(entryId);
    onOpenEntry(entryId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E110E]/92 p-0 pt-safe pb-safe sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Field Codex"
    >
      <div className="flex h-full w-full max-w-xl flex-col overflow-hidden bg-[#151914] sm:h-auto sm:max-h-[88dvh] sm:rounded-sm sm:border sm:border-[#4E5B45]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#343B32] bg-[#1F251C] px-3 py-2.5">
          {activeEntry ? (
            <button
              type="button"
              onClick={() => setActiveEntryId(null)}
              className="flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#343B32] bg-[#151914] px-3 font-stencil text-xs tracking-[0.08em] text-[#D8D7C8] transition-colors hover:border-[#4E5B45]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>BACK</span>
            </button>
          ) : onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#343B32] bg-[#151914] px-3 font-stencil text-xs tracking-[0.08em] text-[#D8D7C8] transition-colors hover:border-[#4E5B45]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{backLabel ?? 'BACK'}</span>
            </button>
          ) : (
            <div className="w-[44px]" aria-hidden="true" />
          )}

          <span className="font-stencil text-sm font-bold tracking-[0.12em] text-[#D69A3A]">
            FIELD CODEX
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close codex"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm border border-[#343B32] bg-[#151914] text-[#D8D7C8] transition-colors hover:border-[#4E5B45]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeEntry ? (
          <div className="flex-1 overflow-y-auto p-4">
            <p className="font-stencil text-xs tracking-[0.12em] text-[#7DA36B]">
              {activeEntry.category}
            </p>
            <h2 className="font-stencil mt-1 text-xl font-bold text-[#D8D7C8]">
              {activeEntry.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#A2A496]">
              {fillPlayerPronouns(activeEntry.summary, playerSex)}
            </p>

            <div className="mt-4 space-y-3 border-t border-[#343B32] pt-4">
              {activeEntry.sections.map((section) => (
                <div
                  key={section.heading}
                  className="rounded-sm border border-[#343B32] bg-[#1F251C] p-3"
                >
                  <h3 className="font-stencil text-sm font-semibold text-[#D69A3A]">
                    {fillPlayerPronouns(section.heading, playerSex)}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#D8D7C8]/90">
                    {fillPlayerPronouns(section.body, playerSex)}
                  </p>
                </div>
              ))}
              {(() => {
                const map = CODEX_ROMANCE_MAP[activeEntry.id];
                if (!map || !romance) return null;
                if (map.requireFlag && !storyFlags[map.requireFlag]) return null;
                const label = getRelationshipLabelForRomanceId(
                  { romance, storyFlags, playerSex },
                  map.who
                );
                if (!label) return null;
                return (
                  <div className="rounded-sm border border-[#4E5B45] bg-[#1F251C] p-3">
                    <h3 className="font-stencil text-sm font-semibold text-[#D69A3A]">
                      Standing: {label}
                    </h3>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Search & Category Chips */}
            <div className="space-y-2.5 border-b border-[#343B32] bg-[#151914] p-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8C9187]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search files, rigs, weapons, crew..."
                  aria-label="Search Field Codex"
                  className="min-h-[44px] w-full rounded-sm border border-[#4E5B45] bg-[#0E110E] pr-3 pl-9 text-xs text-[#D8D7C8] placeholder:text-[#8C9187] focus:border-[#D69A3A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`min-h-[44px] rounded-sm border px-2.5 font-stencil text-[11px] font-semibold tracking-[0.08em] transition-colors ${
                    selectedCategory === 'ALL'
                      ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E]'
                      : 'border-[#343B32] bg-[#1F251C] text-[#A2A496] hover:border-[#4E5B45] hover:text-[#D8D7C8]'
                  }`}
                >
                  ALL
                </button>
                {CODEX_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`min-h-[44px] rounded-sm border px-2.5 font-stencil text-[11px] font-semibold tracking-[0.08em] transition-colors ${
                        active
                          ? 'border-[#D69A3A] bg-[#D69A3A] text-[#0E110E]'
                          : 'border-[#343B32] bg-[#1F251C] text-[#A2A496] hover:border-[#4E5B45] hover:text-[#D8D7C8]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Entry List */}
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {filteredEntries.length === 0 ? (
                <div className="rounded-sm border border-[#343B32] bg-[#1F251C] p-4 text-center text-xs text-[#A2A496]">
                  No codex entries match that filter.
                </div>
              ) : (
                filteredEntries.map(({ entry, unlocked }) => {
                  const isSeen = seenIds.includes(entry.id);
                  if (!unlocked) {
                    return (
                      <div
                        key={entry.id}
                        className="rounded-sm border border-[#343B32] bg-[#151914] p-3 opacity-65"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-stencil text-[10px] tracking-[0.12em] text-[#8C9187]">
                            {entry.category}
                          </span>
                          <span className="inline-flex items-center gap-1 font-stencil text-[10px] tracking-[0.1em] text-[#8C9187]">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>NO FILE YET</span>
                          </span>
                        </div>
                        <p className="font-stencil mt-1 text-sm font-bold text-[#8C9187]">
                          {entry.title}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleSelectEntry(entry.id, true)}
                      className="min-h-[56px] w-full rounded-sm border border-[#4E5B45] bg-[#1F251C] p-3 text-left transition-colors hover:border-[#D69A3A] hover:bg-[#2D3628]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-stencil text-[10px] tracking-[0.12em] text-[#7DA36B]">
                          {entry.category}
                        </span>
                        <span className="tabular-telemetry text-[10px] text-[#8C9187]">
                          {isSeen ? 'READ' : 'OPEN'}
                        </span>
                      </div>
                      <p className="font-stencil mt-0.5 text-sm font-bold text-[#D8D7C8]">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-snug text-[#A2A496]">
                        {fillPlayerPronouns(entry.summary, playerSex)}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
