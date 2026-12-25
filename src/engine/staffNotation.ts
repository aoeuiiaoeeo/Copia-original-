/**
 * Standard musical notation (pentagrama / partitura) engraving engine.
 * Handles Treble & Bass clef math, key signatures, in-measure accidental memory,
 * diatonic note spelling, ledger lines, rhythmic notehead/stem/beam classification,
 * and clean SVG geometry synchronized with TAB columns.
 */

import { StumpScaleId } from '../data/joeStumpTypes';

export type ClefType = 'treble' | 'bass';

export interface KeySignatureSpec {
  /** Number of sharps (>0) or flats (<0), 0 for C major / A minor */
  fifths: number;
  /** Diatonic steps where each accidental symbol is drawn on the given clef */
  positions: number[];
  /** Accidental map by letter ('A'..'G') -> '#' | 'b' */
  letterAcc: Record<string, '#' | 'b'>;
  /** Whether flats should be preferred when spelling chromatic notes */
  preferFlats: boolean;
}

const DIATONIC_INDEX: Record<string, number> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  B: 6,
};

const BASE_PC_BY_LETTER: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

// Standard engraving staff steps for key signature accidentals
// Treble clef: E4=30 (line 1), F5=38 (line 5)
const TREBLE_SHARP_STEPS = [38, 35, 39, 36, 33, 37, 34]; // F5 C5 G5 D5 A4 E5 B4
const TREBLE_FLAT_STEPS = [34, 37, 33, 36, 32, 35, 31]; // B4 E5 A4 D5 G4 C5 F4

// Bass clef: G2=18 (line 1), A3=26 (line 5)
const BASS_SHARP_STEPS = [24, 21, 25, 22, 19, 23, 20]; // F3 C3 G3 D3 A2 E3 B2
const BASS_FLAT_STEPS = [20, 23, 19, 22, 18, 21, 17]; // B2 E3 A2 D3 G2 C3 F2

const MAJOR_FIFTHS_BY_PC: Record<number, number> = {
  0: 0,   // C
  7: 1,   // G (1#)
  2: 2,   // D (2#)
  9: 3,   // A (3#)
  4: 4,   // E (4#)
  11: 5,  // B (5#)
  6: 6,   // F# (6#)
  5: -1,  // F (1b)
  10: -2, // Bb (2b)
  3: -3,  // Eb (3b)
  8: -4,  // Ab (4b)
  1: -5,  // Db (5b)
};

const MINOR_SCALES = new Set<StumpScaleId>([
  'minor',
  'harm_minor',
  'melodic_minor',
  'mixed_minor',
  'minor_triad',
  'min7',
  'min_pent',
  'hex_minor',
  'blues_minor',
]);

const MAJOR_KEY_SCALES = new Set<StumpScaleId>([
  'major',
  'major_triad',
  'maj7',
  'maj_pent',
  'bebop_maj',
]);

/**
 * Determine the proper standard key signature for a given root pitch class and scale.
 */
export function resolveKeySignature(
  rootPc: number,
  scaleId: StumpScaleId,
  clef: ClefType,
  fallbackPreferFlats: boolean
): KeySignatureSpec {
  const normPc = ((rootPc % 12) + 12) % 12;
  let fifths = 0;

  if (MAJOR_KEY_SCALES.has(scaleId)) {
    fifths = MAJOR_FIFTHS_BY_PC[normPc] ?? 0;
  } else if (MINOR_SCALES.has(scaleId)) {
    // Relative major sits 3 semitones above the minor tonic
    const relMajPc = (normPc + 3) % 12;
    fifths = MAJOR_FIFTHS_BY_PC[relMajPc] ?? 0;
  } else if (scaleId === 'mixolydian') {
    // Mixolydian = 5th mode of Major (major key is 5 semitones above / 7 below)
    const parentMaj = (normPc + 5) % 12;
    fifths = MAJOR_FIFTHS_BY_PC[parentMaj] ?? 0;
  } else if (scaleId === 'dorian') {
    const parentMaj = (normPc + 10) % 12;
    fifths = MAJOR_FIFTHS_BY_PC[parentMaj] ?? 0;
  } else {
    fifths = 0;
  }

  const letterAcc: Record<string, '#' | 'b'> = {};
  const positions: number[] = [];

  if (fifths > 0) {
    const stepTable = clef === 'bass' ? BASS_SHARP_STEPS : TREBLE_SHARP_STEPS;
    for (let i = 0; i < fifths; i++) {
      letterAcc[SHARP_ORDER[i]] = '#';
      positions.push(stepTable[i]);
    }
  } else if (fifths < 0) {
    const count = Math.abs(fifths);
    const stepTable = clef === 'bass' ? BASS_FLAT_STEPS : TREBLE_FLAT_STEPS;
    for (let i = 0; i < count; i++) {
      letterAcc[FLAT_ORDER[i]] = 'b';
      positions.push(stepTable[i]);
    }
  }

  const preferFlats = fifths < 0 ? true : fifths > 0 ? false : fallbackPreferFlats;
  return { fifths, positions, letterAcc, preferFlats };
}

/**
 * Spell a MIDI pitch class into letter + accidental consistent with the active key signature.
 */
function spellPitchClass(
  pc: number,
  keySig: KeySignatureSpec
): { letter: string; acc: '' | '#' | 'b' } {
  const norm = ((pc % 12) + 12) % 12;

  // 1. Check if this pitch class is directly diatonic in the key signature!
  for (const letter of ['C', 'D', 'E', 'F', 'G', 'A', 'B']) {
    const sigAcc = keySig.letterAcc[letter] || '';
    const sigOff = sigAcc === '#' ? 1 : sigAcc === 'b' ? -1 : 0;
    if (((BASE_PC_BY_LETTER[letter] + sigOff) % 12 + 12) % 12 === norm) {
      return { letter, acc: sigAcc };
    }
  }

  // 2. Otherwise check natural white keys first
  const naturalMap: Record<number, string> = {
    0: 'C',
    2: 'D',
    4: 'E',
    5: 'F',
    7: 'G',
    9: 'A',
    11: 'B',
  };
  if (naturalMap[norm]) {
    return { letter: naturalMap[norm], acc: '' };
  }

  // 3. Chromatic black key: prefer flat or sharp matching key signature
  if (keySig.preferFlats) {
    const flatMap: Record<number, { letter: string; acc: 'b' }> = {
      1: { letter: 'D', acc: 'b' },
      3: { letter: 'E', acc: 'b' },
      6: { letter: 'G', acc: 'b' },
      8: { letter: 'A', acc: 'b' },
      10: { letter: 'B', acc: 'b' },
    };
    return flatMap[norm];
  }

  const sharpMap: Record<number, { letter: string; acc: '#' }> = {
    1: { letter: 'C', acc: '#' },
    3: { letter: 'D', acc: '#' },
    6: { letter: 'F', acc: '#' },
    8: { letter: 'G', acc: '#' },
    10: { letter: 'A', acc: '#' },
  };
  return sharpMap[norm];
}

export interface StaffNoteSpec {
  step: number;
  midi: number;
  letter: string;
  /** Sounding accidental: '', '#', or 'b' */
  pitchAcc: '' | '#' | 'b';
  /** Printed accidental glyph needed in this measure: '', '♯', '♭', or '♮' */
  displayAcc: '' | '♯' | '♭' | '♮';
  isRoot: boolean;
  /** Horizontal notehead offset for harmonic 2nd intervals in chords */
  xOffset: number;
}

export type NoteValueKind =
  | 'whole'
  | 'dotted-half'
  | 'half'
  | 'dotted-quarter'
  | 'quarter'
  | 'quarter-triplet'
  | 'dotted-eighth'
  | 'eighth'
  | 'triplet-eighth'
  | 'sixteenth';

export interface StaffColumnSpec {
  colIdx: number;
  durBeats: number;
  kind: NoteValueKind;
  isHollow: boolean;
  hasStem: boolean;
  isDotted: boolean;
  beamCount: 0 | 1 | 2;
  tupletNum: '' | '3' | '6';
  isRest: boolean;
  notes: StaffNoteSpec[];
  minStep: number;
  maxStep: number;
}

export function classifyDuration(durBeats: number): {
  kind: NoteValueKind;
  isHollow: boolean;
  hasStem: boolean;
  isDotted: boolean;
  beamCount: 0 | 1 | 2;
  tupletNum: '' | '3' | '6';
} {
  if (durBeats >= 3.5) {
    return { kind: 'whole', isHollow: true, hasStem: false, isDotted: false, beamCount: 0, tupletNum: '' };
  }
  if (durBeats >= 2.75) {
    return { kind: 'dotted-half', isHollow: true, hasStem: true, isDotted: true, beamCount: 0, tupletNum: '' };
  }
  if (durBeats >= 1.75) {
    return { kind: 'half', isHollow: true, hasStem: true, isDotted: false, beamCount: 0, tupletNum: '' };
  }
  if (durBeats >= 1.35) {
    return { kind: 'dotted-quarter', isHollow: false, hasStem: true, isDotted: true, beamCount: 0, tupletNum: '' };
  }
  if (durBeats >= 0.88) {
    return { kind: 'quarter', isHollow: false, hasStem: true, isDotted: false, beamCount: 0, tupletNum: '' };
  }
  if (durBeats >= 0.71) {
    return { kind: 'dotted-eighth', isHollow: false, hasStem: true, isDotted: true, beamCount: 1, tupletNum: '' };
  }
  if (durBeats >= 0.6) {
    return { kind: 'quarter-triplet', isHollow: false, hasStem: true, isDotted: false, beamCount: 0, tupletNum: '3' };
  }
  if (durBeats >= 0.42) {
    return { kind: 'eighth', isHollow: false, hasStem: true, isDotted: false, beamCount: 1, tupletNum: '' };
  }
  if (durBeats >= 0.29) {
    return { kind: 'triplet-eighth', isHollow: false, hasStem: true, isDotted: false, beamCount: 1, tupletNum: '3' };
  }
  if (durBeats >= 0.145 && durBeats <= 0.19) {
    return { kind: 'sixteenth', isHollow: false, hasStem: true, isDotted: false, beamCount: 2, tupletNum: '6' };
  }
  return { kind: 'sixteenth', isHollow: false, hasStem: true, isDotted: false, beamCount: 2, tupletNum: '' };
}

/**
 * Convert an array of resolved TAB columns into engraved StaffColumnSpec[]
 * with proper measure-scoped accidental tracking and chord second-interval offsets.
 */
export function buildStaffColumns(
  columns: {
    idx: number;
    durBeats: number;
    isRest: boolean;
    bar?: string | boolean;
    notes: { midi: number; isRoot: boolean }[];
  }[],
  keySig: KeySignatureSpec,
  octaveShiftSemis: number
): StaffColumnSpec[] {
  // Active accidental state per diatonic step within the current measure
  let measureAcc = new Map<number, '' | '#' | 'b'>();

  return columns.map((col, idx) => {
    if (idx > 0 && col.bar) {
      measureAcc = new Map();
    }

    const durInfo = classifyDuration(col.durBeats);
    if (col.isRest || col.notes.length === 0) {
      return {
        colIdx: col.idx,
        durBeats: col.durBeats,
        ...durInfo,
        isRest: true,
        notes: [],
        minStep: 34,
        maxStep: 34,
      };
    }

    const mapped: StaffNoteSpec[] = col.notes
      .map((nt) => {
        const writtenMidi = nt.midi + octaveShiftSemis;
        const pc = ((writtenMidi % 12) + 12) % 12;
        const { letter, acc } = spellPitchClass(pc, keySig);
        const accOff = acc === '#' ? 1 : acc === 'b' ? -1 : 0;
        const oct = Math.round((writtenMidi - (BASE_PC_BY_LETTER[letter] + accOff)) / 12) - 1;
        const step = oct * 7 + DIATONIC_INDEX[letter];

        const prevState = measureAcc.has(step)
          ? measureAcc.get(step)!
          : keySig.letterAcc[letter] || '';

        let displayAcc: '' | '♯' | '♭' | '♮' = '';
        if (acc !== prevState) {
          displayAcc = acc === '#' ? '♯' : acc === 'b' ? '♭' : '♮';
          measureAcc.set(step, acc);
        }

        return {
          step,
          midi: nt.midi,
          letter,
          pitchAcc: acc,
          displayAcc,
          isRoot: nt.isRoot,
          xOffset: 0,
        };
      })
      .sort((a, b) => a.step - b.step);

    // Offset noteheads when a chord contains a harmonic 2nd (step diff === 1)
    for (let i = 1; i < mapped.length; i++) {
      if (mapped[i].step - mapped[i - 1].step === 1 && mapped[i - 1].xOffset === 0) {
        mapped[i].xOffset = 9.5;
      }
    }

    return {
      colIdx: col.idx,
      durBeats: col.durBeats,
      ...durInfo,
      isRest: false,
      notes: mapped,
      minStep: mapped[0].step,
      maxStep: mapped[mapped.length - 1].step,
    };
  });
}

/**
 * Group consecutive beamable staff columns (beamCount >= 1) within a slice,
 * never crossing internal barlines or non-beamable values (quarter/half/whole/rest).
 */
export function buildStaffBeamGroups(
  slice: StaffColumnSpec[],
  barBreakSet: Set<number>,
  maxGroupSize: number
): { start: number; end: number; beamCount: 1 | 2; tupletNum: '' | '3' | '6' }[] {
  const groups: { start: number; end: number; beamCount: 1 | 2; tupletNum: '' | '3' | '6' }[] = [];
  let i = 0;

  while (i < slice.length) {
    const cur = slice[i];
    if (cur.isRest || cur.beamCount === 0) {
      i++;
      continue;
    }

    // Determine natural group size for this rhythmic value
    const cap =
      cur.tupletNum === '3'
        ? 3
        : cur.tupletNum === '6'
        ? 6
        : cur.kind === 'dotted-eighth'
        ? 2
        : maxGroupSize;

    let j = i;
    let minBeam: 1 | 2 = cur.beamCount as 1 | 2;
    let tup: '' | '3' | '6' = cur.tupletNum;

    while (
      j + 1 < slice.length &&
      j - i + 1 < cap &&
      !barBreakSet.has(j + 1) &&
      !slice[j + 1].isRest &&
      slice[j + 1].beamCount > 0 &&
      slice[j + 1].tupletNum === tup
    ) {
      j++;
      if (slice[j].beamCount === 1) minBeam = 1;
    }

    groups.push({ start: i, end: j, beamCount: minBeam, tupletNum: tup });
    i = j + 1;
  }

  return groups;
}
