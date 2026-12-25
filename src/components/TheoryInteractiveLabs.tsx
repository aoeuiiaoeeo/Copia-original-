import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Eye,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  InstrumentType,
  LATARSKI_KEYS,
  buildTonesPlayMidis,
  buildTransposedTones,
  formatStepStructure,
} from '../engine/workbookEngine';
import {
  playChordProgression,
  playChordStrum,
  playMidiNote,
  playScaleSequence,
  stopAllAudio,
} from '../engine/audioSynth';
import {
  ChordFormulaEntry,
  ChordScaleSyllabusRow,
  EarDrillAudioPayload,
  EarTrainingDrillDef,
  GlossaryEntry,
  TheoryQuizDef,
} from '../data/theoryEducationTypes';
import { CHORD_FORMULAS_MASTER } from '../data/theoryEducationUnitsA';
import { CHORD_SCALE_SYLLABUS, MASTER_GLOSSARY } from '../data/theoryEducationUnitsB';
import { transposeChordText } from '../data/joeStumpTypes';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  formatChordSymbol,
  formatKeyLabel,
  formatNoteName,
  formatProgressionText,
} from '../utils/musicNotation';

const NOTE_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function pcNote(pc: number, preferFlats: boolean): string {
  const n = ((pc % 12) + 12) % 12;
  return preferFlats ? NOTE_FLAT[n] : NOTE_SHARP[n];
}

function getBaseRootMidi(pc: number, instrument: InstrumentType): number {
  const norm = ((pc % 12) + 12) % 12;
  if (instrument === 'bass') return 36 + norm; // C2..B2
  return 48 + norm; // C3..B3 (clear guitar/piano register)
}

/* =========================================================================
   1. INTERACTIVE CIRCLE OF FIFTHS (Unit 2)
   ========================================================================= */
interface CircleNode {
  pos: number; // 0..11 clockwise from 12 o'clock
  major: string;
  minor: string;
  pc: number;
  preferFlats: boolean;
  sig: string;
  accidentals: string;
  scale: string[];
}

const CIRCLE_NODES: CircleNode[] = [
  { pos: 0, major: 'C', minor: 'Am', pc: 0, preferFlats: false, sig: '0', accidentals: 'Sin alteraciones', scale: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] },
  { pos: 1, major: 'G', minor: 'Em', pc: 7, preferFlats: false, sig: '1#', accidentals: 'F#', scale: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'] },
  { pos: 2, major: 'D', minor: 'Bm', pc: 2, preferFlats: false, sig: '2#', accidentals: 'F#, C#', scale: ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'] },
  { pos: 3, major: 'A', minor: 'F#m', pc: 9, preferFlats: false, sig: '3#', accidentals: 'F#, C#, G#', scale: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'] },
  { pos: 4, major: 'E', minor: 'C#m', pc: 4, preferFlats: false, sig: '4#', accidentals: 'F#, C#, G#, D#', scale: ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'] },
  { pos: 5, major: 'B / Cb', minor: 'G#m', pc: 11, preferFlats: false, sig: '5# / 7b', accidentals: 'F#, C#, G#, D#, A#', scale: ['B', 'C#', 'D#', 'E', 'F#', 'G#', 'A#'] },
  { pos: 6, major: 'F# / Gb', minor: 'D#m / Ebm', pc: 6, preferFlats: false, sig: '6# / 6b', accidentals: 'F#, C#, G#, D#, A#, E#', scale: ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'] },
  { pos: 7, major: 'Db / C#', minor: 'Bbm', pc: 1, preferFlats: true, sig: '5b / 7#', accidentals: 'Bb, Eb, Ab, Db, Gb', scale: ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C'] },
  { pos: 8, major: 'Ab', minor: 'Fm', pc: 8, preferFlats: true, sig: '4b', accidentals: 'Bb, Eb, Ab, Db', scale: ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'] },
  { pos: 9, major: 'Eb', minor: 'Cm', pc: 3, preferFlats: true, sig: '3b', accidentals: 'Bb, Eb, Ab', scale: ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'] },
  { pos: 10, major: 'Bb', minor: 'Gm', pc: 10, preferFlats: true, sig: '2b', accidentals: 'Bb, Eb', scale: ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'] },
  { pos: 11, major: 'F', minor: 'Dm', pc: 5, preferFlats: true, sig: '1b', accidentals: 'Bb', scale: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'] },
];

export const CircleOfFifthsLab: React.FC<{
  keyPc: number;
  instrument: InstrumentType;
  darkMode: boolean;
  onSelectKeyPc?: (pc: number) => void;
}> = ({ keyPc, instrument, darkMode, onSelectKeyPc }) => {
  const { notation } = useAppSettings();
  const initialIdx = Math.max(0, CIRCLE_NODES.findIndex((n) => n.pc === keyPc));
  const [selectedIdx, setSelectedIdx] = useState<number>(initialIdx);
  const activeNode = CIRCLE_NODES[selectedIdx] || CIRCLE_NODES[0];
  const fmtPair = (s: string) =>
    s
      .split(' / ')
      .map((part) => formatChordSymbol(part.trim(), notation))
      .join(' / ');

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    const node = CIRCLE_NODES[idx];
    const base = getBaseRootMidi(node.pc, instrument);
    playScaleSequence([0, 2, 4, 5, 7, 9, 11, 12].map((s) => base + s), instrument, 0.16);
  };

  const playActiveScale = (isMinor: boolean) => {
    const rootPc = isMinor ? (activeNode.pc + 9) % 12 : activeNode.pc;
    const base = getBaseRootMidi(rootPc, instrument);
    const steps = isMinor ? [0, 2, 3, 5, 7, 8, 10, 12] : [0, 2, 4, 5, 7, 9, 11, 12];
    playScaleSequence(steps.map((s) => base + s), instrument, 0.18);
  };

  const cx = 170;
  const cy = 170;
  const rOuter = 132;
  const rInner = 84;
  const rSig = 156;

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Laboratorio Interactivo · Círculo de Quintas (15 Armaduras y Relativas Menores)
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Haz clic en cualquier tonalidad del círculo para escuchar su escala mayor, ver su relativa menor y sus alteraciones.
          </p>
        </div>
        {onSelectKeyPc && (
          <button
            type="button"
            onClick={() => onSelectKeyPc(activeNode.pc)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white transition cursor-pointer"
          >
            Aplicar {formatNoteName(activeNode.major.split(' ')[0], notation)} como tonalidad global
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-center">
        <div className="flex justify-center">
          <svg
            viewBox="0 0 340 340"
            className="w-full max-w-[330px] h-auto select-none"
            role="img"
            aria-label="Círculo de Quintas interactivo"
          >
            <circle
              cx={cx}
              cy={cy}
              r={148}
              fill={darkMode ? '#0b1120' : '#ffffff'}
              stroke={darkMode ? '#334155' : '#d6d3d1'}
              strokeWidth="1.5"
            />
            <circle
              cx={cx}
              cy={cy}
              r={104}
              fill={darkMode ? '#0f172a' : '#fafaf9'}
              stroke={darkMode ? '#1e293b' : '#e7e5e4'}
              strokeWidth="1.2"
            />
            <circle
              cx={cx}
              cy={cy}
              r={58}
              fill={darkMode ? '#020617' : '#ffffff'}
              stroke={darkMode ? '#334155' : '#d6d3d1'}
              strokeWidth="1.2"
            />

            {/* Center label */}
            <text
              x={cx}
              y={cy - 6}
              textAnchor="middle"
              fontSize={notation === 'solfege' && activeNode.major.includes('/') ? '11.5' : '15'}
              fontWeight="800"
              fill={darkMode ? '#fbbf24' : '#9a3412'}
            >
              {fmtPair(activeNode.major)}
            </text>
            <text
              x={cx}
              y={cy + 13}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={darkMode ? '#94a3b8' : '#57534e'}
            >
              Rel. {fmtPair(activeNode.minor)}
            </text>
            <text
              x={cx}
              y={cy + 29}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill={darkMode ? '#64748b' : '#78716c'}
            >
              {activeNode.sig}
            </text>

            {CIRCLE_NODES.map((node, idx) => {
              const angle = ((idx * 30 - 90) * Math.PI) / 180;
              const xMaj = cx + Math.cos(angle) * rOuter;
              const yMaj = cy + Math.sin(angle) * rOuter;
              const xMin = cx + Math.cos(angle) * rInner;
              const yMin = cy + Math.sin(angle) * rInner;
              const xSig = cx + Math.cos(angle) * rSig;
              const ySig = cy + Math.sin(angle) * rSig;
              const isAct = idx === selectedIdx;
              const isGlobal = node.pc === keyPc;

              return (
                <g
                  key={node.major}
                  onClick={() => handleSelect(idx)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={xMaj}
                    cy={yMaj}
                    r={isAct ? 19 : 16}
                    fill={
                      isAct
                        ? '#b45309'
                        : isGlobal
                        ? darkMode
                          ? '#451a03'
                          : '#fef3c7'
                        : darkMode
                        ? '#1e293b'
                        : '#f5f5f4'
                    }
                    stroke={isAct ? '#f59e0b' : isGlobal ? '#d97706' : darkMode ? '#334155' : '#d6d3d1'}
                    strokeWidth={isAct ? 2 : 1}
                  />
                  <text
                    x={xMaj}
                    y={yMaj + 3.5}
                    textAnchor="middle"
                    fontSize={
                      (() => {
                        const lbl = formatNoteName(node.major.split(' ')[0], notation);
                        return lbl.length >= 4 ? '8' : lbl.length >= 3 ? '9.5' : '11';
                      })()
                    }
                    fontWeight="800"
                    fill={isAct ? '#ffffff' : darkMode ? '#f1f5f9' : '#1c1917'}
                  >
                    {formatNoteName(node.major.split(' ')[0], notation)}
                  </text>
                  <text
                    x={xMin}
                    y={yMin + 3}
                    textAnchor="middle"
                    fontSize={notation === 'solfege' ? '8.5' : '9.5'}
                    fontWeight={isAct ? '800' : '600'}
                    fill={isAct ? (darkMode ? '#fbbf24' : '#b45309') : darkMode ? '#94a3b8' : '#57534e'}
                  >
                    {formatChordSymbol(node.minor.split(' ')[0], notation)}
                  </text>
                  <text
                    x={xSig}
                    y={ySig + 3}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill={darkMode ? '#64748b' : '#78716c'}
                  >
                    {node.sig.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Active Key Inspector */}
        <div className="space-y-3 bg-white dark:bg-[#0a0f1a] rounded-xl border border-stone-200 dark:border-slate-800 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-slate-800 pb-2.5">
            <div>
              <div className="text-[11px] font-mono-tab font-bold text-amber-800 dark:text-amber-400">
                Armadura: {activeNode.sig} · {activeNode.accidentals === 'Sin alteraciones' ? activeNode.accidentals : formatProgressionText(activeNode.accidentals, notation)}
              </div>
              <h5 className="font-display text-lg font-extrabold text-stone-900 dark:text-slate-100">
                {fmtPair(activeNode.major)} Mayor / {fmtPair(activeNode.minor)} menor relativa
              </h5>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => playActiveScale(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Escala Mayor
              </button>
              <button
                type="button"
                onClick={() => playActiveScale(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-stone-100 dark:bg-slate-800 text-stone-800 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-500 transition cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Relativa Menor
              </button>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-mono-tab">
              <span className="font-sans text-stone-500 dark:text-slate-400 font-semibold mr-1.5">
                Fórmula Mayor:
              </span>
              <span className="font-bold text-amber-800 dark:text-amber-300">1 – 2 – 3 – 4 – 5 – 6 – 7</span>
              <span className="mx-2 text-stone-400">·</span>
              <span className="font-semibold text-stone-700 dark:text-slate-300">T – T – S – T – T – T – S</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 pt-1">
              {activeNode.scale.map((note, idx) => {
                const romans = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
                return (
                  <div
                    key={idx}
                    className={`rounded-lg border p-2 text-center ${
                      idx === 0
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700'
                        : idx === 5
                        ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800'
                        : 'bg-stone-50 dark:bg-slate-900/70 border-stone-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] font-mono-tab text-stone-500 dark:text-slate-400">
                      {romans[idx]}
                    </div>
                    <div className="font-mono-tab text-sm font-extrabold text-stone-900 dark:text-white">
                      {formatNoteName(note, notation)}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400 pt-1">
              En sentido horario avanzas por quintas justas (añadiendo sostenidos: F–C–G–D–A–E–B). En sentido antihorario avanzas por cuartas justas (añadiendo bemoles: B–E–A–D–G–C–F).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. INTERACTIVE INTERVAL & INVERSION LAB (Unit 3)
   ========================================================================= */
interface IntervalRow {
  semis: number;
  short: string;
  name: string;
  compound: string;
  inversion: string;
  quality: 'Consonancia perfecta' | 'Consonancia imperfecta' | 'Disonancia' | 'Tritono';
}

const INTERVAL_ROWS: IntervalRow[] = [
  { semis: 0, short: 'P1', name: 'Unísono Justo', compound: '8.ª (Octava)', inversion: 'P8 (12 st)', quality: 'Consonancia perfecta' },
  { semis: 1, short: 'm2', name: 'Segunda menor', compound: 'b9 (9.ª menor)', inversion: 'M7 (11 st)', quality: 'Disonancia' },
  { semis: 2, short: 'M2', name: 'Segunda Mayor', compound: '9 (9.ª Mayor)', inversion: 'm7 (10 st)', quality: 'Disonancia' },
  { semis: 3, short: 'm3', name: 'Tercera menor', compound: '#9 / b10', inversion: 'M6 (9 st)', quality: 'Consonancia imperfecta' },
  { semis: 4, short: 'M3', name: 'Tercera Mayor', compound: '10 (10.ª Mayor)', inversion: 'm6 (8 st)', quality: 'Consonancia imperfecta' },
  { semis: 5, short: 'P4', name: 'Cuarta Justa', compound: '11 (11.ª Justa)', inversion: 'P5 (7 st)', quality: 'Consonancia perfecta' },
  { semis: 6, short: 'A4 / d5', name: 'Tritono (4.ª Aum / 5.ª Dism)', compound: '#11 / b12', inversion: 'd5 / A4 (6 st)', quality: 'Tritono' },
  { semis: 7, short: 'P5', name: 'Quinta Justa', compound: '12 (12.ª Justa)', inversion: 'P4 (5 st)', quality: 'Consonancia perfecta' },
  { semis: 8, short: 'm6', name: 'Sexta menor', compound: 'b13 (13.ª menor)', inversion: 'M3 (4 st)', quality: 'Consonancia imperfecta' },
  { semis: 9, short: 'M6', name: 'Sexta Mayor', compound: '13 (13.ª Mayor)', inversion: 'm3 (3 st)', quality: 'Consonancia imperfecta' },
  { semis: 10, short: 'm7', name: 'Séptima menor', compound: 'b14', inversion: 'M2 (2 st)', quality: 'Disonancia' },
  { semis: 11, short: 'M7', name: 'Séptima Mayor', compound: '14', inversion: 'm2 (1 st)', quality: 'Disonancia' },
  { semis: 12, short: 'P8', name: 'Octava Justa', compound: '15 (Doble octava)', inversion: 'P1 (0 st)', quality: 'Consonancia perfecta' },
];

export const IntervalLab: React.FC<{
  keyPc: number;
  instrument: InstrumentType;
}> = ({ keyPc, instrument }) => {
  const { notation } = useAppSettings();
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];
  const [showCompound, setShowCompound] = useState(false);

  const playInterval = (semis: number, harmonic: boolean) => {
    stopAllAudio();
    const rootMidi = getBaseRootMidi(keyPc, instrument);
    const upperMidi = rootMidi + semis + (showCompound && semis > 0 && semis < 12 ? 12 : 0);
    if (harmonic) {
      playMidiNote(rootMidi, instrument, 0, 1.3);
      playMidiNote(upperMidi, instrument, 0.02, 1.3);
    } else {
      playMidiNote(rootMidi, instrument, 0, 0.75);
      playMidiNote(upperMidi, instrument, 0.42, 0.95);
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Laboratorio Auditivo de Intervalos e Inversiones — desde {formatKeyLabel(keyPc, notation)}
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Escucha cada intervalo melódico o armónico en el instrumento activo y comprueba su inversión (Regla del 9).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCompound((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
            showCompound
              ? 'bg-amber-700 text-white border-amber-700'
              : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700'
          }`}
        >
          {showCompound ? 'Sonando como Compuestos (+8.ª)' : 'Alternar a Compuestos (9.ª, 11.ª, 13.ª)'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
        {INTERVAL_ROWS.map((row) => {
          const targetNote = formatNoteName(pcNote(keyPc + row.semis, keyObj.preferFlats), notation);
          return (
            <div
              key={row.short}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-3 flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tab text-xs font-extrabold text-amber-800 dark:text-amber-400">
                      {row.short}
                    </span>
                    <span className="text-xs font-bold text-stone-900 dark:text-slate-100">
                      {row.name}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-mono-tab text-stone-700 dark:text-slate-300">
                    <strong>{formatNoteName(keyObj.sym, notation)} → {targetNote}</strong> · {row.semis} {row.semis === 1 ? 'st' : 'st'} · Inv: {row.inversion}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400">
                    Compuesto: {row.compound} · {row.quality}
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => playInterval(row.semis, false)}
                    className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 cursor-pointer"
                    title="Escuchar melódico (una nota tras otra)"
                  >
                    Melódico
                  </button>
                  <button
                    type="button"
                    onClick={() => playInterval(row.semis, true)}
                    className="px-2 py-1 rounded-md text-[10px] font-bold bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
                    title="Escuchar armónico (simultáneo)"
                  >
                    Armónico
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   3. MASTER CHORD FORMULA EXPLORER (Unit 5)
   ========================================================================= */
const CHORD_FAMILIES: ('Todas' | ChordFormulaEntry['family'])[] = [
  'Todas',
  'Tríadas',
  'Sextas y Suspendidos',
  'Séptimas',
  'Extendidos (9, 11, 13)',
  'Alterados',
  'Slash y Poliacordes',
];

export const ChordFormulasLab: React.FC<{
  keyPc: number;
  instrument: InstrumentType;
}> = ({ keyPc, instrument }) => {
  const { notation } = useAppSettings();
  const [family, setFamily] = useState<'Todas' | ChordFormulaEntry['family']>('Todas');
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];

  const items = useMemo(
    () =>
      family === 'Todas'
        ? CHORD_FORMULAS_MASTER
        : CHORD_FORMULAS_MASTER.filter((c) => c.family === family),
    [family]
  );

  const playChordEntry = (entry: ChordFormulaEntry, mode: 'strum' | 'arp') => {
    const base = getBaseRootMidi(keyPc, instrument);
    // Keep extensions in upper octave cleanly
    const midis = entry.tones.map(([semi, deg]) => {
      const isExt = /9|11|13/.test(deg);
      return base + semi + (isExt ? 12 : 0);
    });
    if (mode === 'strum') {
      stopAllAudio();
      playChordStrum(midis, instrument);
    } else {
      playScaleSequence(midis, instrument, 0.22);
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Diccionario Interactivo de Fórmulas de Acordes — en {formatKeyLabel(keyPc, notation)}
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Todas las fórmulas de ambos libros con grados, estructura en T/S, notas reales transpuestas y audio instantáneo.
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {CHORD_FAMILIES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFamily(f)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                family === f
                  ? 'bg-amber-700 text-white'
                  : 'bg-white dark:bg-slate-800 text-stone-600 dark:text-slate-300 border border-stone-200 dark:border-slate-700 hover:border-amber-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {items.map((ch) => {
          const tones = buildTransposedTones(ch.tones, keyPc, keyObj.preferFlats);
          const struct = formatStepStructure(tones, false);
          return (
            <div
              key={`${ch.family}-${ch.symbol}`}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-3.5 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono-tab uppercase tracking-wider text-stone-400 dark:text-slate-500 font-bold">
                      {ch.family}
                    </div>
                    <h5 className="font-display text-sm font-extrabold text-stone-900 dark:text-slate-100">
                      <span className="font-mono-tab text-amber-800 dark:text-amber-400 mr-1.5">
                        {formatChordSymbol(`${keyObj.sym}${ch.symbol}`, notation)}
                      </span>
                      {ch.name}
                    </h5>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => playChordEntry(ch, 'strum')}
                      className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-700 text-white hover:bg-amber-800 cursor-pointer"
                      title="Escuchar acorde completo"
                    >
                      Acorde
                    </button>
                    <button
                      type="button"
                      onClick={() => playChordEntry(ch, 'arp')}
                      className="px-2 py-1 rounded-md text-[10px] font-bold bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
                      title="Escuchar arpegio nota por nota"
                    >
                      Arpegio
                    </button>
                  </div>
                </div>

                <div className="mt-2 space-y-0.5 text-[11px] font-mono-tab">
                  <div className="text-amber-900 dark:text-amber-300 font-semibold">
                    Fórmula: {tones.map((t) => t.deg).join(' – ')}
                  </div>
                  <div className="text-stone-600 dark:text-slate-400">
                    Estructura: {struct}
                  </div>
                  <div className="text-stone-900 dark:text-slate-100 font-bold">
                    Notas: {tones.map((t) => formatNoteName(t.note, notation)).join(' · ')}
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-stone-600 dark:text-slate-300 leading-relaxed">
                  {ch.usage}
                </p>
                {ch.omittable && (
                  <p className="mt-1 text-[10px] font-mono-tab text-stone-500 dark:text-slate-400">
                    Omitible en guitarra: {ch.omittable}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   4. DIATONIC HARMONIZER LAB (Unit 6)
   ========================================================================= */
type HarmonizerScaleMode = 'major' | 'nat_minor' | 'harm_minor' | 'mel_minor';

interface HarmonizedDegree {
  romanTriad: string;
  roman7: string;
  triadSuffix: string;
  seventhSuffix: string;
  triadSemis: number[];
  seventhSemis: number[];
  rootOffset: number;
  func: 'Tónica' | 'Subdominante' | 'Dominante';
}

const HARMONIZER_CONFIG: Record<HarmonizerScaleMode, { label: string; degrees: HarmonizedDegree[] }> = {
  major: {
    label: 'Escala Mayor (Jónica)',
    degrees: [
      { romanTriad: 'I', roman7: 'Imaj7', triadSuffix: '', seventhSuffix: 'maj7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 11], rootOffset: 0, func: 'Tónica' },
      { romanTriad: 'ii', roman7: 'ii7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 2, func: 'Subdominante' },
      { romanTriad: 'iii', roman7: 'iii7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 4, func: 'Tónica' },
      { romanTriad: 'IV', roman7: 'IVmaj7', triadSuffix: '', seventhSuffix: 'maj7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 11], rootOffset: 5, func: 'Subdominante' },
      { romanTriad: 'V', roman7: 'V7', triadSuffix: '', seventhSuffix: '7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 10], rootOffset: 7, func: 'Dominante' },
      { romanTriad: 'vi', roman7: 'vi7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 9, func: 'Tónica' },
      { romanTriad: 'vii°', roman7: 'vii7b5', triadSuffix: '°', seventhSuffix: 'm7b5', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 10], rootOffset: 11, func: 'Dominante' },
    ],
  },
  nat_minor: {
    label: 'Menor Natural (Eólica)',
    degrees: [
      { romanTriad: 'i', roman7: 'i7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 0, func: 'Tónica' },
      { romanTriad: 'ii°', roman7: 'ii7b5', triadSuffix: '°', seventhSuffix: 'm7b5', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 10], rootOffset: 2, func: 'Subdominante' },
      { romanTriad: 'bIII', roman7: 'bIIImaj7', triadSuffix: '', seventhSuffix: 'maj7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 11], rootOffset: 3, func: 'Tónica' },
      { romanTriad: 'iv', roman7: 'iv7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 5, func: 'Subdominante' },
      { romanTriad: 'v', roman7: 'v7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 7, func: 'Dominante' },
      { romanTriad: 'bVI', roman7: 'bVImaj7', triadSuffix: '', seventhSuffix: 'maj7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 11], rootOffset: 8, func: 'Subdominante' },
      { romanTriad: 'bVII', roman7: 'bVII7', triadSuffix: '', seventhSuffix: '7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 10], rootOffset: 10, func: 'Dominante' },
    ],
  },
  harm_minor: {
    label: 'Menor Armónica',
    degrees: [
      { romanTriad: 'i', roman7: 'i(maj7)', triadSuffix: 'm', seventhSuffix: 'm(maj7)', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 11], rootOffset: 0, func: 'Tónica' },
      { romanTriad: 'ii°', roman7: 'ii7b5', triadSuffix: '°', seventhSuffix: 'm7b5', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 10], rootOffset: 2, func: 'Subdominante' },
      { romanTriad: 'bIII+', roman7: 'bIIImaj7#5', triadSuffix: '+', seventhSuffix: 'maj7#5', triadSemis: [0, 4, 8], seventhSemis: [0, 4, 8, 11], rootOffset: 3, func: 'Tónica' },
      { romanTriad: 'iv', roman7: 'iv7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 5, func: 'Subdominante' },
      { romanTriad: 'V', roman7: 'V7', triadSuffix: '', seventhSuffix: '7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 10], rootOffset: 7, func: 'Dominante' },
      { romanTriad: 'bVI', roman7: 'bVImaj7', triadSuffix: '', seventhSuffix: 'maj7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 11], rootOffset: 8, func: 'Subdominante' },
      { romanTriad: 'vii°', roman7: 'vii°7', triadSuffix: '°', seventhSuffix: '°7', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 9], rootOffset: 11, func: 'Dominante' },
    ],
  },
  mel_minor: {
    label: 'Menor Melódica (Jazz Minor)',
    degrees: [
      { romanTriad: 'i', roman7: 'i(maj7)', triadSuffix: 'm', seventhSuffix: 'm(maj7)', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 11], rootOffset: 0, func: 'Tónica' },
      { romanTriad: 'ii', roman7: 'ii7', triadSuffix: 'm', seventhSuffix: 'm7', triadSemis: [0, 3, 7], seventhSemis: [0, 3, 7, 10], rootOffset: 2, func: 'Subdominante' },
      { romanTriad: 'bIII+', roman7: 'bIIImaj7#5', triadSuffix: '+', seventhSuffix: 'maj7#5', triadSemis: [0, 4, 8], seventhSemis: [0, 4, 8, 11], rootOffset: 3, func: 'Tónica' },
      { romanTriad: 'IV', roman7: 'IV7', triadSuffix: '', seventhSuffix: '7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 10], rootOffset: 5, func: 'Subdominante' },
      { romanTriad: 'V', roman7: 'V7', triadSuffix: '', seventhSuffix: '7', triadSemis: [0, 4, 7], seventhSemis: [0, 4, 7, 10], rootOffset: 7, func: 'Dominante' },
      { romanTriad: 'vi°', roman7: 'vi7b5', triadSuffix: '°', seventhSuffix: 'm7b5', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 10], rootOffset: 9, func: 'Subdominante' },
      { romanTriad: 'vii°', roman7: 'vii7b5', triadSuffix: '°', seventhSuffix: 'm7b5', triadSemis: [0, 3, 6], seventhSemis: [0, 3, 6, 10], rootOffset: 11, func: 'Dominante' },
    ],
  },
};

export const DiatonicHarmonizerLab: React.FC<{
  keyPc: number;
  instrument: InstrumentType;
}> = ({ keyPc, instrument }) => {
  const { notation } = useAppSettings();
  const [scaleMode, setScaleMode] = useState<HarmonizerScaleMode>('major');
  const [useSevenths, setUseSevenths] = useState<boolean>(true);
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];
  const cfg = HARMONIZER_CONFIG[scaleMode];

  const getChordMidis = (deg: HarmonizedDegree): number[] => {
    const base = getBaseRootMidi(keyPc, instrument) + deg.rootOffset;
    const semis = useSevenths ? deg.seventhSemis : deg.triadSemis;
    return semis.map((s) => base + s);
  };

  const playCadence = (indices: number[]) => {
    const chords = indices.map((idx) => getChordMidis(cfg.degrees[idx]));
    playChordProgression(chords, instrument, 0.85);
  };

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Armonizador Diatónico Interactivo — {formatNoteName(keyObj.sym, notation)} {cfg.label}
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Haz clic en cualquier acorde diatónico para escucharlo, o dispara cadencias completas en la tonalidad activa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(HARMONIZER_CONFIG) as HarmonizerScaleMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setScaleMode(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                scaleMode === m
                  ? 'bg-amber-700 text-white'
                  : 'bg-white dark:bg-slate-800 text-stone-600 dark:text-slate-300 border border-stone-200 dark:border-slate-700'
              }`}
            >
              {HARMONIZER_CONFIG[m].label.split(' ')[0]} {HARMONIZER_CONFIG[m].label.split(' ')[1]}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUseSevenths((v) => !v)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-mono-tab font-bold bg-stone-900 dark:bg-slate-700 text-white cursor-pointer"
          >
            {useSevenths ? 'Séptimas (4 notas)' : 'Tríadas (3 notas)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {cfg.degrees.map((deg, idx) => {
          const rootName = pcNote(keyPc + deg.rootOffset, keyObj.preferFlats || scaleMode !== 'major');
          const chordSymbol = formatChordSymbol(
            `${rootName}${useSevenths ? deg.seventhSuffix : deg.triadSuffix}`,
            notation
          );
          const noteList = (useSevenths ? deg.seventhSemis : deg.triadSemis)
            .map((s) => formatNoteName(pcNote(keyPc + deg.rootOffset + s, keyObj.preferFlats || scaleMode !== 'major'), notation))
            .join('·');

          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                stopAllAudio();
                playChordStrum(getChordMidis(deg), instrument);
              }}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] hover:border-amber-500 p-3 text-left transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-[10px] font-mono-tab">
                <span className="font-bold text-amber-800 dark:text-amber-400">
                  {useSevenths ? deg.roman7 : deg.romanTriad}
                </span>
                <Volume2 className="w-3 h-3 text-stone-400 group-hover:text-amber-600" />
              </div>
              <div className="mt-1 font-display text-base font-extrabold text-stone-900 dark:text-white">
                {chordSymbol}
              </div>
              <div className="mt-1 text-[10px] font-mono-tab text-stone-600 dark:text-slate-300">
                {noteList}
              </div>
              <div className="mt-1 text-[10px] text-stone-400 dark:text-slate-500 font-semibold">
                {deg.func}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
          Escuchar cadencia:
        </span>
        <button
          type="button"
          onClick={() => playCadence([0, 3, 4, 0])}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current text-amber-700 dark:text-amber-400" />
          I – IV – V – I
        </button>
        <button
          type="button"
          onClick={() => playCadence([1, 4, 0])}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current text-amber-700 dark:text-amber-400" />
          ii – V – I
        </button>
        <button
          type="button"
          onClick={() => playCadence([0, 5, 3, 4, 0])}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current text-amber-700 dark:text-amber-400" />
          I – vi – IV – V – I
        </button>
      </div>
    </div>
  );
};

/* =========================================================================
   5. PARALLEL MODAL COMPARISON LAB (Unit 9)
   ========================================================================= */
const MODAL_COMPARE_LIST: {
  name: string;
  brightness: string;
  charDeg: string;
  tones: [number, string][];
  cadenceChords: number[][];
  cadenceLabel: string;
}[] = [
  { name: 'Lidio', brightness: 'Más brillante (+1)', charDeg: '#4', tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']], cadenceChords: [[0,4,7,11],[2,6,9],[0,4,7,11]], cadenceLabel: 'Imaj7 – II – Imaj7' },
  { name: 'Jónico (Mayor)', brightness: 'Mayor referencia (0)', charDeg: '4 y 7', tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], cadenceChords: [[0,4,7,11],[5,9,12],[7,11,14],[0,4,7,11]], cadenceLabel: 'Imaj7 – IV – V – Imaj7' },
  { name: 'Mixolidio', brightness: 'Mayor dominante (-1)', charDeg: 'b7', tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], cadenceChords: [[0,4,7,10],[10,14,17],[0,4,7,10]], cadenceLabel: 'I7 – bVII – I7' },
  { name: 'Dórico', brightness: 'Menor brillante (-2)', charDeg: '6 natural', tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], cadenceChords: [[0,3,7,10],[5,9,12],[0,3,7,10]], cadenceLabel: 'i7 – IV – i7' },
  { name: 'Eólico (Menor Nat.)', brightness: 'Menor referencia (-3)', charDeg: 'b6', tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], cadenceChords: [[0,3,7],[8,12,15],[10,14,17],[0,3,7]], cadenceLabel: 'i – bVI – bVII – i' },
  { name: 'Frigio', brightness: 'Menor oscuro (-4)', charDeg: 'b2', tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], cadenceChords: [[0,3,7],[1,5,8],[0,3,7]], cadenceLabel: 'i – bII – i' },
  { name: 'Locrio', brightness: 'Más oscuro (-5)', charDeg: 'b2 y b5', tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']], cadenceChords: [[0,3,6,10],[1,5,8],[0,3,6,10]], cadenceLabel: 'i7b5 – bII – i7b5' },
];

export const ModalComparisonLab: React.FC<{
  keyPc: number;
  instrument: InstrumentType;
}> = ({ keyPc, instrument }) => {
  const { notation } = useAppSettings();
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3">
      <div>
        <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
          Comparador Paralelo de los 7 Modos (de más brillante a más oscuro) — todos desde {formatNoteName(keyObj.sym, notation)}
        </h4>
        <p className="text-xs text-stone-500 dark:text-slate-400">
          Compara cada modo sobre la misma tónica ({formatNoteName(keyObj.sym, notation)}) para percibir con claridad la nota característica y su cadencia modal.
        </p>
      </div>

      <div className="space-y-2">
        {MODAL_COMPARE_LIST.map((m) => {
          const tones = buildTransposedTones(m.tones, keyPc, keyObj.preferFlats || m.name !== 'Lidio');
          const struct = formatStepStructure(tones, true);
          const base = getBaseRootMidi(keyPc, instrument);
          return (
            <div
              key={m.name}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-display text-sm font-extrabold text-stone-900 dark:text-white">
                    {formatNoteName(keyObj.sym, notation)} {m.name}
                  </span>
                  <span className="text-[11px] font-mono-tab font-bold text-amber-800 dark:text-amber-400">
                    Nota clave: {m.charDeg}
                  </span>
                  <span className="text-[11px] text-stone-400 dark:text-slate-500">
                    · {m.brightness}
                  </span>
                </div>
                <div className="text-[11px] font-mono-tab flex flex-wrap gap-x-3 gap-y-0.5">
                  <span className="text-amber-900 dark:text-amber-300 font-semibold">
                    {tones.map((t) => t.deg).join('–')}
                  </span>
                  <span className="text-stone-500 dark:text-slate-400">{struct}</span>
                  <span className="text-stone-900 dark:text-slate-100 font-bold">
                    {tones.map((t) => formatNoteName(t.note, notation)).join(' · ')}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const midis = buildTonesPlayMidis(tones, keyPc, 'scale');
                    playScaleSequence(midis, instrument, 0.17);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Escala
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chords = m.cadenceChords.map((c) => c.map((s) => base + s));
                    playChordProgression(chords, instrument, 0.85);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
                  title={m.cadenceLabel}
                >
                  <Play className="w-3 h-3 fill-current" />
                  {m.cadenceLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   6. CHORD-SCALE SYLLABUS EXPLORER (Unit 11)
   ========================================================================= */
const SYLLABUS_GROUPS: ('Todos' | ChordScaleSyllabusRow['group'])[] = [
  'Todos',
  'Mayores',
  'Menores',
  'Dominantes',
  'Suspendidos',
  'Disminuidos',
];

export const ChordScaleSyllabusLab: React.FC = () => {
  const [group, setGroup] = useState<'Todos' | ChordScaleSyllabusRow['group']>('Todos');
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CHORD_SCALE_SYLLABUS.filter((r) => {
      if (group !== 'Todos' && r.group !== group) return false;
      if (!term) return true;
      return (
        r.chords.toLowerCase().includes(term) ||
        r.scales.toLowerCase().includes(term) ||
        r.comments.toLowerCase().includes(term)
      );
    });
  }, [group, q]);

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Syllabus Maestro Acorde → Escala (Referencia Completa de Improvisación)
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Filtra por familia de acorde o busca un cifrado (ej. m7b5, 7#11, maj7#5, 7alt) para ver sus escalas exactas.
          </p>
        </div>
        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar acorde o escala..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {SYLLABUS_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
              group === g
                ? 'bg-amber-700 text-white'
                : 'bg-white dark:bg-slate-800 text-stone-600 dark:text-slate-300 border border-stone-200 dark:border-slate-700'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-stone-100/90 dark:bg-slate-900 text-stone-600 dark:text-slate-300 border-b border-stone-200 dark:border-slate-800">
              <th className="py-2.5 px-3 font-bold">Familia</th>
              <th className="py-2.5 px-3 font-bold">Cifrado de Acorde</th>
              <th className="py-2.5 px-3 font-bold">Función</th>
              <th className="py-2.5 px-3 font-bold">Escalas Recomendadas</th>
              <th className="py-2.5 px-3 font-bold">Comentarios Prácticos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-slate-800/80">
            {filtered.map((row, idx) => (
              <tr key={idx} className="hover:bg-stone-50/70 dark:hover:bg-slate-900/40">
                <td className="py-2.5 px-3 font-bold text-amber-800 dark:text-amber-400 whitespace-nowrap">
                  {row.group}
                </td>
                <td className="py-2.5 px-3 font-mono-tab font-semibold text-stone-900 dark:text-slate-100">
                  {row.chords}
                </td>
                <td className="py-2.5 px-3 font-mono-tab text-stone-600 dark:text-slate-300 whitespace-nowrap">
                  {row.functionLabel}
                </td>
                <td className="py-2.5 px-3 font-semibold text-stone-800 dark:text-slate-200">
                  {row.scales}
                </td>
                <td className="py-2.5 px-3 text-stone-600 dark:text-slate-400 leading-relaxed">
                  {row.comments}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
   7. MASTER GLOSSARY (Unit 12)
   ========================================================================= */
export const MasterGlossaryLab: React.FC<{
  onJumpToUnit?: (unitNum: number) => void;
}> = ({ onJumpToUnit }) => {
  const [q, setQ] = useState('');

  const filtered: GlossaryEntry[] = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return MASTER_GLOSSARY;
    return MASTER_GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(term) ||
        g.termEs.toLowerCase().includes(term) ||
        g.definition.toLowerCase().includes(term)
    );
  }, [q]);

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/80 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
            Glosario Maestro de Teoría Musical ({MASTER_GLOSSARY.length} Términos Clave)
          </h4>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            Terminología bilingüe (Inglés / Español) de ambos libros con enlace directo a la unidad correspondiente.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar término (ej. tritono, modo, slash)..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[520px] overflow-y-auto pr-1">
        {filtered.map((item) => {
          const firstUnitMatch = item.unitRef.match(/U(\d+)/);
          const firstUnitNum = firstUnitMatch ? Number(firstUnitMatch[1]) : null;
          return (
            <div
              key={item.term}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-3 flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-display text-xs font-extrabold text-stone-900 dark:text-slate-100">
                    {item.termEs}
                  </span>
                  <span className="ml-1.5 text-[11px] font-mono-tab text-stone-500 dark:text-slate-400">
                    ({item.term})
                  </span>
                </div>
                {firstUnitNum && onJumpToUnit ? (
                  <button
                    type="button"
                    onClick={() => onJumpToUnit(firstUnitNum)}
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono-tab font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0 cursor-pointer"
                  >
                    {item.unitRef}
                  </button>
                ) : (
                  <span className="text-[10px] font-mono-tab font-bold text-amber-700 dark:text-amber-400 shrink-0">
                    {item.unitRef}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                {item.definition}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   8. INTERACTIVE QUIZ CARD (Quizzes #1–#13)
   ========================================================================= */
export const TheoryQuizCard: React.FC<{
  quiz: TheoryQuizDef;
  onCompleteQuiz?: (quizId: string, score: number, total: number) => void;
}> = ({ quiz, onCompleteQuiz }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealAll, setRevealAll] = useState(false);

  const total = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = quiz.questions.reduce(
    (acc, q) => (answers[q.num] === q.correctIdx ? acc + 1 : acc),
    0
  );

  const handleChoose = (qNum: number, optIdx: number) => {
    const next = { ...answers, [qNum]: optIdx };
    setAnswers(next);
    if (onCompleteQuiz && Object.keys(next).length === total) {
      const nextCorrect = quiz.questions.reduce(
        (acc, q) => (next[q.num] === q.correctIdx ? acc + 1 : acc),
        0
      );
      onCompleteQuiz(quiz.id, nextCorrect, total);
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 bg-stone-50/90 dark:bg-slate-900/70 border-b border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
              {quiz.title}
            </h4>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">{quiz.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tab text-xs font-bold text-stone-700 dark:text-slate-200">
            Aciertos: {correctCount}/{total}{' '}
            <span className="text-stone-400 dark:text-slate-500 font-normal">
              ({answeredCount} resp.)
            </span>
          </span>
          <button
            type="button"
            onClick={() => setRevealAll((r) => !r)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 hover:border-amber-500 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {revealAll ? 'Ocultar clave' : 'Clave de respuestas'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setRevealAll(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:text-stone-900 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reiniciar
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {quiz.questions.map((q) => {
          const picked = answers[q.num];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIdx;

          return (
            <div
              key={q.num}
              className={`rounded-xl border p-3.5 transition ${
                isAnswered
                  ? isCorrect
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/20'
                  : 'border-stone-200 dark:border-slate-800 bg-stone-50/40 dark:bg-slate-900/30'
              }`}
            >
              <div className="flex items-start gap-2 mb-2.5">
                <span className="font-mono-tab text-xs font-extrabold text-amber-800 dark:text-amber-400 shrink-0 mt-0.5">
                  {q.num}.
                </span>
                <p className="text-xs sm:text-[13px] font-semibold text-stone-900 dark:text-slate-100 leading-snug">
                  {q.prompt}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {q.options.map((opt, idx) => {
                  const chosen = picked === idx;
                  const showRight = (isAnswered || revealAll) && idx === q.correctIdx;
                  const showWrong = chosen && idx !== q.correctIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChoose(q.num, idx)}
                      className={`px-2.5 py-1.5 rounded-lg text-left text-xs font-medium border transition flex items-center justify-between gap-1.5 cursor-pointer ${
                        showRight
                          ? 'bg-emerald-700 text-white border-emerald-700 font-bold'
                          : showWrong
                          ? 'bg-rose-700 text-white border-rose-700 font-bold'
                          : 'bg-white dark:bg-slate-900 text-stone-800 dark:text-slate-200 border-stone-200 dark:border-slate-700 hover:border-amber-500'
                      }`}
                    >
                      <span>{opt}</span>
                      {showRight && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                      {showWrong && <XCircle className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {(isAnswered || revealAll) && (
                <p className="mt-2 text-[11px] text-stone-600 dark:text-slate-300 leading-relaxed">
                  <strong className="text-stone-900 dark:text-slate-100">Explicación:</strong>{' '}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   9. INTERACTIVE EAR TRAINING DRILL CARD (Ear Drills #1–#7)
   ========================================================================= */
function playEarPayload(
  payload: EarDrillAudioPayload,
  keyPc: number,
  instrument: InstrumentType
) {
  stopAllAudio();
  const base = getBaseRootMidi(keyPc, instrument);

  if (payload.kind === 'interval') {
    const upper = base + payload.semitones;
    if (payload.harmonicThenMelodic) {
      playMidiNote(base, instrument, 0, 0.7);
      playMidiNote(upper, instrument, 0.45, 0.8);
      playMidiNote(base, instrument, 1.35, 1.0);
      playMidiNote(upper, instrument, 1.37, 1.0);
    } else {
      playMidiNote(base, instrument, 0, 0.7);
      playMidiNote(upper, instrument, 0.45, 0.9);
    }
    return;
  }

  if (payload.kind === 'triad') {
    const root = base + (payload.rootOffset ?? 0);
    const midis = payload.intervals.map((s) => root + s);
    playChordStrum(midis, instrument, 0);
    // Followed by clear arpeggio so ear hears every voice
    midis.forEach((m, idx) => {
      playMidiNote(m, instrument, 0.9 + idx * 0.24, 0.65);
    });
    return;
  }

  if (payload.kind === 'progression') {
    const chords = payload.chords.map((c) => c.map((s) => base + s));
    playChordProgression(chords, instrument, 0.82);
    return;
  }

  if (payload.kind === 'scale') {
    const asc = payload.intervals.map((s) => base + s);
    const full = [...asc, base + 12];
    playScaleSequence(full, instrument, 0.2);
    return;
  }

  if (payload.kind === 'arpeggio') {
    const midis = payload.intervals.map((s) => base + s);
    playScaleSequence(midis, instrument, 0.24);
  }
}

export const EarTrainingDrillCard: React.FC<{
  drill: EarTrainingDrillDef;
  keyPc: number;
  instrument: InstrumentType;
  onCompleteDrill?: (drillId: string, score: number, total: number) => void;
}> = ({ drill, keyPc, instrument, onCompleteDrill }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealAll, setRevealAll] = useState(false);

  const total = drill.items.length;
  const correctCount = drill.items.reduce(
    (acc, it) => (answers[it.num] === it.correctIdx ? acc + 1 : acc),
    0
  );

  // Group items by optional section label
  const groupedSections = useMemo(() => {
    const groups: { title: string; items: typeof drill.items }[] = [];
    drill.items.forEach((it) => {
      const sec = it.section || 'Ejercicios Auditivos';
      const last = groups[groups.length - 1];
      if (last && last.title === sec) {
        last.items.push(it);
      } else {
        groups.push({ title: sec, items: [it] });
      }
    });
    return groups;
  }, [drill.items]);

  const handleAnswer = (num: number, idx: number) => {
    const next = { ...answers, [num]: idx };
    setAnswers(next);
    if (onCompleteDrill && Object.keys(next).length === total) {
      const nextCorrect = drill.items.reduce(
        (acc, it) => (next[it.num] === it.correctIdx ? acc + 1 : acc),
        0
      );
      onCompleteDrill(drill.id, nextCorrect, total);
    }
  };

  return (
    <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-white dark:bg-[#0a0f1a] overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 bg-amber-50/70 dark:bg-amber-950/25 border-b border-amber-200/70 dark:border-amber-800/50 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-700 text-white flex items-center justify-center shrink-0">
            <Ear className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-mono-tab font-bold text-amber-800 dark:text-amber-400">
              {drill.trackRef} · Audio sintetizado en{' '}
              {instrument === 'piano' ? 'Piano' : instrument === 'bass' ? 'Bajo' : 'Guitarra'}
            </div>
            <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 dark:text-slate-100">
              {drill.title}
            </h4>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tab text-xs font-bold text-stone-800 dark:text-slate-200">
            {correctCount}/{total} correctas
          </span>
          <button
            type="button"
            onClick={() => setRevealAll((r) => !r)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border border-stone-200 dark:border-slate-700 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            {revealAll ? 'Ocultar clave' : 'Ver respuestas'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setRevealAll(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reiniciar
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
          {drill.instructions}
        </p>

        {groupedSections.map((grp) => (
          <div key={grp.title} className="space-y-2">
            {groupedSections.length > 1 && (
              <h5 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                {grp.title}
              </h5>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {grp.items.map((item) => {
                const picked = answers[item.num];
                const isAnswered = picked !== undefined;
                const isCorrect = picked === item.correctIdx;

                return (
                  <div
                    key={item.num}
                    className={`rounded-xl border p-3 space-y-2 transition ${
                      isAnswered
                        ? isCorrect
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20'
                        : 'border-stone-200 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tab text-xs font-extrabold text-stone-800 dark:text-slate-100">
                        Ej. {item.num}
                      </span>
                      <button
                        type="button"
                        onClick={() => playEarPayload(item.audio, keyPc, instrument)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-700 hover:bg-amber-800 text-white transition cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Escuchar
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {item.options.map((opt, idx) => {
                        const chosen = picked === idx;
                        const showRight = (isAnswered || revealAll) && idx === item.correctIdx;
                        const showWrong = chosen && idx !== item.correctIdx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAnswer(item.num, idx)}
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                              showRight
                                ? 'bg-emerald-700 text-white border-emerald-700 font-bold'
                                : showWrong
                                ? 'bg-rose-700 text-white border-rose-700 font-bold'
                                : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700 hover:border-amber-500'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {(isAnswered || revealAll) && (
                      <div className="text-[11px] font-mono-tab font-semibold text-stone-600 dark:text-slate-300">
                        Clave: <span className="text-stone-900 dark:text-white">{item.answerLabel}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* Helper for table transposition */
export function maybeTransposeTableCell(
  cell: string,
  colIdx: number,
  transposeCols: number[] | undefined,
  keyPc: number,
  preferFlats: boolean,
  transposeActive: boolean
): string {
  if (!transposeActive || keyPc === 0 || !transposeCols || !transposeCols.includes(colIdx)) {
    return cell;
  }
  return transposeChordText(cell, keyPc, preferFlats);
}
