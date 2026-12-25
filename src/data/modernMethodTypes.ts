import { StumpFigure } from './joeStumpTypes';

export interface LeavittChordDiagram {
  id: string;
  name: string;
  subtitle?: string;
  /** True for movable (no open strings) forms, false for open-position forms */
  movable: boolean;
  /** Fret numbers from 6th string (low E) to 1st string (high e): -1 = muted (X), 0 = open, >=1 = fret */
  frets: [number, number, number, number, number, number];
  /** Finger numbers or labels shown below each string (e.g. 'X', '0', '1', '2', '3', '4', '(1)') */
  fingers: [string, string, string, string, string, string];
  /** Optional 0-based string indices (0=6th .. 5=1st) where the root note sits */
  rootStrings: number[];
  /** Optional 0-based string indices for parenthesized optional tones */
  optionalStrings?: number[];
  /** Starting fret shown at top of diagram (1 for open or 1st pos) */
  baseFret?: number;
  /** Roman numeral position label (e.g. 'I', 'III', '(V)') */
  positionLabel?: string;
  /** Short pedagogical note from Leavitt */
  note?: string;
  /** Derived-from label for Section II chord families */
  derivedFrom?: string;
}

export interface LeavittRhythmBar {
  chords: string[];
  position?: string;
  beatsLabel?: string;
}

export interface LeavittRhythmExercise {
  id: string;
  title: string;
  page: string;
  timeSig: '4/4' | '3/4' | '2/4' | '6/8' | '5/4';
  feel: string;
  origKeyPc: number;
  bpm: number;
  note?: string;
  bars: LeavittRhythmBar[];
}

export interface LeavittSubRow {
  category: string;
  symbols: string[];
  substitute: string;
  rule: string;
}

export interface LeavittTheoryNote {
  title: string;
  page?: string;
  body: string;
  bullets?: string[];
}

export interface LeavittFingeringTypeSpec {
  id: 'type1' | 'type1a' | 'type2' | 'type3' | 'type4';
  code: string;
  name: string;
  pos2Key: string;
  pos2KeyPc: number;
  rootStringDesc: string;
  stretchRule: string;
  /** Positions & keys taught in Vol. 1 */
  vol1Positions: { pos: string; fret: number; key: string }[];
  /** Exact TAB steps of the canonical Position II scale (ascending + descending) */
  tabNotes: [number, number][];
}

export interface ModernMethodChapter {
  id: string;
  volume: 1 | 2 | 3;
  section: 1 | 2;
  chapterNum: number;
  shortLabel: string;
  title: string;
  subtitle?: string;
  pages: string;
  intro: string;
  keyTakeaways: string[];
  theoryNotes?: LeavittTheoryNote[];
  chordDiagrams?: LeavittChordDiagram[];
  rhythmExercises?: LeavittRhythmExercise[];
  substitutionChart?: LeavittSubRow[];
  substitutionChartTitle?: string;
  substitutionChartHeaders?: [string, string, string, string];
  figures: StumpFigure[];
}

export interface ModernMethodVolumeMeta {
  volumeNum: 1 | 2 | 3;
  title: string;
  subtitle: string;
  author: string;
  publisher: string;
  year: string;
  pagesRange: string;
  summary: string;
  status: 'complete' | 'pending';
}
