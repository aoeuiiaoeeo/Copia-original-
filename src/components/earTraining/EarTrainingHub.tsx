import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAppSettings } from '../../context/AppSettingsContext';
import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  Ear,
  Layers,
  ListMusic,
  Music,
  Play,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AccidentalStyle,
  AudioTimbre,
  EAR_SKILL_META,
  EAR_SKILL_ORDER,
  EarSkillId,
  NotationSystem,
} from '../../engine/earTrainingCatalog';
import { EarLessonDef } from '../../engine/earTrainingCurriculum';
import {
  EarProgressState,
  EarQuestion,
  PracticeConfig,
  createDefaultPracticeConfig,
  generateLessonQuestions,
  generateMixedTryoutSession,
  generateQuestion,
  getOverallEarStats,
  getSkillSummary,
  loadEarProgress,
  recordAttempt,
  recordLessonCompletion,
  saveEarProgress,
} from '../../engine/earTrainingEngine';
import { SKILL_STYLES } from './earTheme';
import { EarLearnPath } from './EarLearnPath';
import { EarLessonCard } from './EarLessonCard';
import { EarPracticeConfig } from './EarPracticeConfig';
import { EarActiveSession } from './EarActiveSession';
import { EarStatsDashboard } from './EarStatsDashboard';

type HubView =
  | { kind: 'overview' }
  | { kind: 'stats' }
  | { kind: 'learn_path'; skill: EarSkillId }
  | { kind: 'lesson_guide'; lesson: EarLessonDef }
  | { kind: 'lesson_quiz'; lesson: EarLessonDef; questions: EarQuestion[] }
  | { kind: 'practice_config'; skill: EarSkillId }
  | { kind: 'practice_quiz'; config: PracticeConfig; questions: EarQuestion[] }
  | { kind: 'tryout_quiz'; questions: EarQuestion[] };

const SKILL_ICON: Record<EarSkillId, React.ReactNode> = {
  pitch: <Music className="w-5 h-5" />,
  interval: <TrendingUp className="w-5 h-5" />,
  chord: <Layers className="w-5 h-5" />,
  scale: <ListMusic className="w-5 h-5" />,
  progression: <Activity className="w-5 h-5" />,
};

const TIMBRE_OPTIONS: { id: AudioTimbre; label: string }[] = [
  { id: 'piano', label: 'Piano' },
  { id: 'guitar', label: 'Guitarra' },
  { id: 'bass', label: 'Bajo' },
  { id: 'harmonica', label: 'Armónica' },
  { id: 'random', label: 'Aleatorio' },
];

export const EarTrainingHub: React.FC = () => {
  const { notation: globalNotation } = useAppSettings();
  const [progress, setProgress] = useState<EarProgressState>(() => {
    const loaded = loadEarProgress();
    if (globalNotation === 'solfege') {
      return { ...loaded, prefs: { ...loaded.prefs, notation: 'solfege' } };
    }
    return loaded;
  });
  const [view, setView] = useState<HubView>({ kind: 'overview' });
  const [modePickerSkill, setModePickerSkill] = useState<EarSkillId | null>(null);
  const [configs, setConfigs] = useState<Record<EarSkillId, PracticeConfig>>(() => ({
    pitch: createDefaultPracticeConfig('pitch'),
    interval: createDefaultPracticeConfig('interval'),
    chord: createDefaultPracticeConfig('chord'),
    scale: createDefaultPracticeConfig('scale'),
    progression: createDefaultPracticeConfig('progression'),
  }));

  const prevGlobalNotationRef = useRef(globalNotation);
  useEffect(() => {
    if (prevGlobalNotationRef.current !== globalNotation) {
      prevGlobalNotationRef.current = globalNotation;
      setProgress((prev) => ({
        ...prev,
        prefs: { ...prev.prefs, notation: globalNotation },
      }));
    }
  }, [globalNotation]);

  useEffect(() => {
    saveEarProgress(progress);
  }, [progress]);

  // Support ?autostart=1 deep-link into the 5-exercise warm-up
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const qs = generateMixedTryoutSession(progress.prefs);
      setView({ kind: 'tryout_quiz', questions: qs });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updatePrefs = useCallback((patch: Partial<EarProgressState['prefs']>) => {
    setProgress((prev) => ({
      ...prev,
      prefs: { ...prev.prefs, ...patch },
    }));
  }, []);

  const handleRecordAttempt = useCallback((q: EarQuestion, isCorrect: boolean) => {
    setProgress((prev) => recordAttempt(prev, q.skill, q.targetItemId, isCorrect));
  }, []);

  const startTryout = () => {
    const qs = generateMixedTryoutSession(progress.prefs);
    setView({ kind: 'tryout_quiz', questions: qs });
  };

  const startPractice = (cfg: PracticeConfig) => {
    const count = cfg.sessionLength === 0 ? 1 : cfg.sessionLength;
    const qs: EarQuestion[] = [];
    let prev: string | null = null;
    for (let i = 0; i < count; i++) {
      const q = generateQuestion(cfg, progress.prefs, { avoidTargetId: prev, questionIndex: i });
      prev = q.targetItemId;
      qs.push(q);
    }
    setView({ kind: 'practice_quiz', config: cfg, questions: qs });
  };

  const startLesson = (lesson: EarLessonDef) => {
    if (lesson.learnCards && lesson.learnCards.length > 0) {
      setView({ kind: 'lesson_guide', lesson });
    } else {
      const qs = generateLessonQuestions(lesson, progress.prefs);
      setView({ kind: 'lesson_quiz', lesson, questions: qs });
    }
  };

  const overall = getOverallEarStats(progress);
  const inFocusSession =
    view.kind === 'lesson_guide' ||
    view.kind === 'lesson_quiz' ||
    view.kind === 'practice_quiz' ||
    view.kind === 'tryout_quiz';

  return (
    <div className="space-y-5 pb-24">
      {/* Persistent Top Bar (hidden during focused active exercise) */}
      {!inFocusSession && (
        <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView({ kind: 'overview' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                view.kind === 'overview' ||
                view.kind === 'learn_path' ||
                view.kind === 'practice_config'
                  ? 'border-violet-500/60 bg-violet-500/12 text-violet-700 dark:text-violet-200'
                  : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Entrenadores</span>
            </button>
            <button
              type="button"
              onClick={() => setView({ kind: 'stats' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                view.kind === 'stats'
                  ? 'border-violet-500/60 bg-violet-500/12 text-violet-700 dark:text-violet-200'
                  : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Estadísticas</span>
            </button>
          </div>

          {/* Global Notation, Accidentals & Audio Timbre Controls */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {/* Notation */}
            <div
              role="group"
              aria-label="Notación musical"
              className="inline-flex items-center rounded-xl bg-[var(--surface-subtle)] p-0.5 border border-[var(--border-hairline)]"
            >
              {(
                [
                  { id: 'anglo', label: 'C D E' },
                  { id: 'solfege', label: 'Do Re Mi' },
                  { id: 'both', label: 'Ambos' },
                ] as { id: NotationSystem; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updatePrefs({ notation: opt.id })}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    progress.prefs.notation === opt.id
                      ? 'bg-[var(--surface-card)] text-violet-700 dark:text-violet-200 shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Sharps vs Flats */}
            <div
              role="group"
              aria-label="Alteraciones preferidas"
              className="inline-flex items-center rounded-xl bg-[var(--surface-subtle)] p-0.5 border border-[var(--border-hairline)] font-mono-tab"
            >
              {(
                [
                  { id: 'sharp', label: '#' },
                  { id: 'flat', label: 'b' },
                ] as { id: AccidentalStyle; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updatePrefs({ accidentals: opt.id })}
                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                    progress.prefs.accidentals === opt.id
                      ? 'bg-[var(--surface-card)] text-violet-700 dark:text-violet-200 shadow-xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Audio Timbre */}
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-subtle)] px-2.5 py-1 border border-[var(--border-hairline)]">
              <span className="text-[11px] font-semibold text-[var(--ink-secondary)]">Timbre</span>
              <select
                aria-label="Timbre del entrenamiento auditivo"
                value={progress.prefs.timbre}
                onChange={(e) => updatePrefs({ timbre: e.target.value as AudioTimbre })}
                className="bg-transparent font-bold text-[var(--ink-primary)] focus:outline-none cursor-pointer"
              >
                {TIMBRE_OPTIONS.map((t) => (
                  <option
                    key={t.id}
                    value={t.id}
                    className="bg-white dark:bg-[#130e24] text-slate-900 dark:text-slate-100"
                  >
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* VIEW: Overview */}
      {view.kind === 'overview' && (
        <div className="space-y-5">
          {/* Editorial Hero Card */}
          <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
                Parte XIV · Entrenamiento Auditivo Integral
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)]">
                Cinco formas de entrenar tu oído
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                Cada módulo combina una ruta guiada con teoría y ejemplos reales del cuaderno (Partes XI–XII, incluyendo blues y estándares de Bert Ligon) junto a un modo de práctica libre configurable.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-mono-tab text-[var(--ink-secondary)]">
                <span>
                  <strong className="text-[var(--ink-primary)]">{overall.totalReps}</strong> reps totales
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-[var(--ink-primary)]">
                    {overall.totalReps > 0 ? `${overall.accuracyPct}%` : '—'}
                  </strong>{' '}
                  precisión
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-[var(--ink-primary)]">
                    {overall.lessonsCompleted}/{overall.lessonsTotal}
                  </strong>{' '}
                  lecciones
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <button
                type="button"
                onClick={startTryout}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-500 hover:from-violet-500 hover:to-blue-400 text-white shadow-md shadow-violet-600/25 transition cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Prueba el entrenamiento (5 retos)</span>
              </button>
              <button
                type="button"
                onClick={() => setView({ kind: 'stats' })}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-violet-400/60 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Ver progreso y estadísticas</span>
              </button>
            </div>
          </div>

          {/* 5 Module Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {EAR_SKILL_ORDER.map((skill) => {
              const meta = EAR_SKILL_META[skill];
              const style = SKILL_STYLES[skill];
              const sum = getSkillSummary(progress, skill);
              const lessonPct =
                sum.lessonsTotal > 0 ? Math.round((sum.lessonsCompleted / sum.lessonsTotal) * 100) : 0;

              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => setModePickerSkill(skill)}
                  className="group text-left rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-violet-400/65 p-5 sm:p-6 transition flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${style.softBg} ${style.textAccent}`}
                      >
                        {SKILL_ICON[skill]}
                      </div>
                      <span className="font-mono-tab text-[11px] font-semibold text-[var(--ink-secondary)]">
                        {meta.sourceTag}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-bold text-[var(--ink-primary)] group-hover:text-violet-700 dark:group-hover:text-violet-200 transition">
                        {meta.title}
                      </h2>
                      <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                    <div className="flex items-center justify-between text-xs font-mono-tab">
                      <span className="text-[var(--ink-secondary)]">
                        {sum.lessonsCompleted} de {sum.lessonsTotal} lecciones
                      </span>
                      <span className="font-bold text-[var(--ink-primary)]">
                        {sum.totalAttempts > 0 ? `${sum.accuracyPct}%` : `${lessonPct}%`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${style.barBg}`}
                        style={{ width: `${Math.max(lessonPct, sum.totalAttempts > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW: Stats */}
      {view.kind === 'stats' && (
        <EarStatsDashboard
          progress={progress}
          onStartSkillPractice={(skill) => setView({ kind: 'practice_config', skill })}
        />
      )}

      {/* VIEW: Learn Path */}
      {view.kind === 'learn_path' && (
        <EarLearnPath
          skill={view.skill}
          progress={progress}
          onBack={() => setView({ kind: 'overview' })}
          onOpenLesson={startLesson}
          onSwitchToPractice={() => setView({ kind: 'practice_config', skill: view.skill })}
        />
      )}

      {/* VIEW: Lesson Guide */}
      {view.kind === 'lesson_guide' && (
        <EarLessonCard
          lesson={view.lesson}
          prefs={progress.prefs}
          onCancel={() => setView({ kind: 'learn_path', skill: view.lesson.skill })}
          onStartQuiz={() => {
            const qs = generateLessonQuestions(view.lesson, progress.prefs);
            setView({ kind: 'lesson_quiz', lesson: view.lesson, questions: qs });
          }}
        />
      )}

      {/* VIEW: Lesson Quiz */}
      {view.kind === 'lesson_quiz' && (
        <EarActiveSession
          title={view.lesson.title}
          subtitle={`Lección ${view.lesson.number}`}
          initialQuestions={view.questions}
          prefs={progress.prefs}
          minAccuracyToPass={view.lesson.minAccuracyToPass}
          onAttempt={handleRecordAttempt}
          onCompleteSession={({ accuracyPct }) => {
            setProgress((prev) => recordLessonCompletion(prev, view.lesson, accuracyPct));
          }}
          onExit={() => setView({ kind: 'learn_path', skill: view.lesson.skill })}
          onRetry={() => {
            const qs = generateLessonQuestions(view.lesson, progress.prefs);
            setView({ kind: 'lesson_quiz', lesson: view.lesson, questions: qs });
          }}
        />
      )}

      {/* VIEW: Practice Config */}
      {view.kind === 'practice_config' && (
        <EarPracticeConfig
          config={configs[view.skill]}
          prefs={progress.prefs}
          onChangeConfig={(next) =>
            setConfigs((prev) => ({ ...prev, [view.skill]: next }))
          }
          onBack={() => setView({ kind: 'overview' })}
          onStart={() => startPractice(configs[view.skill])}
          onSwitchToLearn={() => setView({ kind: 'learn_path', skill: view.skill })}
        />
      )}

      {/* VIEW: Practice Quiz */}
      {view.kind === 'practice_quiz' && (
        <EarActiveSession
          title={`Práctica · ${EAR_SKILL_META[view.config.skill].title}`}
          subtitle="Modo libre"
          initialQuestions={view.questions}
          endlessConfig={view.config}
          timeLimitSec={view.config.timeLimitSec}
          prefs={progress.prefs}
          onAttempt={handleRecordAttempt}
          onCompleteSession={() => {
            setProgress((prev) => ({
              ...prev,
              totalSessionsCompleted: prev.totalSessionsCompleted + 1,
            }));
          }}
          onExit={() => setView({ kind: 'practice_config', skill: view.config.skill })}
          onRetry={() => startPractice(view.config)}
        />
      )}

      {/* VIEW: Mixed 5-Exercise Tryout */}
      {view.kind === 'tryout_quiz' && (
        <EarActiveSession
          title="Prueba el entrenamiento"
          subtitle="5 retos mixtos"
          initialQuestions={view.questions}
          prefs={progress.prefs}
          onAttempt={handleRecordAttempt}
          onCompleteSession={() => {
            setProgress((prev) => ({
              ...prev,
              totalSessionsCompleted: prev.totalSessionsCompleted + 1,
            }));
          }}
          onExit={() => setView({ kind: 'overview' })}
          onRetry={startTryout}
        />
      )}

      {/* Mode Picker Modal (Learn vs Practice) */}
      {modePickerSkill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Elegir modo para ${EAR_SKILL_META[modePickerSkill].title}`}
          onClick={() => setModePickerSkill(null)}
        >
          {(() => {
            const meta = EAR_SKILL_META[modePickerSkill];
            const style = SKILL_STYLES[modePickerSkill];
            const sum = getSkillSummary(progress, modePickerSkill);
            return (
              <div
                className="w-full max-w-md rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-page)] shadow-2xl p-6 space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${style.softBg} ${style.textAccent}`}
                    >
                      {SKILL_ICON[modePickerSkill]}
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {meta.title}
                      </h2>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {sum.lessonsCompleted} de {sum.lessonsTotal} lecciones · {sum.totalAttempts} reps
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModePickerSkill(null)}
                    aria-label="Cerrar selector de modo"
                    className="w-8 h-8 rounded-full inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      const sk = modePickerSkill;
                      setModePickerSkill(null);
                      setView({ kind: 'learn_path', skill: sk });
                    }}
                    className="w-full text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-violet-400/70 p-4 flex items-start gap-3.5 transition cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.softBg} ${style.textAccent}`}>
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                        Aprender (Ruta guiada)
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                        Unidades progresivas con guías auditivas, motivos interactivos y checkpoints.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const sk = modePickerSkill;
                      setModePickerSkill(null);
                      setView({ kind: 'practice_config', skill: sk });
                    }}
                    className="w-full text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-violet-400/70 p-4 flex items-start gap-3.5 transition cursor-pointer"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.softBg} ${style.textAccent}`}>
                      <SlidersHorizontal className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                        Practicar (Quiz a medida)
                      </h3>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                        Elige notas, octava, raíz, tiempo límite, inversiones, dirección y repaso previo.
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-secondary)] pt-1">
                  <Ear className="w-3.5 h-3.5" />
                  <span>Reintentos ilimitados · Sin micrófono</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
