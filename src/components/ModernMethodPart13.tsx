import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Music,
  Play,
  Search,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  BassStringCount,
  FretNote,
  HighlightIntervals,
  InstrumentType,
  LATARSKI_KEYS,
  buildChordVoicing,
  buildPianoInversionNotes,
  buildTransposedTones,
  formatStepStructure,
  getEngineSnapshot,
  renderPianoKeyboardSVG,
  toRoman,
} from '../engine/workbookEngine';
import {
  TabPlaybackEvent,
  getActiveTabScope,
  playChordStrum,
  playMidiNote,
  playScaleSequence,
  startTabPlayback,
  stopTabPlayback,
} from '../engine/audioSynth';
import { STUMP_SCALES, transposeChordText } from '../data/joeStumpTypes';
import { buildLeavittChordDiagramNotes } from '../data/fretboardExtendedSources';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatNoteName } from '../utils/musicNotation';
import {
  LeavittChordDiagram,
  LeavittFingeringTypeSpec,
  LeavittRhythmExercise,
  ModernMethodChapter,
} from '../data/modernMethodTypes';
import {
  LEAVITT_FIVE_FINGERING_TYPES,
  MODERN_METHOD_VOL1_META,
  MODERN_METHOD_VOL1_SECTION1_CHAPTERS,
} from '../data/modernMethodVol1DataA';
import { MODERN_METHOD_VOL1_SECTION2_CHAPTERS } from '../data/modernMethodVol1DataB';
import {
  MODERN_METHOD_VOL2_META,
  MODERN_METHOD_VOL2_SECTION1_CHAPTERS,
} from '../data/modernMethodVol2DataA';
import { MODERN_METHOD_VOL2_SECTION2_CHAPTERS } from '../data/modernMethodVol2DataB';
import {
  MODERN_METHOD_VOL3_META,
  MODERN_METHOD_VOL3_SECTION1_CHAPTERS,
} from '../data/modernMethodVol3DataA';
import { MODERN_METHOD_VOL3_SECTION2_CHAPTERS } from '../data/modernMethodVol3DataB';
import { MODERN_METHOD_EXTRA_FIGURES } from '../data/modernMethodExpansion';
import { renderHarmonicaDiagramSVG } from '../engine/harmonicaEngine';
import { NotationDisplayMode, SongsterrFigureCard } from './SongsterrFigureCard';

const BASE_MODERN_METHOD_CHAPTERS: ModernMethodChapter[] = [
  ...MODERN_METHOD_VOL1_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL1_SECTION2_CHAPTERS,
  ...MODERN_METHOD_VOL2_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL2_SECTION2_CHAPTERS,
  ...MODERN_METHOD_VOL3_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL3_SECTION2_CHAPTERS,
];

export const ALL_MODERN_METHOD_CHAPTERS: ModernMethodChapter[] = BASE_MODERN_METHOD_CHAPTERS.map(
  (ch) => {
    const extras = MODERN_METHOD_EXTRA_FIGURES[ch.id];
    if (!extras || extras.length === 0) return ch;
    return {
      ...ch,
      figures: [...ch.figures, ...extras],
    };
  }
);

const STD_GUITAR_LOW_TO_HIGH = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4
const STD_GUITAR_HIGH_TO_LOW = [64, 59, 55, 50, 45, 40]; // 0=1st(e4) .. 5=6th(E2)

const PC_BY_NOTE: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

/**
 * Resolve playable MIDI voicing for any chord symbol in Leavitt rhythm exercises
 */
function chordSymbolToMidis(symbol: string, instrument: InstrumentType): number[] {
  const cleaned = symbol.trim();
  const slashParts = cleaned.split('/');
  const upperSym = slashParts[0];
  const bassSym = slashParts.length > 1 && /^[A-G](?:#|b)?$/.test(slashParts[1].trim()) ? slashParts[1].trim() : null;

  const m = upperSym.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!m) return [48, 52, 55];
  const rootPc = PC_BY_NOTE[m[1]] ?? 0;
  const q = m[2].toLowerCase();

  let intervals: number[];
  if (q.includes('°') || q.includes('dim')) {
    intervals = [0, 3, 6, 9];
  } else if (q.includes('m7(b5)') || q.includes('m7b5') || q.includes('m7-5')) {
    intervals = [0, 3, 6, 10];
  } else if (q.includes('mb5')) {
    intervals = [0, 3, 6];
  } else if (q.includes('m(maj7)') || q.includes('m(♮7)')) {
    intervals = [0, 3, 7, 11];
  } else if (q.includes('m9')) {
    intervals = [0, 3, 7, 10, 14];
  } else if (q.includes('m7')) {
    intervals = [0, 3, 7, 10];
  } else if (q.includes('m6')) {
    intervals = [0, 3, 7, 9];
  } else if (/^m(?![a-z])/.test(q) || q.startsWith('min')) {
    intervals = [0, 3, 7];
  } else if (q.includes('maj9')) {
    intervals = [0, 4, 7, 11, 14];
  } else if (q.includes('maj7') || q.includes('ma7')) {
    intervals = [0, 4, 7, 11];
  } else if (q.includes('6/9')) {
    intervals = [0, 4, 7, 9, 14];
  } else if (q.includes('6')) {
    intervals = [0, 4, 7, 9];
  } else if (q.includes('sus')) {
    intervals = q.includes('7') || q.includes('9') ? [0, 5, 7, 10] : [0, 5, 7];
  } else if (q.includes('7(+5)') || q.includes('7+5') || q.includes('9(+5)') || q.includes('9+5')) {
    intervals = [0, 4, 8, 10];
  } else if (q.includes('7(b5)') || q.includes('7b5')) {
    intervals = [0, 4, 6, 10];
  } else if (q.includes('7(b9)') || q.includes('7b9')) {
    intervals = [0, 4, 7, 10, 13];
  } else if (q.includes('7(#9)') || q.includes('7#9') || q.includes('7(+9)')) {
    intervals = [0, 4, 7, 10, 15];
  } else if (q.includes('+add9')) {
    intervals = [0, 4, 8, 14];
  } else if (q.includes('+') || q.includes('aug')) {
    intervals = [0, 4, 8];
  } else if (q.includes('13')) {
    intervals = [0, 4, 10, 14, 21];
  } else if (q.includes('9')) {
    intervals = [0, 4, 7, 10, 14];
  } else if (q.includes('7')) {
    intervals = [0, 4, 7, 10];
  } else {
    intervals = [0, 4, 7];
  }

  const baseOct = instrument === 'bass' ? 36 : 48;
  const rootMidi = baseOct + rootPc;
  const notes = intervals.map((semi) => rootMidi + semi);
  if (bassSym && PC_BY_NOTE[bassSym] !== undefined) {
    const bassMidi = baseOct - 12 + PC_BY_NOTE[bassSym];
    return [bassMidi, ...notes];
  }
  return notes;
}

function getDiagramMidis(
  diagram: LeavittChordDiagram,
  semiShift: number,
  instrument: InstrumentType
): number[] {
  const shift = diagram.movable ? semiShift : 0;
  const raw: number[] = [];
  diagram.frets.forEach((f, sIdx) => {
    if (f >= 0) {
      let midi = STD_GUITAR_LOW_TO_HIGH[sIdx] + f + shift;
      if (instrument === 'bass') midi -= 12;
      raw.push(midi);
    }
  });
  return raw;
}

/* ============================================================================
   UNIFIED WORKBOOK DIAGRAM THEME & INTERVAL HIGHLIGHTING (3.ª / 5.ª / 7.ª)
   Matches workbookEngine.js getSvgTheme() & getNotePillColors() pixel-for-pixel
   ============================================================================ */
function getWorkbookDiagramTheme(darkMode: boolean) {
  if (darkMode) {
    return {
      nut: '#f8fafc',
      fretLine: '#334155',
      stringLine: '#64748b',
      inkStrong: '#ffffff',
      muted: '#94a3b8',
      mutedX: '#f87171',
      accent: '#f59e0b',
      pillBg: '#0f172a',
      pillStroke: '#94a3b8',
      pillText: '#f8fafc',
      rootFill: '#dc2626',
      rootStroke: '#fca5a5',
      hlWinFill: '#f59e0b',
      hlWinOpacity: 0.14,
      hlWinStroke: '#f59e0b',
    };
  }
  return {
    nut: '#0f172a',
    fretLine: '#94a3b8',
    stringLine: '#64748b',
    inkStrong: '#020617',
    muted: '#64748b',
    mutedX: '#dc2626',
    accent: '#b45309',
    pillBg: '#ffffff',
    pillStroke: '#334155',
    pillText: '#0f172a',
    rootFill: '#dc2626',
    rootStroke: '#991b1b',
    hlWinFill: '#fef3c7',
    hlWinOpacity: 0.65,
    hlWinStroke: '#d97706',
  };
}

function getIntervalCategory(deg: string): 'root' | 'third' | 'fifth' | 'seventh' | 'other' {
  const d = String(deg || '').trim();
  if (d === '1' || d === 'T') return 'root';
  if (d === '3' || d === 'b3' || d === '#2') return 'third';
  if (d === '5' || d === 'b5' || d === '#5') return 'fifth';
  if (d === '7' || d === 'b7' || d === 'bb7' || d === 'maj7') return 'seventh';
  return 'other';
}

function resolveNotePillColors(
  deg: string,
  isRoot: boolean,
  highlightIntervals: HighlightIntervals,
  darkMode: boolean
): { fill: string; stroke: string; textFill: string } {
  const th = getWorkbookDiagramTheme(darkMode);
  if (isRoot) {
    return { fill: th.rootFill, stroke: th.rootStroke, textFill: '#ffffff' };
  }
  const cat = getIntervalCategory(deg);
  if (cat === 'third' && highlightIntervals.third) {
    return { fill: '#2563eb', stroke: '#1d4ed8', textFill: '#ffffff' };
  }
  if (cat === 'fifth' && highlightIntervals.fifth) {
    return { fill: '#059669', stroke: '#047857', textFill: '#ffffff' };
  }
  if (cat === 'seventh' && highlightIntervals.seventh) {
    return { fill: '#7c3aed', stroke: '#6d28d9', textFill: '#ffffff' };
  }
  return { fill: th.pillBg, stroke: th.pillStroke, textFill: th.pillText };
}

interface WorkbookNoteCircleProps {
  cx: number;
  cy: number;
  r: number;
  deg: string;
  note: string;
  colors: { fill: string; stroke: string; textFill: string };
  strokeW?: number;
  dashed?: boolean;
  onClick?: (e: React.MouseEvent<SVGGElement>) => void;
}

const WorkbookNoteCircle: React.FC<WorkbookNoteCircleProps> = ({
  cx,
  cy,
  r,
  deg,
  note,
  colors,
  strokeW = 1.75,
  dashed = false,
  onClick,
}) => {
  const { notation } = useAppSettings();
  const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  const degStr = String(deg || '');
  const noteStr = formatNoteName(String(note || ''), notation);
  const degFs = degStr.length >= 3 ? r * 0.52 : r * 0.62;
  const noteFs =
    noteStr.length >= 4 ? r * 0.42 : noteStr.length >= 3 ? r * 0.48 : noteStr.length >= 2 ? r * 0.54 : r * 0.6;

  return (
    <g
      onClick={onClick}
      className="fb-note-hit cursor-pointer"
      style={{ cursor: 'pointer' }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={strokeW}
        strokeDasharray={dashed ? '3.4 2.2' : undefined}
      />
      <text
        x={cx}
        y={Number((cy - r * 0.34).toFixed(2))}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={uiFont}
        fontSize={degFs.toFixed(1)}
        fontWeight="800"
        fill={colors.textFill}
      >
        {degStr}
      </text>
      <text
        x={cx}
        y={Number((cy + r * 0.36).toFixed(2))}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={uiFont}
        fontSize={noteFs.toFixed(1)}
        fontWeight="700"
        fill={colors.textFill}
      >
        {noteStr}
      </text>
    </g>
  );
};

/* ============================================================================
   INTERACTIVE LEAVITT CHORD DIAGRAM CARD (UNIFIED WITH PARTE III STYLE)
   ============================================================================ */
interface LeavittChordBoxProps {
  diagram: LeavittChordDiagram;
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  darkMode: boolean;
  highlightIntervals: HighlightIntervals;
  transposeToGlobal: boolean;
  keyPc: number;
  preferFlats: boolean;
  onOpenInExplorer?: (chordId: string, targetKeyPc?: number) => void;
}

const LeavittChordBox: React.FC<LeavittChordBoxProps> = ({
  diagram,
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  darkMode,
  highlightIntervals,
  transposeToGlobal,
  keyPc,
  preferFlats,
  onOpenInExplorer,
}) => {
  const { notation } = useAppSettings();
  const [justPlayed, setJustPlayed] = useState(false);

  const built = useMemo(
    () =>
      buildLeavittChordDiagramNotes(
        diagram,
        keyPc,
        preferFlats,
        transposeToGlobal
      ),
    [diagram, keyPc, preferFlats, transposeToGlobal]
  );

  // Sync active tuning strings from workbookEngine snapshot
  const tuningSnap = useMemo(() => {
    const snap = getEngineSnapshot();
    return {
      stringNames: snap.STRING_NAMES.length ? snap.STRING_NAMES : ['E', 'A', 'D', 'G', 'B', 'e'],
      stringOpenMidi: snap.STRING_OPEN_MIDI.length
        ? snap.STRING_OPEN_MIDI
        : STD_GUITAR_LOW_TO_HIGH,
    };
  }, [instrument, bassStrings, tuningId]);

  const isPiano = instrument === 'piano';
  const isHarmonica = instrument === 'harmonica';
  const isBass = instrument === 'bass';

  // Adapt notes/muted strings/barres to active instrument & tuning
  const resolvedVoicing = useMemo(() => {
    const { stringOpenMidi } = tuningSnap;
    const nStr = stringOpenMidi.length;

    if (isPiano || isHarmonica) {
      const pianoNotes = buildPianoInversionNotes(built.tones, built.displayRootPc, 0, 48, 'closed');
      return {
        notesList: [] as FretNote[],
        mutedStrings: [] as number[],
        startFret: 1,
        endFret: 5,
        barreFret: null as number | null,
        barreStrings: [] as number[],
        pianoNotes,
        playMidis: pianoNotes.map((n) => n.midi),
        showFingers: false,
      };
    }

    if (isBass) {
      const bassV = buildChordVoicing(built.tones, 1, 5, built.displayRootPc);
      const nonZero = bassV.notesList.filter((n) => n.fret > 0).map((n) => n.fret);
      const minNZ = nonZero.length ? Math.min(...nonZero) : 1;
      const maxNZ = nonZero.length ? Math.max(...nonZero) : 4;
      const sf = minNZ <= 2 && maxNZ <= 5 ? 1 : Math.max(1, minNZ);
      const ef = Math.max(sf + 3, maxNZ);
      return {
        notesList: bassV.notesList,
        mutedStrings: bassV.mutedStrings,
        startFret: sf,
        endFret: ef,
        barreFret: null as number | null,
        barreStrings: [] as number[],
        pianoNotes: [],
        playMidis: bassV.notesList.map((n) => n.midi),
        showFingers: false,
      };
    }

    // Guitar: check if standard tuning or alternate tuning
    const isStdGuitar =
      nStr === 6 &&
      STD_GUITAR_LOW_TO_HIGH.every((m, idx) => stringOpenMidi[idx] === m);

    let notesList: FretNote[] = built.exactNotes;
    let mutedStrings: number[] = built.mutedStrings;
    let barreFret = built.barreFret;
    let barreStrings = built.barreStrings;
    let showFingers = true;

    if (!isStdGuitar) {
      showFingers = false;
      barreFret = null;
      barreStrings = [];
      const adapted: FretNote[] = [];
      const adaptedMuted: number[] = [];
      for (let s = 0; s < nStr; s++) {
        const origNote = built.exactNotes.find((n) => n.string === s);
        if (!origNote) {
          adaptedMuted.push(s);
          continue;
        }
        const f = origNote.midi - stringOpenMidi[s];
        if (f >= 0 && f <= 22) {
          adapted.push({ ...origNote, fret: f });
        } else {
          adaptedMuted.push(s);
        }
      }
      const nz = adapted.filter((n) => n.fret > 0).map((n) => n.fret);
      const span = nz.length >= 2 ? Math.max(...nz) - Math.min(...nz) : 0;
      if (adapted.length >= Math.min(3, built.exactNotes.length) && span <= 5) {
        notesList = adapted;
        mutedStrings = adaptedMuted;
      } else {
        const fallback = buildChordVoicing(built.tones, 1, 5, built.displayRootPc);
        notesList = fallback.notesList;
        mutedStrings = fallback.mutedStrings;
      }
    }

    const nonZeroFrets = notesList.filter((n) => n.fret > 0).map((n) => n.fret);
    const minNZ = nonZeroFrets.length ? Math.min(...nonZeroFrets) : 1;
    const maxNZ = nonZeroFrets.length ? Math.max(...nonZeroFrets) : 4;
    const hasOpen = notesList.some((n) => n.fret === 0);

    let sf: number;
    let ef: number;
    if (hasOpen || (!diagram.movable && minNZ <= 4 && maxNZ <= 5)) {
      sf = 1;
      ef = Math.max(5, maxNZ);
    } else if (!built.isTransposed && diagram.baseFret && diagram.baseFret <= minNZ) {
      sf = Math.max(1, diagram.baseFret);
      ef = Math.max(sf + 3, maxNZ);
    } else {
      sf = Math.max(1, minNZ);
      ef = Math.max(sf + 3, maxNZ);
    }

    return {
      notesList,
      mutedStrings,
      startFret: sf,
      endFret: ef,
      barreFret,
      barreStrings,
      pianoNotes: [],
      playMidis: notesList.map((n) => n.midi),
      showFingers,
    };
  }, [built, tuningSnap, isPiano, isHarmonica, isBass, diagram.movable, diagram.baseFret]);

  const displayName = useMemo(() => {
    const raw =
      !built.isTransposed || built.delta === 0
        ? diagram.name
        : transposeChordText(diagram.name, ((built.delta % 12) + 12) % 12, preferFlats);
    return formatChordSymbol(raw, notation);
  }, [diagram.name, built.isTransposed, built.delta, preferFlats, notation]);

  const posText = useMemo(() => {
    if (built.isTransposed) return `Pos. ${toRoman(Math.max(1, resolvedVoicing.startFret))}`;
    if (diagram.positionLabel) return `Pos. ${diagram.positionLabel}`;
    return null;
  }, [built.isTransposed, resolvedVoicing.startFret, diagram.positionLabel]);

  const formulaStr = useMemo(
    () => built.tones.map((t) => `${t.deg}·${formatNoteName(t.note, notation)}`).join(' · '),
    [built.tones, notation]
  );

  const stepStr = useMemo(
    () => formatStepStructure(built.tones, false),
    [built.tones]
  );

  const pianoSvgHtml = useMemo(() => {
    if (!isPiano) return '';
    return renderPianoKeyboardSVG({
      startMidi: 48,
      endMidi: 48 + pianoOctaves * 12,
      activeNotes: resolvedVoicing.pianoNotes,
    });
  }, [isPiano, pianoOctaves, resolvedVoicing.pianoNotes, darkMode, highlightIntervals, notation]);

  const harmonicaSvgHtml = useMemo(() => {
    if (!isHarmonica) return '';
    return renderHarmonicaDiagramSVG({
      harmonicaKeyPc,
      tones: built.tones,
      rootPc: built.displayRootPc,
      width: 520,
      height: 146,
      darkMode,
    });
  }, [isHarmonica, harmonicaKeyPc, built.tones, built.displayRootPc, darkMode, notation]);

  const handlePlay = useCallback(() => {
    const midis = resolvedVoicing.playMidis.length
      ? resolvedVoicing.playMidis
      : getDiagramMidis(diagram, built.delta, instrument);
    playChordStrum(midis, instrument, 0);
    setJustPlayed(true);
    window.setTimeout(() => setJustPlayed(false), 500);
  }, [resolvedVoicing.playMidis, diagram, built.delta, instrument]);

  // Exact renderChordBoxSVG geometry from workbookEngine.js
  const th = getWorkbookDiagramTheme(darkMode);
  const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
  const nStr = tuningSnap.stringOpenMidi.length;
  const safeStart = Math.max(1, resolvedVoicing.startFret);
  const safeEnd = Math.max(safeStart + 3, resolvedVoicing.endFret);
  const fretCount = safeEnd - safeStart + 1;
  const hasOpenNotes = safeStart === 1 && resolvedVoicing.notesList.some((n) => n.fret === 0);
  const hasFingers =
    resolvedVoicing.showFingers &&
    diagram.fingers.some((f) => f && f !== 'X' && f !== '0');

  const stringGap = nStr <= 4 ? 46 : nStr === 5 ? 42 : 39;
  const fretHeight = 50;
  const marginLeft = 54;
  const marginRight = 24;
  const marginTop = hasOpenNotes ? 58 : 38;
  const marginBottom = hasFingers ? 24 : 18;

  const neckW = Math.max(1, nStr - 1) * stringGap;
  const neckH = fretCount * fretHeight;
  const width = marginLeft + neckW + marginRight;
  const height = marginTop + neckH + marginBottom;
  const mutedSet = new Set(resolvedVoicing.mutedStrings);
  const optionalSet = new Set(diagram.optionalStrings || []);

  const validBarreStrings = (resolvedVoicing.barreStrings || []).filter(
    (s) => s >= 0 && s < nStr
  );
  const showBarre =
    resolvedVoicing.barreFret !== null &&
    resolvedVoicing.barreFret >= safeStart &&
    resolvedVoicing.barreFret <= safeEnd &&
    validBarreStrings.length >= 2;

  return (
    <div
      className={`diagram-box rounded-xl transition-colors ${
        justPlayed ? 'bg-amber-50/50 dark:bg-amber-950/25' : ''
      }`}
    >
      {/* Chord Name + Origin/Position Tag (matching Parte III header) */}
      <div className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
        {displayName}{' '}
        <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
          ({diagram.movable ? 'Móvil' : 'Abierta'}
          {posText ? ` · ${posText}` : ''})
        </span>
      </div>

      {/* Formula & Step Distances (matching Parte III) */}
      {formulaStr && (
        <div className="text-[11px] font-mono-tab text-amber-800 dark:text-amber-400 mt-0.5">
          {formulaStr}
        </div>
      )}
      {stepStr && (
        <div className="text-[10px] font-mono-tab text-slate-500 dark:text-slate-400 mb-1">
          Dist.: {stepStr}
        </div>
      )}

      {/* Visual Diagram: Exact Workbook Harmonica, Piano Keyboard OR Vertical Chord Box SVG */}
      {isHarmonica ? (
        <div
          className="harmonica-wrap w-full"
          onClick={(e) => {
            const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
            if (!target) return;
            const midi = parseInt(target.getAttribute('data-midi') || '', 10);
            if (!Number.isNaN(midi)) {
              e.stopPropagation();
              playMidiNote(midi, 'harmonica', 0, 0.85);
            }
          }}
          dangerouslySetInnerHTML={{ __html: harmonicaSvgHtml }}
        />
      ) : isPiano ? (
        <div
          className="piano-wrap w-full"
          onClick={(e) => {
            const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
            if (!target) return;
            const midi = parseInt(target.getAttribute('data-midi') || '', 10);
            if (!Number.isNaN(midi)) {
              e.stopPropagation();
              playMidiNote(midi, 'piano', 0, 0.85);
            }
          }}
          dangerouslySetInnerHTML={{ __html: pianoSvgHtml }}
        />
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`Diagrama de acorde ${displayName}`}
          className="select-none"
        >
          {/* String names + red X for muted strings */}
          {Array.from({ length: nStr }).map((_, s) => {
            const x = marginLeft + s * stringGap;
            return (
              <g key={`hdr-${s}`}>
                <text
                  x={x}
                  y={13}
                  textAnchor="middle"
                  fontFamily={serifFont}
                  fontSize={notation === 'solfege' ? '11.5' : '13.5'}
                  fontWeight="800"
                  fill={th.inkStrong}
                >
                  {formatNoteName(tuningSnap.stringNames[s] || '', notation)}
                </text>
                {mutedSet.has(s) && (
                  <text
                    x={x}
                    y={hasOpenNotes ? 38 : 31}
                    textAnchor="middle"
                    fontFamily={serifFont}
                    fontSize="15"
                    fontWeight="800"
                    fill={th.mutedX}
                  >
                    X
                  </text>
                )}
              </g>
            );
          })}

          {/* Open fret 0 label */}
          {hasOpenNotes && (
            <text
              x={marginLeft - 34}
              y={35}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={serifFont}
              fontSize="13"
              fontWeight="700"
              fill={th.muted}
            >
              0
            </text>
          )}

          {/* Top Nut / Position Bar */}
          <line
            x1={marginLeft - 1}
            y1={marginTop}
            x2={marginLeft + neckW + 1}
            y2={marginTop}
            stroke={th.nut}
            strokeWidth={safeStart <= 1 ? 5 : 3}
            strokeLinecap="square"
          />

          {/* Horizontal Frets & Fret Numbers */}
          {Array.from({ length: fretCount + 1 }).map((_, i) => {
            const y = marginTop + i * fretHeight;
            const fretNum = safeStart + i;
            const cy = y + fretHeight / 2;
            return (
              <g key={`fr-${i}`}>
                {i > 0 && (
                  <line
                    x1={marginLeft}
                    y1={y}
                    x2={marginLeft + neckW}
                    y2={y}
                    stroke={th.fretLine}
                    strokeWidth={1.2}
                  />
                )}
                {i < fretCount && (
                  <text
                    x={marginLeft - 34}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontFamily={serifFont}
                    fontSize="14.5"
                    fontWeight="800"
                    fill={th.muted}
                  >
                    {fretNum}
                  </text>
                )}
              </g>
            );
          })}

          {/* Vertical Strings */}
          {Array.from({ length: nStr }).map((_, s) => {
            const x = marginLeft + s * stringGap;
            const sw = isBass ? 2.6 - s * 0.25 : 1.9 - s * 0.18;
            return (
              <line
                key={`str-${s}`}
                x1={x}
                y1={marginTop}
                x2={x}
                y2={marginTop + neckH}
                stroke={th.stringLine}
                strokeWidth={Math.max(1.0, sw).toFixed(2)}
              />
            );
          })}

          {/* Barre Indicator Pill */}
          {showBarre && resolvedVoicing.barreFret !== null && (
            (() => {
              const minS = Math.min(...validBarreStrings);
              const maxS = Math.max(...validBarreStrings);
              const x1 = marginLeft + minS * stringGap - 15;
              const x2 = marginLeft + maxS * stringGap + 15;
              const cy =
                marginTop + (resolvedVoicing.barreFret - safeStart + 0.5) * fretHeight;
              return (
                <rect
                  x={x1}
                  y={cy - 13}
                  width={x2 - x1}
                  height={26}
                  rx={13}
                  fill={th.accent}
                  fillOpacity={darkMode ? 0.28 : 0.18}
                  stroke={th.accent}
                  strokeWidth={1.8}
                />
              );
            })()
          )}

          {/* Dual-line Note Circles (deg + note, live 3rd/5th/7th highlighting, clickable) */}
          {resolvedVoicing.notesList.map((n) => {
            if (n.string < 0 || n.string >= nStr) return null;
            const cx = marginLeft + n.string * stringGap;
            const colors = resolveNotePillColors(
              n.deg,
              n.isRoot,
              highlightIntervals,
              darkMode
            );
            const isOpt = resolvedVoicing.showFingers && optionalSet.has(n.string);
            const handleNoteClick = (e: React.MouseEvent<SVGGElement>) => {
              e.stopPropagation();
              playMidiNote(n.midi, instrument, 0, 0.85);
            };

            if (n.fret === 0 && safeStart === 1) {
              return (
                <WorkbookNoteCircle
                  key={`n-${n.string}-0`}
                  cx={cx}
                  cy={35}
                  r={15.5}
                  deg={n.deg}
                  note={n.note}
                  colors={colors}
                  strokeW={1.75}
                  dashed={isOpt}
                  onClick={handleNoteClick}
                />
              );
            }
            if (n.fret >= safeStart && n.fret <= safeEnd) {
              const cy = marginTop + (n.fret - safeStart + 0.5) * fretHeight;
              return (
                <WorkbookNoteCircle
                  key={`n-${n.string}-${n.fret}`}
                  cx={cx}
                  cy={cy}
                  r={16}
                  deg={n.deg}
                  note={n.note}
                  colors={colors}
                  strokeW={1.75}
                  dashed={isOpt}
                  onClick={handleNoteClick}
                />
              );
            }
            return null;
          })}

          {/* Subtle Leavitt Finger Numbers Below Grid (standard guitar) */}
          {hasFingers &&
            diagram.fingers.map((finger, s) => {
              if (!finger || finger === 'X' || finger === '0' || s >= nStr) return null;
              const x = marginLeft + s * stringGap;
              return (
                <text
                  key={`fng-${s}`}
                  x={x}
                  y={marginTop + neckH + 15}
                  textAnchor="middle"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="11"
                  fontWeight="700"
                  fill={th.muted}
                >
                  {finger}
                </text>
              );
            })}
        </svg>
      )}

      {/* Action Buttons matching Parte III ("▶ Oír" + "Ver en Diapasón →") */}
      <div className="no-print mt-1 flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={handlePlay}
          className="audio-play-btn audio-play-btn-sm cursor-pointer"
          title={`Escuchar ${displayName}`}
          aria-label={`Escuchar acorde ${displayName}`}
        >
          <span>▶</span>
          <span>Oír</span>
        </button>
        {onOpenInExplorer && (
          <button
            type="button"
            onClick={() => onOpenInExplorer(diagram.id, built.displayRootPc)}
            className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition cursor-pointer"
          >
            Ver en {isHarmonica ? 'Armónica' : isPiano ? 'Teclado' : 'Diapasón'} →
          </button>
        )}
      </div>

      {/* Optional Derived-from & Pedagogical Note */}
      {(diagram.derivedFrom || diagram.note) && (
        <p className="mt-1.5 text-[11px] text-stone-500 dark:text-slate-400 leading-snug max-w-[260px]">
          {diagram.derivedFrom && (
            <span className="font-mono-tab font-semibold text-amber-800 dark:text-amber-400">
              de {diagram.derivedFrom} ·{' '}
            </span>
          )}
          {diagram.note}
        </p>
      )}
    </div>
  );
};

/* ============================================================================
   INTERACTIVE LEAVITT RHYTHM ACCOMPANIMENT CHART
   ============================================================================ */
interface LeavittRhythmCardProps {
  exercise: LeavittRhythmExercise;
  instrument: InstrumentType;
  transposeToGlobal: boolean;
  keyPc: number;
  preferFlats: boolean;
  darkMode: boolean;
  notationMode: NotationDisplayMode;
}

const LeavittRhythmCard: React.FC<LeavittRhythmCardProps> = ({
  exercise,
  instrument,
  transposeToGlobal,
  keyPc,
  preferFlats,
  darkMode,
  notationMode,
}) => {
  const scopeKey = `mm-rhy-${exercise.id}`;
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);
  const [metroSynced, setMetroSynced] = useState(false);
  const [customBpm, setCustomBpm] = useState<number | null>(null);

  const activeBpm = customBpm ?? exercise.bpm;
  const isPlayingRef = useRef(false);
  const metroSyncedRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    metroSyncedRef.current = metroSynced;
  }, [metroSynced]);

  useEffect(() => {
    setCustomBpm(null);
  }, [exercise.id]);

  const semiShift = useMemo(() => {
    if (!transposeToGlobal) return 0;
    let d = ((keyPc - exercise.origKeyPc) % 12 + 12) % 12;
    if (d > 6) d -= 12;
    return d;
  }, [transposeToGlobal, keyPc, exercise.origKeyPc]);

  const resolvedBars = useMemo(
    () =>
      exercise.bars.map((bar) => ({
        ...bar,
        chords: bar.chords.map((c) =>
          semiShift !== 0 ? transposeChordText(c, semiShift, preferFlats) : c
        ),
      })),
    [exercise.bars, semiShift, preferFlats]
  );

  // Chunk bars into clean 4-bar rhythmic staff systems (matching Berklee sheet music layout)
  const barSystems = useMemo(() => {
    const perRow = 4;
    const rows: Array<{ startIdx: number; bars: typeof resolvedBars }> = [];
    for (let i = 0; i < resolvedBars.length; i += perRow) {
      rows.push({
        startIdx: i,
        bars: resolvedBars.slice(i, i + perRow),
      });
    }
    return rows;
  }, [resolvedBars]);

  const beatsPerBar =
    exercise.timeSig === '3/4'
      ? 3
      : exercise.timeSig === '2/4'
      ? 2
      : exercise.timeSig === '5/4'
      ? 5
      : exercise.timeSig === '6/8'
      ? 6
      : 4;

  // Build strum timeline & item->bar mapping for both Songsterr playback and Metronome sync
  const rhythmTimeline = useMemo(() => {
    const items: Array<{
      idx: number;
      barIdx: number;
      startBeat: number;
      endBeat: number;
      durBeats: number;
      isRest: boolean;
      midis: number[];
      accent: boolean;
    }> = [];
    let cursor = 0;
    let seqIdx = 0;

    resolvedBars.forEach((bar, barIdx) => {
      const count = bar.chords.length;
      const beatsPerChord = beatsPerBar / Math.max(1, count);
      bar.chords.forEach((chordSym) => {
        const midis = chordSymbolToMidis(chordSym, instrument);
        const strums = Math.max(1, Math.round(beatsPerChord));
        const dur = beatsPerChord / strums;
        for (let s = 0; s < strums; s++) {
          const startBeat = cursor;
          cursor += dur;
          items.push({
            idx: seqIdx++,
            barIdx,
            startBeat,
            endBeat: cursor,
            durBeats: dur,
            isRest: false,
            midis,
            accent: s === 0,
          });
        }
      });
    });

    return {
      items,
      totalBeats: Math.max(cursor, 0.25),
    };
  }, [resolvedBars, beatsPerBar, instrument]);

  useEffect(() => {
    const onState = (e: Event) => {
      const detail = (e as CustomEvent<{ scopeKey: string | null; playing: boolean }>).detail;
      if (!detail) return;
      if (detail.scopeKey === scopeKey) {
        setIsPlaying(detail.playing);
        if (!detail.playing) setActiveBarIdx(null);
      } else if (detail.playing) {
        setIsPlaying(false);
        setActiveBarIdx(null);
      }
    };
    window.addEventListener('songsterr:state', onState);
    return () => window.removeEventListener('songsterr:state', onState);
  }, [scopeKey]);

  // Two-way sync with floating MetronomeWidget
  useEffect(() => {
    const onMetroSetSequence = (e: Event) => {
      const d = (e as CustomEvent<{ scopeKey?: string | null }>).detail;
      if (!d) return;
      if (d.scopeKey === scopeKey) {
        setMetroSynced(true);
      } else if (metroSyncedRef.current) {
        setMetroSynced(false);
        if (!isPlayingRef.current) setActiveBarIdx(null);
      }
    };

    const onMetroTick = (e: Event) => {
      const d = (e as CustomEvent<{ scopeKey?: string | null; eventIndex?: number }>).detail;
      if (!d || d.scopeKey !== scopeKey) return;
      if (!metroSyncedRef.current) setMetroSynced(true);
      if (typeof d.eventIndex === 'number') {
        const matched = rhythmTimeline.items[d.eventIndex];
        if (matched) setActiveBarIdx(matched.barIdx);
      }
    };

    const onMetroStop = (e: Event) => {
      const d = (e as CustomEvent<{ scopeKey?: string | null }>).detail;
      if (!metroSyncedRef.current && d?.scopeKey !== scopeKey) return;
      setMetroSynced(false);
      if (!isPlayingRef.current) setActiveBarIdx(null);
    };

    const onMetroBpmChange = (e: Event) => {
      const d = (e as CustomEvent<{ bpm?: number; scopeKey?: string | null }>).detail;
      if (!d || typeof d.bpm !== 'number' || d.scopeKey !== scopeKey) return;
      setCustomBpm(Math.max(20, Math.min(300, Math.round(d.bpm))));
    };

    window.addEventListener('metro:setSequence', onMetroSetSequence);
    window.addEventListener('metro:tick', onMetroTick);
    window.addEventListener('metro:stop', onMetroStop);
    window.addEventListener('metro:bpmChange', onMetroBpmChange);
    return () => {
      window.removeEventListener('metro:setSequence', onMetroSetSequence);
      window.removeEventListener('metro:tick', onMetroTick);
      window.removeEventListener('metro:stop', onMetroStop);
      window.removeEventListener('metro:bpmChange', onMetroBpmChange);
    };
  }, [scopeKey, rhythmTimeline.items]);

  // Stop if transposition or instrument changes mid-playback
  useEffect(() => {
    if (getActiveTabScope() === scopeKey) {
      stopTabPlayback();
    }
    if (metroSyncedRef.current) {
      window.dispatchEvent(new CustomEvent('metro:stopRequest'));
    }
  }, [semiShift, instrument, scopeKey]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying && getActiveTabScope() === scopeKey) {
      isPlayingRef.current = false;
      stopTabPlayback();
      setIsPlaying(false);
      setActiveBarIdx(null);
      return;
    }

    const events: TabPlaybackEvent[] = rhythmTimeline.items.map((it) => ({
      idx: it.barIdx,
      durBeats: it.durBeats,
      isRest: false,
      midis: it.midis,
      accent: it.accent,
    }));

    isPlayingRef.current = true;
    startTabPlayback({
      scopeKey,
      events,
      bpm: activeBpm,
      speed: 1,
      loop: true,
      click: true,
      instrument,
      onStep: (ev) => setActiveBarIdx(ev.idx),
      onStop: () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setActiveBarIdx(null);
      },
    });
    setIsPlaying(true);
  }, [isPlaying, scopeKey, rhythmTimeline.items, activeBpm, instrument]);

  const handleSyncMetronome = useCallback(() => {
    if (metroSyncedRef.current) {
      window.dispatchEvent(new CustomEvent('metro:stopRequest'));
      return;
    }

    stopTabPlayback();
    setIsPlaying(false);
    setMetroSynced(true);
    window.dispatchEvent(
      new CustomEvent('metro:setSequence', {
        detail: {
          bpm: activeBpm,
          autoStart: true,
          scopeKey,
          label: exercise.title,
          subdiv: 'real',
          timeline: {
            items: rhythmTimeline.items.map((it) => ({
              idx: it.idx,
              startBeat: it.startBeat,
              endBeat: it.endBeat,
              durBeats: it.durBeats,
              isRest: it.isRest,
              midis: it.midis,
            })),
            totalBeats: rhythmTimeline.totalBeats,
          },
        },
      })
    );
  }, [activeBpm, scopeKey, exercise.title, rhythmTimeline]);

  const [timeNum, timeDen] = exercise.timeSig.split('/');
  const showStaff = instrument === 'piano' || instrument === 'harmonica' ? true : notationMode !== 'tab';
  const showGrid = notationMode !== 'staff';

  // Exact palette matching workbookEngine.js getSvgTheme()
  const inkColor = darkMode ? '#f1f5f9' : '#0f172a';
  const lineColor = darkMode ? '#475569' : '#64748b';
  const barColor = darkMode ? '#475569' : '#64748b';
  const accentColor = darkMode ? '#fbbf24' : '#9a3412';
  const mutedColor = darkMode ? '#94a3b8' : '#475569';
  const activeFill = darkMode ? 'rgba(245, 158, 11, 0.14)' : 'rgba(217, 119, 6, 0.11)';

  return (
    <div className="avoid-break rounded-xl border border-[#e5e2da] dark:border-slate-800 bg-white dark:bg-[#0a0f1a] px-4 sm:px-5 py-4 transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
        <div className="min-w-0">
          <div className="text-[11px] font-mono-tab text-amber-800 dark:text-amber-400 font-semibold mb-0.5">
            <span>Acompañamiento Rítmico</span>
            <span aria-hidden="true"> · </span>
            <span>{exercise.page}</span>
            <span aria-hidden="true"> · </span>
            <span>Compás {exercise.timeSig}</span>
            <span aria-hidden="true"> · </span>
            <span>♩= {activeBpm} BPM</span>
          </div>
          <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {exercise.title}
          </h4>
        </div>

        <div className="no-print songsterr-bar inline-flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              isPlaying
                ? 'bg-red-700 hover:bg-red-800 text-white'
                : 'bg-amber-700 hover:bg-amber-800 text-white'
            }`}
          >
            {isPlaying ? (
              <Square className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            <span>{isPlaying ? 'Detener' : 'Escuchar Progresión'}</span>
          </button>

          <button
            type="button"
            onClick={handleSyncMetronome}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tab font-semibold border transition whitespace-nowrap cursor-pointer ${
              metroSynced
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title={
              metroSynced
                ? 'Detener metrónomo sincronizado'
                : 'Cargar e iniciar en el metrónomo flotante'
            }
          >
            <Timer className="w-3 h-3" />
            <span>{metroSynced ? `✓ ${activeBpm} BPM` : `${activeBpm} BPM`}</span>
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">{exercise.feel}</p>

      {/* Berklee Rhythmic Slash Notation Staff — OUTSIDE & ABOVE the box (matches Néstor Crespo) */}
      {showStaff && (
        <div className="staff-container mb-2 space-y-1">
          {barSystems.map((sys, sysIdx) => {
            const isFirstSys = sysIdx === 0;
            const isLastSys = sysIdx === barSystems.length - 1;
            const lineGap = 8.5;
            const topY = 44;
            const botY = topY + lineGap * 4;
            const svgH = 98;
            const leftX = 40;
            const contentStartX = isFirstSys ? 96 : 78;
            const barW = 200;
            const endX = Math.max(880, contentStartX + sys.bars.length * barW);
            const totalW = endX + 16;

            return (
              <svg
                key={sysIdx}
                viewBox={`0 0 ${totalW} ${svgH}`}
                xmlns="http://www.w3.org/2000/svg"
                className="block w-full h-auto select-none"
                role="img"
                aria-label={`Partitura rítmica ${exercise.title} sistema ${sysIdx + 1}`}
              >
                {/* 5 horizontal staff lines (exact workbookEngine.js weights) */}
                {[0, 1, 2, 3, 4].map((ln) => (
                  <line
                    key={ln}
                    x1={leftX}
                    y1={topY + ln * lineGap}
                    x2={endX}
                    y2={topY + ln * lineGap}
                    stroke={lineColor}
                    strokeWidth={1}
                  />
                ))}

                {/* Left system barline */}
                <line
                  x1={leftX}
                  y1={topY}
                  x2={leftX}
                  y2={botY}
                  stroke={inkColor}
                  strokeWidth={1.6}
                />

                {/* Treble Clef (exact drawTrebleClef from workbookEngine.js) */}
                <text
                  x={leftX + 3}
                  y={topY + lineGap * 3.35}
                  fontSize={lineGap * 5.2}
                  fill={inkColor}
                  fontFamily="'Crimson Pro', Georgia, serif"
                  style={{ pointerEvents: 'none' }}
                >
                  &#119070;
                </text>

                {/* Time Signature on first system */}
                {isFirstSys && (
                  <g
                    fontFamily="'Crimson Pro', Georgia, serif"
                    fontWeight={700}
                    fill={inkColor}
                    textAnchor="middle"
                  >
                    <text x={leftX + 42} y={topY + lineGap * 1.65} fontSize="16.5">
                      {timeNum || '4'}
                    </text>
                    <text x={leftX + 42} y={topY + lineGap * 3.65} fontSize="16.5">
                      {timeDen || '4'}
                    </text>
                  </g>
                )}

                {/* Measures with slash beats, chord symbols & Roman positions */}
                {sys.bars.map((bar, localIdx) => {
                  const globalIdx = sys.startIdx + localIdx;
                  const x0 = contentStartX + localIdx * barW;
                  const x1 = x0 + barW;
                  const isAct = activeBarIdx === globalIdx;
                  const isFinalBar = isLastSys && localIdx === sys.bars.length - 1;
                  const chordCount = Math.max(1, bar.chords.length);

                  const padL = 22;
                  const padR = 18;
                  const innerW = barW - padL - padR;
                  const beatStep = beatsPerBar > 1 ? innerW / (beatsPerBar - 1) : 0;

                  return (
                    <g
                      key={globalIdx}
                      onClick={() => {
                        const midis = chordSymbolToMidis(bar.chords[0] || 'C', instrument);
                        playChordStrum(midis, instrument, 0);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x0 + 1}
                        y={topY - 24}
                        width={barW - 2}
                        height={botY - topY + 34}
                        rx={4}
                        fill={isAct ? activeFill : 'transparent'}
                      />

                      {bar.position && (
                        <text
                          x={x0 + padL - 2}
                          y={topY - 26}
                          fontSize="9.5"
                          fontWeight={700}
                          fontFamily="'JetBrains Mono', monospace"
                          fill={mutedColor}
                        >
                          Pos. {bar.position}
                        </text>
                      )}

                      {bar.chords.map((chordSym, cIdx) => {
                        const beatFloat = (cIdx * beatsPerBar) / chordCount;
                        const cx =
                          beatsPerBar > 1
                            ? x0 + padL + beatFloat * beatStep
                            : x0 + barW / 2;
                        return (
                          <text
                            key={cIdx}
                            x={cx - 6}
                            y={topY - 10}
                            fontSize="12"
                            fontWeight={700}
                            fontFamily="'JetBrains Mono', monospace"
                            fill={accentColor}
                          >
                            {chordSym}
                          </text>
                        );
                      })}

                      {/* Rhythmic diagonal slashes matching workbookEngine.js renderRhythmStaffSVG */}
                      {Array.from({ length: beatsPerBar }).map((_, beatIdx) => {
                        const sx =
                          beatsPerBar > 1
                            ? x0 + padL + beatIdx * beatStep
                            : x0 + barW / 2;
                        return (
                          <line
                            key={beatIdx}
                            x1={sx - 4}
                            y1={topY + lineGap * 3.1}
                            x2={sx + 4}
                            y2={topY + lineGap * 0.9}
                            stroke={isAct ? accentColor : inkColor}
                            strokeWidth={2.3}
                            strokeLinecap="round"
                          />
                        );
                      })}

                      {/* Barline at end of measure */}
                      {isFinalBar ? (
                        <g>
                          <line
                            x1={endX - 4}
                            y1={topY}
                            x2={endX - 4}
                            y2={botY}
                            stroke={inkColor}
                            strokeWidth={1.1}
                          />
                          <line
                            x1={endX}
                            y1={topY}
                            x2={endX}
                            y2={botY}
                            stroke={inkColor}
                            strokeWidth={2.6}
                          />
                        </g>
                      ) : (
                        <line
                          x1={x1}
                          y1={topY}
                          x2={x1}
                          y2={botY}
                          stroke={barColor}
                          strokeWidth={1.2}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Closing barline for non-last systems if endX extends beyond bars */}
                {!isLastSys && (
                  <line
                    x1={endX}
                    y1={topY}
                    x2={endX}
                    y2={botY}
                    stroke={barColor}
                    strokeWidth={1.2}
                  />
                )}
              </svg>
            );
          })}
        </div>
      )}

      {/* Clickable Measure Summary Grid inside unified .tab-svg-wrap container */}
      {showGrid && (
        <div className="tab-svg-wrap">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {resolvedBars.map((bar, bIdx) => {
              const isAct = activeBarIdx === bIdx;
              return (
                <button
                  key={bIdx}
                  type="button"
                  onClick={() => {
                    const midis = chordSymbolToMidis(bar.chords[0] || 'C', instrument);
                    playChordStrum(midis, instrument, 0);
                  }}
                  className={`rounded-lg border px-3 py-2 text-left transition cursor-pointer ${
                    isAct
                      ? 'border-amber-600 bg-amber-100/80 dark:bg-amber-950/60 shadow-xs'
                      : 'border-[#e5e2da] dark:border-slate-800 bg-white dark:bg-[#0a0f1a] hover:border-amber-400 dark:hover:border-amber-700'
                  }`}
                  title="Clic para escuchar el acorde de este compás"
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono-tab text-stone-400 dark:text-slate-500 mb-1">
                    <span>c. {bIdx + 1}</span>
                    {bar.position && (
                      <span className="font-bold text-amber-800 dark:text-amber-400">
                        {bar.position}
                      </span>
                    )}
                  </div>
                  <div className="font-mono-tab text-xs sm:text-sm font-bold text-stone-900 dark:text-slate-100">
                    {bar.chords.join('  |  ')}
                  </div>
                  {bar.beatsLabel && (
                    <div className="mt-0.5 text-[10px] font-mono-tab text-stone-500 dark:text-slate-400">
                      {bar.beatsLabel}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {exercise.note && (
        <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400">{exercise.note}</p>
      )}
    </div>
  );
};

/* ============================================================================
   INTERACTIVE 5 FINGERING TYPES LAB (POSITION II — VOL. 1 CORE SYSTEM)
   Uses the exact vertical short-fretboard style & 3rd/5th/7th highlights
   ============================================================================ */
interface FingeringTypesLabProps {
  instrument: InstrumentType;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  darkMode: boolean;
  highlightIntervals: HighlightIntervals;
  onOpenInExplorer?: (
    fingeringTypeId: LeavittFingeringTypeSpec['id'],
    targetKeyPc?: number
  ) => void;
}

const FingeringTypesLab: React.FC<FingeringTypesLabProps> = ({
  instrument,
  pianoOctaves,
  harmonicaKeyPc,
  darkMode,
  highlightIntervals,
  onOpenInExplorer,
}) => {
  const { notation } = useAppSettings();
  const [selectedId, setSelectedId] = useState<LeavittFingeringTypeSpec['id']>('type1');
  const activeSpec = useMemo(
    () =>
      LEAVITT_FIVE_FINGERING_TYPES.find((t) => t.id === selectedId) ||
      LEAVITT_FIVE_FINGERING_TYPES[0],
    [selectedId]
  );

  const scaleTones = useMemo(() => {
    const keyMeta =
      LATARSKI_KEYS.find((k) => k.pc === activeSpec.pos2KeyPc) || LATARSKI_KEYS[0];
    return buildTransposedTones(
      [
        [0, '1'],
        [2, '2'],
        [4, '3'],
        [5, '4'],
        [7, '5'],
        [9, '6'],
        [11, '7'],
      ],
      activeSpec.pos2KeyPc,
      keyMeta.preferFlats
    );
  }, [activeSpec.pos2KeyPc]);

  // Deduplicate [stringHighToLow, fret] positions mapped to vertical low-to-high string index (0=E .. 5=e)
  const uniqueNotes = useMemo(() => {
    const map = new Map<
      string,
      {
        stringLowToHigh: number;
        fret: number;
        midi: number;
        deg: string;
        note: string;
        isRoot: boolean;
        isStretch: boolean;
        finger: string;
      }
    >();
    activeSpec.tabNotes.forEach(([sHigh, f]) => {
      const k = `${sHigh}-${f}`;
      if (!map.has(k)) {
        const midi = STD_GUITAR_HIGH_TO_LOW[sHigh] + f;
        const pc = ((midi % 12) + 12) % 12;
        const semi = ((pc - activeSpec.pos2KeyPc) % 12 + 12) % 12;
        const matched = scaleTones.find((t) => t.semi === semi);
        const finger = f <= 2 ? '1' : f === 3 ? '2' : f === 4 ? '3' : '4';
        map.set(k, {
          stringLowToHigh: 5 - sHigh,
          fret: f,
          midi,
          deg: matched?.deg || '1',
          note: matched?.note || '',
          isRoot: semi === 0,
          isStretch: f < 2 || f > 5,
          finger,
        });
      }
    });
    return Array.from(map.values());
  }, [activeSpec, scaleTones]);

  const handlePlayType = useCallback(() => {
    const midis = activeSpec.tabNotes.map(([s, f]) => {
      let m = STD_GUITAR_HIGH_TO_LOW[s] + f;
      if (instrument === 'bass') m -= 12;
      return m;
    });
    playScaleSequence(midis, instrument, 0.16);
  }, [activeSpec, instrument]);

  // Exact workbook vertical short-fretboard geometry (renderFretboardSVG style)
  const th = getWorkbookDiagramTheme(darkMode);
  const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
  const strNames = ['E', 'A', 'D', 'G', 'B', 'e'];
  const startFret = 1;
  const endFret = 6;
  const fretCount = endFret - startFret + 1;
  const stringGap = 39;
  const fretHeight = 52;
  const marginLeft = 54;
  const marginRight = 24;
  const marginTop = 34;
  const marginBottom = 18;
  const neckW = 5 * stringGap;
  const neckH = fretCount * fretHeight;
  const svgW = marginLeft + neckW + marginRight;
  const svgH = marginTop + neckH + marginBottom;

  return (
    <div className="px-5 sm:px-7 py-4 border-t border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-950/60 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Grid2x2 className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <h2 className="font-display text-sm font-bold text-stone-900 dark:text-slate-100">
            Laboratorio Interactivo: Los 5 Tipos de Digitación Mayor de Leavitt (Posición II base)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayType}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white transition whitespace-nowrap cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Escuchar {activeSpec.code} ({formatNoteName(activeSpec.pos2Key, notation)})</span>
          </button>
          {onOpenInExplorer && (
            <button
              type="button"
              onClick={() => onOpenInExplorer(activeSpec.id, activeSpec.pos2KeyPc)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition whitespace-nowrap cursor-pointer"
            >
              Ver en {instrument === 'harmonica' ? 'Armónica' : instrument === 'piano' ? 'Teclado' : 'Diapasón'} →
            </button>
          )}
        </div>
      </div>

      {/* Type Selector Buttons */}
      <div className="inline-flex flex-wrap rounded-xl bg-stone-200/70 dark:bg-slate-900 p-1 border border-stone-200 dark:border-slate-800 gap-1">
        {LEAVITT_FIVE_FINGERING_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedId(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              selectedId === t.id
                ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
            }`}
          >
            {t.code} · {formatNoteName(t.pos2Key, notation)}
          </button>
        ))}
      </div>

      {/* Interactive Vertical Short Fretboard (Workbook Style) OR Harmonica + Spec Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 flex flex-col items-center">
          <div className="text-center mb-1.5">
            <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              {activeSpec.code} · {formatNoteName(activeSpec.pos2Key, notation)} Mayor
            </div>
            <div className="text-[11px] font-mono-tab text-amber-800 dark:text-amber-400">
              {scaleTones.map((t) => `${t.deg}·${formatNoteName(t.note, notation)}`).join(' · ')}
            </div>
          </div>

          {instrument === 'harmonica' ? (
            <div
              className="harmonica-wrap w-full mt-2"
              onClick={(e) => {
                const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
                if (!target) return;
                const midi = parseInt(target.getAttribute('data-midi') || '', 10);
                if (!Number.isNaN(midi)) {
                  playMidiNote(midi, 'harmonica', 0, 0.8);
                }
              }}
              dangerouslySetInnerHTML={{
                __html: renderHarmonicaDiagramSVG({
                  harmonicaKeyPc,
                  tones: scaleTones,
                  rootPc: activeSpec.pos2KeyPc,
                  width: 520,
                  height: 152,
                  darkMode,
                }),
              }}
            />
          ) : instrument === 'piano' ? (
            <div
              className="piano-wrap w-full mt-2"
              onClick={(e) => {
                const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
                if (!target) return;
                const midi = parseInt(target.getAttribute('data-midi') || '', 10);
                if (!Number.isNaN(midi)) {
                  playMidiNote(midi, 'piano', 0, 0.8);
                }
              }}
              dangerouslySetInnerHTML={{
                __html: (() => {
                  const startMidi = 48;
                  const endMidi = 48 + Math.max(2, pianoOctaves) * 12;
                  const activeNotes: { midi: number; pc: number; deg: string; note: string; isRoot: boolean }[] = [];
                  for (let m = startMidi; m < endMidi; m++) {
                    const pc = ((m % 12) + 12) % 12;
                    const t = scaleTones.find((st) => st.pc === pc);
                    if (t) {
                      activeNotes.push({
                        midi: m,
                        pc,
                        deg: t.deg,
                        note: t.note,
                        isRoot: pc === activeSpec.pos2KeyPc,
                      });
                    }
                  }
                  return renderPianoKeyboardSVG({ startMidi, endMidi, activeNotes });
                })(),
              }}
            />
          ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-[275px] h-auto select-none"
            role="img"
            aria-label={`Diagrama vertical interactivo de ${activeSpec.code} en Posición II`}
          >
            {/* Shaded 4-fret Position II block (frets 2..5) */}
            <rect
              x={marginLeft - 14}
              y={marginTop + 1 * fretHeight + 2}
              width={neckW + 28}
              height={4 * fretHeight - 4}
              rx={8}
              fill={th.hlWinFill}
              fillOpacity={th.hlWinOpacity}
              stroke={th.hlWinStroke}
              strokeWidth={1.1}
              strokeDasharray="4 3"
            />

            {/* String names across top */}
            {strNames.map((lbl, s) => (
              <text
                key={`st-h-${s}`}
                x={marginLeft + s * stringGap}
                y={16}
                textAnchor="middle"
                fontFamily={serifFont}
                fontSize={notation === 'solfege' ? '11.5' : '13.5'}
                fontWeight="800"
                fill={th.inkStrong}
              >
                {formatNoteName(lbl, notation)}
              </text>
            ))}

            {/* Nut bar */}
            <line
              x1={marginLeft - 1}
              y1={marginTop}
              x2={marginLeft + neckW + 1}
              y2={marginTop}
              stroke={th.nut}
              strokeWidth={5}
              strokeLinecap="square"
            />

            {/* Horizontal fret wires & fret numbers */}
            {Array.from({ length: fretCount + 1 }).map((_, i) => {
              const y = marginTop + i * fretHeight;
              const fretNum = startFret + i;
              const cy = y + fretHeight / 2;
              return (
                <g key={`fw-${i}`}>
                  {i > 0 && (
                    <line
                      x1={marginLeft}
                      y1={y}
                      x2={marginLeft + neckW}
                      y2={y}
                      stroke={th.fretLine}
                      strokeWidth={1.2}
                    />
                  )}
                  {i < fretCount && (
                    <text
                      x={marginLeft - 34}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily={serifFont}
                      fontSize="14.5"
                      fontWeight="800"
                      fill={fretNum >= 2 && fretNum <= 5 ? th.accent : th.muted}
                    >
                      {fretNum}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Vertical string lines */}
            {strNames.map((_, s) => {
              const x = marginLeft + s * stringGap;
              const sw = Math.max(1.0, 1.9 - s * 0.18);
              return (
                <line
                  key={`sl-${s}`}
                  x1={x}
                  y1={marginTop}
                  x2={x}
                  y2={marginTop + neckH}
                  stroke={th.stringLine}
                  strokeWidth={sw.toFixed(2)}
                />
              );
            })}

            {/* Clickable dual-line deg+note circles (with live 3rd/5th/7th highlighting) */}
            {uniqueNotes.map((nt) => {
              const cx = marginLeft + nt.stringLowToHigh * stringGap;
              const cy = marginTop + (nt.fret - startFret + 0.5) * fretHeight;
              const colors = resolveNotePillColors(
                nt.deg,
                nt.isRoot,
                highlightIntervals,
                darkMode
              );
              return (
                <g key={`dot-${nt.stringLowToHigh}-${nt.fret}`}>
                  {nt.isStretch && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={20.5}
                      fill="none"
                      stroke={darkMode ? '#38bdf8' : '#0284c7'}
                      strokeWidth={1.6}
                      strokeDasharray="3 2"
                    />
                  )}
                  <WorkbookNoteCircle
                    cx={cx}
                    cy={cy}
                    r={16.5}
                    deg={nt.deg}
                    note={nt.note}
                    colors={colors}
                    strokeW={1.75}
                    onClick={() =>
                      playMidiNote(
                        instrument === 'bass' ? nt.midi - 12 : nt.midi,
                        instrument,
                        0,
                        0.7
                      )
                    }
                  />
                  {/* Compact finger badge (1–4) */}
                  <circle
                    cx={cx + 13}
                    cy={cy + 13}
                    r={6.5}
                    fill={darkMode ? '#1e293b' : '#f8fafc'}
                    stroke={darkMode ? '#64748b' : '#475569'}
                    strokeWidth={1}
                    style={{ pointerEvents: 'none' }}
                  />
                  <text
                    x={cx + 13}
                    y={cy + 13.4}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="'JetBrains Mono', monospace"
                    fill={darkMode ? '#f1f5f9' : '#0f172a'}
                    style={{ pointerEvents: 'none' }}
                  >
                    {nt.finger}
                  </text>
                </g>
              );
            })}
          </svg>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] text-stone-500 dark:text-slate-400 text-center">
            <span>
              <strong className="text-amber-800 dark:text-amber-400">Terracota:</strong> Tónica (1)
            </span>
            {instrument !== 'piano' && instrument !== 'harmonica' && (
              <span>
                <strong className="text-sky-700 dark:text-sky-400">Aro punteado:</strong> Estiramiento (F.S.)
              </span>
            )}
            <span>
              {instrument === 'piano'
                ? 'Clic en cada tecla para oírla · Responde a 3.ª / 5.ª / 7.ª'
                : 'Insignia: dedo 1–4 · Responde a 3.ª / 5.ª / 7.ª'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-4 space-y-3 text-xs">
          <div className="font-bold text-stone-900 dark:text-slate-100">{activeSpec.name}</div>
          <div className="space-y-1.5 text-stone-600 dark:text-slate-300">
            <div>
              <strong className="text-stone-900 dark:text-slate-100">Tónicas:</strong>{' '}
              {activeSpec.rootStringDesc}
            </div>
            <div>
              <strong className="text-stone-900 dark:text-slate-100">Regla F.S.:</strong>{' '}
              {activeSpec.stretchRule}
            </div>
          </div>
          <div className="pt-2.5 border-t border-stone-100 dark:border-slate-800">
            <div className="text-[11px] font-bold text-amber-900 dark:text-amber-400 mb-1.5">
              Traslados enseñados en el Volumen 1:
            </div>
            <div className="space-y-1.5 font-mono-tab text-[11px]">
              {activeSpec.vol1Positions.map((p) => (
                <div
                  key={`${p.pos}-${p.key}`}
                  className="flex items-center justify-between text-stone-700 dark:text-slate-300"
                >
                  <span className="font-bold text-stone-900 dark:text-slate-100">
                    {p.pos} (Tr. {p.fret})
                  </span>
                  <span>{p.key}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT: PARTE XIII — WILLIAM LEAVITT MODERN METHOD FOR GUITAR
   ============================================================================ */
interface ModernMethodPart13Props {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  keyPc: number;
  viewMode: 'all' | 'single';
  darkMode: boolean;
  highlightIntervals: HighlightIntervals;
  activeSectionId: string;
  onJumpToSection: (id: string) => void;
  onOpenChordInExplorer?: (chordId: string, targetKeyPc?: number) => void;
  onOpenFingeringInExplorer?: (
    fingeringTypeId: LeavittFingeringTypeSpec['id'],
    targetKeyPc?: number
  ) => void;
}

type SectionFilter = 'all' | 'v1s1' | 'v1s2' | 'v2s1' | 'v2s2' | 'v3s1' | 'v3s2';

export const ModernMethodPart13: React.FC<ModernMethodPart13Props> = ({
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  keyPc,
  viewMode,
  darkMode,
  highlightIntervals,
  activeSectionId,
  onJumpToSection,
  onOpenChordInExplorer,
  onOpenFingeringInExplorer,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [transposeToGlobal, setTransposeToGlobal] = useState<boolean>(keyPc !== 0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFingeringLab, setShowFingeringLab] = useState<boolean>(false);
  const [notationMode, setNotationMode] = useState<NotationDisplayMode>('both');

  const prevKeyPcRef = useRef<number>(keyPc);
  const prevActiveSectionIdRef = useRef<string>(activeSectionId);

  useEffect(() => {
    if (prevKeyPcRef.current !== keyPc) {
      prevKeyPcRef.current = keyPc;
      setTransposeToGlobal(true);
    }
  }, [keyPc]);

  useEffect(() => {
    return () => {
      stopTabPlayback();
    };
  }, []);

  // Only adjust sectionFilter when activeSectionId genuinely changes (e.g. Sidebar click)
  useEffect(() => {
    if (prevActiveSectionIdRef.current === activeSectionId) return;
    prevActiveSectionIdRef.current = activeSectionId;
    if (!activeSectionId || sectionFilter === 'all') return;
    const ch = ALL_MODERN_METHOD_CHAPTERS.find((c) => c.id === activeSectionId);
    if (!ch) return;
    const targetFilter: SectionFilter =
      ch.volume === 1
        ? ch.section === 1
          ? 'v1s1'
          : 'v1s2'
        : ch.volume === 2
        ? ch.section === 1
          ? 'v2s1'
          : 'v2s2'
        : ch.section === 1
        ? 'v3s1'
        : 'v3s2';
    if (sectionFilter !== targetFilter) setSectionFilter(targetFilter);
  }, [activeSectionId, sectionFilter]);

  const globalKeyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0],
    [keyPc]
  );

  const globalSemiShiftFromC = useMemo(() => {
    let d = ((keyPc % 12) + 12) % 12;
    if (d > 6) d -= 12;
    return d;
  }, [keyPc]);

  const visibleChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    let list = ALL_MODERN_METHOD_CHAPTERS;
    if (sectionFilter === 'v1s1') list = MODERN_METHOD_VOL1_SECTION1_CHAPTERS;
    else if (sectionFilter === 'v1s2') list = MODERN_METHOD_VOL1_SECTION2_CHAPTERS;
    else if (sectionFilter === 'v2s1') list = MODERN_METHOD_VOL2_SECTION1_CHAPTERS;
    else if (sectionFilter === 'v2s2') list = MODERN_METHOD_VOL2_SECTION2_CHAPTERS;
    else if (sectionFilter === 'v3s1') list = MODERN_METHOD_VOL3_SECTION1_CHAPTERS;
    else if (sectionFilter === 'v3s2') list = MODERN_METHOD_VOL3_SECTION2_CHAPTERS;

    if (viewMode === 'single' && !q) {
      const exact = list.find((ch) => ch.id === activeSectionId);
      if (exact) return [exact];
      return [list[0]];
    }

    if (!q) return list;

    return list.filter((ch) => {
      const haystack = [
        `volumen ${ch.volume}`,
        ch.title,
        ch.subtitle || '',
        ch.intro,
        ch.pages,
        ...ch.keyTakeaways,
        ...(ch.theoryNotes || []).map((n) => `${n.title} ${n.body}`),
        ...(ch.chordDiagrams || []).map((d) => `${d.name} ${d.note || ''} ${d.derivedFrom || ''}`),
        ...(ch.rhythmExercises || []).map((r) => `${r.title} ${r.feel}`),
        ...ch.figures.map(
          (f) => `${f.fig} ${f.title} ${f.description} ${f.chordProg || ''} ${STUMP_SCALES[f.scaleId].nameEs}`
        ),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sectionFilter, viewMode, activeSectionId, searchQuery]);

  const stats = useMemo(() => {
    const totalFigs = visibleChapters.reduce((s, c) => s + c.figures.length, 0);
    const totalChords = visibleChapters.reduce((s, c) => s + (c.chordDiagrams?.length || 0), 0);
    const totalRhy = visibleChapters.reduce((s, c) => s + (c.rhythmExercises?.length || 0), 0);
    return { totalFigs, totalChords, totalRhy };
  }, [visibleChapters]);

  const currentChapterIdx = useMemo(
    () => ALL_MODERN_METHOD_CHAPTERS.findIndex((c) => c.id === activeSectionId),
    [activeSectionId]
  );

  return (
    <div className="space-y-6 pb-20">
      {/* Master Editorial Header & Interactive Study Controls */}
      <section className="lesson-card !p-0 overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-stone-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-tab text-amber-800 dark:text-amber-400 font-semibold mb-1.5">
            <span>Parte XIII · Trilogía Completa Secuencial (Volúmenes 1, 2 y 3 de 3)</span>
            <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
              ·
            </span>
            <span className="text-stone-500 dark:text-slate-400">
              36 Capítulos · Vol. 1 + Vol. 2 + Vol. 3 Completos · Berklee Press
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-slate-100 text-balance">
            William G. Leavitt — A Modern Method for Guitar
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-slate-300 max-w-4xl leading-relaxed">
            Trilogía oficial completa ordenada de forma estrictamente secuencial (sin compilar ni
            omitir contenido), con{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              {instrument === 'piano'
                ? 'Partitura (Pentagrama) + Teclado sincronizado'
                : instrument === 'harmonica'
                ? 'Partitura (Pentagrama) + Armónica sincronizada'
                : 'Partitura (Pentagrama) + TAB sincronizada'}
            </strong>{' '}
            en todos los estudios:{' '}
            <strong className="text-stone-900 dark:text-slate-100">Volumen 1 (pp. 1–127)</strong>,{' '}
            <strong className="text-stone-900 dark:text-slate-100">Volumen 2 (pp. 1–122)</strong> y{' '}
            <strong className="text-stone-900 dark:text-slate-100">Volumen 3 (pp. 1–157)</strong> —
            desde lectura inicial y 5 Tipos de Digitación hasta las 12 posiciones, Menor Melódica
            Real, Menor Armónica, Escalas Disminuidas, Apoyaturas, Armonía a 5 Voces, Voicings
            Abiertos de 3 y 4 partes, 10 ritmos avanzados y la Tabla Maestra Escala-Acorde de Berklee.
          </p>
        </div>

        {/* Interactive Toolbar */}
        <div className="px-5 sm:px-7 py-3.5 bg-stone-50/90 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          {/* Sequential Volume & Section Switcher */}
          <div className="inline-flex flex-wrap rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800 gap-1">
            {(
              [
                { id: 'all', label: 'Vol. 1 + 2 + 3 (36)' },
                { id: 'v1s1', label: 'Vol. 1 · Sec. I (C1–C6)' },
                { id: 'v1s2', label: 'Vol. 1 · Sec. II (C7–C12)' },
                { id: 'v2s1', label: 'Vol. 2 · Sec. I (C1–C7)' },
                { id: 'v2s2', label: 'Vol. 2 · Sec. II (C8–C12)' },
                { id: 'v3s1', label: 'Vol. 3 · Sec. I (C1–C6)' },
                { id: 'v3s2', label: 'Vol. 3 · Sec. II (C7–C12)' },
              ] as { id: SectionFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSectionFilter(tab.id);
                  if (viewMode === 'single') {
                    if (tab.id === 'v1s1') onJumpToSection(MODERN_METHOD_VOL1_SECTION1_CHAPTERS[0].id);
                    if (tab.id === 'v1s2') onJumpToSection(MODERN_METHOD_VOL1_SECTION2_CHAPTERS[0].id);
                    if (tab.id === 'v2s1') onJumpToSection(MODERN_METHOD_VOL2_SECTION1_CHAPTERS[0].id);
                    if (tab.id === 'v2s2') onJumpToSection(MODERN_METHOD_VOL2_SECTION2_CHAPTERS[0].id);
                    if (tab.id === 'v3s1') onJumpToSection(MODERN_METHOD_VOL3_SECTION1_CHAPTERS[0].id);
                    if (tab.id === 'v3s2') onJumpToSection(MODERN_METHOD_VOL3_SECTION2_CHAPTERS[0].id);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  sectionFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Notation View + Transposition + 5 Fingering Types Lab */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Global Notation Mode Switcher (Partitura + TAB / Solo Partitura / Solo TAB) — hidden for Piano/Harmonica */}
            {instrument !== 'piano' && instrument !== 'harmonica' && (
              <div
                className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800"
                role="group"
                aria-label="Modo de visualización musical"
              >
                {(
                  [
                    { id: 'both', label: 'Partitura + TAB' },
                    { id: 'staff', label: 'Solo Partitura' },
                    { id: 'tab', label: 'Solo TAB' },
                  ] as { id: NotationDisplayMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNotationMode(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                      notationMode === opt.id
                        ? 'bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 shadow-xs'
                        : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-950 p-1 border border-stone-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setTransposeToGlobal(false)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  !transposeToGlobal
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Tonalidad Original
              </button>
              <button
                type="button"
                onClick={() => setTransposeToGlobal(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  transposeToGlobal
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400'
                }`}
              >
                Transponer a {globalKeyObj.sym} ({globalKeyObj.name})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowFingeringLab((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                showFingeringLab
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                  : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-500'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>5 Tipos de Digitación</span>
            </button>
          </div>
        </div>

        {/* Search & Counts Row */}
        <div className="px-5 sm:px-7 py-3 border-t border-stone-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar Type 1–4D, Menor Armónica, Disminuida, Apoyaturas, Rhumba, Samba, 5/4 Swing, Drop 2, Lead Sheet, Tabla Maestra..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-900 dark:text-slate-100 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
          <div className="text-xs text-stone-500 dark:text-slate-400 font-medium font-mono-tab tabular-nums">
            <strong className="text-stone-900 dark:text-slate-100">{visibleChapters.length}</strong> cap. ·{' '}
            <strong className="text-stone-900 dark:text-slate-100">{stats.totalFigs}</strong>{' '}
            {instrument === 'piano'
              ? 'Partituras + Teclado'
              : instrument === 'harmonica'
              ? 'Partituras + Armónica'
              : 'Partituras + TAB'}{' '}
            ·{' '}
            <strong className="text-stone-900 dark:text-slate-100">{stats.totalChords}</strong> diagramas ·{' '}
            <strong className="text-stone-900 dark:text-slate-100">{stats.totalRhy}</strong> estudios rítmicos
          </div>
        </div>

        {/* Collapsible 5 Fingering Types Interactive Lab */}
        {showFingeringLab && (
          <FingeringTypesLab
            instrument={instrument}
            pianoOctaves={pianoOctaves}
            harmonicaKeyPc={harmonicaKeyPc}
            darkMode={darkMode}
            highlightIntervals={highlightIntervals}
            onOpenInExplorer={onOpenFingeringInExplorer}
          />
        )}
      </section>

      {/* Chapters Feed with Sequential Volume & Section Dividers */}
      {visibleChapters.length === 0 ? (
        <div className="lesson-card text-center py-10">
          <p className="text-sm font-semibold text-stone-600 dark:text-slate-300">
            No se encontraron contenidos que coincidan con &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-3 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-700 text-white hover:bg-amber-800 transition cursor-pointer"
          >
            Mostrar Volúmenes 1, 2 y 3 completos
          </button>
        </div>
      ) : (
        visibleChapters.map((chapter, idx) => {
          const prevVol = idx > 0 ? visibleChapters[idx - 1].volume : null;
          const prevSec = idx > 0 ? visibleChapters[idx - 1].section : null;
          const showVolumeBanner = prevVol !== chapter.volume;
          const showSectionBanner = showVolumeBanner || prevSec !== chapter.section;
          const volMeta =
            chapter.volume === 1
              ? MODERN_METHOD_VOL1_META
              : chapter.volume === 2
              ? MODERN_METHOD_VOL2_META
              : MODERN_METHOD_VOL3_META;
          const sectionTitle =
            chapter.volume === 1
              ? chapter.section === 1
                ? 'SECCIÓN I · Primera Posición, Lectura Inicial y Formas Móviles (pp. 3–59)'
                : 'SECCIÓN II · Position Playing, 5 Tipos de Digitación y Basic Forms #1–#3 (pp. 60–125)'
              : chapter.volume === 2
              ? chapter.section === 1
                ? 'SECCIÓN I · Escalas en 5 Posiciones (7 Tonalidades), Tríadas, Raíces Asumidas y Pentatónicas (pp. 3–58)'
                : 'SECCIÓN II · Menor Melódica Real, Séptimas Diatónicas, Relaciones Acorde-Escala, Cromática y Tonos Enteros (pp. 59–116)'
              : chapter.section === 1
              ? 'SECCIÓN I · 12 Digitaciones Mayores, 12 Posiciones, Menor Armónica, Escalas Disminuidas, Apoyaturas y Ritmos (pp. 1–77)'
              : 'SECCIÓN II · Voicings Abiertos (3 y 4 Voces), Armonía a 5 Voces, Melodización, Lead Sheet y Tabla Maestra Acorde-Escala (pp. 78–157)';

          return (
            <React.Fragment key={chapter.id}>
              {showVolumeBanner && (
                <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tab mb-1">
                      <span className="font-bold text-amber-900 dark:text-amber-300">
                        Volumen {volMeta.volumeNum} de 3 · Completo
                      </span>
                      <span aria-hidden="true" className="text-amber-700/50 dark:text-amber-500/50">
                        ·
                      </span>
                      <span className="text-stone-600 dark:text-slate-300">
                        {volMeta.publisher} ({volMeta.year})
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white">
                      {volMeta.title}
                    </h2>
                    <p className="mt-1 text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                      {volMeta.summary}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono-tab tabular-nums">
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
                      12 Capítulos · Secciones I y II
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-slate-400">
                      {volMeta.pagesRange}
                    </div>
                  </div>
                </div>
              )}

              {showSectionBanner && (
                <div className="px-1 pt-1 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-2">
                  <div className="text-xs font-mono-tab font-bold text-amber-800 dark:text-amber-400">
                    {sectionTitle}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-slate-400 font-mono-tab">
                    Volumen {chapter.volume} · William G. Leavitt
                  </div>
                </div>
              )}

              <section id={chapter.id} className="lesson-card scroll-mt-24 space-y-5">
                {/* Chapter Header */}
                <div className="border-b-2 border-amber-700 dark:border-amber-600 pb-3.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono-tab text-stone-500 dark:text-slate-400 mb-1">
                    <span className="font-bold text-amber-800 dark:text-amber-400">
                      Volumen {chapter.volume} · Sección {chapter.section === 1 ? 'I' : 'II'} ·
                      Capítulo {chapter.chapterNum}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.pages}</span>
                    {chapter.figures.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {chapter.figures.length}{' '}
                          {instrument === 'piano'
                            ? chapter.figures.length === 1
                              ? 'estudio (Partitura + Teclado)'
                              : 'estudios (Partitura + Teclado)'
                            : instrument === 'harmonica'
                            ? chapter.figures.length === 1
                              ? 'estudio (Partitura + Armónica)'
                              : 'estudios (Partitura + Armónica)'
                            : chapter.figures.length === 1
                            ? 'estudio (Partitura + TAB)'
                            : 'estudios (Partitura + TAB)'}
                        </span>
                      </>
                    )}
                    {chapter.chordDiagrams && chapter.chordDiagrams.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{chapter.chordDiagrams.length} diagramas</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-slate-100 tracking-tight">
                    {chapter.title}
                  </h3>
                  {chapter.subtitle && (
                    <p className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-400 mt-0.5">
                      {chapter.subtitle}
                    </p>
                  )}
                  <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                    {chapter.intro}
                  </p>

                  {/* Key Takeaways */}
                  {chapter.keyTakeaways.length > 0 && (
                    <div className="mt-3.5 rounded-xl bg-stone-50 dark:bg-slate-900/70 border border-stone-200/80 dark:border-slate-800 p-3.5">
                      <div className="text-xs font-bold text-amber-900 dark:text-amber-400 mb-1.5">
                        Claves metodológicas de William Leavitt
                      </div>
                      <ul className="space-y-1 text-xs text-stone-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                        {chapter.keyTakeaways.map((tip, tIdx) => (
                          <li key={tIdx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Theory Notes */}
                {chapter.theoryNotes && chapter.theoryNotes.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {chapter.theoryNotes.map((note, nIdx) => (
                      <div
                        key={nIdx}
                        className="rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/60 dark:bg-slate-900/40 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-xs sm:text-sm font-bold text-stone-900 dark:text-slate-100">
                            {note.title}
                          </h4>
                          {note.page && (
                            <span className="text-[11px] font-mono-tab text-amber-800 dark:text-amber-400 shrink-0">
                              {note.page}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                          {note.body}
                        </p>
                        {note.bullets && note.bullets.length > 0 && (
                          <ul className="space-y-1 text-xs text-stone-700 dark:text-slate-300 list-disc pl-4 pt-0.5 leading-relaxed">
                            {note.bullets.map((b, bIdx) => (
                              <li key={bIdx}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Chord Diagrams Grid (Unified with Parte III .chords-grid-4 / .chords-grid-2) */}
                {chapter.chordDiagrams && chapter.chordDiagrams.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-1.5">
                      <h4 className="font-display text-base font-extrabold text-stone-900 dark:text-slate-100">
                        Diagramas de Acordes del Capítulo ({chapter.chordDiagrams.length})
                      </h4>
                      <span className="text-[11px] text-stone-500 dark:text-slate-400">
                        Clic en cada nota para oírla · usa 3.ª / 5.ª / 7.ª arriba para resaltar intervalos
                      </span>
                    </div>
                    <div
                      className={
                        instrument === 'piano' || instrument === 'harmonica'
                          ? 'chords-grid-2'
                          : 'chords-grid-4'
                      }
                    >
                      {chapter.chordDiagrams.map((diag) => (
                        <LeavittChordBox
                          key={diag.id}
                          diagram={diag}
                          instrument={instrument}
                          bassStrings={bassStrings}
                          tuningId={tuningId}
                          pianoOctaves={pianoOctaves}
                          harmonicaKeyPc={harmonicaKeyPc}
                          darkMode={darkMode}
                          highlightIntervals={highlightIntervals}
                          transposeToGlobal={transposeToGlobal}
                          keyPc={keyPc}
                          preferFlats={globalKeyObj.preferFlats}
                          onOpenInExplorer={onOpenChordInExplorer}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Reference / Substitution / Scale-Chord Chart */}
                {chapter.substitutionChart && chapter.substitutionChart.length > 0 && (
                  <div className="rounded-xl border border-stone-200 dark:border-slate-800 overflow-hidden">
                    <div className="px-4 py-3 bg-stone-50 dark:bg-slate-900/70 border-b border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-bold text-stone-900 dark:text-slate-100">
                        {chapter.substitutionChartTitle ||
                          'Chord Simplification and Substitution Chart (p. 58)'}
                      </h4>
                      <span className="text-[11px] font-mono-tab text-amber-800 dark:text-amber-400">
                        {chapter.substitutionChartTitle
                          ? 'Referencia Berklee · William G. Leavitt'
                          : transposeToGlobal && globalSemiShiftFromC !== 0
                          ? `Transpuesta a ${globalKeyObj.sym}`
                          : 'Ejemplo base en C (trasladable a 12 tonos)'}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-stone-200 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-950/40 text-[11px] font-mono-tab text-stone-500 dark:text-slate-400">
                            <th className="py-2.5 px-3.5 font-semibold">
                              {chapter.substitutionChartHeaders?.[0] || 'Familia'}
                            </th>
                            <th className="py-2.5 px-3.5 font-semibold">
                              {chapter.substitutionChartHeaders?.[1] || 'Símbolos en Partitura'}
                            </th>
                            <th className="py-2.5 px-3.5 font-semibold">
                              {chapter.substitutionChartHeaders?.[2] || 'Sustituto Móvil'}
                            </th>
                            <th className="py-2.5 px-3.5 font-semibold">
                              {chapter.substitutionChartHeaders?.[3] || 'Regla de Leavitt'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-slate-800/80">
                          {chapter.substitutionChart.map((row) => {
                            const shift =
                              !chapter.substitutionChartTitle && transposeToGlobal
                                ? globalSemiShiftFromC
                                : 0;
                            const syms = row.symbols
                              .map((s) =>
                                shift !== 0
                                  ? transposeChordText(s, shift, globalKeyObj.preferFlats)
                                  : s
                              )
                              .join(', ');
                            const sub =
                              shift !== 0
                                ? transposeChordText(
                                    row.substitute,
                                    shift,
                                    globalKeyObj.preferFlats
                                  )
                                : row.substitute;
                            return (
                              <tr
                                key={row.category}
                                className="hover:bg-stone-50/70 dark:hover:bg-slate-900/30"
                              >
                                <td className="py-2.5 px-3.5 font-bold text-stone-900 dark:text-slate-100 whitespace-nowrap">
                                  {row.category}
                                </td>
                                <td className="py-2.5 px-3.5 font-mono-tab text-stone-700 dark:text-slate-300">
                                  {syms}
                                </td>
                                <td className="py-2.5 px-3.5 font-mono-tab font-bold text-amber-800 dark:text-amber-400 whitespace-nowrap">
                                  {sub}
                                </td>
                                <td className="py-2.5 px-3.5 text-stone-600 dark:text-slate-300">
                                  {row.rule}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Rhythm Accompaniment Studies */}
                {chapter.rhythmExercises && chapter.rhythmExercises.length > 0 && (
                  <div className="space-y-3">
                    {chapter.rhythmExercises.map((rhy) => (
                      <LeavittRhythmCard
                        key={rhy.id}
                        exercise={rhy}
                        instrument={instrument}
                        transposeToGlobal={transposeToGlobal}
                        keyPc={keyPc}
                        preferFlats={globalKeyObj.preferFlats}
                        darkMode={darkMode}
                        notationMode={notationMode}
                      />
                    ))}
                  </div>
                )}

                {/* Interactive Partitura + TAB Figures */}
                {chapter.figures.length > 0 && (
                  <div className="space-y-4">
                    {chapter.figures.map((fig) => (
                      <SongsterrFigureCard
                        key={fig.id}
                        figure={fig}
                        instrument={instrument}
                        bassStrings={bassStrings}
                        tuningId={tuningId}
                        pianoOctaves={pianoOctaves}
                        harmonicaKeyPc={harmonicaKeyPc}
                        keyPc={keyPc}
                        transposeToGlobal={transposeToGlobal}
                        darkMode={darkMode}
                        defaultNotationMode={
                          instrument === 'piano' || instrument === 'harmonica'
                            ? 'both'
                            : notationMode
                        }
                      />
                    ))}
                  </div>
                )}
              </section>
            </React.Fragment>
          );
        })
      )}

      {/* Prev / Next Chapter Navigation in Single Mode */}
      {viewMode === 'single' && currentChapterIdx >= 0 && (
        <div className="no-print flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={currentChapterIdx <= 0}
            onClick={() =>
              currentChapterIdx > 0 &&
              onJumpToSection(ALL_MODERN_METHOD_CHAPTERS[currentChapterIdx - 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200 disabled:opacity-40 hover:border-amber-500 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Capítulo anterior</span>
          </button>
          <button
            type="button"
            disabled={currentChapterIdx >= ALL_MODERN_METHOD_CHAPTERS.length - 1}
            onClick={() =>
              currentChapterIdx < ALL_MODERN_METHOD_CHAPTERS.length - 1 &&
              onJumpToSection(ALL_MODERN_METHOD_CHAPTERS[currentChapterIdx + 1].id)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 text-white disabled:opacity-40 hover:bg-amber-800 transition cursor-pointer"
          >
            <span>Siguiente capítulo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
