import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Music, Play, Search, Square, Volume2, X } from 'lucide-react';
import {
  LIBRARY_PROGRESSIONS,
  LIBRARY_SCALES,
  LibraryBookId,
  LibraryProgressionItem,
  LibraryScaleItem,
  ResolvedLibraryProgression,
  ResolvedLibraryScale,
  filterLibraryProgressions,
  filterLibraryScales,
  getCochraneScaleChapters,
  getProgressionBooksMeta,
  getScaleBooksMeta,
  resolveLibraryProgressionForKey,
  resolveLibraryScaleForKey,
} from '../utils/libraryHarmonicCatalog';
import { CIRCLE_OF_FIFTHS_KEYS, pcToCircleIndex } from '../utils/harmonicGeometry';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatNoteName, formatProgressionText } from '../utils/musicNotation';

export interface LibraryHarmonicPickerProps {
  scopeId: 'cof' | 'tonnetz' | 'spiral';
  keyPc: number;
  darkMode: boolean;
  defaultTab?: 'scales' | 'progressions';
  defaultScaleBook?: LibraryBookId | 'all';
  defaultProgressionBook?: LibraryBookId | 'all';
  activeScaleId: string | null;
  activeProgressionId: string | null;
  isPlaying: boolean;
  compact?: boolean;
  onApplyScale: (scale: LibraryScaleItem, resolved: ResolvedLibraryScale, playAudio: boolean) => void;
  onClearScale: () => void;
  onSelectProgression: (prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => void;
  onPlayProgression: (prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => void;
  onStopPlayback: () => void;
}

const MAX_SELECT_OPTIONS = 260;

export const LibraryHarmonicPicker: React.FC<LibraryHarmonicPickerProps> = ({
  scopeId,
  keyPc,
  darkMode,
  defaultTab = 'scales',
  defaultScaleBook = 'part7_patterns',
  defaultProgressionBook = 'part12_linear',
  activeScaleId,
  activeProgressionId,
  isPlaying,
  compact = false,
  onApplyScale,
  onClearScale,
  onSelectProgression,
  onPlayProgression,
  onStopPlayback,
}) => {
  const { notation } = useAppSettings();
  const [tab, setTab] = useState<'scales' | 'progressions'>(defaultTab);
  const [scaleBook, setScaleBook] = useState<LibraryBookId | 'all'>(defaultScaleBook);
  const [cochraneChapter, setCochraneChapter] = useState<string>('Cap. 4 · Escalas Comunes');
  const [scaleQuery, setScaleQuery] = useState('');
  const [selectedScaleId, setSelectedScaleId] = useState<string>('');

  const [progBook, setProgBook] = useState<LibraryBookId | 'all'>(defaultProgressionBook);
  const [progQuery, setProgQuery] = useState('');
  const [selectedProgId, setSelectedProgId] = useState<string>('');

  const keyInfo = CIRCLE_OF_FIFTHS_KEYS[pcToCircleIndex(keyPc)];
  const preferFlats = keyInfo.accidentalType === 'flat';

  const scaleBooks = useMemo(() => getScaleBooksMeta(), []);
  const progBooks = useMemo(() => getProgressionBooksMeta(), []);
  const cochraneChapters = useMemo(() => getCochraneScaleChapters(), []);

  const filteredScales = useMemo(
    () =>
      filterLibraryScales(
        scaleBook,
        scaleQuery,
        scaleBook === 'part8_cochrane' ? cochraneChapter : undefined
      ),
    [scaleBook, scaleQuery, cochraneChapter]
  );

  const filteredProgs = useMemo(
    () => filterLibraryProgressions(progBook, progQuery),
    [progBook, progQuery]
  );

  // Keep selectedScaleId valid within filtered results
  useEffect(() => {
    if (activeScaleId && filteredScales.some((s) => s.id === activeScaleId)) {
      setSelectedScaleId(activeScaleId);
      return;
    }
    if (!selectedScaleId || !filteredScales.some((s) => s.id === selectedScaleId)) {
      setSelectedScaleId(filteredScales[0]?.id ?? '');
    }
  }, [activeScaleId, filteredScales, selectedScaleId]);

  // Keep selectedProgId valid within filtered results
  useEffect(() => {
    if (activeProgressionId && filteredProgs.some((p) => p.id === activeProgressionId)) {
      setSelectedProgId(activeProgressionId);
      return;
    }
    if (!selectedProgId || !filteredProgs.some((p) => p.id === selectedProgId)) {
      setSelectedProgId(filteredProgs[0]?.id ?? '');
    }
  }, [activeProgressionId, filteredProgs, selectedProgId]);

  const currentScale = useMemo(
    () => filteredScales.find((s) => s.id === selectedScaleId) ?? filteredScales[0] ?? null,
    [filteredScales, selectedScaleId]
  );

  const currentProg = useMemo(
    () => filteredProgs.find((p) => p.id === selectedProgId) ?? filteredProgs[0] ?? null,
    [filteredProgs, selectedProgId]
  );

  const resolvedScale = useMemo(
    () => (currentScale ? resolveLibraryScaleForKey(currentScale, keyPc, preferFlats) : null),
    [currentScale, keyPc, preferFlats]
  );

  const resolvedProg = useMemo(
    () => (currentProg ? resolveLibraryProgressionForKey(currentProg, keyPc, preferFlats) : null),
    [currentProg, keyPc, preferFlats]
  );

  const visibleScales = filteredScales.slice(0, MAX_SELECT_OPTIONS);
  const visibleProgs = filteredProgs.slice(0, MAX_SELECT_OPTIONS);

  const accentBtn =
    scopeId === 'spiral'
      ? 'bg-emerald-600 hover:bg-emerald-700'
      : 'bg-violet-600 hover:bg-violet-700';

  return (
    <div
      data-testid={`library-harmonic-picker-${scopeId}`}
      className={`rounded-2xl border ${
        darkMode
          ? 'border-violet-400/20 bg-[#140e29]/95 text-violet-100'
          : 'border-violet-200/80 bg-violet-50/45 text-slate-800'
      } ${compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'}`}
    >
      {/* Top Row: Title + Escalas / Progresiones Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <BookOpen className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0" />
          <span className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
            Biblioteca de Todos los Libros
          </span>
          <span className="hidden sm:inline-block text-[10.5px] font-mono-tab font-semibold px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-[#1e163d] text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-400/20">
            Tono: {formatNoteName(keyInfo.majorSym, notation)}
          </span>
        </div>

        <div
          role="group"
          aria-label={`Explorar escalas o progresiones de libros en ${scopeId}`}
          className="inline-flex rounded-xl p-0.5 bg-white dark:bg-[#0e091f] border border-violet-200/80 dark:border-violet-400/25 text-[11px] font-bold"
        >
          <button
            type="button"
            aria-pressed={tab === 'scales'}
            onClick={() => setTab('scales')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition cursor-pointer ${
              tab === 'scales'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-violet-300/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Music className="w-3 h-3" />
            <span>Escalas ({LIBRARY_SCALES.length})</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === 'progressions'}
            onClick={() => setTab('progressions')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition cursor-pointer ${
              tab === 'progressions'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-violet-300/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Play className="w-3 h-3" />
            <span>Progresiones ({LIBRARY_PROGRESSIONS.length})</span>
          </button>
        </div>
      </div>

      {/* SCALES TAB */}
      {tab === 'scales' && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <select
              aria-label={`Filtrar escalas por libro (${scopeId})`}
              value={scaleBook}
              onChange={(e) => setScaleBook(e.target.value as LibraryBookId | 'all')}
              className="sm:col-span-5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1a1335] border border-violet-200/90 dark:border-violet-400/25 text-slate-800 dark:text-violet-100"
            >
              <option value="all">Todos los libros ({LIBRARY_SCALES.length})</option>
              {scaleBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortLabel} ({b.count})
                </option>
              ))}
            </select>

            {scaleBook === 'part8_cochrane' && (
              <select
                aria-label={`Filtrar capítulo de Cochrane (${scopeId})`}
                value={cochraneChapter}
                onChange={(e) => setCochraneChapter(e.target.value)}
                className="sm:col-span-4 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1a1335] border border-violet-200/90 dark:border-violet-400/25 text-slate-800 dark:text-violet-100"
              >
                <option value="all">Todos los capítulos (1390)</option>
                {cochraneChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.label}
                  </option>
                ))}
              </select>
            )}

            <div
              className={`relative ${
                scaleBook === 'part8_cochrane' ? 'sm:col-span-3' : 'sm:col-span-7'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-violet-300/60 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label={`Buscar escala en los libros (${scopeId})`}
                value={scaleQuery}
                onChange={(e) => setScaleQuery(e.target.value)}
                placeholder="Buscar escala, modo o fórmula…"
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-[#100a21] border border-violet-200/90 dark:border-violet-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-violet-300/45"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Seleccionar escala del libro (${scopeId})`}
              value={currentScale?.id ?? ''}
              onChange={(e) => {
                const sc = filteredScales.find((x) => x.id === e.target.value);
                if (sc) {
                  setSelectedScaleId(sc.id);
                  const res = resolveLibraryScaleForKey(sc, keyPc, preferFlats);
                  onApplyScale(sc, res, true);
                }
              }}
              className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1a1335] border border-emerald-300/80 dark:border-emerald-400/30 text-slate-900 dark:text-white"
            >
              {visibleScales.length === 0 ? (
                <option value="">Sin escalas que coincidan…</option>
              ) : (
                visibleScales.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {scaleBook === 'all' ? `[${sc.bookLabel}] ${sc.name}` : sc.name} · ({sc.semitones.length} notas)
                  </option>
                ))
              )}
              {filteredScales.length > MAX_SELECT_OPTIONS && (
                <option disabled value="__more__">
                  … y {filteredScales.length - MAX_SELECT_OPTIONS} más (filtra por libro o texto)
                </option>
              )}
            </select>

            <button
              type="button"
              disabled={!currentScale || !resolvedScale}
              onClick={() => {
                if (currentScale && resolvedScale) {
                  onApplyScale(currentScale, resolvedScale, true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white transition cursor-pointer shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ver y Escuchar</span>
            </button>

            {activeScaleId && (
              <button
                type="button"
                onClick={onClearScale}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-violet-400/30 bg-white dark:bg-[#1a1335] text-slate-700 dark:text-violet-200 hover:text-rose-600 transition cursor-pointer shrink-0"
                title="Quitar superposición de escala y volver a acordes"
              >
                <X className="w-3.5 h-3.5" />
                <span>Quitar escala</span>
              </button>
            )}
          </div>

          {resolvedScale && (
            <div className="rounded-xl px-3 py-2 bg-white/90 dark:bg-[#0f0a21] border border-emerald-200/80 dark:border-emerald-400/20 text-[11px] flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                    <span data-no-translate="true">{formatNoteName(resolvedScale.rootName, notation)}</span>{' '}
                    {resolvedScale.item.name}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    {resolvedScale.item.bookLabel}
                  </span>
                  <span className="text-slate-400 dark:text-violet-300/60 truncate">
                    {resolvedScale.item.group.replace(' :: ', ' · ')}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono-tab">
                  <span className="text-slate-700 dark:text-violet-100 font-bold">
                    Notas: {resolvedScale.noteNames.map((n) => formatNoteName(n, notation)).join(' · ')}
                  </span>
                  <span className="text-slate-500 dark:text-violet-300/75">
                    Fórmula: {resolvedScale.formula}
                  </span>
                </div>
              </div>
              {activeScaleId === resolvedScale.item.id && (
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-600 text-white shrink-0">
                  Activa en mapa
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* PROGRESSIONS TAB */}
      {tab === 'progressions' && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <select
              aria-label={`Filtrar progresiones por libro (${scopeId})`}
              value={progBook}
              onChange={(e) => setProgBook(e.target.value as LibraryBookId | 'all')}
              className="sm:col-span-6 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1a1335] border border-violet-200/90 dark:border-violet-400/25 text-slate-800 dark:text-violet-100"
            >
              <option value="all">Todos los libros ({LIBRARY_PROGRESSIONS.length})</option>
              {progBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.shortLabel} ({b.count})
                </option>
              ))}
            </select>

            <div className="relative sm:col-span-6">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-violet-300/60 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label={`Buscar progresión en los libros (${scopeId})`}
                value={progQuery}
                onChange={(e) => setProgQuery(e.target.value)}
                placeholder="Buscar progresión, estándar o acorde…"
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-[#100a21] border border-violet-200/90 dark:border-violet-400/25 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-violet-300/45"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Seleccionar progresión del libro (${scopeId})`}
              value={currentProg?.id ?? ''}
              onChange={(e) => {
                const pr = filteredProgs.find((x) => x.id === e.target.value);
                if (pr) {
                  setSelectedProgId(pr.id);
                  const res = resolveLibraryProgressionForKey(pr, keyPc, preferFlats);
                  onSelectProgression(pr, res);
                }
              }}
              className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1a1335] border border-violet-300/80 dark:border-violet-400/30 text-slate-900 dark:text-white"
            >
              {visibleProgs.length === 0 ? (
                <option value="">Sin progresiones que coincidan…</option>
              ) : (
                visibleProgs.map((pr) => (
                  <option key={pr.id} value={pr.id}>
                    {progBook === 'all' ? `[${pr.bookLabel}] ${pr.name}` : pr.name}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              disabled={!currentProg || !resolvedProg}
              onClick={() => {
                if (isPlaying) {
                  onStopPlayback();
                } else if (currentProg && resolvedProg) {
                  onPlayProgression(currentProg, resolvedProg);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition cursor-pointer shrink-0 disabled:opacity-45 ${
                isPlaying ? 'bg-rose-600 hover:bg-rose-700' : accentBtn
              }`}
            >
              {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Detener' : 'Reproducir'}</span>
            </button>
          </div>

          {resolvedProg && (
            <div className="rounded-xl px-3 py-2 bg-white/90 dark:bg-[#0f0a21] border border-violet-200/80 dark:border-violet-400/20 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-extrabold text-violet-700 dark:text-violet-300">
                  {resolvedProg.item.name}
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                  {resolvedProg.item.bookLabel}
                </span>
              </div>
              <div className="mt-1 font-mono-tab font-bold text-slate-700 dark:text-violet-100 break-words">
                {formatProgressionText(resolvedProg.displayPreview, notation)}
              </div>
              {resolvedProg.item.romanPreview && (
                <div className="mt-0.5 text-[10.5px] font-mono-tab text-slate-500 dark:text-violet-300/70">
                  Grados: {resolvedProg.item.romanPreview}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
