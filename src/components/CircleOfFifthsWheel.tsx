import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { InstrumentType } from '../engine/workbookEngine';
import { playChordStrum, playMidiNote } from '../engine/audioSynth';
import {
  CIRCLE_OF_FIFTHS_KEYS,
  DiatonicWheelChord,
  ParsedChord,
  getDiatonicWheelWindow,
  getPythagoreanCommaInfo,
  mod12,
  parseChordToken,
  pcToCircleIndex,
} from '../utils/harmonicGeometry';

import {
  LibraryProgressionItem,
  LibraryScaleItem,
  ResolvedLibraryProgression,
  ResolvedLibraryScale,
} from '../utils/libraryHarmonicCatalog';
import { LibraryHarmonicPicker } from './LibraryHarmonicPicker';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatNoteName, formatScaleTitle } from '../utils/musicNotation';

export interface CircleScaleOverlay {
  id: string;
  pcs: number[];
  rootPc: number;
  label: string;
  shortLabel: string;
  formula: string;
}

interface CircleOfFifthsWheelProps {
  keyPc: number;
  onKeyPcChange: (pc: number) => void;
  instrument: InstrumentType;
  darkMode: boolean;
  onEmitChord: (chord: ParsedChord) => void;
  onPlayProgressionText: (chordsText: string, label?: string) => void;
  isPlaying: boolean;
  onStopPlayback: () => void;
  activeScaleOverlay?: CircleScaleOverlay | null;
  activeProgressionId?: string | null;
  onApplyLibraryScale?: (scale: LibraryScaleItem, resolved: ResolvedLibraryScale, playAudio: boolean) => void;
  onClearLibraryScale?: () => void;
  onSelectLibraryProgression?: (prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => void;
  onPlayLibraryProgression?: (prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

// Sharp & flat staff Y positions (treble clef lines at y = 14, 20, 26, 32, 38)
const SHARP_Y = [14, 23, 11, 20, 29, 17, 26]; // F5, C5, G5, D5, A4, E5, B4
const FLAT_Y = [26, 17, 29, 20, 32, 23, 35]; // B4, E5, A4, D5, G4, C5, F4

export const CircleOfFifthsWheel: React.FC<CircleOfFifthsWheelProps> = ({
  keyPc,
  onKeyPcChange,
  instrument,
  darkMode,
  onEmitChord,
  onPlayProgressionText,
  isPlaying,
  onStopPlayback,
  activeScaleOverlay = null,
  activeProgressionId = null,
  onApplyLibraryScale,
  onClearLibraryScale,
  onSelectLibraryProgression,
  onPlayLibraryProgression,
}) => {
  const { notation } = useAppSettings();
  const activeCircleIdx = useMemo(() => pcToCircleIndex(keyPc), [keyPc]);
  const activeEntry = CIRCLE_OF_FIFTHS_KEYS[activeCircleIdx];
  const diatonicWindow = useMemo(() => getDiatonicWheelWindow(activeCircleIdx), [activeCircleIdx]);
  const commaInfo = useMemo(() => getPythagoreanCommaInfo(), []);

  // Geometric scale polygon vertices ordered around the 12-sector Circle of Fifths
  const scalePolygonData = useMemo(() => {
    if (!activeScaleOverlay || activeScaleOverlay.pcs.length < 2) return null;
    const uniquePcs = Array.from(new Set(activeScaleOverlay.pcs.map(mod12)));
    const rootNorm = mod12(activeScaleOverlay.rootPc);
    const ordered = uniquePcs
      .map((pc) => {
        const cIdx = pcToCircleIndex(pc);
        const deg = cIdx * 30;
        const polyPt = polarToCartesian(300, 300, 183, deg);
        return { pc, cIdx, deg, x: polyPt.x, y: polyPt.y, isRoot: pc === rootNorm };
      })
      .sort((a, b) => a.cIdx - b.cIdx);
    const pointsAttr = ordered.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return { ordered, pointsAttr, pcSet: new Set(uniquePcs), rootNorm };
  }, [activeScaleOverlay]);

  const [useSevenths, setUseSevenths] = useState(false);
  const [showDodecagram, setShowDodecagram] = useState(false);
  const [showEnharmonics, setShowEnharmonics] = useState(true);
  const [activeRoman, setActiveRoman] = useState<string>('I');

  const rotateWheel = (delta: number) => {
    const nextIdx = mod12(activeCircleIdx + delta);
    const nextEntry = CIRCLE_OF_FIFTHS_KEYS[nextIdx];
    onKeyPcChange(nextEntry.pc);
    setActiveRoman('I');
    const parsed = parseChordToken(nextEntry.majorSym);
    if (parsed) {
      onEmitChord(parsed);
      playChordStrum(
        getDiatonicWheelWindow(nextIdx)[0].midis,
        instrument,
        0
      );
    }
  };

  const handleSelectDiatonic = (ch: DiatonicWheelChord) => {
    setActiveRoman(ch.roman);
    const sym = useSevenths ? ch.symbol7 : ch.symbol;
    const parsed = parseChordToken(sym);
    if (parsed) {
      onEmitChord(parsed);
    }
    const midis = [...ch.midis];
    if (useSevenths) {
      const seventhIv = ch.roman === 'I' || ch.roman === 'IV' ? 11 : 10;
      midis.push(60 + mod12(ch.rootPc) + seventhIv);
    }
    playChordStrum(midis, instrument, 0);
  };

  const handlePlayCycle = (direction: 'fifths' | 'fourths') => {
    const step = direction === 'fifths' ? 1 : -1;
    const seq: string[] = [];
    for (let i = 0; i <= 12; i++) {
      seq.push(CIRCLE_OF_FIFTHS_KEYS[mod12(activeCircleIdx + i * step)].majorSym);
    }
    onPlayProgressionText(seq.join(' '), direction === 'fifths' ? 'Ciclo de Quintas' : 'Ciclo de Cuartas');
  };

  const handlePlayDiatonicCadence = (romans: string[], name: string) => {
    const byR = new Map(diatonicWindow.map((d) => [d.roman, d]));
    const syms = romans
      .map((r) => {
        const d = byR.get(r);
        if (!d) return null;
        return useSevenths ? d.symbol7 : d.symbol;
      })
      .filter((s): s is string => Boolean(s));
    if (syms.length) onPlayProgressionText(syms.join(' '), name);
  };

  // Mechanical rotating window angle (each slice is 30 deg; index 0 is 0 deg at 12 o'clock)
  const wheelRotationDeg = activeCircleIdx * 30;
  const cx = 300;
  const cy = 300;

  return (
    <section
      id="sec-cof-wheel"
      className="scroll-mt-24 rounded-3xl border border-violet-200/80 dark:border-violet-400/20 bg-white/90 dark:bg-[#110c24]/92 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-violet-100 dark:border-violet-400/15 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50/70 via-white to-violet-50/70 dark:from-[#1a1333] dark:via-[#120d26] dark:to-[#1a1130]">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
            Sección 1 · Rueda Mecánica Interactiva
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Círculo de Quintas & Ventana Diatónica
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => rotateWheel(-1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-violet-200 dark:border-violet-400/25 bg-white dark:bg-[#1b1438] text-slate-700 dark:text-violet-100 hover:bg-violet-50 dark:hover:bg-violet-500/20 transition cursor-pointer"
            title="Girar en sentido antihorario (+1 bemol / cuarta justa)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>4.ªs (−1♯ / +1♭)</span>
          </button>
          <button
            type="button"
            onClick={() => rotateWheel(1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-violet-200 dark:border-violet-400/25 bg-white dark:bg-[#1b1438] text-slate-700 dark:text-violet-100 hover:bg-violet-50 dark:hover:bg-violet-500/20 transition cursor-pointer"
            title="Girar en sentido horario (+1 sostenido / quinta justa)"
          >
            <span>5.ªs (+1♯ / −1♭)</span>
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowDodecagram((v) => !v)}
            aria-pressed={showDodecagram}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              showDodecagram
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-white dark:bg-[#1b1438] text-slate-700 dark:text-violet-200 border-violet-200 dark:border-violet-400/25 hover:bg-amber-50 dark:hover:bg-amber-500/15'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Estrella ×7 mod 12</span>
          </button>
        </div>
      </div>

      {/* Main 2-column Interactive Stage */}
      <div className="p-5 sm:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Mechanical Circle of Fifths SVG Wheel */}
        <div className="xl:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[560px] relative">
            <svg
              viewBox="0 0 600 600"
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`Rueda interactiva del Círculo de Quintas centrada en ${activeEntry.majorNameEs}`}
              data-testid="circle-of-fifths-wheel"
            >
              <defs>
                <radialGradient id="cofRimGrad" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor={darkMode ? '#221a42' : '#fdfbf7'} />
                  <stop offset="100%" stopColor={darkMode ? '#120d26' : '#f1ece1'} />
                </radialGradient>
                <radialGradient id="cofHubGrad" cx="45%" cy="35%" r="65%">
                  <stop offset="0%" stopColor={darkMode ? '#1e163a' : '#ffffff'} />
                  <stop offset="100%" stopColor={darkMode ? '#100a21' : '#f5f2eb'} />
                </radialGradient>
                <filter id="cofShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="6" stdDeviation="10" floodOpacity={darkMode ? '0.45' : '0.14'} />
                </filter>
              </defs>

              {/* Outer physical chassis disc */}
              <circle
                cx={cx}
                cy={cy}
                r={284}
                fill="url(#cofRimGrad)"
                stroke={darkMode ? '#473a75' : '#d6cbb8'}
                strokeWidth="2.5"
                filter="url(#cofShadow)"
              />

              {/* 12 Sectors: Dim outer ring (238..276), Major ring (178..238), Minor ring (126..178), Sig ring (96..126) */}
              {CIRCLE_OF_FIFTHS_KEYS.map((entry) => {
                const startDeg = entry.index * 30 - 15;
                const endDeg = entry.index * 30 + 15;
                const midDeg = entry.index * 30;
                const isSelected = entry.index === activeCircleIdx;
                const isNeighbor =
                  entry.index === mod12(activeCircleIdx - 1) ||
                  entry.index === mod12(activeCircleIdx + 1);

                const majPath = describeAnnularSector(cx, cy, 178, 240, startDeg, endDeg);
                const minPath = describeAnnularSector(cx, cy, 126, 178, startDeg, endDeg);
                const sigPath = describeAnnularSector(cx, cy, 94, 126, startDeg, endDeg);
                const dimPath = describeAnnularSector(cx, cy, 240, 276, startDeg, endDeg);

                const majPt = polarToCartesian(cx, cy, 209, midDeg);
                const minPt = polarToCartesian(cx, cy, 152, midDeg);
                const sigPt = polarToCartesian(cx, cy, 110, midDeg);
                const dimPt = polarToCartesian(cx, cy, 258, midDeg);

                const majFill = isSelected
                  ? darkMode
                    ? '#5b21b6'
                    : '#ede9fe'
                  : isNeighbor
                  ? darkMode
                    ? '#2c2052'
                    : '#faf5ff'
                  : darkMode
                  ? '#17112e'
                  : '#ffffff';

                const minFill = isSelected
                  ? darkMode
                    ? '#3b1d78'
                    : '#e0f2fe'
                  : isNeighbor
                  ? darkMode
                    ? '#20183e'
                    : '#f0f9ff'
                  : darkMode
                  ? '#120d25'
                  : '#f8fafc';

                const dimFill =
                  entry.index === mod12(activeCircleIdx + 1)
                    ? darkMode
                      ? '#4c1d3d'
                      : '#ffe4e6'
                    : darkMode
                    ? '#16102b'
                    : '#f4efe6';

                const majLabel = formatChordSymbol(
                  showEnharmonics && entry.majorEnharmonic
                    ? `${entry.majorSym}/${entry.majorEnharmonic}`
                    : entry.majorSym,
                  notation
                );
                const minLabel = formatChordSymbol(
                  showEnharmonics && entry.minorEnharmonic
                    ? `${entry.minorSym}/${entry.minorEnharmonic}`
                    : entry.minorSym,
                  notation
                );
                const dimLabel = formatChordSymbol(
                  CIRCLE_OF_FIFTHS_KEYS[mod12(entry.index - 1)].dimSym,
                  notation
                );

                return (
                  <g key={entry.index}>
                    {/* Outer vii° Diminished tab */}
                    <path
                      d={dimPath}
                      fill={dimFill}
                      stroke={darkMode ? '#372c5e' : '#dcd2c0'}
                      strokeWidth="1"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        const targetDim = parseChordToken(entry.dimSym);
                        if (targetDim) {
                          onEmitChord(targetDim);
                          playChordStrum(
                            [60 + entry.dimPc, 60 + entry.dimPc + 3, 60 + entry.dimPc + 6],
                            instrument,
                            0
                          );
                        }
                      }}
                    />
                    <text
                      x={dimPt.x}
                      y={dimPt.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={dimLabel.length >= 5 ? '8.5' : dimLabel.length >= 4 ? '9.2' : '10.5'}
                      fontWeight="700"
                      fill={darkMode ? '#fda4af' : '#9f1239'}
                      pointerEvents="none"
                    >
                      {dimLabel}
                    </text>

                    {/* Major Ring Sector */}
                    <path
                      d={majPath}
                      fill={majFill}
                      stroke={darkMode ? '#43356e' : '#d5c9b6'}
                      strokeWidth="1.2"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        onKeyPcChange(entry.pc);
                        setActiveRoman('I');
                        const parsed = parseChordToken(entry.majorSym);
                        if (parsed) onEmitChord(parsed);
                        playChordStrum(getDiatonicWheelWindow(entry.index)[0].midis, instrument, 0);
                      }}
                    />
                    <text
                      x={majPt.x}
                      y={majPt.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={majLabel.length >= 7 ? '9.5' : majLabel.length >= 5 ? '11' : majLabel.length > 3 ? '12.5' : '16'}
                      fontWeight="800"
                      fill={
                        isSelected
                          ? darkMode
                            ? '#ffffff'
                            : '#5b21b6'
                          : darkMode
                          ? '#f1f5f9'
                          : '#1e293b'
                      }
                      pointerEvents="none"
                    >
                      {majLabel}
                    </text>

                    {/* Relative Minor Ring Sector */}
                    <path
                      d={minPath}
                      fill={minFill}
                      stroke={darkMode ? '#3a2e62' : '#d8cfc0'}
                      strokeWidth="1.1"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        onKeyPcChange(entry.pc);
                        setActiveRoman('vi');
                        const parsed = parseChordToken(entry.minorSym);
                        if (parsed) onEmitChord(parsed);
                        playChordStrum(getDiatonicWheelWindow(entry.index)[4].midis, instrument, 0);
                      }}
                    />
                    <text
                      x={minPt.x}
                      y={minPt.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={minLabel.length >= 7 ? '8.2' : minLabel.length > 4 ? '9.6' : '12.5'}
                      fontWeight="700"
                      fill={
                        isSelected
                          ? darkMode
                            ? '#bae6fd'
                            : '#0369a1'
                          : darkMode
                          ? '#cbd5e1'
                          : '#334155'
                      }
                      pointerEvents="none"
                    >
                      {minLabel}
                    </text>

                    {/* Key Signature Count Ring */}
                    <path
                      d={sigPath}
                      fill={darkMode ? '#0e091e' : '#f8f5ee'}
                      stroke={darkMode ? '#2f2450' : '#e2d9c9'}
                      strokeWidth="1"
                    />
                    <text
                      x={sigPt.x}
                      y={sigPt.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={entry.signatureLabel.length > 3 ? '8.5' : '10'}
                      fontWeight="700"
                      fontFamily="'JetBrains Mono', monospace"
                      fill={
                        entry.accidentalType === 'sharp'
                          ? darkMode
                            ? '#fbbf24'
                            : '#b45309'
                          : entry.accidentalType === 'flat'
                          ? darkMode
                            ? '#38bdf8'
                            : '#0369a1'
                          : darkMode
                          ? '#a78bfa'
                          : '#6d28d9'
                      }
                      pointerEvents="none"
                    >
                      {entry.signatureLabel}
                    </text>
                  </g>
                );
              })}

              {/* Optional Chromatic Dodecagram Star (×7 mod 12 / ×5 mod 12) */}
              {showDodecagram && (
                <g pointerEvents="none" opacity="0.72">
                  {Array.from({ length: 12 }, (_, i) => {
                    // Connect each pitch class i to (i + 7) mod 12 on the chromatic ring (forming {12/5} star)
                    const pA = polarToCartesian(cx, cy, 174, i * 30);
                    const pB = polarToCartesian(cx, cy, 174, ((i + 5) % 12) * 30);
                    return (
                      <line
                        key={i}
                        x1={pA.x}
                        y1={pA.y}
                        x2={pB.x}
                        y2={pB.y}
                        stroke={darkMode ? '#f59e0b' : '#d97706'}
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                    );
                  })}
                </g>
              )}

              {/* Active Book Scale Polygon Overlay on the Circle of Fifths */}
              {scalePolygonData && (
                <g pointerEvents="none" data-testid="cof-scale-polygon">
                  <polygon
                    points={scalePolygonData.pointsAttr}
                    fill={darkMode ? 'rgba(16, 185, 129, 0.16)' : 'rgba(5, 150, 105, 0.12)'}
                    stroke={darkMode ? '#34d399' : '#059669'}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {scalePolygonData.ordered.map((pt) => (
                    <g key={pt.pc}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={pt.isRoot ? 7.5 : 5.5}
                        fill={pt.isRoot ? '#e11d48' : '#10b981'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  ))}
                </g>
              )}

              {/* Rotating Mechanical Diatonic Window Frame (I, IV, V, ii, vi, iii, vii°) */}
              <g
                style={{
                  transformOrigin: `${cx}px ${cy}px`,
                  transform: `rotate(${wheelRotationDeg}deg)`,
                  transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                pointerEvents="none"
              >
                {/* 3-sector architectural brass/amber window framing IV - I - V and ii - vi - iii */}
                <path
                  d={describeAnnularSector(cx, cy, 124, 242, -45, 45)}
                  fill="none"
                  stroke={darkMode ? '#f59e0b' : '#b45309'}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                {/* Extra outer tab highlighting vii° on the +30° (V) side */}
                <path
                  d={describeAnnularSector(cx, cy, 240, 278, 15, 45)}
                  fill="none"
                  stroke={darkMode ? '#fb7185' : '#e11d48'}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                {/* Brass Roman degree badges etched along the mechanical rim */}
                {[
                  { label: 'IV', deg: -30, r: 230, bg: '#b45309' },
                  { label: 'I', deg: 0, r: 230, bg: '#6d28d9' },
                  { label: 'V', deg: 30, r: 230, bg: '#b45309' },
                  { label: 'ii', deg: -30, r: 136, bg: '#0369a1' },
                  { label: 'vi', deg: 0, r: 136, bg: '#0369a1' },
                  { label: 'iii', deg: 30, r: 136, bg: '#0369a1' },
                  { label: 'vii°', deg: 30, r: 274, bg: '#be123c' },
                ].map((b) => {
                  const pt = polarToCartesian(cx, cy, b.r, b.deg);
                  return (
                    <g key={b.label} transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${-wheelRotationDeg})`}>
                      <rect x={-13} y={-8.5} width={26} height={17} rx={6} fill={b.bg} />
                      <text
                        x={0}
                        y={0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="9.5"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        {b.label}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Center Hub with Key Title + Mini Visual Key Signature Staff */}
              <circle
                cx={cx}
                cy={cy}
                r={92}
                fill="url(#cofHubGrad)"
                stroke={darkMode ? '#52408a' : '#cfc2ad'}
                strokeWidth="2.4"
              />
              <text
                x={cx}
                y={cy - 52}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                letterSpacing="1.2"
                fill={darkMode ? '#a78bfa' : '#7c3aed'}
              >
                TONALIDAD ACTIVA
              </text>
              <text
                x={cx}
                y={cy - 28}
                textAnchor="middle"
                fontSize={notation === 'solfege' ? '17.5' : '21'}
                fontWeight="900"
                fill={darkMode ? '#ffffff' : '#0f172a'}
              >
                {formatChordSymbol(activeEntry.majorSym, notation)} / {formatChordSymbol(activeEntry.minorSym, notation)}
              </text>
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill={darkMode ? '#cbd5e1' : '#475569'}
              >
                {activeEntry.majorNameEs} · {activeEntry.signatureLabel}
              </text>

              {/* Mini Key Signature Staff inside Hub */}
              <g transform={`translate(${cx - 64}, ${cy + 4})`}>
                {[0, 1, 2, 3, 4].map((l) => (
                  <line
                    key={l}
                    x1={0}
                    y1={14 + l * 6}
                    x2={128}
                    y2={14 + l * 6}
                    stroke={darkMode ? '#645594' : '#94a3b8'}
                    strokeWidth="0.95"
                  />
                ))}
                <text x={4} y={37} fontSize="34" fontFamily="serif" fill={darkMode ? '#e2e8f0' : '#1e293b'}>
                  𝄞
                </text>
                {activeEntry.accidentalType === 'sharp' &&
                  Array.from({ length: activeEntry.accidentalCount }, (_, i) => (
                    <text
                      key={i}
                      x={34 + i * 13}
                      y={SHARP_Y[i] + 4}
                      fontSize="13"
                      fontWeight="800"
                      fill={darkMode ? '#fbbf24' : '#b45309'}
                    >
                      ♯
                    </text>
                  ))}
                {activeEntry.accidentalType === 'flat' &&
                  Array.from({ length: activeEntry.accidentalCount }, (_, i) => (
                    <text
                      key={i}
                      x={34 + i * 13}
                      y={FLAT_Y[i] + 4}
                      fontSize="13"
                      fontWeight="800"
                      fill={darkMode ? '#38bdf8' : '#0369a1'}
                    >
                      ♭
                    </text>
                  ))}
                {activeEntry.accidentalCount === 0 && (
                  <text
                    x={76}
                    y={29}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={darkMode ? '#94a3b8' : '#64748b'}
                  >
                    Sin alteraciones (♮)
                  </text>
                )}
              </g>

              <text
                x={cx}
                y={cy + 65}
                textAnchor="middle"
                fontSize={notation === 'solfege' ? '8.2' : '9.5'}
                fontWeight="700"
                fill={darkMode ? '#94a3b8' : '#64748b'}
              >
                {activeEntry.accidentalNotes.length > 0
                  ? activeEntry.accidentalNotes.map((n) => formatNoteName(n, notation)).join(' · ')
                  : formatNoteName('C · D · E · F · G · A · B', notation)}
              </text>
            </svg>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-violet-300/70">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showEnharmonics}
                onChange={(e) => setShowEnharmonics(e.target.checked)}
                className="accent-violet-600"
              />
              <span>
                Mostrar enarmónicos ({formatNoteName('F♯/G♭', notation)}, {formatNoteName('B/C♭', notation)}, {formatNoteName('D♭/C♯', notation)})
              </span>
            </label>
            {activeScaleOverlay && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-400/30 text-emerald-700 dark:text-emerald-300 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>Escala: {formatScaleTitle(activeScaleOverlay.shortLabel, notation)}</span>
              </span>
            )}
          </div>
        </div>

        {/* Right: Diatonic Chords Deck + Cycles + Educational Guide */}
        <div className="xl:col-span-5 space-y-4">
          {/* 7 Diatonic Chords inside the active window */}
          <div className="rounded-2xl border border-violet-200/75 dark:border-violet-400/20 bg-violet-50/40 dark:bg-[#171030]/75 p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Acordes en la Ventana ({activeEntry.majorNameEs})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-violet-300/70">
                  Haz clic en cualquier grado para escucharlo y verlo en el pentagrama y diapasón
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-white dark:bg-[#100a21] p-0.5 border border-violet-200/80 dark:border-violet-400/25 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setUseSevenths(false)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    !useSevenths
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-violet-300/75'
                  }`}
                >
                  Tríadas
                </button>
                <button
                  type="button"
                  onClick={() => setUseSevenths(true)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    useSevenths
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-violet-300/75'
                  }`}
                >
                  7.ªs
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2">
              {diatonicWindow.map((ch) => {
                const isAct = activeRoman === ch.roman;
                const badgeColor =
                  ch.ring === 'major'
                    ? 'text-violet-700 dark:text-violet-300 bg-violet-100/80 dark:bg-violet-500/20'
                    : ch.ring === 'minor'
                    ? 'text-sky-700 dark:text-sky-300 bg-sky-100/80 dark:bg-sky-500/20'
                    : 'text-rose-700 dark:text-rose-300 bg-rose-100/80 dark:bg-rose-500/20';

                return (
                  <button
                    key={ch.roman}
                    type="button"
                    onClick={() => handleSelectDiatonic(ch)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                      isAct
                        ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                        : 'bg-white dark:bg-[#120d26] border-violet-200/70 dark:border-violet-400/20 hover:border-violet-400 dark:hover:border-violet-400/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono-tab text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                            isAct ? 'bg-white/20 text-white' : badgeColor
                          }`}
                        >
                          {useSevenths ? ch.roman7 : ch.roman}
                        </span>
                        <span className={`font-bold text-sm ${isAct ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                          {formatChordSymbol(useSevenths ? ch.symbol7 : ch.symbol, notation)}
                        </span>
                      </div>
                      <div className={`text-[10.5px] mt-0.5 ${isAct ? 'text-violet-100' : 'text-slate-500 dark:text-violet-300/65'}`}>
                        {ch.functionEs}
                      </div>
                    </div>
                    <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isAct ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Scales & Progressions from ALL Books */}
          {onApplyLibraryScale && onClearLibraryScale && onSelectLibraryProgression && onPlayLibraryProgression && (
            <LibraryHarmonicPicker
              scopeId="cof"
              keyPc={keyPc}
              darkMode={darkMode}
              defaultTab="scales"
              defaultScaleBook="part7_patterns"
              defaultProgressionBook="part1_crespo"
              activeScaleId={activeScaleOverlay?.id ?? null}
              activeProgressionId={activeProgressionId}
              isPlaying={isPlaying}
              compact
              onApplyScale={onApplyLibraryScale}
              onClearScale={onClearLibraryScale}
              onSelectProgression={onSelectLibraryProgression}
              onPlayProgression={onPlayLibraryProgression}
              onStopPlayback={onStopPlayback}
            />
          )}

          {/* Interactive Cycles & Cadences Playback */}
          <div className="rounded-2xl border border-violet-200/75 dark:border-violet-400/20 bg-white dark:bg-[#150f2b] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Progresiones y Ciclos en {formatNoteName(activeEntry.majorSym, notation)}
              </h3>
              {isPlaying && (
                <button
                  type="button"
                  onClick={onStopPlayback}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  Detener
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handlePlayDiatonicCadence(['IV', 'V', 'I'], 'Cadencia IV–V–I')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-violet-200/80 dark:border-violet-400/20 bg-violet-50/50 dark:bg-[#1d153b] text-slate-800 dark:text-violet-100 hover:bg-violet-100/70 dark:hover:bg-violet-500/25 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0" />
                <span>Cadencia IV – V – I</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayDiatonicCadence(['ii', 'V', 'I'], 'Cadencia Jazz ii–V–I')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-violet-200/80 dark:border-violet-400/20 bg-violet-50/50 dark:bg-[#1d153b] text-slate-800 dark:text-violet-100 hover:bg-violet-100/70 dark:hover:bg-violet-500/25 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0" />
                <span>Cadencia Jazz ii – V – I</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayDiatonicCadence(['I', 'IV', 'vii°', 'iii', 'vi', 'ii', 'V', 'I'], 'Círculo Diatónico')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-violet-200/80 dark:border-violet-400/20 bg-violet-50/50 dark:bg-[#1d153b] text-slate-800 dark:text-violet-100 hover:bg-violet-100/70 dark:hover:bg-violet-500/25 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0" />
                <span>I–IV–vii°–iii–vi–ii–V–I</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayDiatonicCadence(['I', 'vi', 'IV', 'V', 'I'], 'Progresión Pop')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-violet-200/80 dark:border-violet-400/20 bg-violet-50/50 dark:bg-[#1d153b] text-slate-800 dark:text-violet-100 hover:bg-violet-100/70 dark:hover:bg-violet-500/25 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-violet-600 dark:text-violet-300 shrink-0" />
                <span>I – vi – IV – V – I</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayCycle('fifths')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-amber-200/80 dark:border-amber-400/25 bg-amber-50/60 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 transition cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 shrink-0" />
                <span>Ciclo completo de 5.ªs</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlayCycle('fourths')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border border-sky-200/80 dark:border-sky-400/25 bg-sky-50/60 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200 hover:bg-sky-100/70 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Ciclo completo de 4.ªs</span>
              </button>
            </div>
          </div>

          {/* Concise Educational Guide: What it does & how to read it */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-violet-400/15 bg-slate-50/80 dark:bg-[#130e26] p-4 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-violet-200/80">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white text-xs">
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>¿Qué hace esta rueda y cómo leerla?</span>
            </div>
            <p>
              <strong>Sentido horario (quintas justas):</strong> cada paso suma un sostenido (<span className="font-mono-tab">♯</span>) y desplaza la tónica a su dominante (<span className="font-mono-tab">I → V</span>).{' '}
              <strong>Sentido antihorario (cuartas justas):</strong> cada paso suma un bemol (<span className="font-mono-tab">♭</span>) y mueve la armonía en resolución natural de dominantes (<span className="font-mono-tab">V → I</span>, como en <span className="font-mono-tab">ii–V–I</span>).
            </p>
            <p>
              <strong>Ventana giratoria (como los discos físicos):</strong> al elegir cualquier tonalidad mayor en el anillo exterior, el marco encierra sus <strong>7 acordes diatónicos</strong>: subdominante (<span className="font-mono-tab">IV</span>) a la izquierda, tónica (<span className="font-mono-tab">I</span>) al centro, dominante (<span className="font-mono-tab">V</span>) a la derecha, los tres menores relativos debajo (<span className="font-mono-tab">ii, vi, iii</span>) y la sensible disminuida (<span className="font-mono-tab">vii°</span>) en la pestaña exterior.
            </p>
            <p>
              <strong>Cierre enarmónico y afinación:</strong> 12 quintas puras (<span className="font-mono-tab">3:2</span>) exceden 7 octavas por la <em>coma pitagórica</em> ({commaInfo.cents.toFixed(2)} cents); el temperamento igual reparte esa diferencia para cerrar el círculo en <span className="font-mono-tab">F♯ / G♭</span>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
