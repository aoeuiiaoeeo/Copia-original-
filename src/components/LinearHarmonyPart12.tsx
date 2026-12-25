import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Music,
  Search,
  Users,
  XCircle,
} from 'lucide-react';
import {
  BassStringCount,
  InstrumentType,
  LATARSKI_KEYS,
  buildTonesPlayMidis,
} from '../engine/workbookEngine';
import { playChordStrum, stopTabPlayback } from '../engine/audioSynth';
import {
  ARTIST_INDEX_29,
  EMBELLISHING_DEVICES_16,
  IDENTIFYING_OUTLINES_QUIZ,
  LINEAR_HARMONY_MODULES,
  LinearHarmonyModule,
  OutlineQuizItem,
  STANDARD_PROGRESSIONS_6,
  StandardProgressionDef,
} from '../data/linearHarmonyData';
import {
  ResolvedChordScaleLink,
  resolveChordAndScaleLink,
} from '../data/linearHarmonyCrossLinks';
import { SongsterrFigureCard } from './SongsterrFigureCard';
import {
  ChordScaleInspectorPanel,
  LinearChordCrossLinkStrip,
  LinearCrossNavCallbacks,
  OutlineBuilderLab,
} from './LinearHarmonyCrossLinkBar';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatKeyLabel, formatNoteName } from '../utils/musicNotation';

export const ALL_LINEAR_HARMONY_MODULES: LinearHarmonyModule[] = LINEAR_HARMONY_MODULES;

type LinearPhaseFilter = 'all' | 'foundations' | 'outlines' | 'practice' | 'repertoire';

interface LinearHarmonyPart12Props extends LinearCrossNavCallbacks {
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

const QUIZ_STORAGE_KEY = 'guitar_book_part12_quiz_v1';

interface QuizAnswerRecord {
  outline?: 1 | 2 | 3;
  deviceIdx?: number;
  checked?: boolean;
}

function loadSavedQuiz(): Record<string, QuizAnswerRecord> {
  try {
    const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, QuizAnswerRecord>) : {};
  } catch {
    return {};
  }
}

// ============================================================================
// Standard Jazz Progressions Interactive Grid (Cap. X · Progressions I–VI)
// ============================================================================

interface StandardProgressionsLabProps {
  keyPc: number;
  transposeToGlobal: boolean;
  instrument: InstrumentType;
  fromSectionId: string;
  nav: LinearCrossNavCallbacks;
}

const StandardProgressionsLab: React.FC<StandardProgressionsLabProps> = ({
  keyPc,
  transposeToGlobal,
  instrument,
  fromSectionId,
  nav,
}) => {
  const { notation } = useAppSettings();
  const [activeProgId, setActiveProgId] = useState<string>(STANDARD_PROGRESSIONS_6[0].id);
  const [selectedChord, setSelectedChord] = useState<ResolvedChordScaleLink | null>(null);

  const activeProg: StandardProgressionDef = useMemo(
    () => STANDARD_PROGRESSIONS_6.find((p) => p.id === activeProgId) || STANDARD_PROGRESSIONS_6[0],
    [activeProgId]
  );

  const semiShift = useMemo(() => {
    if (!transposeToGlobal) return 0;
    let d = ((keyPc - activeProg.origKeyPc) % 12 + 12) % 12;
    if (d > 6) d -= 12;
    return d;
  }, [transposeToGlobal, keyPc, activeProg.origKeyPc]);

  const handleClickChord = useCallback(
    (symbol: string, hint?: string) => {
      const resolved = resolveChordAndScaleLink(symbol, semiShift, undefined, hint);
      if (!resolved) return;
      setSelectedChord(resolved);
      if (resolved.chordTones.length) {
        const midis = buildTonesPlayMidis(resolved.chordTones, resolved.rootPc, 'chord');
        playChordStrum(midis, instrument);
      }
    },
    [semiShift, instrument]
  );

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100 dark:border-slate-800">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            Progresiones Estándar del Libro (I–VI · pp. 102–127)
          </div>
          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
            Haz clic en cualquier acorde de la parrilla armónica para escucharlo y abrir su ficha en Biblioteca de Acordes o su escala en Scale Patterns.
          </p>
        </div>
        <span className="font-mono-tab text-[11px] font-semibold text-stone-500 dark:text-slate-400">
          {activeProg.pages} · Tono original: {activeProg.origKeyLabel}
        </span>
      </div>

      {/* Progression selector tabs */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {STANDARD_PROGRESSIONS_6.map((p) => {
          const isAct = p.id === activeProg.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActiveProgId(p.id);
                setSelectedChord(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                isAct
                  ? 'bg-amber-700 text-white border-amber-700'
                  : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-amber-500'
              }`}
            >
              {p.num}. {p.title}
            </button>
          );
        })}
      </div>

      {/* Active Progression Header */}
      <div className="mt-4 rounded-xl bg-stone-50 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800 p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="font-display text-base font-bold text-stone-900 dark:text-slate-100">
            Progresión {activeProg.num}: {activeProg.title}
          </h4>
          <span className="text-xs font-semibold text-amber-800 dark:text-amber-400">
            {activeProg.referenceTune}
          </span>
        </div>
        <p className="mt-1 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
          {activeProg.formSummary}
        </p>
        <p className="mt-1.5 text-[11px] text-stone-500 dark:text-slate-400 italic">
          Consejo de práctica: {activeProg.studyTip}
        </p>
      </div>

      {/* Measure-by-measure clickable chord chart */}
      <div className="mt-4 space-y-4">
        {activeProg.sections.map((sec) => (
          <div key={sec.label}>
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
              {sec.label}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {sec.measures.map((m) => (
                <div
                  key={m.bar}
                  className="rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 px-2.5 py-2"
                >
                  <div className="text-[10px] font-mono-tab text-stone-400 dark:text-slate-500 mb-1">
                    c.{m.bar}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {m.chords.map((ch, idx) => {
                      const res = resolveChordAndScaleLink(ch.symbol, semiShift, undefined, ch.hint);
                      const disp = res ? res.displaySymbol : ch.symbol;
                      const formattedDisp = formatChordSymbol(disp, notation);
                      const isSel = selectedChord?.displaySymbol === disp;
                      return (
                        <button
                          key={`${m.bar}-${idx}`}
                          type="button"
                          onClick={() => handleClickChord(ch.symbol, ch.hint)}
                          className={`flex-1 min-w-[54px] px-2 py-1.5 rounded-md font-mono-tab text-xs font-extrabold border text-center transition cursor-pointer ${
                            isSel
                              ? 'bg-amber-700 text-white border-amber-700'
                              : 'bg-stone-50 dark:bg-slate-800/80 text-stone-900 dark:text-slate-100 border-stone-200 dark:border-slate-700 hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                          }`}
                          title={
                            res?.scaleItem
                              ? `${formattedDisp} → ${formatNoteName(res.rootSym, notation)} ${res.scaleItem.name}`
                              : formattedDisp
                          }
                        >
                          {formattedDisp}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selected chord inspector */}
      {selectedChord && (
        <ChordScaleInspectorPanel
          resolved={selectedChord}
          instrument={instrument}
          fromSectionId={fromSectionId}
          nav={nav}
          onClose={() => setSelectedChord(null)}
        />
      )}
    </div>
  );
};

// ============================================================================
// Exercise 17 Interactive Quiz (Cannonball Adderley · p. 128 & Appendix V p. 145)
// ============================================================================

interface IdentifyingQuizLabProps {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  keyPc: number;
  transposeToGlobal: boolean;
  darkMode: boolean;
  fromSectionId: string;
  nav: LinearCrossNavCallbacks;
}

const IdentifyingOutlinesQuizLab: React.FC<IdentifyingQuizLabProps> = ({
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  keyPc,
  transposeToGlobal,
  darkMode,
  fromSectionId,
  nav,
}) => {
  const [answers, setAnswers] = useState<Record<string, QuizAnswerRecord>>(() => loadSavedQuiz());

  const updateAnswer = useCallback((id: string, patch: Partial<QuizAnswerRecord>) => {
    setAnswers((prev) => {
      const next = { ...prev, [id]: { ...(prev[id] || {}), ...patch } };
      try {
        localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const scoreSummary = useMemo(() => {
    let correct = 0;
    let checked = 0;
    IDENTIFYING_OUTLINES_QUIZ.forEach((q) => {
      const a = answers[q.id];
      if (a?.checked) {
        checked++;
        if (a.outline === q.correctOutline && a.deviceIdx === q.correctDeviceIdx) {
          correct++;
        }
      }
    });
    return { correct, checked, total: IDENTIFYING_OUTLINES_QUIZ.length };
  }, [answers]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-amber-950 dark:text-amber-200">
          <Award className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span>
            Evaluación Ejercicio 17 (Cannonball Adderley · p. 128 / Solucionario Apéndice V p. 145)
          </span>
        </div>
        <span className="font-mono-tab font-bold text-amber-900 dark:text-amber-300">
          Aciertos completos: {scoreSummary.correct} / {scoreSummary.total} ({scoreSummary.checked} verificados)
        </span>
      </div>

      {IDENTIFYING_OUTLINES_QUIZ.map((item: OutlineQuizItem) => {
        const rec = answers[item.id] || {};
        const isChecked = !!rec.checked;
        const outlineCorrect = rec.outline === item.correctOutline;
        const deviceCorrect = rec.deviceIdx === item.correctDeviceIdx;

        return (
          <div
            key={item.id}
            className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 sm:p-5 space-y-4"
          >
            <SongsterrFigureCard
              figure={item.figure}
              instrument={instrument}
              bassStrings={bassStrings}
              tuningId={tuningId}
              pianoOctaves={pianoOctaves}
              harmonicaKeyPc={harmonicaKeyPc}
              keyPc={keyPc}
              transposeToGlobal={transposeToGlobal}
              darkMode={darkMode}
            />

            <LinearChordCrossLinkStrip
              label={`Acordes del ejercicio ${item.exNum} (ver en Biblioteca / Escalas):`}
              chords={item.chords.map((symbol) => ({ symbol }))}
              semiShift={
                transposeToGlobal
                  ? ((((keyPc - item.origKeyPc) % 12) + 12) % 12 > 6
                      ? ((((keyPc - item.origKeyPc) % 12) + 12) % 12) - 12
                      : (((keyPc - item.origKeyPc) % 12) + 12) % 12)
                  : 0
              }
              instrument={instrument}
              fromSectionId={fromSectionId}
              nav={nav}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-stone-100 dark:border-slate-800">
              {/* Step 1: Identify Outline # */}
              <div>
                <div className="text-xs font-bold text-stone-800 dark:text-slate-200 mb-2">
                  1. ¿Qué esquema base (Outline) utiliza {item.artist}?
                </div>
                <div className="flex flex-wrap gap-2">
                  {([1, 2, 3] as const).map((num) => {
                    const picked = rec.outline === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateAnswer(item.id, { outline: num, checked: false })}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          picked
                            ? 'bg-amber-700 text-white border-amber-700'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-500'
                        }`}
                      >
                        Outline No. {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Identify Embellishing Device */}
              <div>
                <div className="text-xs font-bold text-stone-800 dark:text-slate-200 mb-2">
                  2. ¿Qué recurso(s) de embellecimiento emplea?
                </div>
                <div className="space-y-1.5">
                  {item.deviceOptions.map((opt, idx) => {
                    const picked = rec.deviceIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => updateAnswer(item.id, { deviceIdx: idx, checked: false })}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition cursor-pointer ${
                          picked
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 border-amber-500 font-semibold'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-amber-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={rec.outline === undefined || rec.deviceIdx === undefined}
                onClick={() => updateAnswer(item.id, { checked: true })}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 dark:hover:bg-amber-500 disabled:opacity-40 text-white transition cursor-pointer"
              >
                Verificar Respuesta (Apéndice V · p. 145)
              </button>

              {isChecked && (
                <div
                  className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs border ${
                    outlineCorrect && deviceCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {outlineCorrect && deviceCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">
                      {outlineCorrect && deviceCorrect
                        ? '¡Correcto!'
                        : `Revisa: Outline ${outlineCorrect ? '✓' : '✗'} · Recurso ${deviceCorrect ? '✓' : '✗'}`}
                    </div>
                    <div className="mt-0.5">{item.officialAnswer}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// Main Part XII Component
// ============================================================================

export const LinearHarmonyPart12: React.FC<LinearHarmonyPart12Props> = ({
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
  onOpenScaleInPart7,
  onOpenScaleInExplorer,
  onOpenChordInPart3,
  onOpenChordInExplorer,
}) => {
  const { notation } = useAppSettings();
  const [phaseFilter, setPhaseFilter] = useState<LinearPhaseFilter>('all');
  const [transposeToGlobal, setTransposeToGlobal] = useState<boolean>(keyPc !== 0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [artistFilter, setArtistFilter] = useState<string>('');

  const prevKeyPcRef = useRef<number>(keyPc);
  const prevActiveSectionIdRef = useRef<string>(activeSectionId);

  const navCallbacks: LinearCrossNavCallbacks = useMemo(
    () => ({
      onOpenScaleInPart7,
      onOpenScaleInExplorer,
      onOpenChordInPart3,
      onOpenChordInExplorer,
    }),
    [onOpenScaleInPart7, onOpenScaleInExplorer, onOpenChordInPart3, onOpenChordInExplorer]
  );

  useEffect(() => {
    if (prevKeyPcRef.current !== keyPc) {
      prevKeyPcRef.current = keyPc;
      setTransposeToGlobal(true);
    }
  }, [keyPc]);

  useEffect(() => {
    return () => {
      stopTabPlayback();
    };
  }, []);

  useEffect(() => {
    if (prevActiveSectionIdRef.current === activeSectionId) return;
    prevActiveSectionIdRef.current = activeSectionId;
    if (!activeSectionId || phaseFilter === 'all') return;
    const target = ALL_LINEAR_HARMONY_MODULES.find((m) => m.id === activeSectionId);
    if (target && target.phase !== phaseFilter) {
      setPhaseFilter('all');
    }
  }, [activeSectionId, phaseFilter]);

  const globalKeyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0],
    [keyPc]
  );

  const globalSemiShift = useMemo(() => {
    if (!transposeToGlobal) return 0;
    let d = ((keyPc % 12) + 12) % 12;
    if (d > 6) d -= 12;
    return d;
  }, [transposeToGlobal, keyPc]);

  const visibleModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = ALL_LINEAR_HARMONY_MODULES;
    if (phaseFilter !== 'all') {
      list = list.filter((m) => m.phase === phaseFilter);
    }

    if (viewMode === 'single' && !q) {
      const exact = list.find((m) => m.id === activeSectionId);
      return [exact || list[0]];
    }

    if (!q) return list;

    return list.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.intro.toLowerCase().includes(q) ||
        m.keyTakeaways.some((k) => k.toLowerCase().includes(q)) ||
        m.featuredChords.some((c) => c.symbol.toLowerCase().includes(q)) ||
        m.concepts.some(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.body.some((b) => b.toLowerCase().includes(q))
        )
    );
  }, [phaseFilter, searchQuery, viewMode, activeSectionId]);

  const activeIdx = useMemo(
    () => Math.max(0, ALL_LINEAR_HARMONY_MODULES.findIndex((m) => m.id === activeSectionId)),
    [activeSectionId]
  );

  const filteredArtists = useMemo(() => {
    const q = artistFilter.trim().toLowerCase();
    if (!q) return ARTIST_INDEX_29;
    return ARTIST_INDEX_29.filter(
      (a) =>
        a.artist.toLowerCase().includes(q) ||
        a.highlight.toLowerCase().includes(q) ||
        a.pages.includes(q)
    );
  }, [artistFilter]);

  return (
    <div className="space-y-6 pb-12">
      {/* Book Hero Banner — clean architectural editorial header */}
      <section className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tab text-amber-800 dark:text-amber-400 font-bold mb-1.5">
              <span>PARTE XII</span>
              <span aria-hidden="true">·</span>
              <span>BERT LIGON (146 PÁGS.)</span>
              <span aria-hidden="true">·</span>
              <span>CONEXIÓN DIRECTA A BIBLIOTECA DE ACORDES Y ESCALAS</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Connecting Chords with Linear Harmony
            </h1>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Estudio completo de los 3 esquemas lineales básicos (Outlines #1, #2 y #3), los 16 recursos de embellecimiento, antología de 36 maestros del jazz, 6 progresiones estándar, quiz auditivo de Cannonball Adderley y solos completos. Cada acorde mencionado enlaza directamente con la <strong>Biblioteca de Acordes (Parte III / IV)</strong> y su <strong>escala asociada (Parte VII / IV)</strong>.
            </p>
          </div>

          {/* Transposition mode toggle */}
          <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-stone-100 dark:bg-slate-900 p-1 border border-stone-200 dark:border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTransposeToGlobal(false)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  !transposeToGlobal
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Tonos Originales del Libro
              </button>
              <button
                type="button"
                onClick={() => setTransposeToGlobal(true)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  transposeToGlobal
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Transponer a {formatNoteName(globalKeyObj.sym, notation)}
              </button>
            </div>
            <span className="text-[11px] text-stone-500 dark:text-slate-400">
              {transposeToGlobal
                ? `Ejemplos y acordes adaptados a ${formatKeyLabel(keyPc, notation)}`
                : 'Tonalidades originales de cada grabación y ejemplo'}
            </span>
          </div>
        </div>

        {/* Phase filter tabs + Search */}
        <div className="no-print mt-5 pt-4 border-t border-stone-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `Libro Completo (${ALL_LINEAR_HARMONY_MODULES.length})` },
                { id: 'foundations', label: 'Fundamentos y Dispositivos (I–III)' },
                { id: 'outlines', label: 'Outlines #1–#3 y Modal (IV–VIII)' },
                { id: 'practice', label: 'Práctica, Estándares y Quiz (IX–XI)' },
                { id: 'repertoire', label: 'Estudios, Solos e Índice (Ap. I–V)' },
              ] as { id: LinearPhaseFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPhaseFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  phaseFilter === tab.id
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 ring-1 ring-amber-300 dark:ring-amber-700'
                    : 'bg-stone-100/80 dark:bg-slate-900 text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar acorde, técnica o artista..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
        </div>
      </section>

      {/* Modules */}
      {visibleModules.length === 0 ? (
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-8 text-center text-sm text-stone-500 dark:text-slate-400">
          No se encontraron capítulos que coincidan con &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        visibleModules.map((mod) => (
          <section
            key={mod.id}
            id={mod.id}
            className="scroll-mt-20 rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-5 sm:p-7 space-y-5"
          >
            {/* Chapter Header */}
            <div className="border-b border-stone-100 dark:border-slate-800/80 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tab text-amber-800 dark:text-amber-400 font-bold mb-1">
                <span>{mod.chapterNum}</span>
                <span aria-hidden="true">·</span>
                <span className="text-stone-500 dark:text-slate-400">{mod.pages}</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white tracking-tight">
                {mod.title}
              </h2>
              <p className="mt-1 text-sm font-medium text-stone-500 dark:text-slate-400">
                {mod.subtitle}
              </p>
              <p className="mt-3 text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                {mod.intro}
              </p>

              {/* Key Takeaways */}
              {mod.keyTakeaways.length > 0 && (
                <div className="mt-4 rounded-xl bg-stone-50 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-800 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-2">
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Puntos Clave del Capítulo</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-stone-700 dark:text-slate-300 list-disc pl-4">
                    {mod.keyTakeaways.map((kt, i) => (
                      <li key={i} className="leading-relaxed">
                        {kt}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Chapter-level Cross-Link Chord Strip */}
              <LinearChordCrossLinkStrip
                label="Acordes y escalas de este capítulo (clic para escuchar y abrir en Biblioteca de Acordes o Scale Patterns):"
                chords={mod.featuredChords}
                semiShift={globalSemiShift}
                instrument={instrument}
                fromSectionId={mod.id}
                nav={navCallbacks}
              />
            </div>

            {/* Interactive Outline Lab (Chapter II) */}
            {mod.hasOutlineLab && (
              <OutlineBuilderLab
                keyPc={keyPc}
                instrument={instrument}
                fromSectionId={mod.id}
                nav={navCallbacks}
              />
            )}

            {/* Structured Concept Blocks */}
            {mod.concepts.map((concept, idx) => (
              <div
                key={`${mod.id}-c-${idx}`}
                className="rounded-xl border border-stone-200/90 dark:border-slate-800 bg-stone-50/40 dark:bg-slate-900/30 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100">
                    {concept.title}
                  </h3>
                  {concept.pages && (
                    <span className="font-mono-tab text-[11px] text-stone-400 dark:text-slate-500">
                      {concept.pages}
                    </span>
                  )}
                </div>

                {concept.body.map((p, pi) => (
                  <p key={pi} className="text-xs sm:text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                    {p}
                  </p>
                ))}

                {concept.bullets && (
                  <ul className="space-y-1.5 text-xs sm:text-[13px] text-stone-700 dark:text-slate-300 list-disc pl-5">
                    {concept.bullets.map((b, bi) => (
                      <li key={bi} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}

                {concept.table && (
                  <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0b101b]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-stone-100/90 dark:bg-slate-900 border-b border-stone-200 dark:border-slate-800">
                          {concept.table.headers.map((h, hi) => (
                            <th
                              key={hi}
                              className="px-3 py-2 font-bold text-stone-700 dark:text-slate-200 whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 dark:divide-slate-800/80">
                        {concept.table.rows.map((row, ri) => (
                          <tr key={ri} className="hover:bg-stone-50/70 dark:hover:bg-slate-900/40">
                            {row.map((cell, ci) => {
                              const isChordCol = concept.table?.chordColIdx === ci;
                              if (isChordCol) {
                                const res = resolveChordAndScaleLink(
                                  cell,
                                  globalSemiShift,
                                  undefined,
                                  'minor'
                                );
                                if (res && res.scaleItem) {
                                  return (
                                    <td key={ci} className="px-3 py-2 whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onOpenScaleInPart7(res.scaleItem!.id, res.rootPc, mod.id)
                                        }
                                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono-tab font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition cursor-pointer"
                                        title={`Ir a escala ${formatNoteName(res.rootSym, notation)} ${res.scaleItem.name} en Parte VII`}
                                      >
                                        <span>{formatChordSymbol(res.displaySymbol, notation)}</span>
                                        <span className="font-sans text-[10px]">→ Escala</span>
                                      </button>
                                    </td>
                                  );
                                }
                              }
                              return (
                                <td
                                  key={ci}
                                  className={`px-3 py-2 text-stone-700 dark:text-slate-300 ${
                                    ci === 0 ? 'font-semibold text-stone-900 dark:text-slate-100' : ''
                                  }`}
                                >
                                  {cell}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {concept.callout && (
                  <div className="rounded-lg border-l-4 border-amber-600 bg-amber-50/60 dark:bg-amber-950/25 px-3.5 py-2.5 text-xs">
                    <div className="font-bold text-amber-900 dark:text-amber-300 mb-0.5">
                      {concept.callout.label}
                    </div>
                    <p className="text-stone-700 dark:text-slate-300 leading-relaxed">
                      {concept.callout.text}
                    </p>
                  </div>
                )}

                {concept.chords && concept.chords.length > 0 && (
                  <LinearChordCrossLinkStrip
                    label="Explorar estos acordes y escalas en la biblioteca:"
                    chords={concept.chords}
                    semiShift={globalSemiShift}
                    instrument={instrument}
                    fromSectionId={mod.id}
                    nav={navCallbacks}
                  />
                )}
              </div>
            ))}

            {/* 16 Embellishing Devices Catalog (Chapter III) */}
            {mod.hasDevicesCatalog && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {EMBELLISHING_DEVICES_16.map((dev) => (
                  <div
                    key={dev.num}
                    className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0b101b] p-4 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tab mb-1">
                        <span className="font-bold text-amber-800 dark:text-amber-400">
                          #{dev.num} · {dev.englishName}
                        </span>
                        <span className="text-stone-400 dark:text-slate-500">{dev.page}</span>
                      </div>
                      <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
                        {dev.name}
                      </h4>
                      <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                        {dev.summary}
                      </p>
                      <div className="mt-2 rounded-lg bg-stone-50 dark:bg-slate-900/70 px-2.5 py-1.5 font-mono-tab text-[11px] text-amber-900 dark:text-amber-300">
                        {dev.musicalExample}
                      </div>
                    </div>
                    <LinearChordCrossLinkStrip
                      label="Acordes / escalas del recurso:"
                      chords={dev.chords.map((symbol) => ({ symbol }))}
                      semiShift={globalSemiShift}
                      instrument={instrument}
                      fromSectionId={mod.id}
                      nav={navCallbacks}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 6 Standard Jazz Progressions Lab (Chapter X) */}
            {mod.hasStandardProgressions && (
              <StandardProgressionsLab
                keyPc={keyPc}
                transposeToGlobal={transposeToGlobal}
                instrument={instrument}
                fromSectionId={mod.id}
                nav={navCallbacks}
              />
            )}

            {/* Exercise 17 Quiz (Cannonball Adderley) */}
            {mod.hasIdentifyingQuiz && (
              <IdentifyingOutlinesQuizLab
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                harmonicaKeyPc={harmonicaKeyPc}
                keyPc={keyPc}
                transposeToGlobal={transposeToGlobal}
                darkMode={darkMode}
                fromSectionId={mod.id}
                nav={navCallbacks}
              />
            )}

            {/* Playable Transcriptions / Examples (Unified SongsterrFigureCard with white-boxed TAB) */}
            {mod.figures && mod.figures.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                  <Music className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span>Ejemplos Musicales Interactivos (TAB / Piano / Armónica + Audio Sincronizado)</span>
                </div>
                {mod.figures.map((fig) => (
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

            {/* Artist Index (p. 146) */}
            {mod.hasArtistIndex && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-slate-200">
                    <Users className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                    <span>{filteredArtists.length} de {ARTIST_INDEX_29.length} maestros citados</span>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={artistFilter}
                      onChange={(e) => setArtistFilter(e.target.value)}
                      placeholder="Filtrar artista o página..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredArtists.map((entry) => (
                    <div
                      key={entry.artist}
                      className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/50 p-3"
                    >
                      <div className="font-display text-sm font-bold text-stone-900 dark:text-slate-100">
                        {entry.artist}
                      </div>
                      <div className="mt-0.5 font-mono-tab text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                        págs. {entry.pages}
                      </div>
                      <p className="mt-1 text-xs text-stone-600 dark:text-slate-300 leading-snug">
                        {entry.highlight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Prev/Next Chapter Navigation when in Single-Section mode */}
            {viewMode === 'single' && (
              <div className="no-print pt-4 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={activeIdx <= 0}
                  onClick={() => {
                    if (activeIdx > 0) onJumpToSection(ALL_LINEAR_HARMONY_MODULES[activeIdx - 1].id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-slate-800 bg-stone-50 dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Capítulo Anterior</span>
                </button>
                <span className="text-xs font-mono-tab text-stone-500 dark:text-slate-400">
                  {activeIdx + 1} / {ALL_LINEAR_HARMONY_MODULES.length}
                </span>
                <button
                  type="button"
                  disabled={activeIdx >= ALL_LINEAR_HARMONY_MODULES.length - 1}
                  onClick={() => {
                    if (activeIdx < ALL_LINEAR_HARMONY_MODULES.length - 1) {
                      onJumpToSection(ALL_LINEAR_HARMONY_MODULES[activeIdx + 1].id);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-slate-800 bg-stone-50 dark:bg-slate-900 disabled:opacity-40 cursor-pointer"
                >
                  <span>Siguiente Capítulo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        ))
      )}

      {/* Helpful footer cue */}
      <div className="no-print rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span>
            Todos los acordes de Bert Ligon verifican su presencia en la <strong>Biblioteca de Acordes (67 especies)</strong> y enlazan a su escala en <strong>Scale Patterns (Parte VII)</strong> o <strong>Diapasón Completo (Parte IV)</strong>.
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpenScaleInExplorer(1, keyPc, activeSectionId)}
          className="inline-flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Abrir Explorador Completo</span>
        </button>
      </div>
    </div>
  );
};
