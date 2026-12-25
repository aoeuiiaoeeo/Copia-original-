import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { EAR_SKILL_META, TimeLimitSec } from '../../engine/earTrainingCatalog';
import {
  EarAudioSpec,
  EarPreferences,
  EarQuestion,
  EvaluationResult,
  PracticeConfig,
  calcStarsFromAccuracy,
  evaluateAnswer,
  generateQuestion,
} from '../../engine/earTrainingEngine';
import { playEarAudioSpec, playMidiNote, stopAllAudio } from '../../engine/audioSynth';
import { EarWaveformButton } from './EarWaveformButton';
import { SKILL_STYLES } from './earTheme';

interface EarActiveSessionProps {
  title: string;
  subtitle?: string;
  initialQuestions: EarQuestion[];
  endlessConfig?: PracticeConfig | null;
  timeLimitSec?: TimeLimitSec;
  prefs: EarPreferences;
  minAccuracyToPass?: number;
  onAttempt: (question: EarQuestion, isCorrect: boolean) => void;
  onCompleteSession: (summary: { total: number; correct: number; accuracyPct: number }) => void;
  onExit: () => void;
  onRetry?: () => void;
}

export const EarActiveSession: React.FC<EarActiveSessionProps> = ({
  title,
  subtitle,
  initialQuestions,
  endlessConfig = null,
  timeLimitSec = 0,
  prefs,
  minAccuracyToPass = 65,
  onAttempt,
  onCompleteSession,
  onExit,
  onRetry,
}) => {
  const isEndless = Boolean(endlessConfig && endlessConfig.sessionLength === 0);
  const [questions, setQuestions] = useState<EarQuestion[]>(initialQuestions);
  const [index, setIndex] = useState(0);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [comparePlaying, setComparePlaying] = useState<'picked' | 'answer' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(timeLimitSec * 1000);
  const playTimerRef = useRef<number | null>(null);
  const completedOnceRef = useRef(false);

  const currentQ = questions[index];
  const skill = currentQ?.skill || 'pitch';
  const style = SKILL_STYLES[skill];
  const meta = EAR_SKILL_META[skill];

  const triggerAudio = useCallback(
    (spec: EarAudioSpec, tag?: 'picked' | 'answer') => {
      if (playTimerRef.current !== null) window.clearTimeout(playTimerRef.current);
      if (tag) {
        setComparePlaying(tag);
      } else {
        setPlaying(true);
      }
      const ms = playEarAudioSpec(spec, prefs.timbre);
      playTimerRef.current = window.setTimeout(() => {
        setPlaying(false);
        setComparePlaying(null);
      }, Math.min(ms, 4500));
    },
    [prefs.timbre]
  );

  // Auto-play on new question arrival
  useEffect(() => {
    if (!currentQ || finished || evaluation) return;
    const t = window.setTimeout(() => {
      triggerAudio(currentQ.audio);
    }, 180);
    return () => {
      window.clearTimeout(t);
    };
  }, [currentQ?.id, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (playTimerRef.current !== null) window.clearTimeout(playTimerRef.current);
    };
  }, []);

  const handleAnswer = useCallback(
    (optionId: string | null, skipped = false) => {
      if (!currentQ || evaluation || finished) return;
      stopAllAudio();
      setPlaying(false);
      const res = evaluateAnswer(currentQ, optionId, prefs, skipped);
      setEvaluation(res);
      setAnsweredCount((c) => c + 1);
      if (res.isCorrect) {
        setCorrectCount((c) => c + 1);
        setStreak((s) => s + 1);
      } else {
        setStreak(0);
      }
      onAttempt(currentQ, res.isCorrect);
    },
    [currentQ, evaluation, finished, prefs, onAttempt]
  );

  // Optional countdown timer
  useEffect(() => {
    if (!timeLimitSec || evaluation || finished || !currentQ) {
      setRemainingMs(timeLimitSec * 1000);
      return;
    }
    const deadline = performance.now() + timeLimitSec * 1000;
    setRemainingMs(timeLimitSec * 1000);
    const id = window.setInterval(() => {
      const rem = Math.max(0, deadline - performance.now());
      setRemainingMs(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        handleAnswer(null, true);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [currentQ?.id, timeLimitSec, evaluation, finished, handleAnswer]);

  const handleNext = useCallback(() => {
    stopAllAudio();
    setEvaluation(null);
    setComparePlaying(null);
    if (isEndless && endlessConfig) {
      const nextQ = generateQuestion(endlessConfig, prefs, {
        avoidTargetId: currentQ?.targetItemId,
        questionIndex: index + 1,
      });
      setQuestions((prev) => [...prev, nextQ]);
      setIndex((i) => i + 1);
      return;
    }
    if (index + 1 >= questions.length) {
      setFinished(true);
      if (!completedOnceRef.current) {
        completedOnceRef.current = true;
        const total = questions.length;
        const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
        onCompleteSession({ total, correct: correctCount, accuracyPct: pct });
      }
      return;
    }
    setIndex((i) => i + 1);
  }, [
    isEndless,
    endlessConfig,
    prefs,
    currentQ?.targetItemId,
    index,
    questions.length,
    correctCount,
    onCompleteSession,
  ]);

  // Keyboard shortcuts for smooth desktop flow
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (finished || !currentQ) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        triggerAudio(currentQ.audio);
      } else if (e.key === 'Enter' && evaluation) {
        e.preventDefault();
        handleNext();
      } else if ((e.key === 's' || e.key === 'S') && !evaluation) {
        e.preventDefault();
        handleAnswer(null, true);
      } else if (!evaluation && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (currentQ.options[idx]) {
          e.preventDefault();
          handleAnswer(currentQ.options[idx].id, false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, currentQ, evaluation, triggerAudio, handleNext, handleAnswer]);

  // Summary screen
  if (finished) {
    const total = questions.length;
    const accuracyPct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const stars = calcStarsFromAccuracy(accuracyPct, minAccuracyToPass);
    const passed = accuracyPct >= minAccuracyToPass;

    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 text-center space-y-5">
        <div className="flex items-center justify-center gap-1.5" aria-label={`${stars} de 3 estrellas`}>
          {[1, 2, 3].map((st) => (
            <Star
              key={st}
              className={`w-8 h-8 ${
                st <= stars ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
              }`}
            />
          ))}
        </div>

        <div>
          <p className={`text-xs font-bold uppercase tracking-wider ${passed ? 'text-emerald-600 dark:text-emerald-400' : style.textAccent}`}>
            {passed ? 'Sesión superada' : 'Buen entrenamiento'}
          </p>
          <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] mt-1">
            {accuracyPct}% de precisión
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-1 font-mono-tab">
            {correctCount} de {total} aciertos · {title}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-violet-400/60 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Repetir</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="px-6 py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white cursor-pointer"
          >
            Continuar
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const progressPct = isEndless
    ? 100
    : Math.round(((index + (evaluation ? 1 : 0)) / questions.length) * 100);
  const timerPct = timeLimitSec > 0 ? Math.round((remainingMs / (timeLimitSec * 1000)) * 100) : 100;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopAllAudio();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Salir</span>
        </button>

        <div className="flex-1 h-2.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${style.barBg}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <span className="font-mono-tab text-xs font-bold text-[var(--ink-primary)] shrink-0">
          {isEndless ? `#${answeredCount + (evaluation ? 0 : 1)}` : `${index + 1}/${questions.length}`}
        </span>
      </div>

      {/* Main Exercise Card */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={`font-bold uppercase tracking-wider ${style.textAccent}`}>
            {meta.title}
            {subtitle ? ` · ${subtitle}` : ''}
          </span>
          <div className="flex items-center gap-3 font-mono-tab text-[var(--ink-secondary)]">
            {streak >= 2 && (
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                Racha {streak}
              </span>
            )}
            {timeLimitSec > 0 && !evaluation && (
              <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-primary)]">
                <Clock className="w-3.5 h-3.5" />
                {Math.ceil(remainingMs / 1000)}s
              </span>
            )}
          </div>
        </div>

        {timeLimitSec > 0 && !evaluation && (
          <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                timerPct < 30 ? 'bg-rose-500' : style.barBg
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
        )}

        <div className="text-center space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {currentQ.promptTitle}
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">{currentQ.promptHint}</p>
        </div>

        {/* Harmonic Waveform Audio Trigger */}
        <EarWaveformButton
          skill={skill}
          playing={playing}
          onPlay={() => triggerAudio(currentQ.audio)}
          label="Toca para repetir"
          sublabel="Atajo: R"
        />

        {/* Optional Reference Pitch Replay Button (Pitch Trainer) */}
        {currentQ.audio.kind === 'note' && typeof currentQ.audio.referenceMidi === 'number' && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (currentQ.audio.kind === 'note' && typeof currentQ.audio.referenceMidi === 'number') {
                  stopAllAudio();
                  playMidiNote(
                    currentQ.audio.referenceMidi,
                    prefs.timbre === 'random' ? 'piano' : prefs.timbre,
                    0,
                    0.95
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Escuchar nota de referencia</span>
            </button>
          </div>
        )}

        {/* Answer Options */}
        <div
          className={`grid gap-3 ${
            currentQ.options.length === 2
              ? 'grid-cols-2'
              : currentQ.options.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-2'
          }`}
        >
          {currentQ.options.map((opt, idx) => {
            const isSelected = evaluation?.selectedOptionId === opt.id;
            const isCorrectOpt = evaluation?.correctOptionId === opt.id;

            let cls =
              'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-violet-400/70';
            if (evaluation) {
              if (isCorrectOpt) {
                cls =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
              } else if (isSelected && !evaluation.isCorrect) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100';
              } else {
                cls = 'border-[var(--border-hairline)] opacity-50 text-[var(--ink-secondary)]';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(evaluation)}
                onClick={() => handleAnswer(opt.id, false)}
                className={`rounded-2xl border p-4 text-center transition flex flex-col items-center justify-center gap-1 min-h-[72px] ${
                  evaluation ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]'
                } ${cls}`}
              >
                <span className="font-mono-tab text-base sm:text-lg font-bold">
                  {opt.label}
                </span>
                {opt.subLabel && (
                  <span className="text-[11px] opacity-80 leading-tight">{opt.subLabel}</span>
                )}
                {!evaluation && (
                  <span className="sr-only">Opción {idx + 1}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Skip */}
        {!evaluation && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => handleAnswer(null, true)}
              className="text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline-offset-4 hover:underline cursor-pointer"
            >
              ¿No sabes? Saltar
            </button>
          </div>
        )}

        {/* Feedback Comparison Sheet */}
        {evaluation && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
              evaluation.isCorrect
                ? 'border-emerald-500/50 bg-emerald-500/10'
                : 'border-rose-500/45 bg-rose-500/10'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {evaluation.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {evaluation.isCorrect
                    ? `¡Correcto! Era ${evaluation.answerLabel}`
                    : evaluation.skipped
                    ? `Saltado — Era ${evaluation.answerLabel}`
                    : `Casi — Era ${evaluation.answerLabel}`}
                </h3>
                <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                  {evaluation.explanation}
                </p>
                <p className="text-[11px] font-mono-tab text-[var(--ink-secondary)] opacity-75 mt-1">
                  Fuente: {evaluation.sourceRef}
                </p>
              </div>
            </div>

            {/* Side-by-side comparison audio buttons on wrong answer */}
            {!evaluation.isCorrect && (
              <div className="flex flex-wrap gap-2 pt-1">
                {evaluation.selectedAudio && evaluation.selectedLabel && (
                  <button
                    type="button"
                    onClick={() => triggerAudio(evaluation.selectedAudio!, 'picked')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      comparePlaying === 'picked'
                        ? 'border-rose-500 bg-rose-500/20 text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Tu elección ({evaluation.selectedLabel})</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => triggerAudio(evaluation.answerAudio, 'answer')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    comparePlaying === 'answer'
                      ? 'border-emerald-500 bg-emerald-500/20 text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Respuesta ({evaluation.answerLabel})</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="w-full px-5 py-3 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer"
            >
              {isEndless || index + 1 < questions.length ? 'Continuar' : 'Ver resumen'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
