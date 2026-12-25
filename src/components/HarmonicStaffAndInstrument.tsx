import React, { useMemo } from 'react';
import { Eye, EyeOff, Music2, Piano, Trash2, Guitar } from 'lucide-react';
import {
  BassStringCount,
  InstrumentType,
  getTuningsForInstrument,
} from '../engine/workbookEngine';
import { playMidiNote } from '../engine/audioSynth';
import { renderHarmonicaDiagramSVG } from '../engine/harmonicaEngine';
import { VoicedStaffChord, mod12, pcToName } from '../utils/harmonicGeometry';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  NoteNotation,
  formatChordSymbol,
  formatNoteName,
  formatNoteRange,
  formatPitchClass,
  formatShortMusicLabel,
} from '../utils/musicNotation';

function formatActiveHarmonicLabel(raw: string, notation: NoteNotation): string {
  if (!raw || notation === 'anglo') return raw;
  if (raw.startsWith('Nota ')) {
    return `Nota ${formatNoteName(raw.slice(5), notation)}`;
  }
  if (raw.includes(' · ')) {
    return raw
      .split(' · ')
      .map((part) => formatShortMusicLabel(part.trim(), notation))
      .join(' · ');
  }
  return formatShortMusicLabel(raw, notation);
}

interface HarmonicStaffAndInstrumentProps {
  voicedChords: VoicedStaffChord[];
  activeIdx: number;
  activePcs: number[];
  activeRootPc: number;
  activeLabel: string;
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  harmonicaKeyPc: number;
  darkMode: boolean;
  showStaff: boolean;
  onToggleStaff: () => void;
  showInstrument: boolean;
  onToggleInstrument: () => void;
  onSelectStep?: (idx: number) => void;
  onClearHistory?: () => void;
  contextLabel?: string;
}

// Map MIDI pitch to treble-clef diatonic step relative to C4 (step 0 = C4, step 2 = E4 bottom line, step 10 = F5 top line)
const PC_TO_DIATONIC_SHARP: Array<{ step: number; acc: '' | '#' | 'b' }> = [
  { step: 0, acc: '' }, // C
  { step: 0, acc: '#' }, // C#
  { step: 1, acc: '' }, // D
  { step: 2, acc: 'b' }, // Eb
  { step: 2, acc: '' }, // E
  { step: 3, acc: '' }, // F
  { step: 3, acc: '#' }, // F#
  { step: 4, acc: '' }, // G
  { step: 5, acc: 'b' }, // Ab
  { step: 5, acc: '' }, // A
  { step: 6, acc: 'b' }, // Bb
  { step: 6, acc: '' }, // B
];

function midiToStaffStep(midi: number): { step: number; acc: '' | '#' | 'b' } {
  const octave = Math.floor(midi / 12) - 5; // MIDI 60 = C4 -> octave 0
  const pc = mod12(midi);
  const info = PC_TO_DIATONIC_SHARP[pc];
  return { step: octave * 7 + info.step, acc: info.acc };
}

function getIntervalRoleColor(
  pc: number,
  rootPc: number,
  darkMode: boolean
): { fill: string; stroke: string; text: string; deg: string } {
  const diff = mod12(pc - rootPc);
  if (diff === 0) {
    return {
      fill: darkMode ? '#e11d48' : '#be123c',
      stroke: darkMode ? '#fda4af' : '#881337',
      text: '#ffffff',
      deg: 'R',
    };
  }
  if (diff === 3 || diff === 4) {
    return {
      fill: darkMode ? '#0284c7' : '#0369a1',
      stroke: darkMode ? '#7dd3fc' : '#0c4a6e',
      text: '#ffffff',
      deg: diff === 3 ? 'b3' : '3',
    };
  }
  if (diff === 6 || diff === 7 || diff === 8) {
    return {
      fill: darkMode ? '#059669' : '#047857',
      stroke: darkMode ? '#6ee7b7' : '#064e3b',
      text: '#ffffff',
      deg: diff === 6 ? 'b5' : diff === 8 ? '#5' : '5',
    };
  }
  if (diff === 10 || diff === 11) {
    return {
      fill: darkMode ? '#7c3aed' : '#6d28d9',
      stroke: darkMode ? '#c4b5fd' : '#4c1d95',
      text: '#ffffff',
      deg: diff === 10 ? 'b7' : '7',
    };
  }
  return {
    fill: darkMode ? '#4f46e5' : '#4338ca',
    stroke: darkMode ? '#a5b4fc' : '#312e81',
    text: '#ffffff',
    deg: pcToName(pc),
  };
}

export const HarmonicStaffAndInstrument: React.FC<HarmonicStaffAndInstrumentProps> = ({
  voicedChords,
  activeIdx,
  activePcs,
  activeRootPc,
  activeLabel,
  instrument,
  bassStrings,
  tuningId,
  harmonicaKeyPc,
  darkMode,
  showStaff,
  onToggleStaff,
  showInstrument,
  onToggleInstrument,
  onSelectStep,
  onClearHistory,
  contextLabel,
}) => {
  const { notation } = useAppSettings();
  const activePcSet = useMemo(() => new Set(activePcs.map(mod12)), [activePcs]);
  const displayActiveLabel = useMemo(
    () => formatActiveHarmonicLabel(activeLabel, notation),
    [activeLabel, notation]
  );

  const instrumentDisplayName =
    instrument === 'piano'
      ? 'Teclado Piano (2D)'
      : instrument === 'harmonica'
      ? 'Armónica 10c (2D)'
      : instrument === 'bass'
      ? `Diapasón Bajo ${bassStrings}c (2D)`
      : 'Diapasón Guitarra (2D)';

  // Resolve tuning for Guitar/Bass 2D fretboard
  const activeTuning = useMemo(() => {
    const list = getTuningsForInstrument(instrument === 'bass' ? 'bass' : 'guitar', bassStrings);
    return list.find((t) => t.id === tuningId) || list[0];
  }, [instrument, bassStrings, tuningId]);

  // Build harmonica SVG string when harmonica is selected
  const harmonicaSvg = useMemo(() => {
    if (instrument !== 'harmonica' || !showInstrument) return '';
    const tones = Array.from(activePcSet).map((pc) => {
      const role = getIntervalRoleColor(pc, activeRootPc, darkMode);
      return {
        pc,
        deg: role.deg,
        note: formatPitchClass(pc, false, notation),
        isRoot: pc === mod12(activeRootPc),
      };
    });
    return renderHarmonicaDiagramSVG({
      harmonicaKeyPc,
      tones,
      rootPc: activeRootPc,
      highlightIntervals: { third: true, fifth: true, seventh: true },
      darkMode,
      compact: true,
      caption: displayActiveLabel ? `Acorde / Notas activas: ${displayActiveLabel}` : 'Armónica Diatónica',
    });
  }, [instrument, showInstrument, activePcSet, activeRootPc, darkMode, harmonicaKeyPc, displayActiveLabel, notation]);

  // Treble staff geometry
  const staffColW = 78;
  const staffLeft = 64;
  const visibleChords = voicedChords.slice(-14); // Show up to 14 recent chords cleanly
  const indexOffset = Math.max(0, voicedChords.length - visibleChords.length);
  const staffWidth = Math.max(660, staffLeft + Math.max(6, visibleChords.length) * staffColW + 36);
  const staffHeight = 148;
  const lineSpacing = 11;
  // Top line F5 is at y = 46; bottom line E4 is at y = 46 + 4*11 = 90
  // Step 10 = F5 (y=46), Step 2 = E4 (y=90), Step 0 = C4 (y=101)
  const stepToY = (step: number) => 46 + (10 - step) * (lineSpacing / 2);

  // Piano 2D keys (C3..B5 = 36 semitones -> 21 white keys)
  const pianoKeys = useMemo(() => {
    const startMidi = 48; // C3
    const endMidi = 83; // B5
    const whites: Array<{ midi: number; pc: number; x: number; name: string }> = [];
    const blacks: Array<{ midi: number; pc: number; x: number; name: string }> = [];
    const whiteW = 34;
    let wIdx = 0;
    const isBlackPc = (p: number) => p === 1 || p === 3 || p === 6 || p === 8 || p === 10;

    for (let m = startMidi; m <= endMidi; m++) {
      const pc = mod12(m);
      if (!isBlackPc(pc)) {
        whites.push({ midi: m, pc, x: wIdx * whiteW, name: formatPitchClass(pc, false, notation) });
        wIdx++;
      } else {
        blacks.push({ midi: m, pc, x: wIdx * whiteW - whiteW * 0.32, name: formatPitchClass(pc, false, notation) });
      }
    }
    return { whites, blacks, totalW: wIdx * whiteW, whiteW };
  }, [notation]);

  // Fretboard 2D data (15 frets)
  const fretCount = 15;
  const fbStrings = useMemo(() => {
    // High string at top (reverse of low-to-high tuning arrays)
    const names = [...activeTuning.strings].reverse();
    const midis = [...activeTuning.midi].reverse();
    return names.map((name, idx) => ({ name, openMidi: midis[idx] }));
  }, [activeTuning]);

  return (
    <div className="rounded-2xl border border-violet-200/80 dark:border-violet-400/20 bg-white/95 dark:bg-[#100b22]/95 shadow-sm overflow-hidden">
      {/* Control Header */}
      <div className="px-4 py-2.5 border-b border-violet-100 dark:border-violet-400/15 flex flex-wrap items-center justify-between gap-2 bg-violet-50/55 dark:bg-[#171030]/75">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleStaff}
            aria-pressed={showStaff}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              showStaff
                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                : 'bg-white dark:bg-[#1d153b] text-slate-700 dark:text-violet-200 border-violet-200 dark:border-violet-400/25 hover:bg-violet-50 dark:hover:bg-violet-500/20'
            }`}
          >
            {showStaff ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <Music2 className="w-3.5 h-3.5" />
            <span>{showStaff ? 'Ocultar Pentagrama' : 'Mostrar Pentagrama'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleInstrument}
            aria-pressed={showInstrument}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              showInstrument
                ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                : 'bg-white dark:bg-[#1d153b] text-slate-700 dark:text-violet-200 border-violet-200 dark:border-violet-400/25 hover:bg-violet-50 dark:hover:bg-violet-500/20'
            }`}
          >
            {showInstrument ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {instrument === 'piano' ? <Piano className="w-3.5 h-3.5" /> : <Guitar className="w-3.5 h-3.5" />}
            <span>{showInstrument ? `Ocultar ${instrumentDisplayName}` : `Mostrar ${instrumentDisplayName}`}</span>
          </button>

          {onClearHistory && voicedChords.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-violet-200/80 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition cursor-pointer"
              title="Limpiar secuencia del pentagrama"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          {contextLabel && (
            <span className="hidden sm:inline text-slate-500 dark:text-violet-300/65 font-medium">
              {contextLabel}
            </span>
          )}
          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1d153b] border border-violet-200/80 dark:border-violet-400/25 font-mono-tab font-bold text-violet-900 dark:text-violet-100">
            {displayActiveLabel || '—'}
          </span>
          {activePcs.length > 0 && (
            <span className="hidden md:inline font-mono-tab text-[11px] text-slate-500 dark:text-violet-300/75">
              [{Array.from(activePcSet).map((p) => formatPitchClass(p, false, notation)).join(' · ')}]
            </span>
          )}
        </div>
      </div>

      {/* 1. Synchronized Editorial Staff (Voice-Leading + Neo-Riemannian PLR) */}
      {showStaff && (
        <div
          data-testid="synced-harmonic-staff"
          className="px-3 py-3 border-b border-violet-100 dark:border-violet-400/15 overflow-x-auto bg-[#fcfbfe] dark:bg-[#0d091c]"
        >
          <div className="flex items-center justify-between px-1 mb-1 text-[11px] text-slate-500 dark:text-violet-300/65">
            <span>
              Pentagrama sincronizado ·{' '}
              <strong className="text-slate-800 dark:text-slate-100">Voz fija</strong> (nota común) ·{' '}
              <strong className="text-rose-600 dark:text-rose-400">Voz móvil</strong> (conducción) ·{' '}
              <span className="font-mono-tab font-bold text-violet-700 dark:text-violet-300">P / L / R</span> abajo
            </span>
            <span className="font-mono-tab">{voicedChords.length} acordes</span>
          </div>

          <svg
            viewBox={`0 0 ${staffWidth} ${staffHeight}`}
            className="w-full min-w-[620px] h-auto select-none block"
            role="img"
            aria-label="Pentagrama sincronizado con conducción de voces y transformaciones Neo-Riemannianas"
          >
            {/* 5 Staff lines (F5 down to E4) */}
            {[0, 1, 2, 3, 4].map((lineIdx) => {
              const y = 46 + lineIdx * lineSpacing;
              return (
                <line
                  key={lineIdx}
                  x1={16}
                  y1={y}
                  x2={staffWidth - 16}
                  y2={y}
                  stroke={darkMode ? '#473c6e' : '#94a3b8'}
                  strokeWidth="1.15"
                />
              );
            })}

            {/* Treble Clef */}
            <text
              x={22}
              y={88}
              fontSize="60"
              fontFamily="serif"
              fill={darkMode ? '#e2e8f0' : '#1e1b4b'}
            >
              𝄞
            </text>

            {visibleChords.length === 0 ? (
              <text
                x={staffWidth / 2}
                y={72}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill={darkMode ? '#94a3b8' : '#64748b'}
              >
                Haz clic en un acorde o reproduce una progresión para ver las voces aquí
              </text>
            ) : (
              visibleChords.map((vc, localIdx) => {
                const globalIdx = indexOffset + localIdx;
                const x = staffLeft + localIdx * staffColW + staffColW * 0.5;
                const prevX = x - staffColW;
                const isActive = globalIdx === activeIdx;
                const heldSet = new Set(vc.heldMidis);

                // Compute note positions & resolve horizontal collisions for 2nds
                const notePositions = vc.midis.map((midi) => {
                  const { step, acc } = midiToStaffStep(midi);
                  return { midi, step, acc, y: stepToY(step), dx: 0 };
                });
                for (let i = 1; i < notePositions.length; i++) {
                  if (Math.abs(notePositions[i].step - notePositions[i - 1].step) <= 1 && notePositions[i - 1].dx === 0) {
                    notePositions[i].dx = 11;
                  }
                }

                return (
                  <g
                    key={`${globalIdx}-${vc.chord.symbol}`}
                    onClick={() => onSelectStep?.(globalIdx)}
                    style={{ cursor: onSelectStep ? 'pointer' : 'default' }}
                  >
                    {/* Active step column tint */}
                    {isActive && (
                      <rect
                        x={x - staffColW * 0.42}
                        y={8}
                        width={staffColW * 0.84}
                        height={staffHeight - 16}
                        rx={10}
                        fill={darkMode ? 'rgba(139, 92, 246, 0.22)' : 'rgba(124, 58, 237, 0.11)'}
                        stroke={darkMode ? 'rgba(167, 139, 250, 0.5)' : 'rgba(124, 58, 237, 0.35)'}
                        strokeWidth="1.2"
                      />
                    )}

                    {/* Chord symbol above staff */}
                    {(() => {
                      const sym = formatChordSymbol(vc.chord.symbol, notation);
                      return (
                        <text
                          x={x}
                          y={24}
                          textAnchor="middle"
                          fontSize={sym.length >= 6 ? '11' : sym.length >= 4 ? '12.2' : '13.5'}
                          fontWeight="800"
                          fill={isActive ? (darkMode ? '#c4b5fd' : '#6d28d9') : darkMode ? '#f1f5f9' : '#0f172a'}
                        >
                          {sym}
                        </text>
                      );
                    })()}

                    {/* Voice-leading lines from previous chord */}
                    {localIdx > 0 && (
                      <>
                        {vc.heldMidis.map((hm) => {
                          const y = stepToY(midiToStaffStep(hm).step);
                          return (
                            <line
                              key={`held-${hm}`}
                              x1={prevX + 9}
                              y1={y}
                              x2={x - 9}
                              y2={y}
                              stroke={darkMode ? '#94a3b8' : '#475569'}
                              strokeWidth="1.2"
                              strokeDasharray="3 3"
                              opacity="0.7"
                            />
                          );
                        })}
                        {vc.movingPairs.map((pair, pIdx) => {
                          const y1 = stepToY(midiToStaffStep(pair.fromMidi).step);
                          const y2 = stepToY(midiToStaffStep(pair.toMidi).step);
                          return (
                            <line
                              key={`move-${pIdx}`}
                              x1={prevX + 9}
                              y1={y1}
                              x2={x - 9}
                              y2={y2}
                              stroke={darkMode ? '#fb7185' : '#e11d48'}
                              strokeWidth="1.75"
                              opacity="0.85"
                            />
                          );
                        })}
                      </>
                    )}

                    {/* Neo-Riemannian PLR transformation label underneath transition */}
                    {localIdx > 0 && vc.plrLabel && (
                      <text
                        x={(prevX + x) / 2}
                        y={134}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="800"
                        fontFamily="'JetBrains Mono', monospace"
                        fill={darkMode ? '#c4b5fd' : '#6d28d9'}
                      >
                        {vc.plrLabel}
                      </text>
                    )}

                    {/* Noteheads + ledger lines + accidentals */}
                    {notePositions.map((np) => {
                      const isHeld = localIdx === 0 || heldSet.has(np.midi);
                      const noteFill = isHeld
                        ? darkMode
                          ? '#e2e8f0'
                          : '#1e1b4b'
                        : darkMode
                        ? '#fb7185'
                        : '#e11d48';
                      const nx = x + np.dx;
                      const ledgers: number[] = [];
                      // Below E4 (step 2): C4 = step 0, A3 = step -2
                      for (let s = 0; s >= np.step; s -= 2) ledgers.push(stepToY(s));
                      // Above F5 (step 10): A5 = step 12, C6 = step 14
                      for (let s = 12; s <= np.step; s += 2) ledgers.push(stepToY(s));

                      return (
                        <g key={np.midi}>
                          {ledgers.map((ly) => (
                            <line
                              key={ly}
                              x1={nx - 10}
                              y1={ly}
                              x2={nx + 10}
                              y2={ly}
                              stroke={darkMode ? '#64748b' : '#475569'}
                              strokeWidth="1.2"
                            />
                          ))}
                          {np.acc && (
                            <text
                              x={nx - 13}
                              y={np.y + 4}
                              textAnchor="end"
                              fontSize="12"
                              fontWeight="800"
                              fill={noteFill}
                            >
                              {np.acc === '#' ? '♯' : '♭'}
                            </text>
                          )}
                          <ellipse
                            cx={nx}
                            cy={np.y}
                            rx="5.8"
                            ry="4.3"
                            transform={`rotate(-18 ${nx} ${np.y})`}
                            fill={noteFill}
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })
            )}
          </svg>
        </div>
      )}

      {/* 2. Synchronized 2D Instrument Visualizer (Guitar / Bass / Piano / Harmonica) */}
      {showInstrument && (
        <div
          data-testid="synced-instrument-2d"
          className="px-3 py-3 overflow-x-auto bg-white dark:bg-[#110c24]"
        >
          {instrument === 'harmonica' ? (
            <div
              onClick={(e) => {
                const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
                if (target) {
                  const m = Number(target.getAttribute('data-midi'));
                  if (Number.isFinite(m)) playMidiNote(m, 'harmonica', 0, 0.9);
                }
              }}
              dangerouslySetInnerHTML={{ __html: harmonicaSvg }}
            />
          ) : instrument === 'piano' ? (
            <div className="min-w-[660px]">
              <div className="flex items-center justify-between px-1 mb-1.5 text-[11px] text-slate-500 dark:text-violet-300/65">
                <span>Teclado 2D sincronizado ({formatNoteRange('C3–B5', notation)}) · Haz clic en cualquier tecla para escucharla</span>
                <span className="flex items-center gap-2 font-mono-tab">
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />R</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />3.ª</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />5.ª</span>
                </span>
              </div>
              <svg
                viewBox={`0 0 ${pianoKeys.totalW} 118`}
                className="w-full h-auto block select-none rounded-xl overflow-hidden border border-violet-200/80 dark:border-violet-400/25"
                role="img"
                aria-label="Teclado de piano 2D sincronizado"
              >
                {/* White keys */}
                {pianoKeys.whites.map((k) => {
                  const isActive = activePcSet.has(k.pc);
                  const col = getIntervalRoleColor(k.pc, activeRootPc, darkMode);
                  const wkFs = k.name.length >= 4 ? '7.2' : k.name.length === 3 ? '8' : '9.5';
                  return (
                    <g
                      key={k.midi}
                      onClick={() => playMidiNote(k.midi, 'piano', 0, 0.95)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={k.x}
                        y={0}
                        width={pianoKeys.whiteW}
                        height={118}
                        fill={isActive ? (darkMode ? '#2e1d5c' : '#ede9fe') : darkMode ? '#1b1530' : '#ffffff'}
                        stroke={darkMode ? '#3b2e66' : '#cbd5e1'}
                        strokeWidth="1"
                      />
                      {isActive && (
                        <>
                          <circle cx={k.x + pianoKeys.whiteW / 2} cy={92} r={11.5} fill={col.fill} stroke={col.stroke} strokeWidth="1.5" />
                          <text
                            x={k.x + pianoKeys.whiteW / 2}
                            y={92.5}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={wkFs}
                            fontWeight="800"
                            fill={col.text}
                          >
                            {k.name}
                          </text>
                        </>
                      )}
                      {!isActive && k.pc === 0 && (
                        <text
                          x={k.x + pianoKeys.whiteW / 2}
                          y={108}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill={darkMode ? '#64748b' : '#94a3b8'}
                        >
                          {formatNoteName('C', notation)}{Math.floor(k.midi / 12) - 1}
                        </text>
                      )}
                    </g>
                  );
                })}
                {/* Black keys */}
                {pianoKeys.blacks.map((k) => {
                  const isActive = activePcSet.has(k.pc);
                  const col = getIntervalRoleColor(k.pc, activeRootPc, darkMode);
                  const bw = pianoKeys.whiteW * 0.64;
                  const bkFs = k.name.length >= 4 ? '6.2' : k.name.length === 3 ? '7' : '8.5';
                  return (
                    <g
                      key={k.midi}
                      onClick={() => playMidiNote(k.midi, 'piano', 0, 0.95)}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={k.x}
                        y={0}
                        width={bw}
                        height={72}
                        rx={3}
                        fill={isActive ? col.fill : darkMode ? '#090612' : '#1e1b2e'}
                        stroke={isActive ? col.stroke : '#0f172a'}
                        strokeWidth="1.2"
                      />
                      {isActive && (
                        <text
                          x={k.x + bw / 2}
                          y={56}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={bkFs}
                          fontWeight="800"
                          fill="#ffffff"
                        >
                          {k.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            /* 2D Guitar / Bass Fretboard */
            <div className="min-w-[680px]">
              <div className="flex items-center justify-between px-1 mb-1.5 text-[11px] text-slate-500 dark:text-violet-300/65">
                <span>
                  {instrumentDisplayName} · Afinación: <strong>{activeTuning.name}</strong> · Haz clic en cualquier nota para escucharla
                </span>
                <span className="flex items-center gap-2 font-mono-tab">
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />R</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />3.ª</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />5.ª</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />7.ª</span>
                </span>
              </div>

              {(() => {
                const leftPad = notation === 'solfege' ? 48 : 42;
                const nutX = notation === 'solfege' ? 76 : 68;
                const fretW = 54;
                const strGap = 24;
                const topPad = 20;
                const totalW = nutX + fretCount * fretW + 18;
                const totalH = topPad + (fbStrings.length - 1) * strGap + 30;
                const markerFrets = [3, 5, 7, 9, 12, 15];

                return (
                  <svg
                    viewBox={`0 0 ${totalW} ${totalH}`}
                    className="w-full h-auto block select-none rounded-xl border border-violet-200/80 dark:border-violet-400/20"
                    role="img"
                    aria-label={`${instrumentDisplayName} sincronizado`}
                  >
                    {/* Wood / Obsidian fretboard backdrop */}
                    <rect
                      x={0}
                      y={0}
                      width={totalW}
                      height={totalH}
                      fill={darkMode ? '#140e29' : '#faf8ff'}
                    />
                    <rect
                      x={nutX}
                      y={topPad - 8}
                      width={fretCount * fretW}
                      height={(fbStrings.length - 1) * strGap + 16}
                      rx={4}
                      fill={darkMode ? '#1b1433' : '#f1ecf9'}
                    />

                    {/* Nut */}
                    <line
                      x1={nutX}
                      y1={topPad - 8}
                      x2={nutX}
                      y2={topPad + (fbStrings.length - 1) * strGap + 8}
                      stroke={darkMode ? '#cbd5e1' : '#334155'}
                      strokeWidth="4"
                    />

                    {/* Fret wires & numbers */}
                    {Array.from({ length: fretCount }, (_, i) => i + 1).map((f) => {
                      const fx = nutX + f * fretW;
                      const isMarker = markerFrets.includes(f);
                      return (
                        <g key={f}>
                          <line
                            x1={fx}
                            y1={topPad - 8}
                            x2={fx}
                            y2={topPad + (fbStrings.length - 1) * strGap + 8}
                            stroke={darkMode ? '#43386b' : '#cbd5e1'}
                            strokeWidth="1.2"
                          />
                          {isMarker && (
                            <circle
                              cx={fx - fretW / 2}
                              cy={topPad + ((fbStrings.length - 1) * strGap) / 2}
                              r={f === 12 ? 4.5 : 3.5}
                              fill={darkMode ? '#3b2f63' : '#d8d0ec'}
                            />
                          )}
                          <text
                            x={fx - fretW / 2}
                            y={totalH - 7}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight={isMarker ? '800' : '600'}
                            fontFamily="'JetBrains Mono', monospace"
                            fill={isMarker ? (darkMode ? '#c4b5fd' : '#6d28d9') : darkMode ? '#64748b' : '#94a3b8'}
                          >
                            {f}
                          </text>
                        </g>
                      );
                    })}

                    {/* Strings & Active Notes */}
                    {fbStrings.map((str, sIdx) => {
                      const y = topPad + sIdx * strGap;
                      const thickness = 1.1 + sIdx * 0.34;
                      const strDisp = formatNoteName(str.name, notation);
                      return (
                        <g key={`${str.name}-${sIdx}`}>
                          <text
                            x={leftPad - 10}
                            y={y + 4}
                            textAnchor="end"
                            fontSize={strDisp.length >= 3 ? '9.5' : '11'}
                            fontWeight="800"
                            fontFamily="'JetBrains Mono', monospace"
                            fill={darkMode ? '#a5b4fc' : '#475569'}
                          >
                            {strDisp}
                          </text>
                          <line
                            x1={nutX}
                            y1={y}
                            x2={nutX + fretCount * fretW}
                            y2={y}
                            stroke={darkMode ? '#6b5ca5' : '#94a3b8'}
                            strokeWidth={thickness}
                          />

                          {Array.from({ length: fretCount + 1 }, (_, fret) => {
                            const midi = str.openMidi + fret;
                            const pc = mod12(midi);
                            if (!activePcSet.has(pc)) return null;
                            const cx = fret === 0 ? nutX - 14 : nutX + (fret - 0.5) * fretW;
                            const col = getIntervalRoleColor(pc, activeRootPc, darkMode);
                            const dotLabel = formatPitchClass(pc, false, notation);
                            const dotFs = dotLabel.length >= 4 ? '6.6' : dotLabel.length === 3 ? '7.4' : '8.8';
                            return (
                              <g
                                key={fret}
                                onClick={() => playMidiNote(midi, instrument === 'bass' ? 'bass' : 'guitar', 0, 0.9)}
                                style={{ cursor: 'pointer' }}
                              >
                                <circle
                                  cx={cx}
                                  cy={y}
                                  r={9.8}
                                  fill={col.fill}
                                  stroke={col.stroke}
                                  strokeWidth="1.6"
                                />
                                <text
                                  x={cx}
                                  y={y + 0.5}
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fontSize={dotFs}
                                  fontWeight="800"
                                  fill={col.text}
                                >
                                  {dotLabel}
                                </text>
                              </g>
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
