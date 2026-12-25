import React from 'react';
import { ArrowLeft, BookOpen, Check, Flag, Lock, Play, Star } from 'lucide-react';
import { EAR_SKILL_META, EarSkillId } from '../../engine/earTrainingCatalog';
import {
  EAR_CURRICULUMS,
  EarLessonDef,
  getAllLessonsForSkill,
} from '../../engine/earTrainingCurriculum';
import { EarProgressState, isLessonUnlocked } from '../../engine/earTrainingEngine';
import { SKILL_STYLES } from './earTheme';

interface EarLearnPathProps {
  skill: EarSkillId;
  progress: EarProgressState;
  onBack: () => void;
  onOpenLesson: (lesson: EarLessonDef) => void;
  onSwitchToPractice: () => void;
}

export const EarLearnPath: React.FC<EarLearnPathProps> = ({
  skill,
  progress,
  onBack,
  onOpenLesson,
  onSwitchToPractice,
}) => {
  const meta = EAR_SKILL_META[skill];
  const style = SKILL_STYLES[skill];
  const units = EAR_CURRICULUMS[skill];
  const allLessons = getAllLessonsForSkill(skill);
  const doneCount = allLessons.filter((l) => progress.lessons[l.id]?.completed).length;
  const pct = allLessons.length > 0 ? Math.round((doneCount / allLessons.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Path Header */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al centro</span>
          </button>
          <p className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
            Ruta de Aprendizaje · {meta.sourceTag}
          </p>
          <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
            {meta.title}
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Completa cada unidad paso a paso o practica libremente cuando quieras.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs min-w-[168px]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[var(--ink-secondary)]">Progreso</span>
              <span className="font-mono-tab font-bold text-[var(--ink-primary)]">
                {doneCount} / {allLessons.length} ({pct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-violet-200/50 dark:bg-violet-500/20 overflow-hidden">
              <div className={`h-full rounded-full ${style.barBg}`} style={{ width: `${pct}%` }} />
            </div>
          </div>

          <button
            type="button"
            onClick={onSwitchToPractice}
            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-violet-400/60 cursor-pointer whitespace-nowrap"
          >
            Ir a Práctica libre
          </button>
        </div>
      </div>

      {/* Units & Stepped Lesson Path */}
      <div className="space-y-6">
        {units.map((unit) => {
          const unitDone = unit.lessons.filter((l) => progress.lessons[l.id]?.completed).length;
          return (
            <div
              key={unit.id}
              className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
                    {unit.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{unit.subtitle}</p>
                </div>
                <span className="font-mono-tab text-xs font-semibold text-[var(--ink-secondary)]">
                  {unitDone}/{unit.lessons.length} completadas
                </span>
              </div>

              <div className="space-y-2.5">
                {unit.lessons.map((lesson) => {
                  const unlocked = isLessonUnlocked(progress, skill, lesson.id);
                  const res = progress.lessons[lesson.id];
                  const isCompleted = Boolean(res?.completed);
                  const isCheckpoint = lesson.kind === 'checkpoint';
                  const isLearn = lesson.kind === 'learn';

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onOpenLesson(lesson)}
                      className={`w-full text-left rounded-2xl border p-4 transition flex items-center gap-4 ${
                        !unlocked
                          ? 'opacity-55 cursor-not-allowed border-[var(--border-hairline)] bg-[var(--surface-subtle)]/50'
                          : isCheckpoint
                          ? `${style.activeBorder} ${style.softBg} hover:brightness-105 cursor-pointer`
                          : isCompleted
                          ? 'border-emerald-500/35 bg-emerald-500/[0.04] hover:border-emerald-500/60 cursor-pointer'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-violet-400/60 cursor-pointer'
                      }`}
                    >
                      {/* Step Node */}
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 font-mono-tab text-sm font-bold ${
                          !unlocked
                            ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                            : isCompleted
                            ? 'bg-emerald-500 text-white'
                            : isCheckpoint
                            ? style.buttonBg
                            : `${style.softBg} ${style.textAccent}`
                        }`}
                      >
                        {!unlocked ? (
                          <Lock className="w-4 h-4" />
                        ) : isCompleted ? (
                          <Check className="w-5 h-5" />
                        ) : isCheckpoint ? (
                          <Flag className="w-4 h-4" />
                        ) : isLearn ? (
                          <BookOpen className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                      </div>

                      {/* Title & Meta */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-mono-tab text-xs font-bold text-[var(--ink-secondary)]">
                            {String(lesson.number).padStart(2, '0')}
                          </span>
                          <span className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] truncate">
                            {lesson.title}
                          </span>
                          {isCheckpoint && (
                            <span className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
                              · Checkpoint
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                          {lesson.subtitle}
                        </p>
                      </div>

                      {/* Stars & Accuracy */}
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        {isCompleted && res ? (
                          <>
                            <div className="flex items-center gap-0.5" aria-label={`${res.stars} de 3 estrellas`}>
                              {[1, 2, 3].map((st) => (
                                <Star
                                  key={st}
                                  className={`w-3.5 h-3.5 ${
                                    st <= res.stars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300 dark:text-slate-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-mono-tab text-[11px] text-[var(--ink-secondary)]">
                              Mejor: {res.bestAccuracy}%
                            </span>
                          </>
                        ) : unlocked ? (
                          <span className={`text-xs font-bold ${style.textAccent}`}>
                            {lesson.questionCount} preg.
                          </span>
                        ) : (
                          <span className="text-[11px] text-[var(--ink-secondary)]">Bloqueada</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
