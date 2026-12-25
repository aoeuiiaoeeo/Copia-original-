import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Flame, Target, Trophy } from 'lucide-react';
import { EAR_SKILL_META, EAR_SKILL_ORDER, EarSkillId } from '../../engine/earTrainingCatalog';
import {
  EarProgressState,
  getOverallEarStats,
  getSkillSummary,
  getWeeklyActivity,
} from '../../engine/earTrainingEngine';
import { formatItemDisplayLabel } from '../../engine/earTrainingCurriculum';
import { SKILL_STYLES } from './earTheme';

interface EarStatsDashboardProps {
  progress: EarProgressState;
  onStartSkillPractice: (skill: EarSkillId) => void;
}

const MasteryRing: React.FC<{ pct: number; stroke: string }> = ({ pct, stroke }) => {
  const size = 56;
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = circ * (Math.max(0, Math.min(100, pct)) / 100);
  return (
    <div className="relative w-14 h-14 shrink-0">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-14 h-14 -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-violet-200/70 dark:text-violet-500/20"
          strokeWidth="5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono-tab text-[11px] font-bold text-[var(--ink-primary)]">
        {pct}%
      </span>
    </div>
  );
};

export const EarStatsDashboard: React.FC<EarStatsDashboardProps> = ({
  progress,
  onStartSkillPractice,
}) => {
  const [expandedSkill, setExpandedSkill] = useState<EarSkillId | null>(null);
  const overall = getOverallEarStats(progress);
  const weekly = getWeeklyActivity(progress);
  const maxWeekReps = Math.max(4, ...weekly.map((d) => d.reps));

  return (
    <div className="space-y-5">
      {/* Top Metrics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <Target className="w-3.5 h-3.5 text-violet-500" />
            <span>Repeticiones totales</span>
          </div>
          <p className="mt-2 font-mono-tab text-2xl font-bold text-[var(--ink-primary)]">
            {overall.totalReps}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <Trophy className="w-3.5 h-3.5 text-emerald-500" />
            <span>Precisión global</span>
          </div>
          <p className="mt-2 font-mono-tab text-2xl font-bold text-[var(--ink-primary)]">
            {overall.totalReps > 0 ? `${overall.accuracyPct}%` : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Racha diaria</span>
          </div>
          <p className="mt-2 font-mono-tab text-2xl font-bold text-[var(--ink-primary)]">
            {overall.streakDays} {overall.streakDays === 1 ? 'día' : 'días'}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4">
          <div className="text-xs text-[var(--ink-secondary)]">Lecciones completadas</div>
          <p className="mt-2 font-mono-tab text-2xl font-bold text-[var(--ink-primary)]">
            {overall.lessonsCompleted} / {overall.lessonsTotal}
          </p>
        </div>
      </div>

      {/* Weekly Activity Bar Chart */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
              Actividad Semanal
            </p>
            <h3 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Ejercicios respondidos en los últimos 7 días
            </h3>
          </div>
          <span className="font-mono-tab text-xs text-[var(--ink-secondary)]">
            {weekly.reduce((acc, d) => acc + d.reps, 0)} esta semana
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-36 pt-4">
          {weekly.map((day) => {
            const heightPct = day.reps > 0 ? Math.max(12, Math.round((day.reps / maxWeekReps) * 100)) : 6;
            return (
              <div key={day.dateKey} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono-tab text-[11px] font-semibold text-[var(--ink-secondary)]">
                  {day.reps > 0 ? day.reps : ''}
                </span>
                <div className="w-full max-w-[44px] h-24 rounded-xl bg-[var(--surface-subtle)] flex items-end overflow-hidden p-0.5">
                  <div
                    className={`w-full rounded-lg transition-all duration-300 ${
                      day.reps > 0
                        ? day.isToday
                          ? 'bg-gradient-to-t from-violet-600 to-cyan-400'
                          : 'bg-gradient-to-t from-violet-500/80 to-indigo-400/80'
                        : 'bg-violet-300/20 dark:bg-violet-500/15'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`font-mono-tab text-xs ${
                    day.isToday ? 'font-bold text-violet-600 dark:text-violet-300' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Skill Mastery Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {EAR_SKILL_ORDER.map((skill) => {
          const meta = EAR_SKILL_META[skill];
          const style = SKILL_STYLES[skill];
          const sum = getSkillSummary(progress, skill);
          const itemStats = Object.entries(progress.statsBySkill[skill] || {})
            .filter(([, s]) => s.attempts > 0)
            .sort((a, b) => b[1].correct / b[1].attempts - a[1].correct / a[1].attempts);
          const isExpanded = expandedSkill === skill;

          const bestLabel = sum.bestItemId
            ? formatItemDisplayLabel(skill, sum.bestItemId, progress.prefs.notation, progress.prefs.accidentals).short
            : 'Sin datos aún';
          const weakLabel = sum.weakestItemId
            ? formatItemDisplayLabel(skill, sum.weakestItemId, progress.prefs.notation, progress.prefs.accidentals).short
            : null;

          return (
            <div
              key={skill}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
                    {meta.title}
                  </p>
                  <p className="font-mono-tab text-lg font-bold text-[var(--ink-primary)] mt-0.5">
                    {sum.totalAttempts} reps
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)] mt-1">
                    Mejor:{' '}
                    <strong className="text-[var(--ink-primary)]">
                      {bestLabel}
                      {sum.bestItemId ? ` (${sum.bestItemAccuracy}%)` : ''}
                    </strong>
                  </p>
                  {weakLabel && sum.bestItemId !== sum.weakestItemId && (
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Repasar:{' '}
                      <span className="font-mono-tab">
                        {weakLabel} ({sum.weakestItemAccuracy}%)
                      </span>
                    </p>
                  )}
                </div>
                <MasteryRing pct={sum.accuracyPct} stroke={style.ringStroke} />
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-xs">
                <span className="font-mono-tab text-[var(--ink-secondary)]">
                  Lecciones: {sum.lessonsCompleted}/{sum.lessonsTotal}
                </span>
                <div className="flex items-center gap-2">
                  {itemStats.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpandedSkill(isExpanded ? null : skill)}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                    >
                      <span>Detalle</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartSkillPractice(skill)}
                    className={`font-bold hover:underline cursor-pointer ${style.textAccent}`}
                  >
                    Practicar
                  </button>
                </div>
              </div>

              {isExpanded && itemStats.length > 0 && (
                <div className="pt-2 space-y-1.5 border-t border-dashed border-[var(--border-hairline)]">
                  {itemStats.slice(0, 8).map(([id, st]) => {
                    const pct = Math.round((st.correct / st.attempts) * 100);
                    const lbl = formatItemDisplayLabel(skill, id, progress.prefs.notation, progress.prefs.accidentals).short;
                    return (
                      <div key={id} className="flex items-center gap-2 text-xs">
                        <span className="w-20 truncate font-mono-tab font-semibold text-[var(--ink-primary)]">
                          {lbl}
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${style.barBg}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-16 text-right font-mono-tab text-[var(--ink-secondary)]">
                          {pct}% ({st.attempts})
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
