import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Music,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  BassStringCount,
  InstrumentType,
  LATARSKI_KEYS,
  buildTonesPlayMidis,
  buildTransposedTones,
  formatStepStructure,
} from '../engine/workbookEngine';
import { playScaleSequence, stopTabPlayback } from '../engine/audioSynth';
import { STUMP_SCALES, StumpChapter, StumpScaleId } from '../data/joeStumpTypes';
import { JOE_STUMP_BOOK1_CHAPTERS, JOE_STUMP_BOOK1_META } from '../data/joeStumpChopShopData';
import { JOE_STUMP_BOOK2_CHAPTERS, JOE_STUMP_BOOK2_META } from '../data/joeStumpSweepData';
import { mapMidiToHarmonicaTab } from '../engine/harmonicaEngine';
import { SongsterrFigureCard } from './SongsterrFigureCard';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatKeyLabel, formatNoteName } from '../utils/musicNotation';

export const ALL_STUMP_CHAPTERS: StumpChapter[] = [
  ...JOE_STUMP_BOOK1_CHAPTERS,
  ...JOE_STUMP_BOOK2_CHAPTERS,
];

const CORE_REFERENCE_SCALE_IDS: StumpScaleId[] = [
  'minor',
  'harm_minor',
  'phryg_dom',
  'hung_minor',
  'mixed_minor',
  'minor_triad',
  'major_triad',
  'dim_triad',
  'dim7',
];

interface MetalMasterclassPart10Props {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  keyPc: number;
  viewMode: 'all' | 'single';
  darkMode: boolean;
  activeSectionId: string;
  onJumpToSection: (id: string) => void;
}

type BookFilter = 'all' | '1' | '2';

export const MetalMasterclassPart10: React.FC<MetalMasterclassPart10Props> = ({
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  keyPc,
  viewMode,
  darkMode,
  activeSectionId,
  onJumpToSection,
}) => {
  const { notation } = useAppSettings();
  const [bookFilter, setBookFilter] = useState<BookFilter>('all');
  const [transposeToGlobal, setTransposeToGlobal] = useState<boolean>(keyPc !== 0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showTheoryRef, setShowTheoryRef] = useState<boolean>(false);

  const prevKeyPcRef = useRef<number>(keyPc);
  const prevActiveSectionIdRef = useRef<string>(activeSectionId);

  // Engage global transposition automatically when user picks a new global key in TopBar
  useEffect(() => {
    if (prevKeyPcRef.current !== keyPc) {
      prevKeyPcRef.current = keyPc;
      setTransposeToGlobal(true);
    }
  }, [keyPc]);

  // Stop playback when unmounting Part X
  useEffect(() => {
    return () => {
      stopTabPlayback();
    };
  }, []);

  // Only adjust bookFilter when activeSectionId actually changes (e.g. clicking a chapter in Sidebar)
  useEffect(() => {
    if (prevActiveSectionIdRef.current === activeSectionId) return;
    prevActiveSectionIdRef.current = activeSectionId;
    if (!activeSectionId) return;
    if (activeSectionId.startsWith('sec-stump-b1-') && bookFilter === '2') {
      setBookFilter('1');
    } else if (activeSectionId.startsWith('sec-stump-b2-') && bookFilter === '1') {
      setBookFilter('2');
    }
  }, [activeSectionId, bookFilter]);

  const globalKeyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0],
    [keyPc]
  );

  const visibleChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = ALL_STUMP_CHAPTERS;
    if (bookFilter === '1') list = JOE_STUMP_BOOK1_CHAPTERS;
    else if (bookFilter === '2') list = JOE_STUMP_BOOK2_CHAPTERS;

    if (viewMode === 'single' && !q) {
      const exact = list.find((ch) => ch.id === activeSectionId);
      if (exact) return [exact];
      return [list[0]];
    }

    if (!q) return list;

    return list
      .map((ch) => {
        const chMatches =
          ch.title.toLowerCase().includes(q) ||
          ch.intro.toLowerCase().includes(q) ||
          (ch.subtitle || '').toLowerCase().includes(q);
        const matchedFigs = ch.figures.filter(
          (f) =>
            f.fig.toLowerCase().includes(q) ||
            f.title.toLowerCase().includes(q) ||
            f.description.toLowerCase().includes(q) ||
            (f.chordProg || '').toLowerCase().includes(q) ||
            STUMP_SCALES[f.scaleId].nameEs.toLowerCase().includes(q) ||
            String(f.bpm).includes(q)
        );
        if (matchedFigs.length > 0) {
          return { ...ch, figures: matchedFigs };
        }
        if (chMatches) return ch;
        return null;
      })
      .filter((x): x is StumpChapter => x !== null);
  }, [bookFilter, viewMode, activeSectionId, searchQuery]);

  const totalVisibleFigures = useMemo(
    () => visibleChapters.reduce((sum, ch) => sum + ch.figures.length, 0),
    [visibleChapters]
  );

  const currentChapterIdx = useMemo(
    () => ALL_STUMP_CHAPTERS.findIndex((c) => c.id === activeSectionId),
    [activeSectionId]
  );

  return (
    <div className="space-y-6 pb-20">
      {/* Master Editorial Header & Interactive Study Controls */}
      <section className="lesson-card !p-0 overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-stone-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tab text-amber-800 dark:text-amber-400 font-semibold mb-1.5">
            <span>Parte X · Colección Completa (2 Libros)</span>
            <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
              ·
            </span>
            <span className="text-stone-500 dark:text-slate-400">
              20 Capítulos · 162 Figuras Interactivas · Berklee Press
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-slate-100 text-balance">
            Joe Stump — Metal Shred &amp; Sweep Picking Masterclass
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-slate-300 max-w-4xl leading-relaxed">
            Edición estructurada en orden de estudio: primero{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              Libro 1: Metal Guitar Chop Shop
            </strong>{' '}
            (2014 · 88 figuras) y a continuación{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              Libro 2: Guitar Sweep Picking &amp; Arpeggios
            </strong>{' '}
            (2017 · 74 figuras · 87 tracks). Todas las figuras incluyen TAB Songsterr interactivo
            para Guitarra, Bajo (4/5/6c) y Piano, fórmulas + T/S + notas reales y transposición
            completa a las 12 tonalidades.
          </p>
        </div>

        {/* Interactive Toolbar: Book Switcher + Transposition + Theory Reference */}
        <div className="px-5 sm:px-7 py-3.5 bg-stone-50/90 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          {/* Book Switcher */}
          <div className="inline-flex flex-wrap rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800 gap-1">
            {(
              [
                { id: 'all', label: 'Ambos Libros (162)' },
                { id: '1', label: '1.º · Metal Chop Shop (88)' },
                { id: '2', label: '2.º · Sweep Picking (74)' },
              ] as { id: BookFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setBookFilter(tab.id);
                  if (viewMode === 'single') {
                    if (tab.id === '1') onJumpToSection('sec-stump-b1-cover');
                    if (tab.id === '2') onJumpToSection('sec-stump-b2-cover');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  bookFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Key Transposition Mode Toggle & Scale Reference */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setTransposeToGlobal(false)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  !transposeToGlobal
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Tonalidad Original
              </button>
              <button
                type="button"
                onClick={() => setTransposeToGlobal(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  transposeToGlobal
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Transponer a {formatKeyLabel(keyPc, notation)}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowTheoryRef((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                showTheoryRef
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                  : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-500'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Escalas y Fórmulas</span>
            </button>
          </div>
        </div>

        {/* Search & Quick Count Row */}
        <div className="px-5 sm:px-7 py-3 border-t border-stone-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura, canción (Brothers in Shred, Blackmore, Paganini), escala o BPM..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
          <div className="text-xs text-stone-500 dark:text-slate-400 font-medium font-mono-tab">
            Mostrando <strong className="text-stone-900 dark:text-slate-100">{totalVisibleFigures}</strong>{' '}
            {totalVisibleFigures === 1 ? 'figura' : 'figuras'} ·{' '}
            <strong className="text-stone-900 dark:text-slate-100">{visibleChapters.length}</strong>{' '}
            {visibleChapters.length === 1 ? 'sección' : 'secciones'}
          </div>
        </div>

        {/* Collapsible Reference Scales & Arpeggios Sheet (Formula + T/S + Real Notes + Audio) */}
        {showTheoryRef && (
          <div className="px-5 sm:px-7 py-4 border-t border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <h2 className="font-display text-sm font-bold text-stone-900 dark:text-slate-100">
                  Guía Maestra de Escalas y Arpegios de Joe Stump — en {formatKeyLabel(keyPc, notation)}
                </h2>
              </div>
              <span className="text-[11px] text-stone-500 dark:text-slate-400">
                Cambia la tonalidad arriba para transponer toda la tabla
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {CORE_REFERENCE_SCALE_IDS.map((sid) => {
                const def = STUMP_SCALES[sid];
                const tones = buildTransposedTones(def.tones, keyPc, globalKeyObj.preferFlats);
                const struct = formatStepStructure(tones, def.isScale);
                return (
                  <div
                    key={sid}
                    className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-3 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-900 dark:text-slate-100">
                          {formatNoteName(globalKeyObj.sym, notation)} {def.nameEs}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const midis = buildTonesPlayMidis(
                              tones,
                              keyPc,
                              def.isScale ? 'scale' : 'arpeggio'
                            );
                            playScaleSequence(midis, instrument, 0.2);
                          }}
                          className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition cursor-pointer"
                          title={`Escuchar ${formatNoteName(globalKeyObj.sym, notation)} ${def.shortTag}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="mt-1.5 space-y-0.5 text-[11px] font-mono-tab">
                        <div className="text-amber-800 dark:text-amber-300 font-semibold">
                          Fórmula: {tones.map((t) => t.deg).join(' – ')}
                        </div>
                        <div className="text-stone-600 dark:text-slate-400">
                          Estructura: {struct}
                        </div>
                        <div className="text-stone-900 dark:text-slate-100 font-bold">
                          Notas: {tones.map((t) => formatNoteName(t.note, notation)).join(' · ')}
                        </div>
                        {instrument === 'harmonica' && (
                          <div className="text-violet-700 dark:text-violet-300 font-bold pt-0.5">
                            Armónica:{' '}
                            {buildTonesPlayMidis(
                              tones,
                              keyPc,
                              def.isScale ? 'scale' : 'arpeggio'
                            )
                              .map((m) => mapMidiToHarmonicaTab(m, harmonicaKeyPc)?.tab || '·')
                              .join(' ')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Chapters & Figures Feed (Book 1 FIRST, Book 2 SECOND — pure structured musical content, zero book photos) */}
      {visibleChapters.length === 0 ? (
        <div className="lesson-card text-center py-10">
          <p className="text-sm font-semibold text-stone-600 dark:text-slate-300">
            No se encontraron figuras que coincidan con &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 transition cursor-pointer"
          >
            Mostrar las 162 figuras
          </button>
        </div>
      ) : (
        visibleChapters.map((chapter, idx) => {
          const prevBook = idx > 0 ? visibleChapters[idx - 1].book : null;
          const showBookDivider = prevBook !== chapter.book;
          const bookMeta = chapter.book === 1 ? JOE_STUMP_BOOK1_META : JOE_STUMP_BOOK2_META;

          return (
            <React.Fragment key={chapter.id}>
              {/* Book Header Divider whenever Book 1 or Book 2 begins */}
              {showBookDivider && (
                <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tab mb-1">
                      <span className="font-bold text-amber-900 dark:text-amber-300">
                        Libro {bookMeta.bookNum} de 2
                      </span>
                      <span aria-hidden="true" className="text-amber-700/50 dark:text-amber-500/50">
                        ·
                      </span>
                      <span className="text-stone-600 dark:text-slate-300">
                        {bookMeta.publisher} · ISBN {bookMeta.isbn}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white">
                      {bookMeta.title}{' '}
                      <span className="font-normal text-stone-600 dark:text-slate-300 text-base">
                        — {bookMeta.subtitle}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                      {bookMeta.tuningNote}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono-tab">
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      {bookMeta.chaptersCount} Capítulos · {bookMeta.figuresCount} Figuras
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-slate-400">
                      {bookMeta.pagesRange}
                    </div>
                  </div>
                </div>
              )}

              {/* Chapter Section matching Parts I–IX `.lesson-card` */}
              <section id={chapter.id} className="lesson-card scroll-mt-24 space-y-5">
                <div className="border-b-2 border-amber-700 dark:border-amber-600 pb-3.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tab text-stone-500 dark:text-slate-400 mb-1">
                    <span className="font-bold text-amber-800 dark:text-amber-400">
                      Libro {chapter.book}
                      {chapter.chapterNum > 0 ? ` · Capítulo ${chapter.chapterNum}` : ' · Guía'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.pages}</span>
                    {chapter.tracksRange && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-700 dark:text-slate-300 font-semibold">
                          {chapter.tracksRange}
                        </span>
                      </>
                    )}
                    {chapter.figures.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {chapter.figures.length}{' '}
                          {chapter.figures.length === 1 ? 'figura' : 'figuras'}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-slate-100 tracking-tight">
                    {chapter.title}
                  </h3>
                  {chapter.subtitle && (
                    <p className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-400 mt-0.5">
                      {chapter.subtitle}
                    </p>
                  )}
                  <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                    {chapter.intro}
                  </p>

                  {chapter.keyTakeaways && chapter.keyTakeaways.length > 0 && (
                    <div className="mt-3.5 rounded-xl bg-stone-50 dark:bg-slate-900/70 border border-stone-200/80 dark:border-slate-800 p-3.5">
                      <div className="text-xs font-bold text-amber-900 dark:text-amber-400 mb-1.5">
                        Claves técnicas de Joe Stump
                      </div>
                      <ul className="space-y-1 text-xs text-stone-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                        {chapter.keyTakeaways.map((tip, tIdx) => (
                          <li key={tIdx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* All Figure Cards of this Chapter */}
                {chapter.figures.length > 0 && (
                  <div className="space-y-4">
                    {chapter.figures.map((fig) => (
                      <SongsterrFigureCard
                        key={fig.id}
                        figure={fig}
                        instrument={instrument}
                        bassStrings={bassStrings}
                        tuningId={tuningId}
                        pianoOctaves={pianoOctaves}
                        harmonicaKeyPc={harmonicaKeyPc}
                        keyPc={keyPc}
                        transposeToGlobal={transposeToGlobal}
                        darkMode={darkMode}
                      />
                    ))}
                  </div>
                )}
              </section>
            </React.Fragment>
          );
        })
      )}

      {/* Prev/Next Chapter Navigation when in Single-Section mode */}
      {viewMode === 'single' && currentChapterIdx >= 0 && (
        <div className="no-print flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={currentChapterIdx <= 0}
            onClick={() =>
              currentChapterIdx > 0 &&
              onJumpToSection(ALL_STUMP_CHAPTERS[currentChapterIdx - 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200 disabled:opacity-40 hover:border-amber-500 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Capítulo anterior</span>
          </button>
          <button
            type="button"
            disabled={currentChapterIdx >= ALL_STUMP_CHAPTERS.length - 1}
            onClick={() =>
              currentChapterIdx < ALL_STUMP_CHAPTERS.length - 1 &&
              onJumpToSection(ALL_STUMP_CHAPTERS[currentChapterIdx + 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white disabled:opacity-40 hover:bg-amber-800 transition cursor-pointer"
          >
            <span>Siguiente capítulo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
