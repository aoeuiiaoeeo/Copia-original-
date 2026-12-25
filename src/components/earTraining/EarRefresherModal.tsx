import React, { useState } from 'react';
import { Volume2, X } from 'lucide-react';
import {
  EAR_CHORDS,
  EAR_INTERVALS,
  EAR_NOTES,
  EAR_PROGRESSIONS,
  EAR_SCALES,
  EAR_SKILL_META,
  EarSkillId,
  IntervalDirection,
  VoicingMode,
} from '../../engine/earTrainingCatalog';
import { EarPreferences, buildAudioSpecForItem } from '../../engine/earTrainingEngine';
import { formatItemDisplayLabel } from '../../engine/earTrainingCurriculum';
import { playEarAudioSpec, stopAllAudio } from '../../engine/audioSynth';
import { SKILL_STYLES } from './earTheme';

interface EarRefresherModalProps {
  open: boolean;
  onClose: () => void;
  skill: EarSkillId;
  poolIds: string[];
  prefs: EarPreferences;
  rootPc: number;
  direction?: IntervalDirection;
  voicing?: VoicingMode;
}

export const EarRefresherModal: React.FC<EarRefresherModalProps> = ({
  open,
  onClose,
  skill,
  poolIds,
  prefs,
  rootPc,
  direction = 'ascending',
  voicing = 'root',
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  if (!open) return null;

  const meta = EAR_SKILL_META[skill];
  const style = SKILL_STYLES[skill];

  const handlePreview = (itemId: string) => {
    const spec = buildAudioSpecForItem(skill, itemId, skill === 'pitch' ? Number(itemId) : rootPc, 60, {
      direction: direction === 'mixed' ? 'ascending' : direction,
      voicing,
      referencePc: skill === 'pitch' && itemId !== '0' ? 0 : null,
    });
    setActiveId(itemId);
    const ms = playEarAudioSpec(spec, prefs.timbre);
    window.setTimeout(() => {
      setActiveId((prev) => (prev === itemId ? null : prev));
    }, Math.min(ms, 2800));
  };

  const getDetail = (itemId: string): { detail: string; ref: string } => {
    if (skill === 'pitch') {
      const n = EAR_NOTES[Number(itemId) % 12] || EAR_NOTES[0];
      return { detail: `${n.roleInC} · ${n.character}`, ref: n.motifLabel };
    }
    if (skill === 'interval') {
      const i = EAR_INTERVALS.find((x) => x.id === itemId);
      return { detail: i ? `${i.semitones} st · ${i.character}` : '', ref: i?.sourceRef || '' };
    }
    if (skill === 'chord') {
      const c = EAR_CHORDS.find((x) => x.id === itemId);
      return { detail: c ? `${c.formula} · ${c.character}` : '', ref: c?.sourceRef || '' };
    }
    if (skill === 'scale') {
      const s = EAR_SCALES.find((x) => x.id === itemId);
      return { detail: s ? `${s.formula} · ${s.characteristicDegree}` : '', ref: s?.sourceRef || '' };
    }
    const p = EAR_PROGRESSIONS.find((x) => x.id === itemId);
    return {
      detail: p ? `${p.steps.map((s) => s.roman).join(' – ')} · ${p.character}` : '',
      ref: p?.sourceRef || '',
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Repaso auditivo de ${meta.title}`}
      onClick={() => {
        stopAllAudio();
        onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-page)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-[var(--border-hairline)] bg-[var(--surface-card)]">
          <div>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
              Repaso auditivo · {meta.sourceTag}
            </p>
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Escucha cada sonido de {meta.title}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Pulsa cualquier tarjeta para reproducirlo en el timbre activo antes de empezar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              onClose();
            }}
            aria-label="Cerrar repaso"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {poolIds.map((itemId) => {
            const lbl = formatItemDisplayLabel(skill, itemId, prefs.notation, prefs.accidentals);
            const { detail, ref } = getDetail(itemId);
            const isPlaying = activeId === itemId;
            return (
              <button
                key={itemId}
                type="button"
                onClick={() => handlePreview(itemId)}
                className={`text-left rounded-2xl border p-3.5 transition cursor-pointer flex items-start justify-between gap-3 ${
                  isPlaying
                    ? `${style.activeBorder} ${style.softBg}`
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-violet-400/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tab text-sm font-bold text-[var(--ink-primary)]">
                      {lbl.short}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                    {detail}
                  </p>
                  {ref && (
                    <p className="text-[11px] font-mono-tab text-[var(--ink-secondary)] opacity-70 mt-1">
                      {ref}
                    </p>
                  )}
                </div>
                <span
                  className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 ${
                    isPlaying ? style.buttonBg : `${style.softBg} ${style.textAccent}`
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-6 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--surface-card)] flex justify-end">
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer"
          >
            Listo para practicar
          </button>
        </div>
      </div>
    </div>
  );
};
