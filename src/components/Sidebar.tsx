import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Grid2x2,
  ListMusic,
  Search,
  X,
} from 'lucide-react';
import { BOOK_CATEGORIES, BOOK_MODULES, BookCategory } from '../data/bookCatalog';
import { BassStringCount, InstrumentType, SidebarEntry } from '../engine/workbookEngine';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activePart: number;
  instrument: InstrumentType;
  bassStrings?: BassStringCount;
  onSelectPart: (part: number) => void;
  entries: SidebarEntry[];
  activeSectionId: string;
  onJumpToSection: (sectionId: string) => void;
  viewMode: 'all' | 'single';
  onViewModeChange: (mode: 'all' | 'single') => void;
}

const CATEGORY_ICON: Record<BookCategory, React.ReactNode> = {
  explorer: <Compass className="w-3.5 h-3.5" />,
  education: <GraduationCap className="w-3.5 h-3.5" />,
  scales: <ListMusic className="w-3.5 h-3.5" />,
  chords: <Grid2x2 className="w-3.5 h-3.5" />,
  technique: <Flame className="w-3.5 h-3.5" />,
};

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onCloseMobile,
  activePart,
  instrument,
  bassStrings = 4,
  onSelectPart,
  entries,
  activeSectionId,
  onJumpToSection,
  viewMode,
  onViewModeChange,
}) => {
  const [filterText, setFilterText] = useState('');

  const filteredEntries = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.label.toLowerCase().includes(q));
  }, [entries, filterText]);

  const isPiano = instrument === 'piano';
  const isHarmonica = instrument === 'harmonica';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/85 dark:bg-[#0c0819]/92 backdrop-blur-xl border-r border-violet-200/70 dark:border-violet-400/20">
      {/* Tier 1: Structured Library grouped by study area */}
      <div className="px-3.5 pt-4 pb-3 border-b border-violet-200/70 dark:border-violet-400/15 overflow-y-auto max-h-[48vh]">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-violet-300/55">
            Biblioteca ({BOOK_MODULES.length} Módulos)
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú lateral"
            className="lg:hidden p-1 rounded-full text-slate-500 hover:bg-violet-50 dark:hover:bg-violet-500/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {BOOK_CATEGORIES.map((cat) => {
            const mods = BOOK_MODULES.filter((m) => m.category === cat.id);
            return (
              <div key={cat.id}>
                <div className="flex items-center gap-1.5 px-1.5 mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-violet-300/50">
                  {CATEGORY_ICON[cat.id]}
                  <span>{cat.label}</span>
                </div>
                <div className="space-y-0.5">
                  {mods.map((mod) => {
                    const isActive = mod.part === activePart;
                    const displayTitle =
                      mod.part === 4
                        ? isPiano
                          ? 'Teclado Completo'
                          : isHarmonica
                          ? 'Armónica Completa (10c)'
                          : instrument === 'bass'
                          ? `Diapasón Bajo (${bassStrings}c)`
                          : mod.shortTitle
                        : mod.shortTitle;
                    return (
                      <button
                        key={mod.part}
                        type="button"
                        onClick={() => {
                          onSelectPart(mod.part);
                          setFilterText('');
                          onCloseMobile();
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-full text-left text-xs transition cursor-pointer ${
                          isActive
                            ? 'bg-violet-100/90 dark:bg-violet-600/28 text-violet-800 dark:text-violet-100 font-bold ring-1 ring-violet-300/80 dark:ring-violet-400/40 shadow-xs'
                            : 'text-slate-700 dark:text-violet-100/75 hover:bg-violet-50/80 dark:hover:bg-violet-500/15 font-medium'
                        }`}
                      >
                        <span className="truncate flex items-center gap-2">
                          <span
                            className={`font-mono-tab text-[10px] w-6 shrink-0 ${
                              isActive
                                ? 'text-violet-700 dark:text-violet-300 font-bold'
                                : 'text-slate-400 dark:text-violet-300/45'
                            }`}
                          >
                            {mod.roman}
                          </span>
                          <span className="truncate">{displayTitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Active Book Outline / Quick Jump */}
      <div className="flex-1 min-h-0 flex flex-col px-3.5 py-3">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-violet-300/55">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Índice Activo</span>
          </div>
          {activePart !== 4 && activePart !== 14 && activePart !== 15 && (
            <div className="xl:hidden inline-flex rounded-full bg-violet-50 dark:bg-[#17112b] p-0.5 text-[10px] font-semibold border border-violet-200/80 dark:border-violet-400/25">
              <button
                type="button"
                onClick={() => onViewModeChange('all')}
                className={`px-2 py-0.5 rounded-full ${
                  viewMode === 'all'
                    ? 'bg-white dark:bg-violet-600/45 text-violet-900 dark:text-white'
                    : 'text-slate-500 dark:text-violet-300/60'
                }`}
              >
                Todo
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('single')}
                className={`px-2 py-0.5 rounded-full ${
                  viewMode === 'single'
                    ? 'bg-white dark:bg-violet-600/45 text-violet-900 dark:text-white'
                    : 'text-slate-500 dark:text-violet-300/60'
                }`}
              >
                Actual
              </button>
            </div>
          )}
        </div>

        {/* Search filter for quick chapter/chord lookup */}
        {entries.length > 6 && (
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-violet-300/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrar sección..."
              className="w-full pl-8.5 pr-3 py-1.5 text-xs rounded-full bg-violet-50/70 dark:bg-[#161029] border border-violet-200/80 dark:border-violet-400/25 text-slate-800 dark:text-violet-100 placeholder:text-slate-400 dark:placeholder:text-violet-300/45 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
        )}

        <nav className="flex-1 overflow-y-auto space-y-0.5 pr-1">
          {filteredEntries.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-violet-300/50 px-2 py-3">
              Sin coincidencias para &ldquo;{filterText}&rdquo;
            </p>
          ) : (
            filteredEntries.map((en) => {
              const isAct = en.id === activeSectionId;
              return (
                <button
                  key={en.id}
                  type="button"
                  onClick={() => {
                    onJumpToSection(en.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs transition truncate cursor-pointer ${
                    isAct
                      ? 'bg-violet-100/85 dark:bg-violet-600/25 text-violet-800 dark:text-violet-100 font-semibold ring-1 ring-violet-200/80 dark:ring-violet-400/30'
                      : 'text-slate-600 dark:text-violet-200/65 hover:bg-violet-50/70 dark:hover:bg-violet-500/12 hover:text-slate-900 dark:hover:text-violet-100'
                  }`}
                  title={en.label}
                >
                  {en.label}
                </button>
              );
            })
          )}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      {open && (
        <aside className="no-print hidden lg:block w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Drawer Overlay */}
      {open && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
