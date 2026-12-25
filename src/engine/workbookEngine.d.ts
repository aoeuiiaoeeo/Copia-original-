import type { NoteNotation } from '../utils/musicNotation';

export type InstrumentType = 'guitar' | 'bass' | 'piano' | 'harmonica';
export type BassStringCount = 4 | 5 | 6;

export interface TuningDef {
  id: string;
  name: string;
  strings: string[];
  midi: number[];
  stringsCount?: BassStringCount;
}

export interface KeyDef {
  pc: number;
  sym: string;
  name: string;
  preferFlats: boolean;
}

export interface ToneInfo {
  semi: number;
  deg: string;
  pc: number;
  note: string;
}

export interface FretNote {
  string: number;
  fret: number;
  midi: number;
  pc: number;
  deg: string;
  note: string;
  isRoot: boolean;
}

export interface PianoNote {
  midi: number;
  pc: number;
  deg: string;
  note: string;
  isRoot: boolean;
}

export interface CrespoLesson {
  num: number;
  title: string;
  items: CrespoItem[];
}

export interface CrespoItem {
  id?: string;
  name: string;
  chord: string;
  tones: { semi: number; deg: string; note: string }[];
  chordDegs: string[];
  lessonNum?: number;
  lessonTitle?: string;
}

export interface LatarskiChord {
  page: number;
  family: string;
  name: string;
  sym: string;
  scale: string;
  arp: [number, string][];
}

export interface ChordCatalogItem {
  id: string;
  family: string;
  name: string;
  sym: string;
  formula: string;
  tones: [number, string][];
}

export interface ProgressionStep {
  semi: number;
  typeId: string;
  roman: string;
}

export interface ChordProgressionDef {
  id: string;
  name: string;
  steps: ProgressionStep[];
}

export interface ScalePatternItem {
  id: string;
  page: number;
  family: string;
  name: string;
  formula: string;
  tones: [number, string][];
  primaryChords?: string;
  secondaryChords?: string;
}

export interface JorgeScaleItem {
  id: string;
  name: string;
  formula: string;
  tones: [number, string][];
  usage?: string;
}

export interface CochraneMode {
  name: string;
  bin: number;
  degStr?: string;
  note?: string;
}

export interface CochraneGroup {
  id: string;
  ch: string;
  name: string;
  note?: string;
  modes: CochraneMode[];
}

export interface WarmupRoutineDef {
  id: string;
  name: string;
  desc?: string;
}

export interface RepoPdfResource {
  section: string;
  part?: number;
  title: string;
  file: string;
  url: string;
  downloadName: string;
}

export interface SidebarEntry {
  id: string;
  label: string;
}

export interface HighlightIntervals {
  third: boolean;
  fifth: boolean;
  seventh: boolean;
}

export interface EngineStatePatch {
  tuningId?: string;
  instrument?: InstrumentType;
  bassStrings?: BassStringCount;
  pianoOctaves?: 2 | 3;
  harmonicaKeyPc?: number;
  activePart?: number;
  viewMode?: 'all' | 'single';
  oledMode?: boolean;
  showL20Answers?: boolean;
  keyPc?: number;
  highlightIntervals?: HighlightIntervals;
  activeSectionId?: string;
  chordsFamilyFilter?: string;
  warmupRoutine?: string;
  regenerateRandom?: boolean;
  cochranePatch?: Record<string, unknown>;
  notation?: NoteNotation;
}

export interface EngineSnapshot {
  currentTuningId: string;
  STRING_NAMES: string[];
  STRING_OPEN_MIDI: number[];
  currentInstrument: InstrumentType;
  currentBassStrings: BassStringCount;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  activePart: number;
  viewMode: 'all' | 'single';
  oledMode: boolean;
  showL20Answers: boolean;
  activeWarmupRoutine: string;
  chordsFamilyFilter: string;
  cochraneState: {
    chapterId: string;
    groupId: string;
    modeIdx: number;
    superOffset: number;
    cycleTab: string;
  };
  highlightIntervals: HighlightIntervals;
  keyPc: number;
  notation: NoteNotation;
}

export const TUNINGS: TuningDef[];
export const BASS_TUNINGS: TuningDef[];
export function getTuningsForInstrument(inst?: InstrumentType, bassStrings?: BassStringCount): TuningDef[];
export function getActiveTuningObj(): TuningDef;
export const LATARSKI_KEYS: KeyDef[];
export const CRESPO_LESSONS: CrespoLesson[];
export const CRESPO_FLAT_ITEMS: (CrespoItem & { lessonNum: number; lessonTitle: string })[];
export const TRACKS_PROG: [string, string][];
export const LATARSKI_CHORDS: LatarskiChord[];
export const LATARSKI_SCALES: Record<string, [number, string][]>;
export const CHORD_LIBRARY_CATALOG: ChordCatalogItem[];
export const CHORD_PROGRESSIONS: ChordProgressionDef[];
export const SHAPE_PALETTE: { line: string; border: string; badgeBg: string }[];
export const TRIAD_STRING_SETS: Record<string, number[]>;
export const LATARSKI_SCALE_PATTERNS: ScalePatternItem[];
export const JORGE_FERNANDEZ_SCALES: JorgeScaleItem[];
export const COCHRANE_BOOK_GROUPS: CochraneGroup[];
export const EMBELLISH_SECTIONS: { id: string; title: string }[];
export interface ChordOrbitItem {
  page: number;
  family: string;
  name: string;
  sym: string;
  formula: string;
  imp: string;
  tones: [number, string][];
  ess: number[];
  comment: string;
}
export const CHORD_ORBITS_40: ChordOrbitItem[];
export const TECH_SECTIONS: { id: string; title: string }[];
export const WARMUP_ROUTINES: WarmupRoutineDef[];
export const REPO_PDF_RESOURCES: RepoPdfResource[];

export function setEngineState(patch: EngineStatePatch): void;
export function getEngineSnapshot(): EngineSnapshot;
export function getSidebarEntriesForPart(partNum: number, keyPc?: number): SidebarEntry[];
export function renderActiveBookIntoDOM(partNum: number): void;
export function hydrateSectionIfNeeded(sectionId: string): void;
export function triggerMetroSyncForButton(btn: HTMLElement): void;
export function toggleL20AnswersInEngine(): boolean;
export function setChordsFamilyInEngine(fam: string): void;
export function setWarmupRoutineInEngine(routineId: string): void;
export function setCochraneActionInEngine(action: string, value: string, extra?: string): void;

export function applyTuning(tuningId: string): void;
export function toRoman(n: number): string;
export function getSvgTheme(): Record<string, string>;
export function getNotePillColors(deg: string, isRoot: boolean): { fill: string; stroke: string; textFill: string };
export function buildTransposedTones(pairs: [number, string][], rootPc: number, preferFlats?: boolean): ToneInfo[];
export function transposeCrespoTones(tones: { semi: number; deg: string; note: string }[], rootPc: number): ToneInfo[];
export function transposeCrespoChordLabel(chordStr: string, keySym: string): string;
export function getCrespoWindowsForKey(rootPc: number): [number, number][];
export function getWindowNotes(tones: ToneInfo[], startFret: number, endFret: number, rootPc: number): FretNote[];
export function getLatarskiFiveForms(rootPc: number): { formNum: number; win: [number, number]; bassString: number }[];
export function buildExactLatarskiVoicing(
  page: number,
  formIdx: number,
  sf: number,
  arpTones: ToneInfo[],
  rootPc: number
): { notesList: FretNote[]; mutedStrings: number[] } | null;
export function buildChordVoicing(
  arpTones: ToneInfo[],
  startFret: number,
  endFret: number,
  rootPc: number,
  prefBassString?: number,
  extraMuted?: number[]
): { notesList: FretNote[]; mutedStrings: number[] };
export function buildOpenVoicing(
  tones: ToneInfo[],
  rootPc: number,
  chordId?: string | null,
  customShapeKey?: string | null
): { notes: FretNote[]; mutedStrings: number[]; barreFret: number | null; barreStrings: number[] };
export function buildTriadVoicings(
  tones: ToneInfo[],
  rootPc: number,
  stringSetKey?: string,
  targetCenterFret?: number | null
): { notes: FretNote[]; mutedStrings: number[]; minF: number; maxF: number; center: number; invName: string; barreFret: number | null; barreStrings: number[] }[];
export function buildBarreVoicings(
  tones: ToneInfo[],
  rootPc: number,
  targetCenterFret?: number | null
): { notes: FretNote[]; mutedStrings: number[]; minF: number; maxF: number; center: number; invName: string; barreFret: number | null; barreStrings: number[] }[];
export function buildSeventhVoicings(
  tones: ToneInfo[],
  rootPc: number,
  targetCenterFret?: number | null
): { notes: FretNote[]; mutedStrings: number[]; minF: number; maxF: number; center: number; invName: string; barreFret: number | null; barreStrings: number[] }[];
export function buildPowerChordVoicings(
  tones: ToneInfo[],
  rootPc: number,
  targetCenterFret?: number | null
): { notes: FretNote[]; mutedStrings: number[]; minF: number; maxF: number; center: number; invName: string; barreFret: number | null; barreStrings: number[] }[];
export function getChordBuilderObj(typeId: string): ChordCatalogItem;
export function getPianoScaleNotesInRange(tones: ToneInfo[], rootPc: number, startMidi: number, endMidi: number): PianoNote[];
export function buildPianoInversionNotes(
  tones: ToneInfo[],
  rootPc: number,
  invIdx?: number,
  baseMidi?: number,
  style?: string
): PianoNote[];
export function renderPianoKeyboardSVG(opts: Record<string, unknown>): string;
export function renderStructureStaffSVG(tones: ToneInfo[], chordLabel: string, chordDegsSet: Set<string>, rootPc: number): string;
export function renderRhythmStaffSVG(bars: { chord?: string; scale?: string; repeat?: boolean }[], caption?: string): string;
export function renderNoteCircleSVG(cx: number, cy: number, r: number, deg: string, note: string, colors: { fill: string; stroke: string; textFill: string }, strokeW?: number): string;
export function getCochraneCagedWindows(rootPc: number): { formNum: number; label: string; win: [number, number] }[];
export function parseCochraneDegrees(degStr: string): { semi: number; deg: string }[];
export function binToSemis(bin: number): number[];
export function getCochraneSpelling(semis: number[]): { semi: number; deg: string }[];
export function applyViewModeVisibility(): void;
export function clearLiveHighlights(): void;
export function formatStepStructure(tones: { semi: number }[], isScale?: boolean): string;
export function buildTonesPlayMidis(tones: { semi: number }[], rootPc: number, mode?: 'scale' | 'chord' | 'arpeggio'): number[];
export function parseChordSymToMidis(sym: string): number[];
