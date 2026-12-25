import React, { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal, Wind } from 'lucide-react';
import {
  BassStringCount,
  HighlightIntervals,
  InstrumentType,
  getTuningsForInstrument,
} from '../engine/workbookEngine';
import {
  HARMONICA_KEYS,
  getHarmonicaKeyOption,
  getHarmonicaPositionInfo,
} from '../engine/harmonicaEngine';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  formatNoteName,
  formatNoteRange,
  formatTuningStrings,
} from '../utils/musicNotation';

interface StudyControlsBarProps {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  onBassStringsChange: (n: BassStringCount) => void;
  tuningId: string;
  onTuningChange: (id: string) => void;
  pianoOctaves: 2 | 3;
  onPianoOctavesChange: (oct: 2 | 3) => void;
  harmonicaKeyPc: number;
  onHarmonicaKeyPcChange: (pc: number) => void;
  keyPc: number;
  highlightIntervals: HighlightIntervals;
  onToggleInterval: (key: keyof HighlightIntervals) => void;
  onSetAllIntervals: (enabled: boolean) => void;
}

const COMMON_HARMONICA_PCS = [0, 7, 9, 2, 5, 10]; // C, G, A, D, F, Bb

export const StudyControlsBar: React.FC<StudyControlsBarProps> = ({
  instrument,
  bassStrings,
  onBassStringsChange,
  tuningId,
  onTuningChange,
  pianoOctaves,
  onPianoOctavesChange,
  harmonicaKeyPc,
  onHarmonicaKeyPcChange,
  keyPc,
  highlightIntervals,
  onToggleInterval,
  onSetAllIntervals,
}) => {
  const [expanded, setExpanded] = useState(false);
  const { notation, setNotation } = useAppSettings();
  const isPiano = instrument === 'piano';
  const isBass = instrument === 'bass';
  const isHarmonica = instrument === 'harmonica';
  const availableTunings = getTuningsForInstrument(instrument, bassStrings);
  const activeTuning =
    availableTunings.find((t) => t.id === tuningId) || availableTunings[0];
  const activeHarmonica = getHarmonicaKeyOption(harmonicaKeyPc);
  const harmonicaPos = getHarmonicaPositionInfo(harmonicaKeyPc, keyPc);
  const formattedActiveStrings = formatTuningStrings(activeTuning.strings, notation).join(' ');
  const formattedActiveHarmonicaShort =
    notation === 'solfege'
      ? `Armónica en ${formatNoteName(activeHarmonica.sym, 'solfege')}`
      : activeHarmonica.shortName;

  const activeIntervalSummary = [
    'Tónica',
    highlightIntervals.third ? '3.ª' : null,
    highlightIntervals.fifth ? '5.ª' : null,
    highlightIntervals.seventh ? '7.ª' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      className={`no-print mb-5 border border-violet-200/80 dark:border-violet-400/20 bg-white/85 dark:bg-[#130e24]/85 backdrop-blur-xl shadow-[0_2px_16px_rgba(91,33,182,0.05)] dark:shadow-[0_6px_28px_rgba(0,0,0,0.4)] transition-all ${
        expanded ? 'rounded-3xl' : 'rounded-3xl lg:rounded-full'
      }`}
    >
      {/* Compact Summary Bar */}
      <div className="px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs">
          <div className="flex items-center gap-2">
            {isHarmonica ? (
              <Wind className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" />
            ) : (
              <SlidersHorizontal className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300" />
            )}
            <span className="font-semibold text-slate-500 dark:text-violet-200/60">
              {isPiano
                ? 'Teclado:'
                : isHarmonica
                ? 'Armónica:'
                : isBass
                ? 'Afinación Bajo:'
                : 'Afinación:'}
            </span>
            <span className="font-bold font-mono-tab text-slate-900 dark:text-slate-100">
              {isPiano
                ? `${pianoOctaves} Octavas (Fichas) · 61 Teclas`
                : isHarmonica
                ? `${formattedActiveHarmonicaShort} · ${harmonicaPos.shortLabel}`
                : `${activeTuning.name} (${formattedActiveStrings})`}
            </span>
          </div>

          {isHarmonica && (
            <>
              <span className="hidden sm:inline text-violet-200 dark:text-violet-800">·</span>
              <div
                role="group"
                aria-label="Armónicas más comunes"
                className="inline-flex items-center gap-1"
              >
                <div className="inline-flex rounded-full bg-violet-50/90 dark:bg-[#1b1433] p-0.5 border border-violet-200/80 dark:border-violet-400/25 font-mono-tab text-[11px] font-bold">
                  {COMMON_HARMONICA_PCS.map((pc) => {
                    const opt = getHarmonicaKeyOption(pc);
                    const active = harmonicaKeyPc === pc;
                    return (
                      <button
                        key={pc}
                        type="button"
                        data-no-translate="true"
                        onClick={() => onHarmonicaKeyPcChange(pc)}
                        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                          active
                            ? 'bg-violet-600 dark:bg-violet-500 text-white shadow-xs'
                            : 'text-slate-600 dark:text-violet-200/75 hover:text-violet-800 dark:hover:text-white'
                        }`}
                      >
                        {formatNoteName(opt.sym, notation)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {isBass && (
            <>
              <span className="hidden sm:inline text-violet-200 dark:text-violet-800">·</span>
              <div
                role="group"
                aria-label="Número de cuerdas del bajo"
                className="inline-flex items-center gap-1.5"
              >
                <span className="font-semibold text-slate-500 dark:text-violet-200/60">
                  Cuerdas:
                </span>
                <div className="inline-flex rounded-full bg-violet-50/90 dark:bg-[#1b1433] p-0.5 border border-violet-200/80 dark:border-violet-400/25 font-mono-tab text-[11px] font-bold">
                  {([4, 5, 6] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onBassStringsChange(cnt)}
                      className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                        bassStrings === cnt
                          ? 'bg-violet-600 dark:bg-violet-500 text-white shadow-xs'
                          : 'text-slate-600 dark:text-violet-200/75 hover:text-violet-800 dark:hover:text-white'
                      }`}
                    >
                      {cnt}c
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <span className="hidden sm:inline text-violet-200 dark:text-violet-800">·</span>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-500 dark:text-violet-200/60 mr-0.5">
              Intervalos:
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-pink-400 px-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 dark:bg-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.65)]" />
              1
            </span>
            <button
              type="button"
              onClick={() => onToggleInterval('third')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                highlightIntervals.third
                  ? 'bg-sky-600 dark:bg-sky-500/90 text-white border-sky-500 shadow-xs shadow-sky-500/30'
                  : 'bg-white/70 dark:bg-[#1b1433]/80 border-violet-200/80 dark:border-violet-400/25 text-slate-700 dark:text-slate-200 hover:border-sky-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.third ? 'bg-white' : 'bg-sky-500 dark:bg-sky-400'
                }`}
              />
              3.ª
            </button>
            <button
              type="button"
              onClick={() => onToggleInterval('fifth')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                highlightIntervals.fifth
                  ? 'bg-emerald-600 dark:bg-emerald-500/90 text-white border-emerald-500 shadow-xs shadow-emerald-500/30'
                  : 'bg-white/70 dark:bg-[#1b1433]/80 border-violet-200/80 dark:border-violet-400/25 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.fifth ? 'bg-white' : 'bg-emerald-500 dark:bg-emerald-400'
                }`}
              />
              5.ª
            </button>
            <button
              type="button"
              onClick={() => onToggleInterval('seventh')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                highlightIntervals.seventh
                  ? 'bg-violet-600 dark:bg-violet-500/90 text-white border-violet-500 shadow-xs shadow-violet-500/30'
                  : 'bg-white/70 dark:bg-[#1b1433]/80 border-violet-200/80 dark:border-violet-400/25 text-slate-700 dark:text-slate-200 hover:border-violet-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.seventh ? 'bg-white' : 'bg-violet-500 dark:bg-violet-400'
                }`}
              />
              7.ª
            </button>
          </div>

          <span className="hidden sm:inline text-violet-200 dark:text-violet-800">·</span>

          {/* Musical Notation Toggle: Anglo (C D E) <-> Solfège (Do Re Mi) */}
          <div
            role="group"
            aria-label="Notación musical"
            className="inline-flex items-center gap-1.5"
          >
            <span className="font-semibold text-slate-500 dark:text-violet-200/60">
              Notación:
            </span>
            <div className="inline-flex rounded-full bg-violet-50/90 dark:bg-[#1b1433] p-0.5 border border-violet-200/80 dark:border-violet-400/25 font-mono-tab text-[11px] font-bold">
              <button
                type="button"
                data-testid="notation-anglo-btn"
                data-no-translate="true"
                onClick={() => setNotation('anglo')}
                title="Notación americana (C D E F G A B)"
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  notation === 'anglo'
                    ? 'bg-violet-600 dark:bg-violet-500 text-white shadow-xs'
                    : 'text-slate-600 dark:text-violet-200/75 hover:text-violet-800 dark:hover:text-white'
                }`}
              >
                C D E
              </button>
              <button
                type="button"
                data-testid="notation-solfege-btn"
                data-no-translate="true"
                onClick={() => setNotation('solfege')}
                title="Notación de solfeo (Do Re Mi Fa Sol La Si)"
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  notation === 'solfege'
                    ? 'bg-violet-600 dark:bg-violet-500 text-white shadow-xs'
                    : 'text-slate-600 dark:text-violet-200/75 hover:text-violet-800 dark:hover:text-white'
                }`}
              >
                Do Re Mi
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-violet-200/80 hover:text-violet-700 dark:hover:text-violet-200 transition cursor-pointer"
        >
          <span>
            {expanded
              ? 'Ocultar ajustes'
              : isPiano
              ? 'Rango e intervalos'
              : isHarmonica
              ? 'Elegir armónica'
              : 'Cambiar afinación'}
          </span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expandable Tuning / Harmonica / Piano & Interval Details */}
      {expanded && (
        <div className="px-5 pb-4 pt-3 border-t border-violet-200/70 dark:border-violet-400/15 space-y-3.5">
          {isPiano ? (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-2">
                Rango del Teclado en Fichas (Partes I, II y III)
              </div>
              <div className="flex flex-wrap gap-2">
                {([2, 3] as const).map((oct) => (
                  <button
                    key={oct}
                    type="button"
                    onClick={() => onPianoOctavesChange(oct)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      pianoOctaves === oct
                        ? 'bg-violet-600 dark:bg-violet-500 text-white border-violet-600 dark:border-violet-400 shadow-xs'
                        : 'bg-violet-50/70 dark:bg-[#1a1333] text-slate-700 dark:text-violet-200 border-violet-200/80 dark:border-violet-400/25 hover:border-violet-500'
                    }`}
                  >
                    {oct} Octavas ({formatNoteRange(oct === 2 ? 'C3–C5' : 'C3–C6', notation)})
                  </button>
                ))}
              </div>
            </div>
          ) : isHarmonica ? (
            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-2">
                  Afinación de la Armónica Diatónica (10 Celdas Richter · Más comunes primero)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {HARMONICA_KEYS.map((hk) => {
                    const active = hk.pc === harmonicaKeyPc;
                    const displayName =
                      notation === 'solfege'
                        ? formatNoteName(hk.sym, 'solfege')
                        : hk.name;
                    return (
                      <button
                        key={hk.pc}
                        type="button"
                        onClick={() => onHarmonicaKeyPcChange(hk.pc)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-violet-600 dark:bg-violet-500 text-white border-violet-600 dark:border-violet-400 font-bold shadow-xs'
                            : 'bg-violet-50/60 dark:bg-[#1a1333] text-slate-700 dark:text-violet-100 border-violet-200/80 dark:border-violet-400/25 hover:border-violet-500'
                        }`}
                      >
                        <span data-no-translate="true">{displayName}</span>
                        {hk.common && !active && (
                          <span className="ml-1.5 text-[10px] font-semibold text-violet-600 dark:text-cyan-300">
                            ★
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-violet-200/75 bg-violet-50/70 dark:bg-[#1a1333]/80 border border-violet-200/70 dark:border-violet-400/20 rounded-2xl px-3.5 py-2">
                <span>
                  <strong className="text-sky-700 dark:text-sky-300">↑N</strong> Soplar (hacia afuera)
                </span>
                <span>
                  <strong className="text-violet-700 dark:text-violet-300">↓N</strong> Aspirar (hacia adentro)
                </span>
                <span>
                  <strong className="text-amber-700 dark:text-amber-300">&apos; / &apos;&apos;</strong> Bending (1/2 tono o 1 tono)
                </span>
                <span>
                  <strong className="text-rose-600 dark:text-pink-300">°</strong> Overblow / Overdraw
                </span>
                <span className="ml-auto font-semibold text-violet-700 dark:text-cyan-300">
                  {harmonicaPos.label} · {harmonicaPos.styleHint}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {isBass && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-2">
                    Número de Cuerdas (Bajo Eléctrico)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { cnt: 4 as const, label: '4 Cuerdas', sub: ['E', 'A', 'D', 'G'] },
                        { cnt: 5 as const, label: '5 Cuerdas', sub: ['B', 'E', 'A', 'D', 'G'] },
                        { cnt: 6 as const, label: '6 Cuerdas', sub: ['B', 'E', 'A', 'D', 'G', 'C'] },
                      ]
                    ).map((opt) => (
                      <button
                        key={opt.cnt}
                        type="button"
                        onClick={() => onBassStringsChange(opt.cnt)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          bassStrings === opt.cnt
                            ? 'bg-violet-600 dark:bg-violet-500 text-white border-violet-600 dark:border-violet-400 font-bold shadow-xs'
                            : 'bg-violet-50/60 dark:bg-[#1a1333] text-slate-700 dark:text-violet-100 border-violet-200/80 dark:border-violet-400/25 hover:border-violet-500'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span data-no-translate="true" className="font-mono-tab opacity-75 ml-1.5 text-[11px]">
                          {formatTuningStrings(opt.sub, notation).join(' ')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-2">
                  {isBass
                    ? `Afinación de Bajo ${bassStrings} Cuerdas (${availableTunings.length} Opciones)`
                    : `Afinación de Guitarra (${availableTunings.length} Opciones)`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableTunings.map((tu) => {
                    const active = tu.id === activeTuning.id;
                    return (
                      <button
                        key={tu.id}
                        type="button"
                        onClick={() => onTuningChange(tu.id)}
                        className={`px-3 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-violet-600 dark:bg-violet-500 text-white border-violet-600 dark:border-violet-400 font-bold shadow-xs'
                            : 'bg-violet-50/60 dark:bg-[#1a1333] text-slate-700 dark:text-violet-100 border-violet-200/80 dark:border-violet-400/25 hover:border-violet-500'
                        }`}
                      >
                        <span>{tu.name}</span>
                        <span data-no-translate="true" className="font-mono-tab opacity-75 ml-1.5 text-[11px]">
                          {formatTuningStrings(tu.strings, notation).join(' ')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="pt-2.5 border-t border-violet-200/60 dark:border-violet-400/15 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-violet-200/65">
              Resaltado activo:{' '}
              <strong className="text-slate-900 dark:text-violet-100">{activeIntervalSummary}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSetAllIntervals(true)}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-100/80 dark:bg-violet-600/30 hover:bg-violet-200/80 dark:hover:bg-violet-600/45 text-violet-900 dark:text-violet-100 transition cursor-pointer"
              >
                Resaltar todas (3 · 5 · 7)
              </button>
              <button
                type="button"
                onClick={() => onSetAllIntervals(false)}
                className="px-3 py-1 rounded-full text-xs font-semibold border border-violet-200/80 dark:border-violet-400/25 hover:border-violet-400 text-slate-600 dark:text-violet-200/80 transition cursor-pointer"
              >
                Solo tónica
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

