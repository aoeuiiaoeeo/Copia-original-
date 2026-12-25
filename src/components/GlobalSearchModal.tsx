import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  CornerDownLeft,
  Flame,
  GraduationCap,
  Grid2x2,
  ListMusic,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { getGlobalSearchIndex } from '../utils/buildGlobalSearchIndex';
import {
  SearchFilterScope,
  SearchItem,
  rankSearchItems,
  splitHighlightSegments,
} from '../utils/globalSearch';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectItem: (item: SearchItem) => void;
}

const SCOPE_OPTIONS: Array<{ id: SearchFilterScope; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'module', label: '14 Módulos' },
  { id: 'scales', label: 'Escalas y Modos' },
  { id: 'chords', label: 'Acordes y Armonía' },
  { id: 'technique', label: 'Técnica' },
  { id: 'education', label: 'Educación' },
  { id: 'explorer', label: 'Explorador' },
];

const QUICK_SUGGESTIONS = [
  'Dórica',
  'Menor Armónica',
  'Maj7',
  'm7b5',
  'Sweep Picking',
  'Giant Steps',
  'Quiz',
  '5 Tipos',
  'Órbita',
  'Drop 2',
];

const KIND_LABELS: Record<SearchItem['kind'], string> = {
  module: 'Módulo',
  section: 'Sección',
  chord: 'Acorde',
  scale: 'Escala',
  orbit: 'Órbita',
  group: 'Grupo',
  study: 'Estándar',
  preset: 'Modo',
};

function CategoryIcon({ category }: { category: SearchItem['category'] }) {
  switch (category) {
    case 'explorer':
      return <Compass className="w-3.5 h-3.5" />;
    case 'education':
      return <GraduationCap className="w-3.5 h-3.5" />;
    case 'scales':
      return <ListMusic className="w-3.5 h-3.5" />;
    case 'chords':
      return <Grid2x2 className="w-3.5 h-3.5" />;
    case 'technique':
      return <Flame className="w-3.5 h-3.5" />;
    default:
      return <BookOpen className="w-3.5 h-3.5" />;
  }
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const segs = splitHighlightSegments(text, query);
  return (
    <>
      {segs.map((seg, i) =>
        seg.match ? (
          <mark
            key={i}
            className="bg-violet-200/85 dark:bg-violet-500/35 text-violet-950 dark:text-violet-100 rounded px-0.5 font-semibold"
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelectItem,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchFilterScope>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const allItems = useMemo(() => (open ? getGlobalSearchIndex() : []), [open]);

  const { results, total } = useMemo(
    () => rankSearchItems(allItems, query, scope, 50),
    [allItems, query, scope]
  );

  // Reset active selection when results change
  useEffect(() => {
    setActiveIdx(0);
  }, [query, scope, open]);

  // Autofocus input & lock body scroll when open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Scroll highlighted row into view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-search-idx="${activeIdx}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [activeIdx, open]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (results.length ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      return;
    }
    if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      onSelectItem(results[activeIdx]);
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[80] flex items-start justify-center px-3 sm:px-6 pt-[7vh] sm:pt-[10vh] pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Buscador global de la biblioteca"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 dark:bg-[#05030b]/72 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Frosted glass modal */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-violet-200/85 dark:border-violet-400/28 bg-white/95 dark:bg-[#110c21]/95 backdrop-blur-2xl shadow-[0_24px_80px_rgba(30,15,60,0.28)] dark:shadow-[0_24px_90px_rgba(0,0,0,0.72)] overflow-hidden flex flex-col max-h-[82vh]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-violet-200/70 dark:border-violet-400/18">
          <Search className="w-5 h-5 text-violet-600 dark:text-violet-300 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar escalas, acordes, libros, modos, ejercicios, quizzes..."
            aria-label="Buscar en los 14 módulos"
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-violet-200/45 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Limpiar búsqueda"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:text-violet-200/60 dark:hover:text-white hover:bg-violet-50 dark:hover:bg-violet-500/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-full text-[11px] font-mono-tab font-semibold text-slate-500 dark:text-violet-200/65 bg-violet-50 dark:bg-[#1a1333] border border-violet-200/80 dark:border-violet-400/25 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Category Filters */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-violet-200/55 dark:border-violet-400/12 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SCOPE_OPTIONS.map((opt) => {
            const active = scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-violet-600 dark:bg-violet-500 text-white shadow-xs'
                    : 'bg-violet-50/85 dark:bg-[#1a1333] text-slate-600 dark:text-violet-200/70 hover:bg-violet-100/90 dark:hover:bg-violet-500/25 border border-violet-200/70 dark:border-violet-400/20'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Quick suggestions when query is empty */}
        {!query.trim() && (
          <div className="px-4 sm:px-5 py-2.5 border-b border-violet-200/50 dark:border-violet-400/10 bg-violet-50/45 dark:bg-[#151029]/60 flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-violet-700/80 dark:text-violet-300/70 mr-1">
              <Sparkles className="w-3 h-3" />
              Sugerencias:
            </span>
            {QUICK_SUGGESTIONS.map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => {
                  setQuery(sug);
                  inputRef.current?.focus();
                }}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-medium text-violet-800 dark:text-violet-200 bg-white/90 dark:bg-[#1f173c] border border-violet-200/80 dark:border-violet-400/25 hover:border-violet-400 dark:hover:border-violet-400/60 transition cursor-pointer"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-2.5 sm:px-3 py-2 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-violet-100/85">
                No se encontraron resultados para &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-violet-200/55">
                Prueba con otro término (ej. <em>Dórica</em>, <em>Maj7</em>, <em>Leavitt</em>, <em>Sweep</em>) o cambia el filtro a <strong>Todo</strong>.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isAct = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-search-idx={idx}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onSelectItem(item);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 sm:px-3.5 py-2.5 rounded-2xl text-left transition cursor-pointer ${
                    isAct
                      ? 'bg-violet-100/90 dark:bg-violet-600/28 ring-1 ring-violet-300/85 dark:ring-violet-400/45'
                      : 'hover:bg-violet-50/70 dark:hover:bg-violet-500/12'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className={`mt-0.5 w-7 h-7 rounded-xl inline-flex items-center justify-center shrink-0 border ${
                        isAct
                          ? 'bg-white dark:bg-violet-500/35 border-violet-300 dark:border-violet-400/50 text-violet-700 dark:text-violet-100'
                          : 'bg-violet-50/90 dark:bg-[#1a1333] border-violet-200/75 dark:border-violet-400/20 text-violet-600 dark:text-violet-300/80'
                      }`}
                    >
                      <CategoryIcon category={item.category} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[10px] font-mono-tab font-bold text-violet-700 dark:text-violet-300 shrink-0">
                          {item.partRoman}
                        </span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                          <HighlightText text={item.title} query={query} />
                        </span>
                        <span className="hidden sm:inline text-[10px] font-semibold text-slate-500 dark:text-violet-200/55 shrink-0">
                          · {KIND_LABELS[item.kind]}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px] text-slate-500 dark:text-violet-200/60">
                        <span className="truncate max-w-[340px]">
                          <HighlightText text={item.subtitle} query={query} />
                        </span>
                        <span className="hidden md:inline font-mono-tab text-[10px] text-violet-600/80 dark:text-cyan-300/70 truncate max-w-[260px]">
                          {item.routePath}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition ${
                      isAct
                        ? 'text-violet-700 dark:text-violet-200 translate-x-0.5'
                        : 'text-slate-300 dark:text-violet-400/30'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-violet-200/65 dark:border-violet-400/15 bg-violet-50/40 dark:bg-[#0d091a]/80 flex items-center justify-between gap-3 text-[11px] text-slate-500 dark:text-violet-200/55">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1a1333] border border-violet-200/80 dark:border-violet-400/25 font-mono-tab text-[10px]">
                ↑↓
              </kbd>
              Navegar
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1a1333] border border-violet-200/80 dark:border-violet-400/25 font-mono-tab text-[10px]">
                <CornerDownLeft className="w-2.5 h-2.5 inline" />
              </kbd>
              Abrir
            </span>
          </div>
          <span className="font-mono-tab tabular-nums">
            {query.trim()
              ? `${results.length}${total > results.length ? ` de ${total}` : ''} resultado${total === 1 ? '' : 's'}`
              : `${allItems.length} entradas indexadas`}
          </span>
        </div>
      </div>
    </div>
  );
};
