import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Volume2 } from 'lucide-react';
import { EAR_SKILL_META } from '../../engine/earTrainingCatalog';
import { EarLessonDef } from '../../engine/earTrainingCurriculum';
import { EarPreferences, buildAudioSpecForItem, formatPitchClass } from '../../engine/earTrainingEngine';
import { playEarAudioSpec, playMidiNote, playScaleSequence, stopAllAudio } from '../../engine/audioSynth';
import { SKILL_STYLES } from './earTheme';

interface EarLessonCardProps {
  lesson: EarLessonDef;
  prefs: EarPreferences;
  onCancel: () => void;
  onStartQuiz: () => void;
}

export const EarLessonCard: React.FC<EarLessonCardProps> = ({
  lesson,
  prefs,
  onCancel,
  onStartQuiz,
}) => {
  const cards = lesson.learnCards || [];
  const [cardIdx, setCardIdx] = useState(0);
  const [activeNodeIdx, setActiveNodeIdx] = useState<number | null>(null);
  const [compareStep, setCompareStep] = useState<'melodic' | 'harmonic' | null>(null);

  const card = cards[cardIdx];
  if (!card) {
    onStartQuiz();
    return null;
  }

  const meta = EAR_SKILL_META[lesson.skill];
  const style = SKILL_STYLES[lesson.skill];
  const isLast = cardIdx >= cards.length - 1;
  const timbre = prefs.timbre === 'random' ? 'piano' : prefs.timbre;

  const playDemo = () => {
    const d = card.demo;
    if (!d) return;
    stopAllAudio();
    if (d.kind === 'note') {
      const midi = 60 + (d.octaveOffset ?? 0) * 12 + d.pc;
      playMidiNote(midi, timbre, 0, 1.4, { velocity: 0.94 });
      return;
    }
    if (d.kind === 'notes') {
      const midis = d.pcs.map((pc) => 60 + (d.octaveOffset ?? 0) * 12 + pc);
      playScaleSequence(midis, timbre, 0.45);
      return;
    }
    if (d.kind === 'motif') {
      const midis = d.semis.map((s) => 60 + d.rootPc + s);
      playScaleSequence(midis, timbre, 0.42);
      d.semis.forEach((_, i) => {
        window.setTimeout(() => setActiveNodeIdx(i), i * 420);
      });
      window.setTimeout(() => setActiveNodeIdx(null), d.semis.length * 420 + 200);
      return;
    }
    if (d.kind === 'interval_compare') {
      setCompareStep('melodic');
      playMidiNote(60, timbre, 0, 0.65);
      playMidiNote(60 + d.semitones, timbre, 0.52, 0.78);
      window.setTimeout(() => {
        setCompareStep('harmonic');
        playMidiNote(60, timbre, 0, 1.35);
        playMidiNote(60 + d.semitones, timbre, 0.02, 1.35);
      }, 1500);
      window.setTimeout(() => setCompareStep(null), 3000);
      return;
    }
    if (d.kind === 'chord') {
      const spec = buildAudioSpecForItem('chord', d.chordId, d.rootPc, 60);
      playEarAudioSpec(spec, prefs.timbre);
      return;
    }
    if (d.kind === 'scale') {
      const spec = buildAudioSpecForItem('scale', d.scaleId, d.rootPc, 60);
      playEarAudioSpec(spec, prefs.timbre);
      return;
    }
    const spec = buildAudioSpecForItem('progression', d.progId, d.rootPc, 60);
    playEarAudioSpec(spec, prefs.timbre);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            stopAllAudio();
            onCancel();
          }}
          className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver a la ruta</span>
        </button>
        <span className="font-mono-tab text-[var(--ink-secondary)]">
          Lección {lesson.number} · Guía {cardIdx + 1}/{cards.length}
        </span>
      </div>

      {/* Progress strip */}
      <div className="w-full h-2 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${style.barBg}`}
          style={{ width: `${Math.round(((cardIdx + 1) / (cards.length + 1)) * 100)}%` }}
        />
      </div>

      <div className="rounded-3xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <p className={`text-[11px] font-bold uppercase tracking-wider ${style.textAccent}`}>
            {meta.title} · {card.badge}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-primary)]">
            {card.title}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed pt-1">
            {card.body}
          </p>
        </div>

        {/* Interactive Demo Surface */}
        {card.demo && (
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-5 space-y-4">
            {card.demo.kind === 'motif' && (() => {
              const motif = card.demo;
              const maxS = Math.max(4, ...motif.semis);
              return (
              <div className="space-y-3">
                <div className="flex items-end justify-center gap-3 sm:gap-5 h-28 px-2">
                  {motif.semis.map((semi, i) => {
                    const bottomPct = Math.round((semi / maxS) * 70);
                    const isAct = activeNodeIdx === i;
                    const noteLbl = formatPitchClass(
                      motif.rootPc + semi,
                      prefs.notation,
                      prefs.accidentals
                    );
                    return (
                      <div key={i} className="flex flex-col items-center justify-end h-full">
                        <div
                          className={`px-3 py-2 rounded-2xl font-mono-tab text-xs font-bold border transition-all duration-200 ${
                            isAct
                              ? `${style.buttonBg} scale-110 shadow-md border-transparent`
                              : 'bg-[var(--surface-card)] border-[var(--border-hairline)] text-[var(--ink-primary)]'
                          }`}
                          style={{ marginBottom: `${bottomPct}%` }}
                        >
                          {noteLbl}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-center text-[var(--ink-secondary)]">
                  {motif.caption}
                </p>
              </div>
              );
            })()}

            {card.demo.kind === 'interval_compare' && (
              <div className="grid grid-cols-2 gap-3 text-center text-xs">
                <div
                  className={`rounded-xl border p-3 transition ${
                    compareStep === 'melodic'
                      ? `${style.activeBorder} ${style.softBg}`
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
                  }`}
                >
                  <p className="font-bold text-[var(--ink-primary)]">1. Melódico (salto)</p>
                  <p className="text-[var(--ink-secondary)] mt-0.5">Una nota tras otra</p>
                </div>
                <div
                  className={`rounded-xl border p-3 transition ${
                    compareStep === 'harmonic'
                      ? `${style.activeBorder} ${style.softBg}`
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
                  }`}
                >
                  <p className="font-bold text-[var(--ink-primary)]">2. Armónico (fusión)</p>
                  <p className="text-[var(--ink-secondary)] mt-0.5">Ambas notas a la vez</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={playDemo}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition cursor-pointer ${style.buttonBg}`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{card.demo.label}</span>
            </button>
          </div>
        )}

        {/* Highlights grid */}
        {card.highlights && card.highlights.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-2.5 ${
              card.highlights.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
            }`}
          >
            {card.highlights.map((h) => (
              <div
                key={h.title}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3"
              >
                <p className="font-mono-tab text-xs font-bold text-[var(--ink-primary)]">
                  {h.title}
                </p>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{h.detail}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="pt-2 flex items-center justify-between gap-3">
          {cardIdx > 0 ? (
            <button
              type="button"
              onClick={() => setCardIdx((c) => c - 1)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              Anterior
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopAllAudio();
                onStartQuiz();
              }}
              className="text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Saltar guía
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              if (isLast) {
                onStartQuiz();
              } else {
                setCardIdx((c) => c + 1);
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer"
          >
            {isLast ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Empezar ejercicios ({lesson.questionCount})</span>
              </>
            ) : (
              <>
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
