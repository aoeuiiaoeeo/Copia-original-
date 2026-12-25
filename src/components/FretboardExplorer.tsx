import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Layers,
  LayoutList,
  Music2,
  Play,
  Volume2,
} from 'lucide-react';
import {
  BASS_TUNINGS,
  BassStringCount,
  CHORD_LIBRARY_CATALOG,
  CHORD_ORBITS_40,
  CHORD_PROGRESSIONS,
  COCHRANE_BOOK_GROUPS,
  CRESPO_FLAT_ITEMS,
  CRESPO_LESSONS,
  InstrumentType,
  JORGE_FERNANDEZ_SCALES,
  LATARSKI_CHORDS,
  LATARSKI_KEYS,
  LATARSKI_SCALES,
  LATARSKI_SCALE_PATTERNS,
  TUNINGS,
  ToneInfo,
  binToSemis,
  buildChordVoicing,
  buildExactLatarskiVoicing,
  buildPianoInversionNotes,
  buildTransposedTones,
  formatStepStructure,
  getCochraneCagedWindows,
  getCochraneSpelling,
  getCrespoWindowsForKey,
  getEngineSnapshot,
  getLatarskiFiveForms,
  getPianoScaleNotesInRange,
  getTuningsForInstrument,
  renderRhythmStaffSVG,
  renderStructureStaffSVG,
  toRoman,
  transposeCrespoChordLabel,
  transposeCrespoTones,
} from '../engine/workbookEngine';
import {
  FretRangeMode,
  FretboardChordShape,
  NoteDisplayMode,
  PianoChordShape,
  PositionBracket,
  buildFixedArbitraryProgressionShapes,
  buildFixedPianoArbitraryProgressionShapes,
  buildFixedPianoProgressionShapes,
  buildFixedPianoSingleChordShapes,
  buildFixedProgressionShapes,
  buildFixedSingleChordShapes,
  renderFixedHorizontalFretboardSVG,
  renderFixedPianoKeyboardSVG,
} from '../engine/fixedFretboardEngine';
import {
  ALL_LEAVITT_CHORDS_FLAT,
  ALL_LEAVITT_STUDIES_FLAT,
  ALL_LINEAR_FIGURES_FLAT,
  ALL_LINEAR_STANDARDS,
  ALL_STUMP_FIGURES_FLAT,
  ALL_THEORY_CHORD_FORMULAS,
  ALL_THEORY_SCALES_FLAT,
  EXTENDED_STUMP_SCALES,
  LEAVITT_SCALE_SYSTEMS,
  buildFigureFretboardProjection,
  buildLeavittChordDiagramNotes,
  buildLeavittFingeringExactNotes,
  resolveLinearProgressionSection,
} from '../data/fretboardExtendedSources';
import {
  playChordProgression,
  playChordStrum,
  playMidiNote,
  playScaleSequence,
  stopAllAudio,
} from '../engine/audioSynth';
import {
  getHarmonicaKeyOption,
  getHarmonicaPositionInfo,
  renderHarmonicaDiagramSVG,
} from '../engine/harmonicaEngine';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  formatChordSymbol,
  formatKeyLabel,
  formatNoteName,
  formatNoteRange,
  formatProgressionText,
  formatTuningStrings,
} from '../utils/musicNotation';

export type ExplorerSource =
  | 'crespo'
  | 'latarski'
  | 'chords'
  | 'scales'
  | 'cochrane'
  | 'orbits'
  | 'stump'
  | 'theory'
  | 'linear'
  | 'leavitt';

export interface ExplorerState {
  source: ExplorerSource;
  crespoIdx: number;
  crespoFormula: string;
  latarskiIdx: number;
  latarskiDivision: 'chord' | 'arpeggio' | 'scale';
  latarskiForm: string;
  chordMode: 'progression' | 'single';
  chordTypeId: string;
  chordVoicingStyle: 'open' | 'triads' | 'barre' | 'seventh';
  triadStringSet: '1-3' | '2-4' | '3-5' | '4-6';
  progressionId: string;
  progActiveStep: string;
  progLayout: 'combined' | 'stacked';
  customProg: { semi: number; typeId: string }[];
  scaleIdx: number;
  scalePattern: string;
  cochraneGroupIdx: number;
  cochraneModeIdx: number;
  cochraneBox: string;
  // Part IX — Chord Orbits (Latarski)
  orbitIdx: number;
  orbitView: 'arpeggio' | 'voicing';
  orbitForm: string;
  // Part X — Joe Stump (Shred & Sweep)
  stumpMode: 'scales' | 'figures';
  stumpScaleIdx: number;
  stumpFigureIdx: number;
  stumpPosition: string;
  // Part XI — Integrated Theory (Latarski + Kolb)
  theoryMode: 'scales' | 'chords';
  theoryScaleIdx: number;
  theoryChordIdx: number;
  theoryPosition: string;
  // Part XII — Linear Harmony (Bert Ligon)
  linearMode: 'standards' | 'figures';
  linearStandardIdx: number;
  linearSectionIdx: number;
  linearActiveStep: string;
  linearFigureIdx: number;
  // Part XIII — Modern Method (William G. Leavitt Vol. 1-3)
  leavittMode: 'scales' | 'chords' | 'studies';
  leavittScaleIdx: number;
  leavittPosition: string;
  leavittChordIdx: number;
  leavittStudyVol: 'all' | '1' | '2' | '3';
  leavittStudyIdx: number;
  // Display & visualization controls
  showOutsideDimmed: boolean;
  showAllNotes: boolean;
  showShapeLines: boolean;
  showVoiceLeading: boolean;
  showBrackets: boolean;
  fretRange: FretRangeMode;
  displayMode: NoteDisplayMode;
  pianoFocus: 'all' | 'central';
  pianoLatarskiInv: string;
  pianoVoicingStyle: 'closed' | 'triads' | 'spread' | 'drop2';
}

export const INITIAL_EXPLORER_STATE: ExplorerState = {
  source: 'crespo',
  crespoIdx: 0,
  crespoFormula: 'all',
  latarskiIdx: 2,
  latarskiDivision: 'scale',
  latarskiForm: 'all',
  chordMode: 'progression',
  chordTypeId: 'maj',
  chordVoicingStyle: 'triads',
  triadStringSet: '1-3',
  progressionId: 'ii_V_I',
  progActiveStep: 'all',
  progLayout: 'combined',
  customProg: [
    { semi: 0, typeId: 'maj7' },
    { semi: 9, typeId: 'm7' },
    { semi: 2, typeId: 'm7' },
    { semi: 7, typeId: '7' },
  ],
  scaleIdx: 0,
  scalePattern: 'all',
  cochraneGroupIdx: 0,
  cochraneModeIdx: 0,
  cochraneBox: 'all',
  orbitIdx: 2, // Maj7th default
  orbitView: 'arpeggio',
  orbitForm: 'all',
  stumpMode: 'scales',
  stumpScaleIdx: 0, // Harmonic Minor
  stumpFigureIdx: 0,
  stumpPosition: 'all',
  theoryMode: 'scales',
  theoryScaleIdx: 0,
  theoryChordIdx: 0,
  theoryPosition: 'all',
  linearMode: 'standards',
  linearStandardIdx: 0,
  linearSectionIdx: 0,
  linearActiveStep: 'all',
  linearFigureIdx: 0,
  leavittMode: 'scales',
  leavittScaleIdx: 0,
  leavittPosition: 'exact',
  leavittChordIdx: 0,
  leavittStudyVol: 'all',
  leavittStudyIdx: 0,
  showOutsideDimmed: true,
  showAllNotes: true,
  showShapeLines: true,
  showVoiceLeading: true,
  showBrackets: true,
  fretRange: '0-22',
  displayMode: 'both',
  pianoFocus: 'all',
  pianoLatarskiInv: '0',
  pianoVoicingStyle: 'closed',
};

interface FretboardExplorerProps {
  state: ExplorerState;
  onChangeState: React.Dispatch<React.SetStateAction<ExplorerState>>;
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  harmonicaKeyPc: number;
  keyPc: number;
  onKeyPcChange: (pc: number) => void;
  tuningId: string;
  onTuningChange?: (tuningId: string) => void;
  onBassStringsChange?: (count: BassStringCount) => void;
  darkMode: boolean;
  highlightKey: string;
}

const ALL_SCALES_COMBINED = [
  ...LATARSKI_SCALE_PATTERNS.map((s) => ({
    kind: 'latarski' as const,
    id: s.id,
    label: `p.${s.page} · ${s.name}`,
    family: s.family || 'Scale Patterns (Latarski)',
    name: s.name,
    formula: s.formula,
    tones: s.tones,
    hint: s.primaryChords || '',
  })),
  ...JORGE_FERNANDEZ_SCALES.map((s) => ({
    kind: 'fernandez' as const,
    id: s.id,
    label: `J. Fernández · ${s.name}`,
    family: 'Jorge Fernández (Complemento)',
    name: s.name,
    formula: s.formula,
    tones: s.tones,
    hint: s.usage || '',
  })),
];

const SOURCE_TABS_ROW_1: { id: ExplorerSource; label: string }[] = [
  { id: 'crespo', label: 'Néstor Crespo (I)' },
  { id: 'latarski', label: 'Latarski Arpegios (II)' },
  { id: 'chords', label: 'Acordes y Prog. (III)' },
  { id: 'scales', label: 'Scale Patterns (VII)' },
  { id: 'cochrane', label: 'Cochrane (VIII)' },
];

const SOURCE_TABS_ROW_2: { id: ExplorerSource; label: string }[] = [
  { id: 'orbits', label: 'Órbitas 40 (IX)' },
  { id: 'stump', label: 'Joe Stump (X)' },
  { id: 'theory', label: 'Teoría Integral (XI)' },
  { id: 'linear', label: 'Armonía Lineal (XII)' },
  { id: 'leavitt', label: 'Modern Method (XIII)' },
];

export const FretboardExplorer: React.FC<FretboardExplorerProps> = ({
  state,
  onChangeState,
  instrument,
  bassStrings,
  harmonicaKeyPc,
  keyPc,
  onKeyPcChange,
  tuningId,
  onTuningChange,
  onBassStringsChange,
  darkMode,
  highlightKey,
}) => {
  const { notation } = useAppSettings();
  const [lastPlayedNote, setLastPlayedNote] = useState<string | null>(null);
  const [showAllTunings, setShowAllTunings] = useState(false);
  const isPiano = instrument === 'piano';
  const isHarmonica = instrument === 'harmonica';
  const isBass = instrument === 'bass';
  const showAllNotes = state.showAllNotes ?? true;
  const availableTunings = useMemo(
    () => getTuningsForInstrument(instrument, bassStrings),
    [instrument, bassStrings]
  );
  const allInstrumentTunings = isBass ? BASS_TUNINGS : TUNINGS;
  const totalStrings = isBass ? bassStrings : 6;
  const baseScaleMidi = isBass ? 36 : 60;
  const harmonicaKeyOpt = getHarmonicaKeyOption(harmonicaKeyPc);
  const harmonicaKeyDisplay = formatNoteName(harmonicaKeyOpt.label, notation);
  const harmonicaPosInfo = getHarmonicaPositionInfo(harmonicaKeyPc, keyPc);
  const availableTriadSets = (
    isBass && bassStrings === 4
      ? ['1-3', '2-4']
      : isBass && bassStrings === 5
      ? ['1-3', '2-4', '3-5']
      : ['1-3', '2-4', '3-5', '4-6']
  ) as readonly ('1-3' | '2-4' | '3-5' | '4-6')[];
  const effectiveTriadSet = availableTriadSets.includes(state.triadStringSet)
    ? state.triadStringSet
    : availableTriadSets[0];
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];
  const keyDisplayName = formatKeyLabel(keyObj.pc, notation);
  const keyDisplaySym = formatNoteName(keyObj.sym, notation);

  useEffect(() => {
    if (!lastPlayedNote) return;
    const t = window.setTimeout(() => setLastPlayedNote(null), 2600);
    return () => window.clearTimeout(t);
  }, [lastPlayedNote]);

  useEffect(() => {
    if (isPiano || isHarmonica) {
      setShowAllTunings(false);
    }
  }, [isPiano, isHarmonica]);

  const patch = useCallback(
    (partial: Partial<ExplorerState>) => {
      onChangeState((prev) => ({ ...prev, ...partial }));
    },
    [onChangeState]
  );

  // Filtered Leavitt studies based on volume filter
  const filteredLeavittStudies = useMemo(() => {
    if (state.leavittStudyVol === 'all') return ALL_LEAVITT_STUDIES_FLAT;
    const targetVol = Number(state.leavittStudyVol);
    return ALL_LEAVITT_STUDIES_FLAT.filter((s) => s.volume === targetVol);
  }, [state.leavittStudyVol]);

  // Compute all musical data, voicings, SVG(s), staff, and pedagogical context for the active selection
  const computed = useMemo(() => {
    void instrument;
    void bassStrings;
    void tuningId;
    void darkMode;
    void highlightKey;
    void notation;

    const snap = getEngineSnapshot();
    const isStdGuitar =
      !isPiano &&
      !isHarmonica &&
      !isBass &&
      snap.STRING_NAMES.length === 6 &&
      snap.STRING_OPEN_MIDI[0] === 40 &&
      snap.STRING_OPEN_MIDI[5] === 64;

    let titleText = '';
    let subtitleText = '';
    let staffChordLabel = '';
    let noticeText = '';
    let contextNote = '';
    let displayTones: ToneInfo[] = [];
    let chordDegsSet = new Set<string>();
    let highlightWin: [number, number] | null = null;
    let highlightLabel = '';
    let exactNotes: FretboardChordShape['notes'] | null = null;
    let mutedStrings: number[] = [];
    let guitarChordShapes: FretboardChordShape[] | null = null;
    let allProgressionShapes: FretboardChordShape[] = [];
    let pianoChordShapes: PianoChordShape[] | null = null;
    let allPianoProgShapes: PianoChordShape[] = [];
    let pianoActiveNotes: ReturnType<typeof getPianoScaleNotesInRange> = [];
    let pianoHighlightRange: [number, number] | null = null;
    let positionBrackets: PositionBracket[] | null = null;
    let rhythmStaffSvg = '';
    let playMidis: number[] = [];
    let playMode: 'scale' | 'chord' | 'progression' = 'scale';
    let progMidiChords: number[][] = [];
    let activeRootPc = keyObj.pc;
    let linearSectionChords: ReturnType<typeof resolveLinearProgressionSection>['chords'] = [];

    if (state.source === 'crespo') {
      const item = CRESPO_FLAT_ITEMS[state.crespoIdx] || CRESPO_FLAT_ITEMS[0];
      displayTones = transposeCrespoTones(item.tones, keyObj.pc);
      chordDegsSet = new Set(item.chordDegs || []);
      titleText = `${item.name} en ${keyDisplayName}`;
      subtitleText = `Parte I · Lección ${item.lessonNum} (${formatChordSymbol(transposeCrespoChordLabel(item.chord, keyObj.sym), notation)})`;
      staffChordLabel = `${keyDisplaySym} · ${item.name}`;

      const wins = getCrespoWindowsForKey(keyObj.pc);
      if (state.showBrackets) {
        positionBrackets = wins.map((w, idx) => ({ formNum: idx + 1, label: `F${idx + 1}`, win: w }));
      }
      if (isPiano) {
        pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
        if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
      } else if (state.crespoFormula !== 'all') {
        const fIdx = Math.max(0, Math.min(4, (parseInt(state.crespoFormula, 10) || 1) - 1));
        highlightWin = wins[fIdx] || wins[0];
        highlightLabel = `Fórmula ${fIdx + 1} · Trastes ${highlightWin[0]}–${highlightWin[1]} (${toRoman(highlightWin[0])})`;
      }
      playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
      playMode = 'scale';
    } else if (state.source === 'latarski') {
      const chord = LATARSKI_CHORDS[state.latarskiIdx] || LATARSKI_CHORDS[0];
      const arpTones = buildTransposedTones(chord.arp, keyObj.pc, keyObj.preferFlats);
      const scaleTones = buildTransposedTones(
        LATARSKI_SCALES[chord.scale] || LATARSKI_SCALES['Ionian'],
        keyObj.pc,
        keyObj.preferFlats
      );
      const forms = getLatarskiFiveForms(keyObj.pc);
      const fullSym = formatChordSymbol(`${keyObj.sym}${chord.sym}`, notation);
      chordDegsSet = new Set(arpTones.map((t) => t.deg));

      if (state.latarskiDivision === 'chord') {
        displayTones = arpTones;
        staffChordLabel = `${fullSym} (Acorde)`;
        playMode = 'chord';
        if (isPiano) {
          const invIdx = Math.max(0, Math.min(3, parseInt(state.pianoLatarskiInv, 10) || 0));
          const invLbls = ['Fundamental', '1.ª Inversión', '2.ª Inversión', '3.ª Inversión'];
          pianoActiveNotes = buildPianoInversionNotes(arpTones, keyObj.pc, invIdx, 60, 'closed');
          titleText = `${chord.name} (${fullSym}) — ${invLbls[invIdx]}`;
          subtitleText = `Parte II (p.${chord.page}) · Voicing de Piano`;
          playMidis = pianoActiveNotes.map((n) => n.midi);
        } else {
          const fIdx = Math.max(0, Math.min(4, (parseInt(state.latarskiForm, 10) || 1) - 1));
          const fm = forms[fIdx] || forms[0];
          const exactBuilt = buildExactLatarskiVoicing(chord.page, fm.formNum - 1, fm.win[0], arpTones, keyObj.pc);
          const built = exactBuilt || buildChordVoicing(arpTones, fm.win[0], fm.win[1], keyObj.pc, fm.bassString);
          exactNotes = built.notesList;
          mutedStrings = built.mutedStrings;
          const noteFrets = exactNotes.map((n) => n.fret);
          const minWin = noteFrets.length ? Math.min(fm.win[0], ...noteFrets) : fm.win[0];
          const maxWin = noteFrets.length ? Math.max(fm.win[1], ...noteFrets) : fm.win[1];
          highlightWin = [minWin, maxWin];
          highlightLabel = `Forma ${fm.formNum} · Acorde ${fullSym} (Tr. ${minWin}–${maxWin})`;
          titleText = `${chord.name} (${fullSym}) — Forma de Acorde ${fm.formNum}`;
          subtitleText = `Parte II (p.${chord.page}) · Digitación exacta del libro · Cuerdas con ✕ silenciadas`;
          playMidis = exactNotes.map((n) => n.midi);
        }
      } else if (state.latarskiDivision === 'arpeggio') {
        displayTones = arpTones;
        titleText = `${chord.name} (${fullSym}) — Arpegio`;
        subtitleText = `Parte II (p.${chord.page}) · Arpegio completo en ${keyDisplayName}`;
        staffChordLabel = `${fullSym} (Arpegio)`;
        if (state.showBrackets) {
          positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `F${fm.formNum}`, win: fm.win }));
        }
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(arpTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (state.latarskiForm !== 'all') {
          const fm = forms[(parseInt(state.latarskiForm, 10) || 1) - 1] || forms[0];
          highlightWin = fm.win;
          highlightLabel = `Forma ${fm.formNum} · Arpegio ${fullSym} (Tr. ${fm.win[0]}–${fm.win[1]})`;
        }
        playMidis = arpTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      } else {
        displayTones = scaleTones;
        titleText = `${chord.name} (${fullSym}) — ${chord.scale}`;
        subtitleText = `Parte II (p.${chord.page}) · Escala / Modo emparejado en ${keyDisplayName}`;
        staffChordLabel = `${fullSym} · ${chord.scale}`;
        if (state.showBrackets) {
          positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `F${fm.formNum}`, win: fm.win }));
        }
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(scaleTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (state.latarskiForm !== 'all') {
          const fm = forms[(parseInt(state.latarskiForm, 10) || 1) - 1] || forms[0];
          highlightWin = fm.win;
          highlightLabel = `Forma ${fm.formNum} · ${chord.scale} (Tr. ${fm.win[0]}–${fm.win[1]})`;
        }
        playMidis = scaleTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      }
    } else if (state.source === 'scales') {
      const sc = ALL_SCALES_COMBINED[state.scaleIdx] || ALL_SCALES_COMBINED[0];
      displayTones = buildTransposedTones(sc.tones, keyObj.pc, keyObj.preferFlats);
      chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7']);
      titleText = `${sc.name} en ${keyDisplayName}`;
      subtitleText = `Parte VII · Fórmula ${sc.formula}${sc.hint ? ` · ${sc.hint}` : ''}`;
      staffChordLabel = `${keyDisplaySym} · ${sc.name}`;

      const forms = getLatarskiFiveForms(keyObj.pc);
      if (state.showBrackets) {
        positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `P${fm.formNum}`, win: fm.win }));
      }
      if (isPiano) {
        pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
        if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
      } else if (state.scalePattern !== 'all') {
        const fm = forms[(parseInt(state.scalePattern, 10) || 1) - 1] || forms[0];
        highlightWin = fm.win;
        highlightLabel = `Patrón ${fm.formNum} · Trastes ${fm.win[0]}–${fm.win[1]}`;
      }
      playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
      playMode = 'scale';
    } else if (state.source === 'cochrane') {
      const grp = COCHRANE_BOOK_GROUPS[state.cochraneGroupIdx] || COCHRANE_BOOK_GROUPS[0];
      const safeModeIdx = Math.min(state.cochraneModeIdx, Math.max(0, grp.modes.length - 1));
      const mode = grp.modes[safeModeIdx] || grp.modes[0];
      const semis = binToSemis(mode.bin);
      const spelled = getCochraneSpelling(semis);
      const pairs: [number, string][] = spelled.map((sp) => [sp.semi, sp.deg]);
      displayTones = buildTransposedTones(pairs, keyObj.pc, keyObj.preferFlats);
      chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7']);
      titleText = `${mode.name} en ${keyDisplayName}`;
      subtitleText = `Parte VIII · ${grp.ch} · ${grp.name} · ${semis.length} notas`;
      staffChordLabel = `${keyDisplaySym} · ${mode.name}`;

      const caged = getCochraneCagedWindows(keyObj.pc);
      if (state.showBrackets) {
        positionBrackets = caged.map((c, idx) => ({
          formNum: idx + 1,
          label: c.label || `CAGED ${idx + 1}`,
          win: c.win,
        }));
      }
      if (isPiano) {
        pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
        if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
      } else if (state.cochraneBox !== 'all') {
        const bIdx = Math.max(0, Math.min(caged.length - 1, (parseInt(state.cochraneBox, 10) || 1) - 1));
        const box = caged[bIdx];
        if (box) {
          highlightWin = box.win;
          highlightLabel = `Caja ${box.label || bIdx + 1} · Trastes ${box.win[0]}–${box.win[1]}`;
        }
      }
      playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
      playMode = 'scale';
    } else if (state.source === 'orbits') {
      // Part IX — Don Latarski 40 Chord Orbits
      const orb = CHORD_ORBITS_40[state.orbitIdx] || CHORD_ORBITS_40[0];
      const orbTones = buildTransposedTones(orb.tones, keyObj.pc, keyObj.preferFlats);
      const forms = getLatarskiFiveForms(keyObj.pc);
      const fullSym = formatChordSymbol(`${keyObj.sym}${orb.sym}`, notation);
      displayTones = orbTones;
      chordDegsSet = new Set(orbTones.map((t) => t.deg));
      staffChordLabel = `${fullSym} · Órbita p.${orb.page}`;
      contextNote = `Notas esenciales: ${orb.imp} · ${orb.comment}`;

      if (state.orbitView === 'voicing') {
        playMode = 'chord';
        if (isPiano) {
          const invIdx = Math.max(0, Math.min(3, parseInt(state.pianoLatarskiInv, 10) || 0));
          const invLbls = ['Fundamental', '1.ª Inversión', '2.ª Inversión', '3.ª Inversión'];
          pianoActiveNotes = buildPianoInversionNotes(orbTones, keyObj.pc, invIdx, 60, 'closed');
          titleText = `Órbita ${fullSym} (${orb.name}) — ${invLbls[invIdx]}`;
          subtitleText = `Parte IX (p.${orb.page}) · ${orb.family} · Esenciales: ${orb.imp}`;
          playMidis = pianoActiveNotes.map((n) => n.midi);
        } else {
          const fIdx = Math.max(0, Math.min(4, (parseInt(state.orbitForm, 10) || 1) - 1));
          const fm = forms[fIdx] || forms[0];
          const built = buildChordVoicing(orbTones, fm.win[0], fm.win[1], keyObj.pc, fm.bassString);
          exactNotes = built.notesList;
          mutedStrings = built.mutedStrings;
          const noteFrets = exactNotes.map((n) => n.fret);
          const minWin = noteFrets.length ? Math.min(fm.win[0], ...noteFrets) : fm.win[0];
          const maxWin = noteFrets.length ? Math.max(fm.win[1], ...noteFrets) : fm.win[1];
          highlightWin = [minWin, maxWin];
          highlightLabel = `Posición ${fm.formNum} · ${fullSym} (Tr. ${minWin}–${maxWin})`;
          titleText = `Órbita ${fullSym} (${orb.name}) — Voicing Posición ${fm.formNum}`;
          subtitleText = `Parte IX (p.${orb.page}) · ${orb.family} · Esenciales: ${orb.imp}`;
          playMidis = exactNotes.map((n) => n.midi);
        }
      } else {
        playMode = 'scale';
        titleText = `Órbita ${fullSym} (${orb.name}) — Mapa Completo`;
        subtitleText = `Parte IX (p.${orb.page}) · ${orb.family} · Esenciales: ${orb.imp}`;
        if (state.showBrackets) {
          positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `F${fm.formNum}`, win: fm.win }));
        }
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(orbTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (state.orbitForm !== 'all') {
          const fm = forms[(parseInt(state.orbitForm, 10) || 1) - 1] || forms[0];
          highlightWin = fm.win;
          highlightLabel = `Forma ${fm.formNum} · Órbita ${fullSym} (Tr. ${fm.win[0]}–${fm.win[1]})`;
        }
        playMidis = orbTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
      }
    } else if (state.source === 'stump') {
      // Part X — Joe Stump: Metal Chop Shop & Sweep Picking
      if (state.stumpMode === 'scales') {
        const sc = EXTENDED_STUMP_SCALES[state.stumpScaleIdx] || EXTENDED_STUMP_SCALES[0];
        displayTones = buildTransposedTones(sc.tones, keyObj.pc, keyObj.preferFlats);
        chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7', 'bb7']);
        titleText = `${sc.nameEs} en ${keyDisplayName}`;
        subtitleText = `Parte X (Joe Stump) · ${sc.family} · ${sc.isScale ? 'Escala Shred' : 'Arpegio Sweep'}`;
        staffChordLabel = `${keyDisplaySym} · ${sc.shortTag}`;
        contextNote = sc.isScale
          ? 'Sistema Joe Stump (Metal Chop Shop): practica en 3 notas por cuerda con púa alterna estricta y acentos en semicorcheas o seisillos.'
          : 'Sistema Joe Stump (Guitar Sweep Picking & Arpeggios): barrido continuo (down-sweep ascendente / up-sweep descendente) con rodado limpio del dedo en cejillas internas.';

        const forms = getLatarskiFiveForms(keyObj.pc);
        if (state.showBrackets) {
          positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `Pos.${fm.formNum}`, win: fm.win }));
        }
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (state.stumpPosition !== 'all') {
          const fm = forms[(parseInt(state.stumpPosition, 10) || 1) - 1] || forms[0];
          highlightWin = fm.win;
          highlightLabel = `Posición ${fm.formNum} · Trastes ${fm.win[0]}–${fm.win[1]}`;
        }
        playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      } else {
        const entry = ALL_STUMP_FIGURES_FLAT[state.stumpFigureIdx] || ALL_STUMP_FIGURES_FLAT[0];
        const proj = buildFigureFretboardProjection(entry.figure, keyObj.pc, keyObj.preferFlats);
        displayTones = proj.tones;
        chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7']);
        titleText = `${entry.figure.fig} — ${entry.figure.title} (${keyDisplaySym})`;
        subtitleText = `${entry.sourceMeta} · ${proj.scaleLabel}${proj.transposedChordProg ? ` · ${formatProgressionText(proj.transposedChordProg, notation)}` : ''}`;
        staffChordLabel = `${entry.figure.fig} · ${keyDisplaySym}`;
        contextNote = `${entry.figure.description}${entry.figure.pickPattern ? ` · Púa: ${entry.figure.pickPattern}` : ''}`;

        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (isStdGuitar && proj.exactNotes.length > 0) {
          exactNotes = proj.exactNotes;
          highlightWin = proj.win;
          highlightLabel = `${entry.figure.fig} en ${keyDisplaySym} · Trastes ${proj.win[0]}–${proj.win[1]}`;
        } else {
          noticeText =
            'Afinación o instrumento distinto a guitarra estándar: mostrando la escala/arpegio base transpuesto sobre todo el mástil.';
        }
        playMidis =
          proj.sequenceMidis.length > 0
            ? proj.sequenceMidis
            : displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      }
    } else if (state.source === 'theory') {
      // Part XI — Teoría Musical Integral (Latarski + Tom Kolb)
      if (state.theoryMode === 'scales') {
        const sc = ALL_THEORY_SCALES_FLAT[state.theoryScaleIdx] || ALL_THEORY_SCALES_FLAT[0];
        displayTones = buildTransposedTones(sc.tones, keyObj.pc, keyObj.preferFlats);
        chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7']);
        titleText = `${sc.name}${sc.altName ? ` (${sc.altName})` : ''} en ${keyDisplayName}`;
        subtitleText = `Parte XI · ${sc.unitTitle} · ${sc.categoryLabel}${sc.parentInfo ? ` · ${sc.parentInfo}` : ''}`;
        staffChordLabel = `${keyDisplaySym} · ${sc.name}`;
        const noteBits = [
          sc.characteristicDegree ? `Grado característico: ${sc.characteristicDegree}` : '',
          sc.targetChords ? `Acordes objetivo: ${sc.targetChords}` : '',
          sc.modalProg ? `Progresión modal: ${sc.modalProg}` : '',
          sc.notes || '',
        ].filter(Boolean);
        contextNote = noteBits.join(' · ');

        const forms = getLatarskiFiveForms(keyObj.pc);
        if (state.showBrackets) {
          positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `F${fm.formNum}`, win: fm.win }));
        }
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (state.theoryPosition !== 'all') {
          const fm = forms[(parseInt(state.theoryPosition, 10) || 1) - 1] || forms[0];
          highlightWin = fm.win;
          highlightLabel = `Posición ${fm.formNum} · Trastes ${fm.win[0]}–${fm.win[1]}`;
        }
        playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      } else {
        const ch = ALL_THEORY_CHORD_FORMULAS[state.theoryChordIdx] || ALL_THEORY_CHORD_FORMULAS[0];
        displayTones = buildTransposedTones(ch.tones, keyObj.pc, keyObj.preferFlats);
        chordDegsSet = new Set(displayTones.map((t) => t.deg));
        const forms = getLatarskiFiveForms(keyObj.pc);
        const fullSym = formatChordSymbol(`${keyObj.sym}${ch.symbol === 'X' ? '' : ch.symbol.replace(/^X/, '')}`, notation);
        titleText = `${ch.name} (${fullSym})`;
        subtitleText = `Parte XI · Fórmulas Maestras · ${ch.family}`;
        staffChordLabel = fullSym;
        contextNote = `${ch.usage}${ch.omittable ? ` · Notas omitibles: ${ch.omittable}` : ''}`;

        if (isPiano) {
          const invIdx = Math.max(0, Math.min(3, parseInt(state.pianoLatarskiInv, 10) || 0));
          pianoActiveNotes = buildPianoInversionNotes(displayTones, keyObj.pc, invIdx, 60, 'closed');
          playMidis = pianoActiveNotes.map((n) => n.midi);
          playMode = 'chord';
        } else if (state.theoryPosition !== 'all') {
          const fm = forms[(parseInt(state.theoryPosition, 10) || 1) - 1] || forms[0];
          const built = buildChordVoicing(displayTones, fm.win[0], fm.win[1], keyObj.pc, fm.bassString);
          exactNotes = built.notesList;
          mutedStrings = built.mutedStrings;
          const noteFrets = exactNotes.map((n) => n.fret);
          const minWin = noteFrets.length ? Math.min(fm.win[0], ...noteFrets) : fm.win[0];
          const maxWin = noteFrets.length ? Math.max(fm.win[1], ...noteFrets) : fm.win[1];
          highlightWin = [minWin, maxWin];
          highlightLabel = `Voicing Pos. ${fm.formNum} · ${fullSym} (Tr. ${minWin}–${maxWin})`;
          playMidis = exactNotes.map((n) => n.midi);
          playMode = 'chord';
        } else {
          if (state.showBrackets) {
            positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `F${fm.formNum}`, win: fm.win }));
          }
          playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
          playMode = 'scale';
        }
      }
    } else if (state.source === 'linear') {
      // Part XII — Armonía Lineal (Bert Ligon)
      if (state.linearMode === 'standards') {
        const prog = ALL_LINEAR_STANDARDS[state.linearStandardIdx] || ALL_LINEAR_STANDARDS[0];
        const safeSecIdx = Math.min(state.linearSectionIdx, Math.max(0, prog.sections.length - 1));
        const resolvedSec = resolveLinearProgressionSection(prog, safeSecIdx, keyObj.pc, keyObj.preferFlats);
        linearSectionChords = resolvedSec.chords;

        const stepInputs = resolvedSec.chords.map((c) => ({
          chordPc: c.chordPc,
          typeId: c.typeId,
          roman: c.roman,
          displaySymbol: c.displaySymbol,
        }));

        playMode = 'progression';
        titleText = `${prog.title} en ${keyDisplayName} — ${resolvedSec.sectionLabel}`;
        subtitleText = `Parte XII (Bert Ligon · ${prog.pages}) · ${resolvedSec.chords.map((c) => formatChordSymbol(c.displaySymbol, notation)).join(' → ')}`;

        const stepIdx = parseInt(state.linearActiveStep, 10);
        const focusedMeta =
          state.linearActiveStep !== 'all' && Number.isFinite(stepIdx)
            ? resolvedSec.chords[stepIdx]
            : null;

        contextNote = focusedMeta
          ? `${formatChordSymbol(focusedMeta.displaySymbol, notation)} (${focusedMeta.roman}) → Escala lineal sugerida: ${focusedMeta.scaleName}. ${focusedMeta.scaleRationale}`
          : `${prog.formSummary} · Consejo de Ligon: ${prog.studyTip}`;

        if (isPiano) {
          allPianoProgShapes = buildFixedPianoArbitraryProgressionShapes(
            stepInputs,
            keyObj.preferFlats,
            state.pianoVoicingStyle
          );
          pianoChordShapes =
            state.linearActiveStep === 'all' || !Number.isFinite(stepIdx) || !allPianoProgShapes[stepIdx]
              ? allPianoProgShapes
              : [allPianoProgShapes[stepIdx]];
          const activeShape = pianoChordShapes[0] || allPianoProgShapes[0];
          displayTones = activeShape?.tones || [];
          chordDegsSet = new Set(displayTones.map((t) => t.deg));
          rhythmStaffSvg = renderRhythmStaffSVG(
            allPianoProgShapes.map((s) => ({ chord: s.fullSym || s.label, scale: s.roman || '' })),
            `${prog.title} (${resolvedSec.sectionLabel}) en ${keyDisplayName}`
          );
          progMidiChords = pianoChordShapes.map((sh) => sh.notes.map((n) => n.midi));
        } else {
          allProgressionShapes = buildFixedArbitraryProgressionShapes(
            stepInputs,
            keyObj.preferFlats,
            state.chordVoicingStyle,
            effectiveTriadSet,
            state.progLayout
          );
          guitarChordShapes =
            state.linearActiveStep === 'all' || !Number.isFinite(stepIdx) || !allProgressionShapes[stepIdx]
              ? allProgressionShapes
              : [allProgressionShapes[stepIdx]];
          if (guitarChordShapes.length === 1) mutedStrings = guitarChordShapes[0].mutedStrings;
          const activeShape = guitarChordShapes[0] || allProgressionShapes[0];
          displayTones = activeShape?.tones || [];
          chordDegsSet = new Set(displayTones.map((t) => t.deg));
          rhythmStaffSvg = renderRhythmStaffSVG(
            allProgressionShapes.map((s) => ({ chord: s.fullSym || s.label, scale: s.roman || '' })),
            `${prog.title} (${resolvedSec.sectionLabel}) en ${keyDisplayName}`
          );
          progMidiChords = guitarChordShapes.map((sh) => sh.notes.map((n) => n.midi));
        }
      } else {
        const entry = ALL_LINEAR_FIGURES_FLAT[state.linearFigureIdx] || ALL_LINEAR_FIGURES_FLAT[0];
        const proj = buildFigureFretboardProjection(entry.figure, keyObj.pc, keyObj.preferFlats);
        displayTones = proj.tones;
        chordDegsSet = new Set(['1', '3', 'b3', '5', '7', 'b7']);
        titleText = `${entry.figure.fig} — ${entry.figure.title} (${keyDisplaySym})`;
        subtitleText = `${entry.sourceMeta}${proj.transposedChordProg ? ` · ${formatProgressionText(proj.transposedChordProg, notation)}` : ''}`;
        staffChordLabel = `${entry.figure.fig} · ${keyDisplaySym}`;
        contextNote = entry.figure.description;

        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (isStdGuitar && proj.exactNotes.length > 0) {
          exactNotes = proj.exactNotes;
          highlightWin = proj.win;
          highlightLabel = `${entry.figure.fig} en ${keyDisplaySym} · Trastes ${proj.win[0]}–${proj.win[1]}`;
        } else {
          noticeText =
            'Afinación o instrumento distinto a guitarra estándar: mostrando las notas de la escala lineal transpuesta sobre el mástil.';
        }
        playMidis =
          proj.sequenceMidis.length > 0
            ? proj.sequenceMidis
            : displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      }
    } else if (state.source === 'leavitt') {
      // Part XIII — William G. Leavitt: A Modern Method for Guitar (Vol. 1, 2 & 3)
      if (state.leavittMode === 'scales') {
        const sc = LEAVITT_SCALE_SYSTEMS[state.leavittScaleIdx] || LEAVITT_SCALE_SYSTEMS[0];
        displayTones = buildTransposedTones(sc.tones, keyObj.pc, keyObj.preferFlats);
        chordDegsSet = new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7', 'bb7']);
        titleText = `${sc.name} en ${keyDisplayName}`;
        subtitleText = `Parte XIII (Leavitt Vol. ${sc.volume}) · ${sc.subtitle}`;
        staffChordLabel = `${keyDisplaySym} · ${sc.name.split('(')[0].trim()}`;
        contextNote = sc.stretchInfo;

        const forms = getLatarskiFiveForms(keyObj.pc);
        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (sc.fingeringTypeId && state.leavittPosition === 'exact' && isStdGuitar) {
          const built = buildLeavittFingeringExactNotes(sc.fingeringTypeId, keyObj.pc, keyObj.preferFlats);
          if (built) {
            exactNotes = built.exactNotes;
            highlightWin = built.win;
            highlightLabel = `${sc.fingeringTypeId.toUpperCase()} · Posición ${toRoman(built.positionFret)} (Tr. ${built.win[0]}–${built.win[1]})`;
          }
        } else {
          if (state.showBrackets) {
            positionBrackets = forms.map((fm) => ({ formNum: fm.formNum, label: `Pos.${fm.formNum}`, win: fm.win }));
          }
          if (state.leavittPosition !== 'all' && state.leavittPosition !== 'exact') {
            const fm = forms[(parseInt(state.leavittPosition, 10) || 1) - 1] || forms[0];
            highlightWin = fm.win;
            highlightLabel = `Posición ${fm.formNum} · Trastes ${fm.win[0]}–${fm.win[1]}`;
          }
        }
        playMidis = displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      } else if (state.leavittMode === 'chords') {
        const entry = ALL_LEAVITT_CHORDS_FLAT[state.leavittChordIdx] || ALL_LEAVITT_CHORDS_FLAT[0];
        const diag = entry.diagram;
        const built = buildLeavittChordDiagramNotes(diag, keyObj.pc, keyObj.preferFlats);
        displayTones = built.tones;
        chordDegsSet = new Set(built.tones.map((t) => t.deg));
        activeRootPc = built.displayRootPc;
        const rootSym = formatNoteName((LATARSKI_KEYS.find((k) => k.pc === built.displayRootPc) || keyObj).sym, notation);
        const diagNameFmt = formatChordSymbol(diag.name, notation);
        titleText = built.isTransposed
          ? `${diagNameFmt} (Forma Móvil → ${rootSym})`
          : `${diagNameFmt} (Posición Abierta Original)`;
        subtitleText = `Parte XIII · ${entry.chapterLabel}${diag.subtitle ? ` · ${diag.subtitle}` : ''} · Dedos (6.ª→1.ª): ${diag.fingers.join(' ')}`;
        staffChordLabel = built.isTransposed ? `${rootSym} · ${diagNameFmt}` : diagNameFmt;
        contextNote = [
          diag.derivedFrom ? `Derivado de: ${diag.derivedFrom}` : '',
          diag.note || '',
          !diag.movable
            ? 'Forma en 1.ª posición con cuerdas al aire (se muestra en su tonalidad fija del libro).'
            : `Forma móvil transpuesta automáticamente a ${keyDisplayName} (Posición ${toRoman(Math.max(1, built.win[0]))}).`,
        ]
          .filter(Boolean)
          .join(' · ');

        playMode = 'chord';
        if (isPiano) {
          pianoActiveNotes = buildPianoInversionNotes(displayTones, built.displayRootPc, 0, 60, 'closed');
          playMidis = pianoActiveNotes.map((n) => n.midi);
        } else if (isStdGuitar) {
          exactNotes = built.exactNotes;
          mutedStrings = built.mutedStrings;
          highlightWin = built.win;
          highlightLabel = `${diagNameFmt} · Trastes ${built.win[0]}–${built.win[1]}`;
          playMidis = built.exactNotes.map((n) => n.midi);
        } else {
          noticeText =
            'Afinación o instrumento distinto a guitarra estándar: mostrando los tonos del acorde de Leavitt sobre todo el mástil.';
          playMidis = displayTones.map((t) => baseScaleMidi + built.displayRootPc + t.semi);
        }
      } else {
        const safeStudyIdx = Math.min(state.leavittStudyIdx, Math.max(0, filteredLeavittStudies.length - 1));
        const entry = filteredLeavittStudies[safeStudyIdx] || ALL_LEAVITT_STUDIES_FLAT[0];
        const proj = buildFigureFretboardProjection(entry.figure, keyObj.pc, keyObj.preferFlats);
        displayTones = proj.tones;
        chordDegsSet = new Set(['1', '3', 'b3', '5', '7', 'b7']);
        titleText = `${entry.figure.fig} — ${entry.figure.title} (${keyDisplaySym})`;
        subtitleText = `${entry.sourceMeta} · ${proj.scaleLabel}${proj.transposedChordProg ? ` · ${formatProgressionText(proj.transposedChordProg, notation)}` : ''}`;
        staffChordLabel = `${entry.figure.fig} · ${keyDisplaySym}`;
        contextNote = entry.figure.description;

        if (isPiano) {
          pianoActiveNotes = getPianoScaleNotesInRange(displayTones, keyObj.pc, 36, 96);
          if (state.pianoFocus === 'central') pianoHighlightRange = [60, 72];
        } else if (isStdGuitar && proj.exactNotes.length > 0) {
          exactNotes = proj.exactNotes;
          highlightWin = proj.win;
          highlightLabel = `Vol. ${entry.volume} · ${entry.figure.fig} (Tr. ${proj.win[0]}–${proj.win[1]})`;
        } else {
          noticeText =
            'Afinación o instrumento distinto a guitarra estándar: mostrando la escala base del estudio transpuesta en el mástil.';
        }
        playMidis =
          proj.sequenceMidis.length > 0
            ? proj.sequenceMidis
            : displayTones.map((t) => baseScaleMidi + keyObj.pc + t.semi);
        playMode = 'scale';
      }
    } else {
      // Source: 'chords' (Part III unified 67 species + Progressions)
      const styleNames: Record<string, string> = isPiano
        ? {
            closed: 'Posición Cerrada',
            triads: 'Tríadas / Inversiones',
            spread: 'Voicing Abierto (Spread)',
            drop2: 'Drop-2 / Jazz',
          }
        : {
            open: 'Cuerda Abierta (Open)',
            triads: `Tríadas (Cuerdas ${effectiveTriadSet})`,
            barre: 'Cejilla (Barra)',
            seventh: 'Séptima (4 Notas)',
          };
      const styleKey = isPiano ? state.pianoVoicingStyle : state.chordVoicingStyle;

      if (state.chordMode === 'single') {
        playMode = 'chord';
        if (isPiano) {
          const built = buildFixedPianoSingleChordShapes(state.chordTypeId, keyObj.pc, state.pianoVoicingStyle);
          pianoChordShapes = built.shapes;
          displayTones = built.tones;
          chordDegsSet = new Set(built.tones.map((t) => t.deg));
          titleText = `${built.chordObj.name} (${built.fullSym}) — ${styleNames[styleKey]}`;
          subtitleText = `${built.shapes.length} inversiones conectadas en 61 teclas`;
          staffChordLabel = built.fullSym;
          playMidis = built.shapes[0]?.notes.map((n) => n.midi) || [];
        } else {
          const built = buildFixedSingleChordShapes(
            state.chordTypeId,
            keyObj.pc,
            state.chordVoicingStyle,
            effectiveTriadSet
          );
          guitarChordShapes = built.shapes;
          displayTones = built.tones;
          chordDegsSet = new Set(built.tones.map((t) => t.deg));
          if (built.shapes.length === 1) mutedStrings = built.shapes[0].mutedStrings;
          noticeText = built.notice || '';
          titleText = `${built.chordObj.name} (${built.fullSym}) — ${styleNames[styleKey]}`;
          subtitleText = `Fórmula ${built.chordObj.formula} · ${built.shapes.length} posición(es) sin superposición`;
          staffChordLabel = built.fullSym;
          playMidis = built.shapes[0]?.notes.map((n) => n.midi) || [];
        }
      } else {
        playMode = 'progression';
        if (isPiano) {
          const built = buildFixedPianoProgressionShapes(
            state.progressionId,
            keyObj.pc,
            state.pianoVoicingStyle,
            state.customProg
          );
          allPianoProgShapes = built.shapes;
          const stepIdx = parseInt(state.progActiveStep, 10);
          pianoChordShapes =
            state.progActiveStep === 'all' || !Number.isFinite(stepIdx) || !allPianoProgShapes[stepIdx]
              ? allPianoProgShapes
              : [allPianoProgShapes[stepIdx]];
          const activeShape = pianoChordShapes[0] || allPianoProgShapes[0];
          displayTones = activeShape?.tones || [];
          chordDegsSet = new Set(displayTones.map((t) => t.deg));
          titleText = `Progresión ${built.progName} en ${keyDisplayName}`;
          subtitleText = `${styleNames[styleKey]} · ${allPianoProgShapes.map((s) => s.fullSym).join(' → ')}`;
          rhythmStaffSvg = renderRhythmStaffSVG(
            allPianoProgShapes.map((s) => ({ chord: s.fullSym, scale: s.roman })),
            `${built.progName} en ${keyDisplayName}`
          );
          progMidiChords = pianoChordShapes.map((sh) => sh.notes.map((n) => n.midi));
        } else {
          const built = buildFixedProgressionShapes(
            state.progressionId,
            keyObj.pc,
            state.chordVoicingStyle,
            effectiveTriadSet,
            state.customProg,
            state.progLayout
          );
          allProgressionShapes = built.shapes;
          const stepIdx = parseInt(state.progActiveStep, 10);
          guitarChordShapes =
            state.progActiveStep === 'all' || !Number.isFinite(stepIdx) || !allProgressionShapes[stepIdx]
              ? allProgressionShapes
              : [allProgressionShapes[stepIdx]];
          if (guitarChordShapes.length === 1) mutedStrings = guitarChordShapes[0].mutedStrings;
          const activeShape = guitarChordShapes[0] || allProgressionShapes[0];
          displayTones = activeShape?.tones || [];
          chordDegsSet = new Set(displayTones.map((t) => t.deg));
          titleText = `Progresión ${built.progName} en ${keyDisplayName}`;
          subtitleText = `${styleNames[styleKey]} · ${allProgressionShapes.map((s) => s.fullSym).join(' → ')}`;
          rhythmStaffSvg = renderRhythmStaffSVG(
            allProgressionShapes.map((s) => ({ chord: s.fullSym, scale: s.roman })),
            `${built.progName} en ${keyDisplayName}`
          );
          progMidiChords = guitarChordShapes.map((sh) => sh.notes.map((n) => n.midi));
        }
      }
    }

    const isStackedProg =
      !isPiano &&
      ((state.source === 'chords' && state.chordMode === 'progression' && state.progActiveStep === 'all') ||
        (state.source === 'linear' && state.linearMode === 'standards' && state.linearActiveStep === 'all')) &&
      state.progLayout === 'stacked' &&
      guitarChordShapes &&
      guitarChordShapes.length > 1;

    const mainVisualSvgs: {
      id: string;
      heading?: string;
      svg: string;
      tuningId?: string;
      stringCount?: number;
      isCurrentTuning?: boolean;
    }[] = [];

    if (showAllTunings && !isPiano && !isHarmonica) {
      allInstrumentTunings.forEach((tu) => {
        const strList = formatTuningStrings(tu.strings, notation).join(' ');
        const isCurrent = tu.id === tuningId;
        mainVisualSvgs.push({
          id: `all-tuning-${tu.id}`,
          heading: `${tu.name} · ${strList}`,
          tuningId: tu.id,
          stringCount: tu.strings.length,
          isCurrentTuning: isCurrent,
          svg: renderFixedHorizontalFretboardSVG({
            tones: [],
            rootPc: keyObj.pc,
            fretRange: state.fretRange,
            displayMode: 'note',
            chromaticMapMode: true,
            preferFlats: keyObj.preferFlats,
            stringNamesOverride: tu.strings,
            openMidiOverride: tu.midi,
            isBassOverride: isBass,
          }),
        });
      });
    } else if (isHarmonica) {
      const progShapesForHarp =
        ((state.source === 'chords' && state.chordMode === 'progression') ||
          (state.source === 'linear' && state.linearMode === 'standards')) &&
        guitarChordShapes &&
        guitarChordShapes.length > 1
          ? guitarChordShapes
          : null;

      if (progShapesForHarp) {
        progShapesForHarp.forEach((sh, i) => {
          const shRoot = sh.chordPc ?? activeRootPc;
          const pos = getHarmonicaPositionInfo(harmonicaKeyPc, shRoot);
          mainVisualSvgs.push({
            id: `harmonica-prog-${i}`,
            heading: `${sh.label} · Armónica ${harmonicaKeyDisplay} (${pos.label})`,
            svg: renderHarmonicaDiagramSVG({
              harmonicaKeyPc,
              tones: sh.tones || displayTones,
              rootPc: shRoot,
              showAllNoteNames: showAllNotes,
              preferFlats: keyObj.preferFlats,
              width: 920,
              height: 196,
              darkMode,
            }),
          });
        });
      } else {
        const pos = getHarmonicaPositionInfo(harmonicaKeyPc, activeRootPc);
        mainVisualSvgs.push({
          id: 'harmonica-main',
          heading: `Armónica Diatónica 10 Celdas en ${harmonicaKeyDisplay} · ${pos.label} (${pos.style})`,
          svg: renderHarmonicaDiagramSVG({
            harmonicaKeyPc,
            tones: displayTones,
            rootPc: activeRootPc,
            showAllNoteNames: showAllNotes,
            preferFlats: keyObj.preferFlats,
            width: 920,
            height: 204,
            darkMode,
          }),
        });
      }
    } else if (isPiano) {
      mainVisualSvgs.push({
        id: 'piano-main',
        svg: renderFixedPianoKeyboardSVG({
          startMidi: 36,
          endMidi: 96,
          activeNotes: pianoActiveNotes,
          highlightRange: pianoHighlightRange,
          chordShapes: pianoChordShapes,
          showShapeLines: state.showShapeLines,
          showVoiceLeading: state.showVoiceLeading,
          displayMode: state.displayMode,
          showAllNotes,
          preferFlats: keyObj.preferFlats,
        }),
      });
    } else if (isStackedProg && guitarChordShapes) {
      guitarChordShapes.forEach((sh, i) => {
        mainVisualSvgs.push({
          id: `prog-stack-${i}`,
          heading: sh.label,
          svg: renderFixedHorizontalFretboardSVG({
            tones: sh.tones || displayTones,
            rootPc: sh.chordPc ?? activeRootPc,
            fretRange: state.fretRange,
            displayMode: state.displayMode,
            mutedStrings: sh.mutedStrings,
            showAllNotes,
            preferFlats: keyObj.preferFlats,
            chordShapes: [sh],
            showShapeLines: state.showShapeLines,
            showVoiceLeading: false,
          }),
        });
      });
    } else {
      mainVisualSvgs.push({
        id: 'guitar-main',
        svg: renderFixedHorizontalFretboardSVG({
          tones: displayTones,
          rootPc: activeRootPc,
          fretRange: state.fretRange,
          displayMode: state.displayMode,
          highlightWin,
          highlightLabel,
          exactNotes,
          mutedStrings,
          showOutsideDimmed: state.showOutsideDimmed,
          showAllNotes,
          preferFlats: keyObj.preferFlats,
          chordShapes: guitarChordShapes,
          showShapeLines: state.showShapeLines,
          showVoiceLeading: state.showVoiceLeading,
          positionBrackets: !guitarChordShapes && !exactNotes ? positionBrackets : null,
        }),
      });
    }

    const structureStaffSvg =
      !showAllTunings && !rhythmStaffSvg && displayTones.length
        ? renderStructureStaffSVG(displayTones, staffChordLabel, chordDegsSet, activeRootPc)
        : '';

    return {
      titleText,
      subtitleText,
      noticeText,
      contextNote,
      displayTones,
      allProgressionShapes,
      allPianoProgShapes,
      linearSectionChords,
      mainVisualSvgs,
      rhythmStaffSvg,
      structureStaffSvg,
      playMidis,
      playMode,
      progMidiChords,
    };
  }, [
    state,
    instrument,
    bassStrings,
    harmonicaKeyPc,
    harmonicaKeyOpt.label,
    harmonicaKeyDisplay,
    isPiano,
    isHarmonica,
    isBass,
    baseScaleMidi,
    effectiveTriadSet,
    keyObj,
    keyDisplayName,
    keyDisplaySym,
    tuningId,
    darkMode,
    highlightKey,
    filteredLeavittStudies,
    notation,
    showAllNotes,
    showAllTunings,
    allInstrumentTunings,
  ]);

  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as Element).closest('[data-midi]');
    if (!target) return;
    const midi = Number(target.getAttribute('data-midi'));
    if (!Number.isFinite(midi)) return;
    playMidiNote(midi, instrument);
    const note = target.getAttribute('data-note') || '';
    const deg = target.getAttribute('data-deg') || '';
    const tab = target.getAttribute('data-tab') || '';
    const fret = target.getAttribute('data-fret');
    const strIdx = target.getAttribute('data-string');
    const containerCount = Number((e.currentTarget as HTMLElement).getAttribute('data-string-count'));
    const strTotal = Number.isFinite(containerCount) && containerCount > 0 ? containerCount : totalStrings;
    if (note || tab) {
      const loc = tab
        ? ` · Celda ${tab}`
        : fret !== null && strIdx !== null
        ? ` · Cuerda ${strTotal - Number(strIdx)} · Traste ${fret}`
        : '';
      const displayNote = note ? formatNoteName(note, notation) : '';
      setLastPlayedNote(`${displayNote}${deg ? ` (${deg})` : ''}${loc}`);
    }
  };

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [instrument, keyObj.pc]);

  const handleListen = () => {
    stopAllAudio();
    if (computed.playMode === 'progression' && computed.progMidiChords.length) {
      playChordProgression(computed.progMidiChords, instrument, 0.9);
    } else if (computed.playMode === 'chord' && computed.playMidis.length) {
      playChordStrum(computed.playMidis, instrument, 0);
    } else if (computed.playMidis.length) {
      playScaleSequence(computed.playMidis, instrument, 0.2);
    }
  };

  const crespoWins = useMemo(() => getCrespoWindowsForKey(keyObj.pc), [keyObj.pc, tuningId, instrument, bassStrings]);
  const latarskiForms = useMemo(() => getLatarskiFiveForms(keyObj.pc), [keyObj.pc, tuningId, instrument, bassStrings]);
  const cochraneGroup = COCHRANE_BOOK_GROUPS[state.cochraneGroupIdx] || COCHRANE_BOOK_GROUPS[0];
  const cochraneCaged = useMemo(() => getCochraneCagedWindows(keyObj.pc), [keyObj.pc, tuningId, instrument, bassStrings]);
  const activeLinearStandard = ALL_LINEAR_STANDARDS[state.linearStandardIdx] || ALL_LINEAR_STANDARDS[0];
  const activeLeavittScale = LEAVITT_SCALE_SYSTEMS[state.leavittScaleIdx] || LEAVITT_SCALE_SYSTEMS[0];

  const isMultiChordProgActive =
    (state.source === 'chords' && state.chordMode === 'progression') ||
    (state.source === 'linear' && state.linearMode === 'standards');
  const progChips = isPiano ? computed.allPianoProgShapes : computed.allProgressionShapes;
  const activeProgStep = state.source === 'linear' ? state.linearActiveStep : state.progActiveStep;

  const showBracketsToggle =
    !isPiano &&
    !isHarmonica &&
    state.source !== 'chords' &&
    !(state.source === 'latarski' && state.latarskiDivision === 'chord') &&
    !(state.source === 'orbits' && state.orbitView === 'voicing') &&
    !(state.source === 'stump' && state.stumpMode === 'figures') &&
    !(state.source === 'linear') &&
    !(state.source === 'leavitt' && (state.leavittMode !== 'scales' || (activeLeavittScale.fingeringTypeId && state.leavittPosition === 'exact')));

  const itemPickerLabel =
    state.source === 'crespo'
      ? 'Escala / Arpegio / Tríada (20 Lecciones)'
      : state.source === 'latarski'
      ? 'Tipo de Acorde (37 Fichas de Latarski)'
      : state.source === 'scales'
      ? `Escala / Modo (${ALL_SCALES_COMBINED.length} Escalas)`
      : state.source === 'cochrane'
      ? 'Grupo de Escalas (Cochrane)'
      : state.source === 'orbits'
      ? `Órbita de Acorde (${CHORD_ORBITS_40.length} Órbitas · Latarski)`
      : state.source === 'stump'
      ? state.stumpMode === 'scales'
        ? `Escala / Arpegio Shred (${EXTENDED_STUMP_SCALES.length} Estructuras)`
        : `Figura de Joe Stump (${ALL_STUMP_FIGURES_FLAT.length} Figuras · Libros 1 y 2)`
      : state.source === 'theory'
      ? state.theoryMode === 'scales'
        ? `Escala / Modo del Currículo (${ALL_THEORY_SCALES_FLAT.length} Estructuras)`
        : `Fórmula de Acorde Maestra (${ALL_THEORY_CHORD_FORMULAS.length} Acordes)`
      : state.source === 'linear'
      ? state.linearMode === 'standards'
        ? `Progresión Estándar de Bert Ligon (${ALL_LINEAR_STANDARDS.length} Estándares)`
        : `Outline / Dispositivo Lineal (${ALL_LINEAR_FIGURES_FLAT.length} Ejemplos)`
      : state.source === 'leavitt'
      ? state.leavittMode === 'scales'
        ? `Digitación / Escala Berklee (${LEAVITT_SCALE_SYSTEMS.length} Sistemas Vol. 1–3)`
        : state.leavittMode === 'chords'
        ? `Acorde / Voicing de Leavitt (${ALL_LEAVITT_CHORDS_FLAT.length} Diagramas Vol. 1–3)`
        : `Estudio / Dueto / Solo (${filteredLeavittStudies.length} Piezas)`
      : state.chordMode === 'single'
      ? `Acorde (${CHORD_LIBRARY_CATALOG.length} Especies)`
      : 'Progresión Armónica';

  const needsSecondaryCol =
    state.source === 'cochrane' || (state.source === 'linear' && state.linearMode === 'standards');

  return (
    <section id="sec-fretboard-explorer" className="space-y-5">
      {/* Clean Editorial Header */}
      <div className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
              {isHarmonica
                ? `Parte IV · Visualizador de Armónica Diatónica (${harmonicaKeyDisplay} · ${harmonicaPosInfo.label} · 10 Fuentes)`
                : isPiano
                ? 'Parte IV · Visualizador de Teclado (61 Teclas · 10 Fuentes Integradas)'
                : isBass
                ? `Parte IV · Visualizador Interactivo de Bajo (${bassStrings} Cuerdas · 10 Fuentes)`
                : 'Parte IV · Visualizador Interactivo del Mástil (Trastes 0 a 22 · 10 Fuentes)'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-slate-50">
              {isHarmonica
                ? `Armónica Completa (${harmonicaKeyDisplay})`
                : isPiano
                ? 'Teclado Completo'
                : isBass
                ? `Diapasón de Bajo (${bassStrings} Cuerdas)`
                : 'Diapasón Completo'}
            </h1>
            <p className="text-sm text-stone-600 dark:text-slate-400 mt-1 max-w-3xl">
              Explora sobre {isHarmonica ? '10 celdas Richter (soplar, aspirar y bendings)' : isPiano ? '61 teclas' : '22 trastes'} toda la biblioteca: Néstor Crespo, Latarski (Arpegios, Scale Patterns y 40 Órbitas), Biblioteca de Acordes, Cochrane, Joe Stump (162 figuras y escalas shred), Teoría Integral, Armonía Lineal de Bert Ligon y la trilogía Modern Method de William G. Leavitt. Haz clic en cualquier nota para escucharla.
            </p>
          </div>

          <button
            type="button"
            onClick={handleListen}
            className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-800 hover:bg-amber-900 dark:bg-amber-600 dark:hover:bg-amber-500 text-white shadow-xs transition shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {computed.playMode === 'progression'
                ? 'Escuchar progresión'
                : computed.playMode === 'chord'
                ? 'Escuchar acorde'
                : 'Escuchar secuencia'}
            </span>
          </button>
        </div>

        {/* Source Switcher + Item & Key Selectors */}
        <div className="no-print mt-5 pt-5 border-t border-stone-200/80 dark:border-slate-800 space-y-4">
          {/* Row 1: 10 Sources (2 balanced 5-column rows) */}
          <div className="space-y-2">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              1. Fuente del Estudio (Toda la Biblioteca · Partes I–XIII)
            </span>
            <div className="bg-stone-100 dark:bg-slate-900 p-1 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
                {SOURCE_TABS_ROW_1.map((src) => {
                  const active = state.source === src.id;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => patch({ source: src.id })}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition truncate whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 font-bold shadow-xs'
                          : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {src.label}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1 pt-1 border-t border-stone-200/80 dark:border-slate-800">
                {SOURCE_TABS_ROW_2.map((src) => {
                  const active = state.source === src.id;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => patch({ source: src.id })}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition truncate whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 font-bold shadow-xs'
                          : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {src.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 2: Item Picker + Optional Secondary Picker + Key Picker */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className={needsSecondaryCol ? 'md:col-span-5' : 'md:col-span-8'}>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-1.5">
                2. {itemPickerLabel}
              </label>

              {state.source === 'crespo' && (
                <select
                  value={state.crespoIdx}
                  onChange={(e) => patch({ crespoIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {CRESPO_LESSONS.map((l) => (
                    <optgroup key={l.num} label={`Lección ${l.num}: ${l.title}`}>
                      {CRESPO_FLAT_ITEMS.map((it, idx) =>
                        it.lessonNum === l.num ? (
                          <option key={idx} value={idx}>
                            {it.name} ({formatChordSymbol(transposeCrespoChordLabel(it.chord, keyObj.sym), notation)})
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'latarski' && (
                <select
                  value={state.latarskiIdx}
                  onChange={(e) => patch({ latarskiIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {['Mayor', 'Menor', 'Dominante', 'Suspendidos / Simétricos'].map((fam) => (
                    <optgroup key={fam} label={fam}>
                      {LATARSKI_CHORDS.map((c, idx) =>
                        c.family === fam ? (
                          <option key={c.page} value={idx}>
                            p.{c.page} · {formatChordSymbol(`${keyObj.sym}${c.sym}`, notation)} — {c.name} ({c.scale})
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'scales' && (
                <select
                  value={state.scaleIdx}
                  onChange={(e) => patch({ scaleIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_SCALES_COMBINED.map((s) => s.family))).map((fam) => (
                    <optgroup key={fam} label={fam}>
                      {ALL_SCALES_COMBINED.map((s, idx) =>
                        s.family === fam ? (
                          <option key={s.id} value={idx}>
                            {s.label} ({s.formula})
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'cochrane' && (
                <select
                  value={state.cochraneGroupIdx}
                  onChange={(e) =>
                    patch({ cochraneGroupIdx: Number(e.target.value), cochraneModeIdx: 0 })
                  }
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {COCHRANE_BOOK_GROUPS.map((g, idx) => (
                    <option key={g.id} value={idx}>
                      {g.ch} · {g.name} ({g.modes.length} modos)
                    </option>
                  ))}
                </select>
              )}

              {state.source === 'orbits' && (
                <select
                  value={state.orbitIdx}
                  onChange={(e) => patch({ orbitIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(CHORD_ORBITS_40.map((o) => o.family))).map((fam) => (
                    <optgroup key={fam} label={fam}>
                      {CHORD_ORBITS_40.map((o, idx) =>
                        o.family === fam ? (
                          <option key={o.page} value={idx}>
                            p.{o.page} · {formatChordSymbol(`${keyObj.sym}${o.sym}`, notation)} — {o.name} ({o.formula})
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'stump' && state.stumpMode === 'scales' && (
                <select
                  value={state.stumpScaleIdx}
                  onChange={(e) => patch({ stumpScaleIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(EXTENDED_STUMP_SCALES.map((s) => s.family))).map((fam) => (
                    <optgroup key={fam} label={fam}>
                      {EXTENDED_STUMP_SCALES.map((s, idx) =>
                        s.family === fam ? (
                          <option key={s.id} value={idx}>
                            {s.nameEs}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'stump' && state.stumpMode === 'figures' && (
                <select
                  value={state.stumpFigureIdx}
                  onChange={(e) => patch({ stumpFigureIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_STUMP_FIGURES_FLAT.map((f) => f.groupLabel))).map((grp) => (
                    <optgroup key={grp} label={grp}>
                      {ALL_STUMP_FIGURES_FLAT.map((f, idx) =>
                        f.groupLabel === grp ? (
                          <option key={f.id} value={idx}>
                            {f.label}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'theory' && state.theoryMode === 'scales' && (
                <select
                  value={state.theoryScaleIdx}
                  onChange={(e) => patch({ theoryScaleIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_THEORY_SCALES_FLAT.map((s) => s.categoryLabel))).map((cat) => (
                    <optgroup key={cat} label={cat}>
                      {ALL_THEORY_SCALES_FLAT.map((s, idx) =>
                        s.categoryLabel === cat ? (
                          <option key={`${s.id}-${idx}`} value={idx}>
                            U{s.unitNum} · {s.name}
                            {s.characteristicDegree ? ` (${s.characteristicDegree})` : ''}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'theory' && state.theoryMode === 'chords' && (
                <select
                  value={state.theoryChordIdx}
                  onChange={(e) => patch({ theoryChordIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_THEORY_CHORD_FORMULAS.map((c) => c.family))).map((fam) => (
                    <optgroup key={fam} label={fam}>
                      {ALL_THEORY_CHORD_FORMULAS.map((c, idx) =>
                        c.family === fam ? (
                          <option key={`${c.name}-${idx}`} value={idx}>
                            {formatChordSymbol(`${keyObj.sym}${c.symbol === 'X' ? '' : c.symbol.replace(/^X/, '')}`, notation)} — {c.name}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'linear' && state.linearMode === 'standards' && (
                <select
                  value={state.linearStandardIdx}
                  onChange={(e) =>
                    patch({
                      linearStandardIdx: Number(e.target.value),
                      linearSectionIdx: 0,
                      linearActiveStep: 'all',
                    })
                  }
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {ALL_LINEAR_STANDARDS.map((p, idx) => (
                    <option key={p.id} value={idx}>
                      {p.num}. {p.title} ({p.referenceTune})
                    </option>
                  ))}
                </select>
              )}

              {state.source === 'linear' && state.linearMode === 'figures' && (
                <select
                  value={state.linearFigureIdx}
                  onChange={(e) => patch({ linearFigureIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_LINEAR_FIGURES_FLAT.map((f) => f.groupLabel))).map((grp) => (
                    <optgroup key={grp} label={grp}>
                      {ALL_LINEAR_FIGURES_FLAT.map((f, idx) =>
                        f.groupLabel === grp ? (
                          <option key={f.id} value={idx}>
                            {f.label}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'leavitt' && state.leavittMode === 'scales' && (
                <select
                  value={state.leavittScaleIdx}
                  onChange={(e) => {
                    const nextIdx = Number(e.target.value);
                    const nextSc = LEAVITT_SCALE_SYSTEMS[nextIdx];
                    patch({
                      leavittScaleIdx: nextIdx,
                      leavittPosition: nextSc?.fingeringTypeId ? 'exact' : 'all',
                    });
                  }}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(LEAVITT_SCALE_SYSTEMS.map((s) => s.groupLabel))).map((grp) => (
                    <optgroup key={grp} label={grp}>
                      {LEAVITT_SCALE_SYSTEMS.map((s, idx) =>
                        s.groupLabel === grp ? (
                          <option key={s.id} value={idx}>
                            {s.name}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'leavitt' && state.leavittMode === 'chords' && (
                <select
                  value={state.leavittChordIdx}
                  onChange={(e) => patch({ leavittChordIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(ALL_LEAVITT_CHORDS_FLAT.map((c) => c.chapterLabel))).map((grp) => (
                    <optgroup key={grp} label={grp}>
                      {ALL_LEAVITT_CHORDS_FLAT.map((c, idx) =>
                        c.chapterLabel === grp ? (
                          <option key={c.id} value={idx}>
                            {c.diagram.name}
                            {c.diagram.movable ? ' (Móvil)' : ' (Abierto)'}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'leavitt' && state.leavittMode === 'studies' && (
                <select
                  value={Math.min(state.leavittStudyIdx, Math.max(0, filteredLeavittStudies.length - 1))}
                  onChange={(e) => patch({ leavittStudyIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {Array.from(new Set(filteredLeavittStudies.map((s) => s.groupLabel))).map((grp) => (
                    <optgroup key={grp} label={grp}>
                      {filteredLeavittStudies.map((s, idx) =>
                        s.groupLabel === grp ? (
                          <option key={s.id} value={idx}>
                            {s.label}
                          </option>
                        ) : null
                      )}
                    </optgroup>
                  ))}
                </select>
              )}

              {state.source === 'chords' && state.chordMode === 'single' && (
                <select
                  value={state.chordTypeId}
                  onChange={(e) => patch({ chordTypeId: e.target.value })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {['Mayor', 'Menor', 'Dominante', 'Disminuido', 'Aumentado', 'Suspendidos / Power'].map(
                    (fam) => (
                      <optgroup key={fam} label={fam}>
                        {CHORD_LIBRARY_CATALOG.filter((c) => c.family === fam).map((c) => (
                          <option key={c.id} value={c.id}>
                            {formatChordSymbol(`${keyObj.sym}${c.sym}`, notation)} — {c.name} ({c.formula})
                          </option>
                        ))}
                      </optgroup>
                    )
                  )}
                </select>
              )}

              {state.source === 'chords' && state.chordMode === 'progression' && (
                <select
                  value={state.progressionId}
                  onChange={(e) => patch({ progressionId: e.target.value, progActiveStep: 'all' })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {CHORD_PROGRESSIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {state.source === 'cochrane' && (
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-1.5">
                  Modo
                </label>
                <select
                  value={Math.min(state.cochraneModeIdx, Math.max(0, cochraneGroup.modes.length - 1))}
                  onChange={(e) => patch({ cochraneModeIdx: Number(e.target.value) })}
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {cochraneGroup.modes.map((m, idx) => (
                    <option key={idx} value={idx}>
                      Modo {idx + 1}: {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {state.source === 'linear' && state.linearMode === 'standards' && (
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-1.5">
                  Sección del Estándar
                </label>
                <select
                  value={Math.min(state.linearSectionIdx, Math.max(0, activeLinearStandard.sections.length - 1))}
                  onChange={(e) =>
                    patch({ linearSectionIdx: Number(e.target.value), linearActiveStep: 'all' })
                  }
                  className="w-full text-sm font-semibold rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-stone-900 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  {activeLinearStandard.sections.map((sec, idx) => (
                    <option key={idx} value={idx}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="md:col-span-4">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-1.5">
                Tonalidad (12 Centros)
              </label>
              <select
                value={keyPc}
                onChange={(e) => onKeyPcChange(Number(e.target.value))}
                className="w-full text-sm font-bold font-mono-tab rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-amber-900 dark:text-amber-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-600"
              >
                {LATARSKI_KEYS.map((k) => (
                  <option key={k.pc} value={k.pc}>
                    {formatKeyLabel(k.pc, notation)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Source-specific subcontrols */}
          <div className="pt-3 border-t border-stone-200/70 dark:border-slate-800/80 space-y-3">
            {state.source === 'crespo' && (
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  3. {isPiano ? 'Enfoque en el Teclado' : 'Fórmula de Néstor Crespo'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {isPiano
                    ? [
                        { val: 'all' as const, label: `Todo el Teclado (${formatNoteRange('C2–C7', notation)})` },
                        { val: 'central' as const, label: `Enfocar Octava Central (${formatNoteRange('C4–C5', notation)})` },
                      ].map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ pianoFocus: b.val })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.pianoFocus === b.val
                              ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))
                    : [
                        { val: 'all', label: 'Todo el Diapasón' },
                        ...crespoWins.map((w, i) => ({
                          val: String(i + 1),
                          label: `Fórmula ${i + 1} (Tr. ${w[0]}–${w[1]})`,
                        })),
                      ].map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ crespoFormula: b.val })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.crespoFormula === b.val
                              ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                </div>
              </div>
            )}

            {state.source === 'latarski' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    3. División de Don Latarski
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { val: 'chord', label: isPiano ? '1. Voicing de Acorde' : '1. Forma de Acorde (Exacta)' },
                        { val: 'arpeggio', label: '2. Arpegio' },
                        { val: 'scale', label: '3. Escala / Modo' },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.val}
                        type="button"
                        onClick={() =>
                          patch({
                            latarskiDivision: d.val,
                            latarskiForm:
                              d.val === 'chord' && state.latarskiForm === 'all' ? '1' : state.latarskiForm,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          state.latarskiDivision === d.val
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    4. {isPiano ? 'Inversión / Enfoque' : 'Forma en el Mástil'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {isPiano
                      ? state.latarskiDivision === 'chord'
                        ? [
                            { val: '0', label: 'Fundamental' },
                            { val: '1', label: '1.ª Inv.' },
                            { val: '2', label: '2.ª Inv.' },
                            { val: '3', label: '3.ª Inv.' },
                          ].map((b) => (
                            <button
                              key={b.val}
                              type="button"
                              onClick={() => patch({ pianoLatarskiInv: b.val })}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                state.pianoLatarskiInv === b.val
                                  ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                                  : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                              }`}
                            >
                              {b.label}
                            </button>
                          ))
                        : [
                            { val: 'all' as const, label: 'Todo el Teclado' },
                            { val: 'central' as const, label: `Octava Central (${formatNoteRange('C4–C5', notation)})` },
                          ].map((b) => (
                            <button
                              key={b.val}
                              type="button"
                              onClick={() => patch({ pianoFocus: b.val })}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                state.pianoFocus === b.val
                                  ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                                  : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                              }`}
                            >
                              {b.label}
                            </button>
                          ))
                      : (state.latarskiDivision === 'chord'
                          ? latarskiForms.map((fm) => ({
                              val: String(fm.formNum),
                              label: `Forma ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                            }))
                          : [
                              { val: 'all', label: 'Todo el Mástil' },
                              ...latarskiForms.map((fm) => ({
                                val: String(fm.formNum),
                                label: `Forma ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                              })),
                            ]
                        ).map((b) => (
                          <button
                            key={b.val}
                            type="button"
                            onClick={() => patch({ latarskiForm: b.val })}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                              state.latarskiForm === b.val
                                ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                                : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                            }`}
                          >
                            {b.label}
                          </button>
                        ))}
                  </div>
                </div>
              </div>
            )}

            {state.source === 'scales' && !isPiano && (
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  3. Patrón Móvil (Don Latarski)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { val: 'all', label: 'Todo el Mástil' },
                    ...latarskiForms.map((fm) => ({
                      val: String(fm.formNum),
                      label: `Patrón ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                    })),
                  ].map((b) => (
                    <button
                      key={b.val}
                      type="button"
                      onClick={() => patch({ scalePattern: b.val })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        state.scalePattern === b.val
                          ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                          : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {state.source === 'cochrane' && !isPiano && (
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  3. Caja CAGED (Rich Cochrane)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { val: 'all', label: 'Todo el Mástil' },
                    ...cochraneCaged.map((c, idx) => ({
                      val: String(idx + 1),
                      label: `${c.label || `Caja ${idx + 1}`} (Tr. ${c.win[0]}–${c.win[1]})`,
                    })),
                  ].map((b) => (
                    <button
                      key={b.val}
                      type="button"
                      onClick={() => patch({ cochraneBox: b.val })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        state.cochraneBox === b.val
                          ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                          : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Part IX — Orbits subcontrols */}
            {state.source === 'orbits' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    3. Vista de la Órbita
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { val: 'arpeggio', label: 'Mapa Completo (Arpegio / Grados)' },
                        { val: 'voicing', label: 'Voicing Compacto por Posición' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() =>
                          patch({
                            orbitView: m.val,
                            orbitForm: m.val === 'voicing' && state.orbitForm === 'all' ? '1' : state.orbitForm,
                          })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          state.orbitView === m.val
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!isPiano && (
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. Posición en el Mástil
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(state.orbitView === 'voicing'
                        ? latarskiForms.map((fm) => ({
                            val: String(fm.formNum),
                            label: `Pos. ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                          }))
                        : [
                            { val: 'all', label: 'Todo el Mástil' },
                            ...latarskiForms.map((fm) => ({
                              val: String(fm.formNum),
                              label: `Pos. ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                            })),
                          ]
                      ).map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ orbitForm: b.val })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.orbitForm === b.val
                              ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Part X — Joe Stump subcontrols */}
            {state.source === 'stump' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    3. Modo Joe Stump (2 Libros)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { val: 'scales', label: `Escalas y Arpegios Sweep (${EXTENDED_STUMP_SCALES.length})` },
                        { val: 'figures', label: `Figuras del Libro en el Mástil (${ALL_STUMP_FIGURES_FLAT.length})` },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() => patch({ stumpMode: m.val })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          state.stumpMode === m.val
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!isPiano && state.stumpMode === 'scales' && (
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. Posición en el Mástil
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { val: 'all', label: 'Todo el Mástil' },
                        ...latarskiForms.map((fm) => ({
                          val: String(fm.formNum),
                          label: `Pos. ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                        })),
                      ].map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ stumpPosition: b.val })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.stumpPosition === b.val
                              ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Part XI — Integrated Theory subcontrols */}
            {state.source === 'theory' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    3. Bloque del Currículo (Latarski + Tom Kolb)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { val: 'scales', label: `Escalas y Modos (${ALL_THEORY_SCALES_FLAT.length})` },
                        { val: 'chords', label: `Fórmulas Maestras de Acordes (${ALL_THEORY_CHORD_FORMULAS.length})` },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() => patch({ theoryMode: m.val })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          state.theoryMode === m.val
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!isPiano && (
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. {state.theoryMode === 'chords' ? 'Mapa o Voicing por Zona' : 'Posición en el Mástil'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { val: 'all', label: 'Todo el Mástil' },
                        ...latarskiForms.map((fm) => ({
                          val: String(fm.formNum),
                          label: `Pos. ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                        })),
                      ].map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ theoryPosition: b.val })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.theoryPosition === b.val
                              ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Part XII — Linear Harmony subcontrols */}
            {state.source === 'linear' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-5">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      3. Modo Armonía Lineal (Bert Ligon)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { val: 'standards', label: `6 Progresiones Estándar` },
                          { val: 'figures', label: `Outlines y Solos (${ALL_LINEAR_FIGURES_FLAT.length})` },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.val}
                          type="button"
                          onClick={() => patch({ linearMode: m.val })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.linearMode === m.val
                              ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {state.linearMode === 'standards' && (
                    <div className="lg:col-span-7">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                        4. Tipo de Voicing para el Estándar
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(isPiano
                          ? [
                              { val: 'closed', label: 'Posición Cerrada' },
                              { val: 'triads', label: 'Tríadas / Inv.' },
                              { val: 'spread', label: 'Voicing Abierto' },
                              { val: 'drop2', label: 'Drop-2 / Jazz' },
                            ]
                          : [
                              { val: 'seventh', label: 'Séptima (Jazz 4 Notas)' },
                              { val: 'triads', label: 'Tríadas' },
                              { val: 'barre', label: 'Cejilla' },
                              { val: 'open', label: 'Abierta' },
                            ]
                        ).map((vs) => {
                          const act = (isPiano ? state.pianoVoicingStyle : state.chordVoicingStyle) === vs.val;
                          return (
                            <button
                              key={vs.val}
                              type="button"
                              onClick={() =>
                                isPiano
                                  ? patch({ pianoVoicingStyle: vs.val as ExplorerState['pianoVoicingStyle'] })
                                  : patch({ chordVoicingStyle: vs.val as ExplorerState['chordVoicingStyle'] })
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                act
                                  ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                                  : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                              }`}
                            >
                              {vs.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {state.linearMode === 'standards' && (
                  <div className="pt-2.5 border-t border-stone-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4 text-stone-700 dark:text-slate-300">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium">
                        <input
                          type="checkbox"
                          checked={state.showShapeLines}
                          onChange={(e) => patch({ showShapeLines: e.target.checked })}
                          className="rounded border-stone-300 text-amber-700 accent-amber-700"
                        />
                        <span>Líneas de forma del acorde</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium">
                        <input
                          type="checkbox"
                          checked={state.showVoiceLeading}
                          onChange={(e) => patch({ showVoiceLeading: e.target.checked })}
                          className="rounded border-stone-300 text-amber-700 accent-amber-700"
                        />
                        <span>Flechas de enlace (voice leading)</span>
                      </label>
                    </div>

                    {!isPiano && (
                      <div className="inline-flex items-center gap-1 rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => patch({ progLayout: 'combined' })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer ${
                            state.progLayout === 'combined'
                              ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                              : 'text-stone-500 dark:text-slate-400'
                          }`}
                        >
                          <Layers className="w-3 h-3" />1 Mástil
                        </button>
                        <button
                          type="button"
                          onClick={() => patch({ progLayout: 'stacked' })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer ${
                            state.progLayout === 'stacked'
                              ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                              : 'text-stone-500 dark:text-slate-400'
                          }`}
                        >
                          <LayoutList className="w-3 h-3" />
                          Por Acorde
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Part XIII — Modern Method (William G. Leavitt Vol. 1-3) subcontrols */}
            {state.source === 'leavitt' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    3. Colección Modern Method (Vol. 1, 2 y 3)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { val: 'scales', label: `Digitaciones y Escalas (${LEAVITT_SCALE_SYSTEMS.length})` },
                        { val: 'chords', label: `Acordes y Voicings (${ALL_LEAVITT_CHORDS_FLAT.length})` },
                        { val: 'studies', label: `Estudios y Duetos (${ALL_LEAVITT_STUDIES_FLAT.length})` },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() => patch({ leavittMode: m.val })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          state.leavittMode === m.val
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!isPiano && state.leavittMode === 'scales' && (
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. Digitación / Posición en el Mástil
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ...(activeLeavittScale.fingeringTypeId
                          ? [{ val: 'exact', label: 'Digitación Exacta Berklee' }]
                          : []),
                        { val: 'all', label: 'Todo el Mástil' },
                        ...latarskiForms.map((fm) => ({
                          val: String(fm.formNum),
                          label: `Pos. ${fm.formNum} (Tr. ${fm.win[0]}–${fm.win[1]})`,
                        })),
                      ].map((b) => (
                        <button
                          key={b.val}
                          type="button"
                          onClick={() => patch({ leavittPosition: b.val })}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.leavittPosition === b.val
                              ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {state.leavittMode === 'studies' && (
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. Filtrar por Volumen
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { val: 'all', label: 'Todos (Vol. 1–3)' },
                          { val: '1', label: 'Volumen 1' },
                          { val: '2', label: 'Volumen 2' },
                          { val: '3', label: 'Volumen 3' },
                        ] as const
                      ).map((v) => (
                        <button
                          key={v.val}
                          type="button"
                          onClick={() => patch({ leavittStudyVol: v.val, leavittStudyIdx: 0 })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            state.leavittStudyVol === v.val
                              ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                              : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {state.source === 'chords' && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      3. Modo de Construcción
                    </span>
                    <div className="inline-flex w-full rounded-xl bg-stone-100 dark:bg-slate-900 p-1 border border-stone-200 dark:border-slate-800 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => patch({ chordMode: 'progression', progActiveStep: 'all' })}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                          state.chordMode === 'progression'
                            ? 'bg-amber-800 dark:bg-amber-600 text-white'
                            : 'text-stone-600 dark:text-slate-400'
                        }`}
                      >
                        Progresión
                      </button>
                      <button
                        type="button"
                        onClick={() => patch({ chordMode: 'single' })}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                          state.chordMode === 'single'
                            ? 'bg-amber-800 dark:bg-amber-600 text-white'
                            : 'text-stone-600 dark:text-slate-400'
                        }`}
                      >
                        Acorde Individual
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-8">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      4. Tipo de Disposición (Voicing)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(isPiano
                        ? [
                            { val: 'closed', label: 'Posición Cerrada' },
                            { val: 'triads', label: 'Tríadas / Inversiones' },
                            { val: 'spread', label: 'Voicing Abierto' },
                            { val: 'drop2', label: 'Drop-2 / Jazz' },
                          ]
                        : [
                            { val: 'open', label: 'Cuerda Abierta (Open)' },
                            { val: 'triads', label: 'Tríadas' },
                            { val: 'barre', label: 'Barra (Cejilla)' },
                            { val: 'seventh', label: 'Séptima (4 Notas)' },
                          ]
                      ).map((vs) => {
                        const act = (isPiano ? state.pianoVoicingStyle : state.chordVoicingStyle) === vs.val;
                        return (
                          <button
                            key={vs.val}
                            type="button"
                            onClick={() =>
                              isPiano
                                ? patch({ pianoVoicingStyle: vs.val as ExplorerState['pianoVoicingStyle'] })
                                : patch({ chordVoicingStyle: vs.val as ExplorerState['chordVoicingStyle'] })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                              act
                                ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                                : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                            }`}
                          >
                            {vs.label}
                          </button>
                        );
                      })}
                    </div>

                    {!isPiano && state.chordVoicingStyle === 'triads' && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400 mr-1">
                          Set de cuerdas:
                        </span>
                        {availableTriadSets.map((ss) => (
                          <button
                            key={ss}
                            type="button"
                            onClick={() => patch({ triadStringSet: ss })}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                              effectiveTriadSet === ss
                                ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                                : 'bg-stone-50 dark:bg-slate-900 text-stone-600 dark:text-slate-300 border-stone-200 dark:border-slate-700'
                            }`}
                          >
                            Cuerdas {ss}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom 4-Chord Progression Editor */}
                {state.chordMode === 'progression' && state.progressionId === 'custom' && (
                  <div className="pt-3 border-t border-stone-200/70 dark:border-slate-800/80">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                      Editar Progresión Personalizada (relativa a {keyDisplayName})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {state.customProg.map((st, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl p-2"
                        >
                          <span className="font-mono-tab text-[11px] font-bold text-amber-800 dark:text-amber-400 w-4">
                            {idx + 1}.
                          </span>
                          <select
                            value={((keyPc + st.semi) % 12 + 12) % 12}
                            onChange={(e) => {
                              const targetPc = Number(e.target.value);
                              const next = state.customProg.map((item, i) =>
                                i === idx ? { ...item, semi: ((targetPc - keyPc) % 12 + 12) % 12 } : item
                              );
                              patch({ customProg: next });
                            }}
                            className="flex-1 text-xs font-bold bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-md px-1.5 py-1"
                          >
                            {LATARSKI_KEYS.map((k) => (
                              <option key={k.pc} value={k.pc}>
                                {formatNoteName(k.sym, notation)}
                              </option>
                            ))}
                          </select>
                          <select
                            value={st.typeId}
                            onChange={(e) => {
                              const next = state.customProg.map((item, i) =>
                                i === idx ? { ...item, typeId: e.target.value } : item
                              );
                              patch({ customProg: next });
                            }}
                            className="flex-1 text-xs bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-md px-1.5 py-1"
                          >
                            {CHORD_LIBRARY_CATALOG.map((ct) => (
                              <option key={ct.id} value={ct.id}>
                                {ct.sym || 'Maj'}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visual options for chords/progressions */}
                <div className="pt-2.5 border-t border-stone-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4 text-stone-700 dark:text-slate-300">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium">
                      <input
                        type="checkbox"
                        checked={state.showShapeLines}
                        onChange={(e) => patch({ showShapeLines: e.target.checked })}
                        className="rounded border-stone-300 text-amber-700 accent-amber-700"
                      />
                      <span>Líneas de forma del acorde</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium">
                      <input
                        type="checkbox"
                        checked={state.showVoiceLeading}
                        onChange={(e) => patch({ showVoiceLeading: e.target.checked })}
                        className="rounded border-stone-300 text-amber-700 accent-amber-700"
                      />
                      <span>Flechas de enlace (voice leading)</span>
                    </label>
                  </div>

                  {!isPiano && state.chordMode === 'progression' && (
                    <div className="inline-flex items-center gap-1 rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => patch({ progLayout: 'combined' })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer ${
                          state.progLayout === 'combined'
                            ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        <Layers className="w-3 h-3" />1 Mástil
                      </button>
                      <button
                        type="button"
                        onClick={() => patch({ progLayout: 'stacked' })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition cursor-pointer ${
                          state.progLayout === 'stacked'
                            ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        <LayoutList className="w-3 h-3" />
                        Por Acorde
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Row 3.5: Inline Tuning Switcher + Compare All Tunings (Guitar 7 / Bass 12) */}
          {!isPiano && !isHarmonica && (
            <div className="pt-3 border-t border-stone-200/70 dark:border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mr-0.5">
                Afinación:
              </span>
              {isBass && (
                <div className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-[11px] font-semibold mr-1">
                  {([4, 5, 6] as BassStringCount[]).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onBassStringsChange?.(cnt)}
                      className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                        bassStrings === cnt
                          ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                          : 'text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {cnt}c
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
                {availableTunings.map((tu) => {
                  const active = !showAllTunings && tu.id === tuningId;
                  return (
                    <button
                      key={tu.id}
                      type="button"
                      onClick={() => {
                        setShowAllTunings(false);
                        onTuningChange?.(tu.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] border transition cursor-pointer inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-500 font-bold shadow-xs'
                          : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-amber-600/60 dark:hover:border-amber-500/60'
                      }`}
                    >
                      <span>{tu.name}</span>
                      <span
                        data-no-translate="true"
                        className={`font-mono-tab text-[10px] ${
                          active ? 'text-amber-100' : 'text-stone-400 dark:text-slate-500'
                        }`}
                      >
                        {formatTuningStrings(tu.strings, notation).join(' ')}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setShowAllTunings((prev) => !prev)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                  showAllTunings
                    ? 'bg-stone-900 dark:bg-amber-500 text-white dark:text-slate-950 border-stone-900 dark:border-amber-400 shadow-xs'
                    : 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300/80 dark:border-amber-700/60 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                }`}
              >
                {showAllTunings
                  ? `Ver afinación activa`
                  : `Todas las afinaciones (${allInstrumentTunings.length})`}
              </button>
            </div>
          )}

          {/* Row 4: Display Bar (Fret Range + Label Mode + All Notes + Brackets/Dimmed toggles) */}
          <div className="pt-3 border-t border-stone-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {!isPiano && !isHarmonica && (
                <div className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
                    Rango:
                  </span>
                  <div className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 font-mono-tab text-[11px] font-semibold">
                    {(
                      [
                        { val: '0-22', label: '0–22' },
                        { val: '0-12', label: '0–12' },
                        { val: '12-22', label: '12–22' },
                      ] as { val: FretRangeMode; label: string }[]
                    ).map((r) => (
                      <button
                        key={r.val}
                        type="button"
                        onClick={() => patch({ fretRange: r.val })}
                        className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                          state.fretRange === r.val
                            ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!showAllTunings && (
                <div className="inline-flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
                    Etiquetas:
                  </span>
                  <div className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-[11px] font-semibold">
                    {(
                      [
                        { val: 'both', label: 'Grado + Nota' },
                        { val: 'note', label: 'Nota' },
                        { val: 'deg', label: 'Grado' },
                      ] as { val: NoteDisplayMode; label: string }[]
                    ).map((d) => (
                      <button
                        key={d.val}
                        type="button"
                        onClick={() => patch({ displayMode: d.val })}
                        className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                          state.displayMode === d.val
                            ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-stone-600 dark:text-slate-400">
              {!showAllTunings && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold text-stone-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={showAllNotes}
                    onChange={(e) => patch({ showAllNotes: e.target.checked })}
                    className="rounded border-stone-300 accent-amber-700"
                  />
                  <span>Todas las notas</span>
                </label>
              )}
              {!showAllTunings && showBracketsToggle && (
                <>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={state.showBrackets}
                      onChange={(e) => patch({ showBrackets: e.target.checked })}
                      className="rounded border-stone-300 accent-amber-700"
                    />
                    <span>Corchetes de posición</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={state.showOutsideDimmed}
                      onChange={(e) => patch({ showOutsideDimmed: e.target.checked })}
                      className="rounded border-stone-300 accent-amber-700"
                    />
                    <span>Atenuar notas fuera de posición</span>
                  </label>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Fretboard / Piano Stage */}
      <div className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-stone-200/80 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 dark:text-slate-50">
              {showAllTunings && !isPiano && !isHarmonica
                ? isBass
                  ? `Mapa cromático en todas las afinaciones de bajo (${allInstrumentTunings.length})`
                  : `Mapa cromático en todas las afinaciones de guitarra (${allInstrumentTunings.length})`
                : computed.titleText}
            </h2>
            <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">
              {showAllTunings && !isPiano && !isHarmonica
                ? `Las 12 notas cromáticas en trastes ${state.fretRange.replace('-', '–')} · Tónica destacada: ${keyDisplayName}`
                : computed.subtitleText}
            </p>
            {!showAllTunings && computed.displayTones.length > 0 && (() => {
              const isScaleStruct =
                computed.playMode === 'scale' && computed.displayTones.length >= 5;
              const structStr = formatStepStructure(computed.displayTones, isScaleStruct);
              return (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2 rounded-xl bg-stone-50/90 dark:bg-slate-900/70 border border-stone-200/80 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Fórmula:
                    </span>
                    <span className="font-mono-tab font-semibold text-stone-800 dark:text-slate-200">
                      {computed.displayTones.map((t) => t.deg).join(' – ')}
                    </span>
                  </div>
                  {structStr && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        {isScaleStruct ? 'Estructura:' : 'Saltos:'}
                      </span>
                      <span className="font-mono-tab font-semibold text-amber-800 dark:text-amber-400">
                        {structStr}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Notas ({keyDisplaySym}):
                    </span>
                    <span className="font-mono-tab font-semibold text-stone-800 dark:text-slate-200">
                      {computed.displayTones.map((t, i) => (
                        <span key={`${t.deg}-${i}`}>
                          {i > 0 && <span className="text-stone-400 dark:text-slate-600 mx-1">–</span>}
                          <span className={t.semi === 0 ? 'font-bold text-amber-800 dark:text-amber-400' : ''}>
                            {formatNoteName(t.note, notation)}
                          </span>
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              );
            })()}

            {computed.contextNote && (
              <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-stone-50/70 dark:bg-slate-900/50 border border-stone-200/70 dark:border-slate-800/80 px-3 py-2 text-xs text-stone-700 dark:text-slate-300 leading-relaxed">
                <BookOpen className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-800 dark:text-amber-400" />
                <span>{computed.contextNote}</span>
              </div>
            )}
          </div>

          {lastPlayedNote && (
            <div className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-xs font-mono-tab font-semibold text-amber-900 dark:text-amber-300 shrink-0">
              <Volume2 className="w-3.5 h-3.5" />
              <span>{lastPlayedNote}</span>
            </div>
          )}
        </div>

        {computed.noticeText && (
          <div className="no-print mb-4 flex items-center gap-2 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{computed.noticeText}</span>
          </div>
        )}

        {/* Progression step focus controls (for Part III Chords & Part XII Linear Standards) */}
        {isMultiChordProgActive && progChips.length > 0 && (
          <div className="no-print flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Enfocar acorde:
            </span>
            <button
              type="button"
              onClick={() =>
                state.source === 'linear'
                  ? patch({ linearActiveStep: 'all' })
                  : patch({ progActiveStep: 'all' })
              }
              className={`px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                activeProgStep === 'all'
                  ? 'bg-stone-900 dark:bg-slate-700 text-white border-stone-900 dark:border-slate-600'
                  : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700'
              }`}
            >
              Todos ({progChips.length})
            </button>
            {progChips.map((sh, idx) => {
              const act = activeProgStep === String(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (state.source === 'linear') {
                      patch({ linearActiveStep: String(idx) });
                    } else {
                      patch({ progActiveStep: String(idx) });
                    }
                    playChordStrum(
                      sh.notes.map((n) => n.midi),
                      instrument,
                      0
                    );
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-bold border transition cursor-pointer"
                  style={
                    act
                      ? { background: sh.badgeBg, color: '#ffffff', borderColor: sh.border }
                      : { borderColor: sh.color, color: sh.color }
                  }
                >
                  {sh.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Interactive SVG Stage */}
        <div className="space-y-4">
          {computed.mainVisualSvgs.map((item) => (
            <div
              key={item.id}
              onClick={handleSvgClick}
              data-string-count={item.stringCount}
              className={`rounded-xl border overflow-hidden ${
                item.isCurrentTuning
                  ? 'border-amber-500/80 dark:border-amber-400/70 bg-amber-50/20 dark:bg-[#060a13]'
                  : 'border-stone-200 dark:border-slate-800 bg-stone-50/40 dark:bg-[#060a13]'
              }`}
            >
              {item.heading && (
                <div className="px-4 py-2 border-b border-stone-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-stone-800 dark:text-slate-200">
                  <span>{item.heading}</span>
                  <div className="flex items-center gap-2.5">
                    {item.tuningId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isBass && item.stringCount && (item.stringCount === 4 || item.stringCount === 5 || item.stringCount === 6)) {
                            onBassStringsChange?.(item.stringCount as BassStringCount);
                          }
                          onTuningChange?.(item.tuningId!);
                          setShowAllTunings(false);
                        }}
                        className={`no-print px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer ${
                          item.isCurrentTuning
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-500'
                            : 'bg-white dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        {item.isCurrentTuning ? 'Afinación activa' : 'Usar afinación'}
                      </button>
                    )}
                    <span className="text-[11px] font-normal text-stone-500 dark:text-slate-400">
                      Clic en cualquier nota para oírla
                    </span>
                  </div>
                </div>
              )}
              <div
                className={
                  isHarmonica
                    ? 'harmonica-wrap p-3 flex justify-center overflow-x-auto'
                    : isPiano
                    ? 'piano-full-wrap'
                    : `fretboard-full-wrap ${state.fretRange !== '0-22' ? 'fretboard-compact' : ''}`
                }
                dangerouslySetInnerHTML={{ __html: item.svg }}
              />
            </div>
          ))}
        </div>

        {/* Synchronized Music Staff */}
        {(computed.rhythmStaffSvg || computed.structureStaffSvg) && (
          <div className="mt-5 pt-4 border-t border-stone-200/80 dark:border-slate-800 avoid-break">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
              <Music2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span>
                {computed.rhythmStaffSvg
                  ? 'Progresión en Pentagrama Rítmico'
                  : 'Estructura en Pentagrama'}
              </span>
            </div>
            <div
              className="staff-container"
              dangerouslySetInnerHTML={{
                __html: computed.rhythmStaffSvg || computed.structureStaffSvg,
              }}
            />
          </div>
        )}
      </div>
    </section>
  );
};
