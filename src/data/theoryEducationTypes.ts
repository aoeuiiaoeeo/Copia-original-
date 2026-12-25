import { StumpFigure } from './joeStumpTypes';

export interface TheoryScaleItem {
  id: string;
  name: string;
  altName?: string;
  category:
    | 'major_mode'
    | 'melodic_minor_mode'
    | 'harmonic_minor_mode'
    | 'symmetric'
    | 'pentatonic_blues'
    | 'bebop'
    | 'synthetic'
    | 'arpeggio';
  parentInfo?: string;
  characteristicDegree?: string;
  isScale: boolean;
  tones: [number, string][];
  targetChords: string;
  modalProg?: string;
  notes?: string;
}

export interface TheoryConceptBlock {
  id: string;
  title: string;
  subtitle?: string;
  body: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
    /** Optional 0-based column index whose values should be transposed with keyPc */
    transposeCols?: number[];
  };
  callout?: {
    label: string;
    text: string;
  };
}

export interface TheoryQuizQuestion {
  num: number;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface TheoryQuizDef {
  id: string;
  quizNumber: number;
  title: string;
  subtitle: string;
  questions: TheoryQuizQuestion[];
}

export type EarDrillAudioPayload =
  | { kind: 'interval'; semitones: number; harmonicThenMelodic?: boolean }
  | { kind: 'triad'; intervals: number[]; rootOffset?: number }
  | { kind: 'progression'; chords: number[][]; playTonicFirst?: boolean }
  | { kind: 'scale'; intervals: number[]; twoOctaves?: boolean }
  | { kind: 'arpeggio'; intervals: number[]; twoOctaves?: boolean };

export interface EarDrillItem {
  num: number;
  section?: string;
  prompt?: string;
  options: string[];
  correctIdx: number;
  answerLabel: string;
  audio: EarDrillAudioPayload;
}

export interface EarTrainingDrillDef {
  id: string;
  drillNumber: number;
  title: string;
  trackRef: string;
  instructions: string;
  items: EarDrillItem[];
}

export interface ChordFormulaEntry {
  family: 'Tríadas' | 'Sextas y Suspendidos' | 'Séptimas' | 'Extendidos (9, 11, 13)' | 'Alterados' | 'Slash y Poliacordes';
  name: string;
  symbol: string;
  tones: [number, string][];
  usage: string;
  omittable?: string;
}

export interface ChordScaleSyllabusRow {
  group: 'Mayores' | 'Menores' | 'Dominantes' | 'Suspendidos' | 'Disminuidos';
  chords: string;
  functionLabel: string;
  scales: string;
  comments: string;
}

export interface GlossaryEntry {
  term: string;
  termEs: string;
  definition: string;
  unitRef: string;
}

export interface TheoryUnit {
  id: string;
  unitNum: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  topicsSummary: string;
  intro: string;
  keyTakeaways: string[];
  concepts: TheoryConceptBlock[];
  scales?: TheoryScaleItem[];
  figures?: StumpFigure[];
  quizzes?: TheoryQuizDef[];
  earDrills?: EarTrainingDrillDef[];
  interactiveWidget?:
    | 'circle_of_fifths'
    | 'interval_lab'
    | 'chord_formulas'
    | 'diatonic_harmonizer'
    | 'modal_lab'
    | 'chord_scale_syllabus'
    | 'glossary';
}
