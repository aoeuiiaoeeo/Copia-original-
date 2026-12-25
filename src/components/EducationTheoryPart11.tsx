import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Lightbulb,
  Music,
  Search,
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
import { TheoryScaleItem, TheoryUnit } from '../data/theoryEducationTypes';
import { THEORY_UNITS_A } from '../data/theoryEducationUnitsA';
import { THEORY_UNITS_B } from '../data/theoryEducationUnitsB';
import { transposeChordText } from '../data/joeStumpTypes';
import { mapMidiToHarmonicaTab } from '../engine/harmonicaEngine';
import { SongsterrFigureCard } from './SongsterrFigureCard';
import {
  ChordFormulasLab,
  ChordScaleSyllabusLab,
  CircleOfFifthsLab,
  DiatonicHarmonizerLab,
  EarTrainingDrillCard,
  IntervalLab,
  MasterGlossaryLab,
  ModalComparisonLab,
  TheoryQuizCard,
  maybeTransposeTableCell,
} from './TheoryInteractiveLabs';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatKeyLabel, formatNoteName } from '../utils/musicNotation';

export const ALL_THEORY_UNITS: TheoryUnit[] = [...THEORY_UNITS_A, ...THEORY_UNITS_B];

type UnitPhaseFilter = 'all' | 'foundations' | 'harmony' | 'scales' | 'mastery';

interface EducationTheoryPart11Props {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  keyPc: number;
  onKeyPcChange?: (pc: number) => void;
  viewMode: 'all' | 'single';
  darkMode: boolean;
  activeSectionId: string;
  onJumpToSection: (id: string) => void;
}

const PROGRESS_STORAGE_KEY = 'guitar_book_part11_progress_v1';

interface SavedProgress {
  quizzes: Record<string, { score: number; total: number }>;
  drills: Record<string, { score: number; total: number }>;
}

function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { quizzes: {}, drills: {} };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      quizzes: parsed.quizzes || {},
      drills: parsed.drills || {},
    };
  } catch {
    return { quizzes: {}, drills: {} };
  }
}

export const EducationTheoryPart11: React.FC<EducationTheoryPart11Props> = ({
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  keyPc,
  onKeyPcChange,
  viewMode,
  darkMode,
  activeSectionId,
  onJumpToSection,
}) => {
  const { notation } = useAppSettings();
  const [phaseFilter, setPhaseFilter] = useState<UnitPhaseFilter>('all');
  const [transposeToGlobal, setTransposeToGlobal] = useState<boolean>(keyPc !== 0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  const prevKeyPcRef = useRef<number>(keyPc);
  const prevActiveSectionIdRef = useRef<string>(activeSectionId);

  // Engage global transposition automatically when user changes global key in TopBar
  useEffect(() => {
    if (prevKeyPcRef.current !== keyPc) {
      prevKeyPcRef.current = keyPc;
      setTransposeToGlobal(true);
    }
  }, [keyPc]);

  // Stop TAB playback when unmounting Part XI
  useEffect(() => {
    return () => {
      stopTabPlayback();
    };
  }, []);

  // Only adjust phaseFilter when activeSectionId actually changes (e.g. clicking a unit in Sidebar)
  useEffect(() => {
    if (prevActiveSectionIdRef.current === activeSectionId) return;
    prevActiveSectionIdRef.current = activeSectionId;
    if (!activeSectionId || phaseFilter === 'all') return;
    const target = ALL_THEORY_UNITS.find((u) => u.id === activeSectionId);
    if (!target) return;
    const inPhase =
      (phaseFilter === 'foundations' && target.unitNum <= 3) ||
      (phaseFilter === 'harmony' && target.unitNum >= 4 && target.unitNum <= 7) ||
      (phaseFilter === 'scales' && target.unitNum >= 8 && target.unitNum <= 10) ||
      (phaseFilter === 'mastery' && target.unitNum >= 11);
    if (!inPhase) setPhaseFilter('all');
  }, [activeSectionId, phaseFilter]);

  const handleCompleteQuiz = useCallback((quizId: string, score: number, total: number) => {
    setProgress((prev) => {
      const next: SavedProgress = {
        ...prev,
        quizzes: { ...prev.quizzes, [quizId]: { score, total } },
      };
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleCompleteDrill = useCallback((drillId: string, score: number, total: number) => {
    setProgress((prev) => {
      const next: SavedProgress = {
        ...prev,
        drills: { ...prev.drills, [drillId]: { score, total } },
      };
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const globalKeyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0],
    [keyPc]
  );

  const totalQuizzes = useMemo(
    () => ALL_THEORY_UNITS.reduce((sum, u) => sum + (u.quizzes?.length || 0), 0),
    []
  );
  const totalDrills = useMemo(
    () => ALL_THEORY_UNITS.reduce((sum, u) => sum + (u.earDrills?.length || 0), 0),
    []
  );
  const completedQuizzesCount = Object.keys(progress.quizzes).length;
  const completedDrillsCount = Object.keys(progress.drills).length;

  const visibleUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = ALL_THEORY_UNITS;
    if (phaseFilter === 'foundations') list = list.filter((u) => u.unitNum <= 3);
    else if (phaseFilter === 'harmony') list = list.filter((u) => u.unitNum >= 4 && u.unitNum <= 7);
    else if (phaseFilter === 'scales') list = list.filter((u) => u.unitNum >= 8 && u.unitNum <= 10);
    else if (phaseFilter === 'mastery') list = list.filter((u) => u.unitNum >= 11);

    if (viewMode === 'single' && !q) {
      const exact = list.find((u) => u.id === activeSectionId);
      return [exact || list[0]];
    }

    if (!q) return list;

    return list.filter((u) => {
      const baseMatch =
        u.title.toLowerCase().includes(q) ||
        u.subtitle.toLowerCase().includes(q) ||
        u.topicsSummary.toLowerCase().includes(q) ||
        u.intro.toLowerCase().includes(q) ||
        u.keyTakeaways.some((k) => k.toLowerCase().includes(q));
      if (baseMatch) return true;

      const conceptMatch = u.concepts.some(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.body.some((p) => p.toLowerCase().includes(q)) ||
          (c.bullets || []).some((b) => b.toLowerCase().includes(q)) ||
          (c.table?.rows || []).some((r) => r.some((cell) => cell.toLowerCase().includes(q)))
      );
      if (conceptMatch) return true;

      const scaleMatch = (u.scales || []).some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.altName || '').toLowerCase().includes(q) ||
          s.targetChords.toLowerCase().includes(q) ||
          (s.notes || '').toLowerCase().includes(q)
      );
      if (scaleMatch) return true;

      const figMatch = (u.figures || []).some(
        (f) =>
          f.title.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          (f.chordProg || '').toLowerCase().includes(q)
      );
      if (figMatch) return true;

      const quizMatch = (u.quizzes || []).some(
        (qz) =>
          qz.title.toLowerCase().includes(q) ||
          qz.questions.some((qq) => qq.prompt.toLowerCase().includes(q))
      );
      return quizMatch;
    });
  }, [phaseFilter, viewMode, activeSectionId, searchQuery]);

  const currentUnitIdx = useMemo(
    () => ALL_THEORY_UNITS.findIndex((u) => u.id === activeSectionId),
    [activeSectionId]
  );

  const handlePlayScaleItem = useCallback(
    (item: TheoryScaleItem) => {
      const effectivePc = transposeToGlobal ? keyPc : 0;
      const effectiveKey = LATARSKI_KEYS.find((k) => k.pc === effectivePc) || LATARSKI_KEYS[0];
      const tones = buildTransposedTones(item.tones, effectivePc, effectiveKey.preferFlats);
      const midis = buildTonesPlayMidis(tones, effectivePc, item.isScale ? 'scale' : 'arpeggio');
      playScaleSequence(midis, instrument, item.isScale ? 0.18 : 0.22);
    },
    [transposeToGlobal, keyPc, instrument]
  );

  const handleJumpToUnitNum = useCallback(
    (unitNum: number) => {
      const target = ALL_THEORY_UNITS.find((u) => u.unitNum === unitNum);
      if (target) onJumpToSection(target.id);
    },
    [onJumpToSection]
  );

  const renderInteractiveWidget = (widget: TheoryUnit['interactiveWidget']) => {
    if (!widget) return null;
    const effectivePc = transposeToGlobal ? keyPc : 0;
    switch (widget) {
      case 'circle_of_fifths':
        return (
          <CircleOfFifthsLab
            keyPc={effectivePc}
            instrument={instrument}
            darkMode={darkMode}
            onSelectKeyPc={onKeyPcChange}
          />
        );
      case 'interval_lab':
        return <IntervalLab keyPc={effectivePc} instrument={instrument} />;
      case 'chord_formulas':
        return <ChordFormulasLab keyPc={effectivePc} instrument={instrument} />;
      case 'diatonic_harmonizer':
        return <DiatonicHarmonizerLab keyPc={effectivePc} instrument={instrument} />;
      case 'modal_lab':
        return <ModalComparisonLab keyPc={effectivePc} instrument={instrument} />;
      case 'chord_scale_syllabus':
        return <ChordScaleSyllabusLab />;
      case 'glossary':
        return <MasterGlossaryLab onJumpToUnit={handleJumpToUnitNum} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Master Editorial Header & Unified Curriculum Controls */}
      <section className="lesson-card !p-0 overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-stone-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tab text-amber-800 dark:text-amber-400 font-semibold">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Parte XI · Educación y Teoría Musical Integral</span>
              <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
                ·
              </span>
              <span className="text-stone-500 dark:text-slate-400">
                12 Unidades Progresivas · {totalQuizzes} Quizzes · {totalDrills} Pruebas Auditivas
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono-tab text-stone-600 dark:text-slate-300">
              <Award className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>
                Quizzes: <strong>{completedQuizzesCount}/{totalQuizzes}</strong> · Oído:{' '}
                <strong>{completedDrillsCount}/{totalDrills}</strong>
              </span>
            </div>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-slate-100 text-balance">
            Curso Completo de Teoría Musical Aplicada — Edición Unificada
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-slate-300 max-w-4xl leading-relaxed">
            Currículo docente unificado en 12 unidades progresivas que integra por completo{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              Practical Theory for Guitar (Don Latarski)
            </strong>{' '}
            y{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              Music Theory — Hal Leonard Guitar Method (Tom Kolb)
            </strong>
            . Desde fundamentos físicos, lectura, ritmo y mástil hasta armonización avanzada,
            intercambio modal, modos mayores/menores, escalas simétricas/sintéticas, improvisación,
            rearmonización, laboratorios interactivos, todos los Quizzes (#1–#13) y todas las pruebas
            de Ear Training (#1–#7) con audio real para Guitarra, Bajo (4/5/6c) y Piano.
          </p>
        </div>

        {/* Phase Filter + Transposition Controls */}
        <div className="px-5 sm:px-7 py-3.5 bg-stone-50/90 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800 gap-1">
            {(
              [
                { id: 'all', label: 'Programa Completo (12)' },
                { id: 'foundations', label: 'Fundamentos (U1–U3)' },
                { id: 'harmony', label: 'Acordes y Armonía (U4–U7)' },
                { id: 'scales', label: 'Escalas y Modos (U8–U10)' },
                { id: 'mastery', label: 'Improvisación y Rearm. (U11–U12)' },
              ] as { id: UnitPhaseFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPhaseFilter(tab.id);
                  if (viewMode === 'single') {
                    if (tab.id === 'foundations' || tab.id === 'all') onJumpToSection('sec-edu-u1');
                    else if (tab.id === 'harmony') onJumpToSection('sec-edu-u4');
                    else if (tab.id === 'scales') onJumpToSection('sec-edu-u8');
                    else if (tab.id === 'mastery') onJumpToSection('sec-edu-u11');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  phaseFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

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
              Referencia Original (C)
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
        </div>

        {/* Search & Live Filter Row */}
        <div className="px-5 sm:px-7 py-3 border-t border-stone-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-lg">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar tema, escala, modo, acorde, quiz (ej. tritono, dórico, slash, blues, rearmonización)..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
          <div className="text-xs text-stone-500 dark:text-slate-400 font-medium font-mono-tab">
            Mostrando <strong className="text-stone-900 dark:text-slate-100">{visibleUnits.length}</strong>{' '}
            de {ALL_THEORY_UNITS.length} unidades
          </div>
        </div>
      </section>

      {/* Unified Progressive 12-Unit Feed */}
      {visibleUnits.length === 0 ? (
        <div className="lesson-card text-center py-10">
          <p className="text-sm font-semibold text-stone-600 dark:text-slate-300">
            No se encontraron unidades que coincidan con &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPhaseFilter('all');
            }}
            className="mt-3 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 transition cursor-pointer"
          >
            Mostrar las 12 unidades
          </button>
        </div>
      ) : (
        visibleUnits.map((unit) => {
          const effectivePc = transposeToGlobal ? keyPc : 0;
          const effectiveKey = LATARSKI_KEYS.find((k) => k.pc === effectivePc) || LATARSKI_KEYS[0];

          return (
            <section key={unit.id} id={unit.id} className="lesson-card scroll-mt-24 space-y-6">
              {/* Unit Header */}
              <div className="border-b-2 border-amber-700 dark:border-amber-600 pb-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tab text-stone-500 dark:text-slate-400 mb-1">
                  <span className="font-bold text-amber-800 dark:text-amber-400">
                    Unidad {unit.unitNum} de 12
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{unit.topicsSummary}</span>
                </div>

                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-slate-100 tracking-tight">
                  {unit.title}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-400 mt-0.5">
                  {unit.subtitle}
                </p>
                <p className="mt-2.5 text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  {unit.intro}
                </p>

                {/* Key Takeaways Box */}
                {unit.keyTakeaways.length > 0 && (
                  <div className="mt-4 rounded-xl bg-stone-50 dark:bg-slate-900/70 border border-stone-200/90 dark:border-slate-800 p-3.5 sm:p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-400 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                      <span>Ideas clave de la Unidad {unit.unitNum}</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-stone-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                      {unit.keyTakeaways.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Structured Pedagogical Concepts & Reference Tables */}
              <div className="space-y-5">
                {unit.concepts.map((concept) => (
                  <div
                    key={concept.id}
                    className="rounded-xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-start gap-2">
                      <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-stone-900 dark:text-slate-100 leading-snug">
                          {concept.title}
                        </h3>
                        {concept.subtitle && (
                          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
                            {concept.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 text-xs sm:text-[13px] text-stone-700 dark:text-slate-300 leading-relaxed">
                      {concept.body.map((para, pIdx) => (
                        <p key={pIdx}>{para}</p>
                      ))}
                    </div>

                    {concept.bullets && concept.bullets.length > 0 && (
                      <ul className="space-y-1.5 text-xs sm:text-[13px] text-stone-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
                        {concept.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {concept.table && (
                      <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-slate-800 mt-2">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-stone-100/90 dark:bg-slate-900 text-stone-700 dark:text-slate-200 border-b border-stone-200 dark:border-slate-800">
                              {concept.table.headers.map((h, hIdx) => (
                                <th key={hIdx} className="py-2 px-3 font-bold whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100 dark:divide-slate-800/80">
                            {concept.table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-stone-50/70 dark:hover:bg-slate-900/40"
                              >
                                {row.map((cell, cIdx) => {
                                  const displayVal = maybeTransposeTableCell(
                                    cell,
                                    cIdx,
                                    concept.table?.transposeCols,
                                    keyPc,
                                    globalKeyObj.preferFlats,
                                    transposeToGlobal
                                  );
                                  return (
                                    <td
                                      key={cIdx}
                                      className={`py-2 px-3 align-top leading-relaxed ${
                                        cIdx === 0
                                          ? 'font-bold text-stone-900 dark:text-slate-100'
                                          : concept.table?.transposeCols?.includes(cIdx)
                                          ? 'font-mono-tab font-semibold text-amber-900 dark:text-amber-300'
                                          : 'text-stone-700 dark:text-slate-300'
                                      }`}
                                    >
                                      {displayVal}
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
                      <div className="rounded-lg border-l-4 border-amber-600 bg-amber-50/60 dark:bg-amber-950/25 px-3.5 py-2.5 text-xs text-stone-800 dark:text-slate-200">
                        <strong className="text-amber-900 dark:text-amber-300 mr-1.5">
                          {concept.callout.label}:
                        </strong>
                        {concept.callout.text}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Scales / Modes / Arpeggios Section with Formula + T/S + Transposed Notes + Audio */}
              {unit.scales && unit.scales.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                      <h3 className="font-display text-base font-bold text-stone-900 dark:text-slate-100">
                        Escalas, Modos y Arpegios de la Unidad — en {formatKeyLabel(effectivePc, notation)}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono-tab text-stone-500 dark:text-slate-400">
                      Fórmula + Estructura (T/S) + Notas Reales + Audio
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {unit.scales.map((sc) => {
                      const tones = buildTransposedTones(
                        sc.tones,
                        effectivePc,
                        effectiveKey.preferFlats
                      );
                      const struct = formatStepStructure(tones, sc.isScale);
                      const progDisplay = sc.modalProg
                        ? transposeToGlobal && keyPc !== 0
                          ? transposeChordText(sc.modalProg, keyPc, globalKeyObj.preferFlats)
                          : sc.modalProg
                        : undefined;

                      return (
                        <div
                          key={sc.id}
                          className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/60 dark:bg-slate-900/40 p-3.5 flex flex-col justify-between gap-2.5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-display text-sm font-extrabold text-stone-900 dark:text-slate-100">
                                  <span className="font-mono-tab text-amber-800 dark:text-amber-400 mr-1.5">
                                    {formatNoteName(effectiveKey.sym, notation)}
                                  </span>
                                  {sc.name}
                                </h4>
                                {(sc.altName || sc.parentInfo || sc.characteristicDegree) && (
                                  <div className="text-[11px] text-stone-500 dark:text-slate-400 mt-0.5">
                                    {[
                                      sc.altName,
                                      sc.parentInfo,
                                      sc.characteristicDegree
                                        ? `Nota clave: ${sc.characteristicDegree}`
                                        : '',
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => handlePlayScaleItem(sc)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 shrink-0 transition cursor-pointer"
                                title={`Escuchar ${formatNoteName(effectiveKey.sym, notation)} ${sc.name}`}
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                Escuchar
                              </button>
                            </div>

                            <div className="mt-2.5 space-y-1 text-[11px] font-mono-tab bg-white dark:bg-[#0a0f1a] rounded-lg border border-stone-200/80 dark:border-slate-800 p-2.5">
                              <div>
                                <span className="font-sans text-stone-500 dark:text-slate-400 mr-1">
                                  Fórmula:
                                </span>
                                <span className="text-amber-900 dark:text-amber-300 font-bold">
                                  {tones.map((t) => t.deg).join(' – ')}
                                </span>
                              </div>
                              <div>
                                <span className="font-sans text-stone-500 dark:text-slate-400 mr-1">
                                  Estructura:
                                </span>
                                <span className="text-stone-700 dark:text-slate-300 font-semibold">
                                  {struct}
                                </span>
                              </div>
                              <div>
                                <span className="font-sans text-stone-500 dark:text-slate-400 mr-1">
                                  Notas:
                                </span>
                                <span className="text-stone-900 dark:text-white font-extrabold">
                                  {tones.map((t) => formatNoteName(t.note, notation)).join(' · ')}
                                </span>
                              </div>
                              {instrument === 'harmonica' && (
                                <div className="pt-0.5">
                                  <span className="font-sans text-violet-700 dark:text-violet-300 mr-1 font-semibold">
                                    Armónica:
                                  </span>
                                  <span className="text-violet-800 dark:text-violet-200 font-extrabold">
                                    {buildTonesPlayMidis(
                                      tones,
                                      effectivePc,
                                      sc.isScale ? 'scale' : 'arpeggio'
                                    )
                                      .map((m) => mapMidiToHarmonicaTab(m, harmonicaKeyPc)?.tab || '·')
                                      .join(' ')}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="mt-2 space-y-1 text-[11px] text-stone-600 dark:text-slate-300">
                              <div>
                                <strong className="text-stone-800 dark:text-slate-200">
                                  Acordes objetivo:
                                </strong>{' '}
                                <span className="font-mono-tab">{sc.targetChords}</span>
                              </div>
                              {progDisplay && (
                                <div>
                                  <strong className="text-stone-800 dark:text-slate-200">
                                    Progresión característica:
                                  </strong>{' '}
                                  <span className="font-mono-tab font-semibold text-amber-900 dark:text-amber-300">
                                    {progDisplay}
                                  </span>
                                </div>
                              )}
                              {sc.notes && <p className="leading-relaxed">{sc.notes}</p>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Interactive Pedagogical Lab for this Unit */}
              {unit.interactiveWidget && renderInteractiveWidget(unit.interactiveWidget)}

              {/* Interactive Songsterr TAB Figures (Unified notation + white boxes behind numbers) */}
              {unit.figures && unit.figures.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-display text-base font-bold text-stone-900 dark:text-slate-100">
                    Ejemplos Prácticos y Ejercicios Interactivos ({unit.figures.length})
                  </h3>
                  {unit.figures.map((fig) => (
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

              {/* Interactive Quizzes for this Unit */}
              {unit.quizzes && unit.quizzes.length > 0 && (
                <div className="space-y-4">
                  {unit.quizzes.map((quiz) => (
                    <TheoryQuizCard
                      key={quiz.id}
                      quiz={quiz}
                      onCompleteQuiz={handleCompleteQuiz}
                    />
                  ))}
                </div>
              )}

              {/* Interactive Ear Training Drills for this Unit */}
              {unit.earDrills && unit.earDrills.length > 0 && (
                <div className="space-y-4">
                  {unit.earDrills.map((drill) => (
                    <EarTrainingDrillCard
                      key={drill.id}
                      drill={drill}
                      keyPc={effectivePc}
                      instrument={instrument}
                      onCompleteDrill={handleCompleteDrill}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}

      {/* Prev / Next Unit Navigation when in Single-Section mode */}
      {viewMode === 'single' && currentUnitIdx >= 0 && (
        <div className="no-print flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={currentUnitIdx <= 0}
            onClick={() =>
              currentUnitIdx > 0 && onJumpToSection(ALL_THEORY_UNITS[currentUnitIdx - 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200 disabled:opacity-40 hover:border-amber-500 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Unidad anterior</span>
          </button>
          <button
            type="button"
            disabled={currentUnitIdx >= ALL_THEORY_UNITS.length - 1}
            onClick={() =>
              currentUnitIdx < ALL_THEORY_UNITS.length - 1 &&
              onJumpToSection(ALL_THEORY_UNITS[currentUnitIdx + 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white disabled:opacity-40 hover:bg-amber-800 transition cursor-pointer"
          >
            <span>Siguiente unidad</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
