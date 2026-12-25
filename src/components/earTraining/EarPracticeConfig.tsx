import React, { useState } from 'react';
import { ArrowLeft, HelpCircle, Play } from 'lucide-react';
import {
  EAR_SKILL_META,
  EarSkillId,
  IntervalDirection,
  OctaveMode,
  TimeLimitSec,
} from '../../engine/earTrainingCatalog';
import {
  formatItemDisplayLabel,
  getDefaultPracticePool,
} from '../../engine/earTrainingCurriculum';
import {
  EarPreferences,
  PracticeConfig,
  formatPitchClass,
  getAllCatalogIds,
} from '../../engine/earTrainingEngine';
import { SKILL_STYLES } from './earTheme';
import { EarRefresherModal } from './EarRefresherModal';

interface EarPracticeConfigProps {
  config: PracticeConfig;
  prefs: EarPreferences;
  onChangeConfig: (next: PracticeConfig) => void;
  onBack: () => void;
  onStart: () => void;
  onSwitchToLearn: () => void;
}

const OCTAVE_OPTIONS: { id: OctaveMode; label: string }[] = [
  { id: 'low', label: 'Grave' },
  { id: 'medium', label: 'Media' },
  { id: 'high', label: 'Aguda' },
  { id: 'random', label: 'Aleatoria' },
];

const TIME_OPTIONS: { id: TimeLimitSec; label: string }[] = [
  { id: 0, label: 'Libre' },
  { id: 5, label: '5 s' },
  { id: 15, label: '15 s' },
  { id: 30, label: '30 s' },
];

const DIRECTION_OPTIONS: { id: IntervalDirection; label: string }[] = [
  { id: 'ascending', label: 'Ascendente' },
  { id: 'descending', label: 'Descendente' },
  { id: 'harmonic', label: 'Armónico' },
  { id: 'mixed', label: 'Mixto' },
];

const LENGTH_OPTIONS = [5, 10, 15, 0];

export const EarPracticeConfig: React.FC<EarPracticeConfigProps> = ({
  config,
  prefs,
  onChangeConfig,
  onBack,
  onStart,
  onSwitchToLearn,
}) => {
  const [refresherOpen, setRefresherOpen] = useState(false);
  const meta = EAR_SKILL_META[config.skill];
  const style = SKILL_STYLES[config.skill];
  const allIds = getAllCatalogIds(config.skill);

  const toggleItem = (id: string) => {
    const exists = config.poolIds.includes(id);
    if (exists) {
      if (config.poolIds.length <= 2) return; // Require at least 2 options to quiz meaningfully
      onChangeConfig({ ...config, poolIds: config.poolIds.filter((x) => x !== id) });
    } else {
      onChangeConfig({ ...config, poolIds: [...config.poolIds, id] });
    }
  };

  const applyTier = (tier: 'basic' | 'intermediate' | 'all') => {
    onChangeConfig({ ...config, poolIds: getDefaultPracticePool(config.skill, tier) });
  };

  const patch = (p: Partial<PracticeConfig>) => onChangeConfig({ ...config, ...p });

  const poolTitleBySkill: Record<EarSkillId, string> = {
    pitch: 'Notas incluidas',
    interval: 'Intervalos incluidos',
    chord: 'Calidades de acorde',
    scale: 'Escalas y modos',
    progression: 'Progresiones incluidas',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al centro</span>
          </button>
          <p className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
            Práctica Personalizada · {meta.sourceTag}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            Configurar {meta.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={onSwitchToLearn}
          className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-violet-400/60 cursor-pointer"
        >
          Ver ruta guiada
        </button>
      </div>

      {/* Item Pool Card */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              {poolTitleBySkill[config.skill]}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              {config.poolIds.length} seleccionados (mínimo 2)
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(['basic', 'intermediate', 'all'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => applyTier(tier)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                {tier === 'basic' ? 'Básico' : tier === 'intermediate' ? 'Intermedio' : 'Todo'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {allIds.map((id) => {
            const active = config.poolIds.includes(id);
            const lbl = formatItemDisplayLabel(config.skill, id, prefs.notation, prefs.accidentals);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleItem(id)}
                title={lbl.full}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono-tab font-semibold border transition cursor-pointer ${
                  active
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] opacity-65 hover:opacity-100'
                }`}
              >
                {lbl.short}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setRefresherOpen(true)}
          className={`w-full rounded-xl border border-dashed border-[var(--border-hairline)] hover:border-violet-400/60 bg-[var(--surface-subtle)]/60 px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-semibold ${style.textAccent} cursor-pointer`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>¿Necesitas repasar? Escucha cómo suena cada uno primero</span>
        </button>
      </div>

      {/* Parameters Grid */}
      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Octave */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[var(--ink-primary)]">Registro / Octava</p>
          <div className="grid grid-cols-4 gap-1.5">
            {OCTAVE_OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => patch({ octave: o.id })}
                className={`px-2 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  config.octave === o.id
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time limit */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[var(--ink-primary)]">Límite de tiempo por pregunta</p>
          <div className="grid grid-cols-4 gap-1.5">
            {TIME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => patch({ timeLimitSec: t.id })}
                className={`px-2 py-2 rounded-xl text-xs font-mono-tab font-semibold whitespace-nowrap border transition cursor-pointer ${
                  config.timeLimitSec === t.id
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Root selector (non-pitch skills) */}
        {config.skill !== 'pitch' && (
          <div className="space-y-2">
            <label htmlFor="ear-root-select" className="block text-xs font-bold text-[var(--ink-primary)]">
              Raíz / Tónica
            </label>
            <select
              id="ear-root-select"
              value={config.rootPc === 'random' ? 'random' : String(config.rootPc)}
              onChange={(e) =>
                patch({ rootPc: e.target.value === 'random' ? 'random' : Number(e.target.value) })
              }
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-mono-tab font-semibold text-[var(--ink-primary)] focus:outline-none focus:ring-1 focus:ring-violet-500"
            >
              <option value="random">Aleatoria (las 12 tonalidades)</option>
              {Array.from({ length: 12 }, (_, pc) => (
                <option key={pc} value={String(pc)}>
                  {formatPitchClass(pc, prefs.notation, prefs.accidentals)}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Reference Pitch (Pitch Trainer only) */}
        {config.skill === 'pitch' && (
          <div className="space-y-2">
            <label htmlFor="ear-ref-select" className="block text-xs font-bold text-[var(--ink-primary)]">
              Nota de referencia previa
            </label>
            <select
              id="ear-ref-select"
              value={config.referencePc === null ? 'none' : String(config.referencePc)}
              onChange={(e) =>
                patch({ referencePc: e.target.value === 'none' ? null : Number(e.target.value) })
              }
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-mono-tab font-semibold text-[var(--ink-primary)] focus:outline-none focus:ring-1 focus:ring-violet-500"
            >
              <option value="none">Ninguna (oído absoluto)</option>
              {Array.from({ length: 12 }, (_, pc) => (
                <option key={pc} value={String(pc)}>
                  {formatPitchClass(pc, prefs.notation, prefs.accidentals)}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Question Format (Pitch Trainer) */}
        {config.skill === 'pitch' && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[var(--ink-primary)]">Tipo de pregunta</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => patch({ questionFormat: 'multiple' })}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  config.questionFormat === 'multiple'
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                Opción múltiple
              </button>
              <button
                type="button"
                onClick={() => patch({ questionFormat: 'yesno' })}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  config.questionFormat === 'yesno'
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                ¿Es esta nota? (Sí/No)
              </button>
            </div>
          </div>
        )}

        {/* Direction (Intervals only) */}
        {config.skill === 'interval' && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[var(--ink-primary)]">Dirección del intervalo</p>
            <div className="grid grid-cols-2 gap-1.5">
              {DIRECTION_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => patch({ direction: d.id })}
                  className={`px-2 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    config.direction === d.id
                      ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                      : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Voicing (Chords & Progressions) */}
        {(config.skill === 'chord' || config.skill === 'progression') && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-[var(--ink-primary)]">Disposición / Voicing</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => patch({ voicing: 'root' })}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  config.voicing === 'root'
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                Fundamental
              </button>
              <button
                type="button"
                onClick={() => patch({ voicing: 'inversions' })}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  config.voicing === 'inversions'
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                Inversiones
              </button>
            </div>
          </div>
        )}

        {/* Session Length */}
        <div className="space-y-2 sm:col-span-2">
          <p className="text-xs font-bold text-[var(--ink-primary)]">Duración de la sesión</p>
          <div className="grid grid-cols-4 gap-2 max-w-md">
            {LENGTH_OPTIONS.map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => patch({ sessionLength: len })}
                className={`px-3 py-2 rounded-xl text-xs font-mono-tab font-semibold border cursor-pointer ${
                  config.sessionLength === len
                    ? `${style.activeBorder} ${style.softBg} text-[var(--ink-primary)]`
                    : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                }`}
              >
                {len === 0 ? 'Libre' : `${len} preg.`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Launch Button */}
      <button
        type="button"
        onClick={onStart}
        className={`w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-bold transition shadow-md cursor-pointer ${style.buttonBg}`}
      >
        <Play className="w-5 h-5 fill-current" />
        <span>Comenzar práctica de {meta.title}</span>
      </button>

      <EarRefresherModal
        open={refresherOpen}
        onClose={() => setRefresherOpen(false)}
        skill={config.skill}
        poolIds={config.poolIds}
        prefs={prefs}
        rootPc={config.rootPc === 'random' ? 0 : config.rootPc}
        direction={config.direction}
        voicing={config.voicing}
      />
    </div>
  );
};
