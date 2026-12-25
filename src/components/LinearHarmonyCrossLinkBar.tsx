import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Grid2x2,
  ListMusic,
  Play,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  InstrumentType,
  LATARSKI_KEYS,
  buildTonesPlayMidis,
} from '../engine/workbookEngine';
import { playChordStrum, playScaleSequence } from '../engine/audioSynth';
import {
  ResolvedChordScaleLink,
  resolveChordAndScaleLink,
} from '../data/linearHarmonyCrossLinks';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatNoteName } from '../utils/musicNotation';

export interface LinearCrossNavCallbacks {
  onOpenScaleInPart7: (scaleId: string, rootPc: number, fromSectionId?: string) => void;
  onOpenScaleInExplorer: (scaleIdx: number, rootPc: number, fromSectionId?: string) => void;
  onOpenChordInPart3: (chordId: string, rootPc: number, fromSectionId?: string) => void;
  onOpenChordInExplorer: (
    typeId: string,
    pc: number,
    style: 'open' | 'triads' | 'barre' | 'seventh',
    fromSectionId?: string
  ) => void;
}

interface ChordInspectorCardProps {
  resolved: ResolvedChordScaleLink;
  instrument: InstrumentType;
  fromSectionId: string;
  nav: LinearCrossNavCallbacks;
  onClose?: () => void;
}

export const ChordScaleInspectorPanel: React.FC<ChordInspectorCardProps> = ({
  resolved,
  instrument,
  fromSectionId,
  nav,
  onClose,
}) => {
  const { notation } = useAppSettings();
  const handlePlayChord = useCallback(() => {
    if (!resolved.chordTones.length) return;
    const midis = buildTonesPlayMidis(resolved.chordTones, resolved.rootPc, 'chord');
    playChordStrum(midis, instrument);
  }, [resolved, instrument]);

  const handlePlayScale = useCallback(() => {
    if (!resolved.scaleTones.length) return;
    const midis = buildTonesPlayMidis(resolved.scaleTones, resolved.rootPc, 'scale');
    playScaleSequence(midis, instrument, 0.2);
  }, [resolved, instrument]);

  const voicingStyle: 'open' | 'triads' | 'barre' | 'seventh' =
    resolved.chordItem && resolved.chordItem.tones.length >= 4 ? 'seventh' : 'triads';

  return (
    <div className="mt-2.5 rounded-xl border border-amber-300/90 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 sm:p-4 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tab text-sm font-extrabold text-amber-900 dark:text-amber-300">
              {formatChordSymbol(resolved.displaySymbol, notation)}
            </span>
            {resolved.chordItem && (
              <span className="text-stone-700 dark:text-slate-200 font-semibold">
                · {resolved.chordItem.name} (en Biblioteca de Acordes)
              </span>
            )}
          </div>
          <p className="text-stone-600 dark:text-slate-300 leading-relaxed">
            {resolved.scaleRationale}
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar inspector de acorde"
            className="p-1 rounded-md text-stone-500 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Real chord & scale formulas */}
      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {resolved.chordItem && (
          <div className="rounded-lg bg-white/90 dark:bg-slate-900/80 border border-stone-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500">
                Acorde ({resolved.chordItem.formula})
              </div>
              <div className="font-mono-tab font-bold text-stone-900 dark:text-slate-100 truncate">
                {resolved.chordTones.map((t) => `${formatNoteName(t.note, notation)} (${t.deg})`).join(' · ')}
              </div>
            </div>
            <button
              type="button"
              onClick={handlePlayChord}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-100 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-stone-800 dark:text-slate-200 font-semibold transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>Oír</span>
            </button>
          </div>
        )}

        {resolved.scaleItem && (
          <div className="rounded-lg bg-white/90 dark:bg-slate-900/80 border border-stone-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500">
                Escala asociada · {formatNoteName(resolved.rootSym, notation)} {resolved.scaleItem.name}
              </div>
              <div className="font-mono-tab font-bold text-amber-900 dark:text-amber-300 truncate">
                {resolved.scaleTones.map((t) => formatNoteName(t.note, notation)).join(' · ')}
              </div>
            </div>
            <button
              type="button"
              onClick={handlePlayScale}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-100 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-stone-800 dark:text-slate-200 font-semibold transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>Escala</span>
            </button>
          </div>
        )}
      </div>

      {/* Cross-jump buttons to Parte VII (Scale Patterns), Parte III (Biblioteca), Parte IV (Explorer) */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {resolved.scaleItem && (
          <button
            type="button"
            onClick={() =>
              nav.onOpenScaleInPart7(resolved.scaleItem!.id, resolved.rootPc, fromSectionId)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition cursor-pointer"
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>
              Ir a Escala {formatNoteName(resolved.rootSym, notation)} {resolved.scaleItem.name.replace(/\s*\(#\d+\)/, '')} (Parte VII)
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}

        {resolved.scaleIdx >= 0 && (
          <button
            type="button"
            onClick={() =>
              nav.onOpenScaleInExplorer(resolved.scaleIdx, resolved.rootPc, fromSectionId)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 transition cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Escala en Diapasón (P.IV)</span>
          </button>
        )}

        {resolved.chordItem && (
          <>
            <button
              type="button"
              onClick={() =>
                nav.onOpenChordInExplorer(
                  resolved.chordItem!.id,
                  resolved.rootPc,
                  voicingStyle,
                  fromSectionId
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-white dark:bg-slate-900 text-stone-800 dark:text-slate-200 border border-stone-300 dark:border-slate-700 hover:border-amber-500 transition cursor-pointer"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>Acorde {formatChordSymbol(resolved.displaySymbol, notation)} en Diapasón (P.IV)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                nav.onOpenChordInPart3(resolved.chordItem!.id, resolved.rootPc, fromSectionId)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <span>Biblioteca de Acordes (P.III)</span>
            </button>
          </>
        )}

        {resolved.altScaleItem && (
          <button
            type="button"
            onClick={() =>
              nav.onOpenScaleInPart7(resolved.altScaleItem!.id, resolved.rootPc, fromSectionId)
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-300 border border-sky-200 dark:border-sky-800 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition cursor-pointer"
          >
            <span>Alt: {formatNoteName(resolved.rootSym, notation)} {resolved.altScaleItem.name.replace(/\s*\(#\d+\)/, '')} (P.VII)</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

interface LinearChordCrossLinkStripProps {
  label?: string;
  chords: { symbol: string; hint?: string }[];
  semiShift: number;
  preferFlats?: boolean;
  instrument: InstrumentType;
  fromSectionId: string;
  nav: LinearCrossNavCallbacks;
}

export const LinearChordCrossLinkStrip: React.FC<LinearChordCrossLinkStripProps> = ({
  label = 'Acordes y escalas vinculados (clic para oír e ir a Biblioteca / Escalas):',
  chords,
  semiShift,
  preferFlats,
  instrument,
  fromSectionId,
  nav,
}) => {
  const { notation } = useAppSettings();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const resolvedList = useMemo(
    () =>
      chords
        .map((c) => resolveChordAndScaleLink(c.symbol, semiShift, preferFlats, c.hint))
        .filter((x): x is ResolvedChordScaleLink => x !== null),
    [chords, semiShift, preferFlats]
  );

  const selected = selectedIdx !== null ? resolvedList[selectedIdx] || null : null;

  const handleSelect = useCallback(
    (idx: number, item: ResolvedChordScaleLink) => {
      if (selectedIdx === idx) {
        setSelectedIdx(null);
        return;
      }
      setSelectedIdx(idx);
      if (item.isModalRef && item.scaleTones.length) {
        const midis = buildTonesPlayMidis(item.scaleTones, item.rootPc, 'scale');
        playScaleSequence(midis, instrument, 0.16);
      } else if (item.chordTones.length) {
        const midis = buildTonesPlayMidis(item.chordTones, item.rootPc, 'chord');
        playChordStrum(midis, instrument);
      }
    },
    [selectedIdx, instrument]
  );

  if (!resolvedList.length) return null;

  return (
    <div className="no-print mt-3 pt-3 border-t border-stone-100 dark:border-slate-800/80">
      <div className="text-[11px] font-semibold text-stone-500 dark:text-slate-400 mb-2">
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {resolvedList.map((item, idx) => {
          const isAct = selectedIdx === idx;
          return (
            <button
              key={`${item.rawSymbol}-${idx}`}
              type="button"
              onClick={() => handleSelect(idx, item)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono-tab text-xs font-bold border transition cursor-pointer ${
                isAct
                  ? 'bg-amber-700 text-white border-amber-700 shadow-xs'
                  : 'bg-stone-50 dark:bg-slate-900 text-stone-800 dark:text-slate-200 border-stone-200 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500'
              }`}
              title={`Clic para ver ${formatChordSymbol(item.displaySymbol, notation)} en Biblioteca de Acordes y su escala ${item.scaleItem?.name || ''}`}
            >
              <span>{formatChordSymbol(item.displaySymbol, notation)}</span>
              {item.scaleItem && (
                <span
                  className={`font-sans text-[10px] font-medium ${
                    isAct ? 'text-amber-100' : 'text-amber-800 dark:text-amber-400'
                  }`}
                >
                  → {item.scaleItem.name.replace(/\s*\(#\d+\)/, '').split('/')[0].trim()}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <ChordScaleInspectorPanel
          resolved={selected}
          instrument={instrument}
          fromSectionId={fromSectionId}
          nav={nav}
          onClose={() => setSelectedIdx(null)}
        />
      )}
    </div>
  );
};

// ============================================================================
// Interactive Outline #1 / #2 / #3 Guide-Tone Lab (Chapter II)
// ============================================================================

interface OutlineLabProps {
  keyPc: number;
  instrument: InstrumentType;
  fromSectionId: string;
  nav: LinearCrossNavCallbacks;
}

interface OutlineBeatNote {
  semi: number;
  degree: string;
  role: 'guide3' | 'guide7' | 'target5' | 'passing';
  chordSlot: 'ii' | 'V' | 'I';
}

const NOTE_SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function pcName(pc: number, preferFlats: boolean): string {
  const n = ((pc % 12) + 12) % 12;
  return preferFlats ? NOTE_FLATS[n] : NOTE_SHARPS[n];
}

export const OutlineBuilderLab: React.FC<OutlineLabProps> = ({
  keyPc,
  instrument,
  fromSectionId,
  nav,
}) => {
  const { notation } = useAppSettings();
  const [outlineNum, setOutlineNum] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<'major' | 'minor'>('major');
  const [v7Arp, setV7Arp] = useState<boolean>(false);
  const [selectedChordSlot, setSelectedChordSlot] = useState<'ii' | 'V' | 'I' | null>(null);

  const keyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0],
    [keyPc]
  );

  // Relative to keyPc (0 = I)
  const chordSpecs = useMemo(() => {
    const iiPc = (keyPc + 2) % 12;
    const vPc = (keyPc + 7) % 12;
    const iPc = keyPc;
    const pref = keyObj.preferFlats;
    if (mode === 'major') {
      return {
        ii: { symbol: `${pcName(iiPc, pref)}m7`, roman: 'ii7', hint: '' },
        V: { symbol: `${pcName(vPc, pref)}7`, roman: 'V7', hint: '' },
        I: { symbol: `${pcName(iPc, pref)}maj7`, roman: 'Imaj7', hint: '' },
      };
    }
    return {
      ii: { symbol: `${pcName(iiPc, true)}ø7`, roman: 'iiø7', hint: 'minor' },
      V: { symbol: `${pcName(vPc, true)}7b9`, roman: 'V7(b9)', hint: 'minor' },
      I: { symbol: `${pcName(iPc, true)}m`, roman: 'i (menor arm.)', hint: 'minor' },
    };
  }, [keyPc, keyObj.preferFlats, mode]);

  const beats: OutlineBeatNote[] = useMemo(() => {
    const isMin = mode === 'minor';
    // Semitones relative to C4 (60) + keyPc
    // In Major (C): ii=Dm7 (D=2, F=5, A=9, C=12), V=G7 (B=11, D=14, F=17, A=21), I=Cmaj7 (E=4, G=7)
    // In Minor (Cm): ii=Dø7 (D=2, F=5, Ab=8, C=12), V=G7b9 (B=11, D=14, F=17, Ab=20), I=Cm (Eb=3, G=7)
    const iiBeats: OutlineBeatNote[] =
      outlineNum === 1
        ? [
            { semi: 17, degree: '3.ª (ii)', role: 'guide3', chordSlot: 'ii' }, // F5
            { semi: isMin ? 15 : 16, degree: isMin ? 'b2 (ii)' : '2.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 14, degree: '1.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 12, degree: '7.ª (ii)', role: 'guide7', chordSlot: 'ii' },
          ]
        : outlineNum === 2
        ? [
            { semi: 2, degree: '1.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 5, degree: '3.ª (ii)', role: 'guide3', chordSlot: 'ii' },
            { semi: isMin ? 8 : 9, degree: isMin ? 'b5 (ii)' : '5.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 12, degree: '7.ª (ii)', role: 'guide7', chordSlot: 'ii' },
          ]
        : [
            { semi: isMin ? 20 : 21, degree: isMin ? 'b5 (ii)' : '5.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 17, degree: '3.ª (ii)', role: 'guide3', chordSlot: 'ii' },
            { semi: 14, degree: '1.ª (ii)', role: 'passing', chordSlot: 'ii' },
            { semi: 12, degree: '7.ª (ii)', role: 'guide7', chordSlot: 'ii' },
          ];

    const useUpArp = outlineNum === 3 ? !v7Arp : v7Arp;
    const vBeats: OutlineBeatNote[] = useUpArp
      ? [
          { semi: 11, degree: '3.ª (V7)', role: 'guide3', chordSlot: 'V' },
          { semi: 14, degree: '5.ª (V7)', role: 'passing', chordSlot: 'V' },
          { semi: 17, degree: '7.ª (V7)', role: 'guide7', chordSlot: 'V' },
          { semi: isMin ? 20 : 21, degree: isMin ? 'b9 (V7)' : '9.ª (V7)', role: 'guide7', chordSlot: 'V' },
        ]
      : [
          { semi: 11, degree: '3.ª (V7)', role: 'guide3', chordSlot: 'V' },
          { semi: isMin ? 8 : 9, degree: isMin ? 'b9 (V7)' : '9.ª (V7)', role: 'passing', chordSlot: 'V' },
          { semi: 7, degree: '1.ª (V7)', role: 'passing', chordSlot: 'V' },
          { semi: 5, degree: '7.ª (V7)', role: 'guide7', chordSlot: 'V' },
        ];

    const iBeat: OutlineBeatNote = useUpArp
      ? { semi: 19, degree: '5.ª (I)', role: 'target5', chordSlot: 'I' }
      : { semi: isMin ? 3 : 4, degree: isMin ? 'b3 (i)' : '3.ª (I)', role: 'guide3', chordSlot: 'I' };

    return [...iiBeats, ...vBeats, iBeat];
  }, [outlineNum, mode, v7Arp]);

  const handlePlayOutline = useCallback(() => {
    const baseMidi = 48 + keyPc; // C3..B3 base
    const midis = beats.map((b) => {
      let m = baseMidi + b.semi;
      while (m > 79) m -= 12;
      while (m < 48) m += 12;
      return m;
    });
    playScaleSequence(midis, instrument, 0.34);
  }, [beats, keyPc, instrument]);

  const resolvedSelectedChord = useMemo(() => {
    if (!selectedChordSlot) return null;
    const spec = chordSpecs[selectedChordSlot];
    return resolveChordAndScaleLink(spec.symbol, 0, mode === 'minor' ? true : keyObj.preferFlats, spec.hint);
  }, [selectedChordSlot, chordSpecs, mode, keyObj.preferFlats]);

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-stone-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Laboratorio Interactivo · Esqueletos Lineales en {formatNoteName(keyObj.sym, notation)} {mode === 'major' ? 'Mayor' : 'Menor Armónica'}</span>
          </div>
          <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
            Compara los 3 Outlines de Bert Ligon, observa la resolución de notas guía (7.ª → 3.ª) y haz clic en cualquier acorde para saltar a su escala.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePlayOutline}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Escuchar Outline #{outlineNum}</span>
        </button>
      </div>

      {/* Controls */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setOutlineNum(n)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                outlineNum === n
                  ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
              }`}
            >
              Outline #{n}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setMode('major')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
              mode === 'major'
                ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                : 'text-stone-500 dark:text-slate-400'
            }`}
          >
            ii7 – V7 – Imaj7
          </button>
          <button
            type="button"
            onClick={() => setMode('minor')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
              mode === 'minor'
                ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                : 'text-stone-500 dark:text-slate-400'
            }`}
          >
            iiø7 – V7b9 – i
          </button>
        </div>

        <button
          type="button"
          onClick={() => setV7Arp((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
            v7Arp
              ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-300 border-sky-300 dark:border-sky-700'
              : 'bg-stone-50 dark:bg-slate-900 text-stone-600 dark:text-slate-400 border-stone-200 dark:border-slate-800'
          }`}
        >
          {outlineNum === 3
            ? v7Arp
              ? 'V7: Escala descendente → 3.ª de I'
              : 'V7: Arpegio 3–5–7–9 → 5.ª de I (estándar)'
            : v7Arp
            ? 'V7: Arpegio 3–5–7–9 → 5.ª de I'
            : 'V7: Escala descendente → 3.ª de I'}
        </button>
      </div>

      {/* 3-Measure Interactive Guide-Tone Grid */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['ii', 'V', 'I'] as const).map((slot) => {
          const spec = chordSpecs[slot];
          const slotNotes = beats.filter((b) => b.chordSlot === slot);
          const isSel = selectedChordSlot === slot;
          return (
            <div
              key={slot}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/50 p-3"
            >
              <button
                type="button"
                onClick={() => setSelectedChordSlot((prev) => (prev === slot ? null : slot))}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition cursor-pointer ${
                  isSel
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-100 border-stone-200 dark:border-slate-700 hover:border-amber-500'
                }`}
              >
                <div>
                  <span className="font-mono-tab font-extrabold text-sm">{formatChordSymbol(spec.symbol, notation)}</span>
                  <span
                    className={`ml-2 text-[11px] font-semibold ${
                      isSel ? 'text-amber-100' : 'text-stone-500 dark:text-slate-400'
                    }`}
                  >
                    {spec.roman}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold ${
                    isSel ? 'text-amber-100' : 'text-amber-800 dark:text-amber-400'
                  }`}
                >
                  Escala / Acorde →
                </span>
              </button>

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {slotNotes.map((nt, i) => {
                  const noteLabel = formatNoteName(
                    pcName(keyPc + nt.semi, mode === 'minor' ? true : keyObj.preferFlats),
                    notation
                  );
                  const toneClass =
                    nt.role === 'guide3'
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-200'
                      : nt.role === 'guide7'
                      ? 'bg-sky-100 dark:bg-sky-950/60 border-sky-400 dark:border-sky-700 text-sky-950 dark:text-sky-200'
                      : nt.role === 'target5'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200'
                      : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-stone-800 dark:text-slate-200';
                  return (
                    <div
                      key={`${slot}-${i}`}
                      className={`rounded-lg border px-1.5 py-2 text-center ${
                        slot === 'I' ? 'col-span-4' : ''
                      } ${toneClass}`}
                    >
                      <div className="font-mono-tab text-sm font-extrabold">{noteLabel}</div>
                      <div className="text-[10px] font-semibold opacity-85 truncate">{nt.degree}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-stone-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
          <strong>3.ª (Consonancia / Objetivo)</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
          <strong>7.ª / 9.ª (Puntero disonante → resuelve sobre la barra)</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
          <strong>5.ª destino (tras arpegio 3–5–7–9)</strong>
        </span>
      </div>

      {resolvedSelectedChord && (
        <ChordScaleInspectorPanel
          resolved={resolvedSelectedChord}
          instrument={instrument}
          fromSectionId={fromSectionId}
          nav={nav}
          onClose={() => setSelectedChordSlot(null)}
        />
      )}
    </div>
  );
};
