import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Ear,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  SlidersHorizontal,
  Volume2,
} from 'lucide-react';
import { EarTrainingHub } from './earTraining/EarTrainingHub';
import {
  BassStringCount,
  InstrumentType,
  getEngineSnapshot,
  getTuningsForInstrument,
} from '../engine/workbookEngine';
import {
  FretRangeMode,
  VerticalFretboardNote,
  getVerticalFretboardHeaderLayout,
  renderFixedVerticalFretboardSVG,
} from '../engine/fixedFretboardEngine';
import { playClickCue, playMidiNote, stopAllAudio } from '../engine/audioSynth';
import {
  getHarmonicaKeyOption,
  getHarmonicaLayout,
  mapMidiToHarmonicaTab,
  renderHarmonicaDiagramSVG,
} from '../engine/harmonicaEngine';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatNoteName } from '../utils/musicNotation';

export type PitchTrainerPresetId =
  | 'timed_direct'
  | 'timed_memory'
  | 'all_positions'
  | 'pure_ear';

type TimedStyle = 'instant' | 'search_then_reveal';
type PositionScope = 'single_random' | 'all_positions';
type VisibilityRule = 'always' | 'on_reveal';
type NotePool = 'all' | 'natural' | 'accidentals';
type NotationStyle = 'both' | 'anglo' | 'solfege';
type SessionGoal = 'infinite' | '15' | '30' | '2m' | '5m';
type TrainerPhase = 'idle' | 'countdown' | 'active' | 'revealing' | 'gap' | 'completed';

interface PitchTrainerConfig {
  activePreset: PitchTrainerPresetId;
  timedStyle: TimedStyle;
  scope: PositionScope;
  randomStringChange: boolean;
  lockedString: number;
  showNoteName: VisibilityRule;
  showFretboard: VisibilityRule;
  showSecondaryOctaves: boolean;
  noteDurationSec: number;
  revealDurationSec: number;
  gapDurationSec: number;
  useCountdown: boolean;
  showNextPreview: boolean;
  playTickCue: boolean;
  replayOnReveal: boolean;
  sessionGoal: SessionGoal;
  notePool: NotePool;
  notation: NotationStyle;
  fretRange: FretRangeMode;
}

interface NotePosition {
  string: number; // 0 = lowest string, nStr - 1 = highest string
  fret: number; // 0..22
  midi: number;
}

interface TrainerChallenge {
  id: number;
  pitchClass: number;
  midi: number;
  targetString: number;
  targetFret: number;
  allPositions: NotePosition[];
}

export interface PitchTrainerProps {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  guitarTuningId: string;
  harmonicaKeyPc: number;
  darkMode: boolean;
  presetRequest?: { preset: PitchTrainerPresetId; nonce: number } | null;
  onActivePresetChange?: (preset: PitchTrainerPresetId) => void;
}

const STORAGE_KEY = 'guitar_book_pitch_trainer_v2';

const ANGLO_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const ANGLO_FLAT_ALT: Record<number, string> = {
  1: 'Db',
  3: 'Eb',
  6: 'Gb',
  8: 'Ab',
  10: 'Bb',
};
const SOLFEGE_NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
const NATURAL_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
const ACCIDENTAL_PCS = new Set([1, 3, 6, 8, 10]);

export const PITCH_TRAINER_PRESETS: {
  id: PitchTrainerPresetId;
  title: string;
  shortLabel: string;
  description: string;
  patch: Partial<PitchTrainerConfig>;
}[] = [
  {
    id: 'timed_direct',
    title: 'Contrarreloj Directo',
    shortLabel: 'Contrarreloj Directo',
    description: 'Muestra nombre y 1 posición aleatoria al instante, suena y cambia al vencer el reloj.',
    patch: {
      timedStyle: 'instant',
      scope: 'single_random',
      showNoteName: 'always',
      showFretboard: 'always',
    },
  },
  {
    id: 'timed_memory',
    title: 'Memoria de Posiciones',
    shortLabel: 'Memoria de Posiciones',
    description: 'Dice la nota y suena sin guía visual; revela la posición al terminar el tiempo o al pulsar Revelar.',
    patch: {
      timedStyle: 'search_then_reveal',
      scope: 'single_random',
      showNoteName: 'always',
      showFretboard: 'on_reveal',
    },
  },
  {
    id: 'all_positions',
    title: 'Mapa por Cuerda',
    shortLabel: 'Mapa por Cuerda (2–3)',
    description: 'Muestra el nombre y todas las ubicaciones de la nota en cada cuerda a lo largo de los 22 trastes.',
    patch: {
      timedStyle: 'instant',
      scope: 'all_positions',
      showNoteName: 'always',
      showFretboard: 'always',
    },
  },
  {
    id: 'pure_ear',
    title: 'Oído Puro',
    shortLabel: 'Oído Puro (Todo oculto)',
    description: 'Solo reproduce el sonido; oculta nombre y diapasón hasta que verifiques en tu guitarra.',
    patch: {
      timedStyle: 'search_then_reveal',
      scope: 'all_positions',
      showNoteName: 'on_reveal',
      showFretboard: 'on_reveal',
    },
  },
];

const DEFAULT_CONFIG: PitchTrainerConfig = {
  activePreset: 'timed_direct',
  timedStyle: 'instant',
  scope: 'single_random',
  randomStringChange: true,
  lockedString: 0,
  showNoteName: 'always',
  showFretboard: 'always',
  showSecondaryOctaves: false,
  noteDurationSec: 3.0,
  revealDurationSec: 1.5,
  gapDurationSec: 0,
  useCountdown: true,
  showNextPreview: false,
  playTickCue: false,
  replayOnReveal: true,
  sessionGoal: 'infinite',
  notePool: 'all',
  notation: 'both',
  fretRange: '0-22',
};

function loadSavedConfig(): PitchTrainerConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PitchTrainerConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      noteDurationSec: Math.min(15, Math.max(0.4, Number(parsed.noteDurationSec) || 3.0)),
      revealDurationSec: Math.min(5, Math.max(0.4, Number(parsed.revealDurationSec) || 1.5)),
      gapDurationSec: Math.min(2, Math.max(0, Number(parsed.gapDurationSec) || 0)),
      lockedString: Math.max(0, Number(parsed.lockedString) || 0),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function formatNoteHeadline(pc: number, notation: NotationStyle): { primary: string; secondary: string } {
  const norm = ((pc % 12) + 12) % 12;
  const anglo = ANGLO_NAMES[norm];
  const flatAlt = ANGLO_FLAT_ALT[norm];
  const solfege = SOLFEGE_NAMES[norm];

  if (notation === 'anglo') {
    return {
      primary: anglo,
      secondary: flatAlt ? `Equivalente enarmónico: ${flatAlt}` : 'Nota natural',
    };
  }
  if (notation === 'solfege') {
    return {
      primary: solfege,
      secondary: flatAlt ? `Cifrado: ${anglo} / ${flatAlt}` : `Cifrado: ${anglo}`,
    };
  }
  return {
    primary: `${anglo} · ${solfege}`,
    secondary: flatAlt ? `Enarmónico: ${flatAlt}` : 'Nota natural',
  };
}

function formatNoteCompact(pc: number, notation: NotationStyle): string {
  const norm = ((pc % 12) + 12) % 12;
  if (notation === 'solfege') return SOLFEGE_NAMES[norm];
  if (notation === 'anglo') return ANGLO_NAMES[norm];
  return `${ANGLO_NAMES[norm]} (${SOLFEGE_NAMES[norm]})`;
}

function formatCircleNote(pc: number, notation: NotationStyle): { label: string; subLabel?: string } {
  const norm = ((pc % 12) + 12) % 12;
  if (notation === 'solfege') return { label: SOLFEGE_NAMES[norm] };
  if (notation === 'anglo') return { label: ANGLO_NAMES[norm] };
  return { label: ANGLO_NAMES[norm], subLabel: SOLFEGE_NAMES[norm] };
}

function getStringOrdinalLabel(stringIdx: number, totalStrings: number, stringName: string): string {
  const guitarNum = totalStrings - stringIdx;
  return `${guitarNum}.ª cuerda (${stringName})`;
}

function getFretBounds(range: FretRangeMode): [number, number] {
  if (range === '0-12') return [0, 12];
  if (range === '12-22') return [12, 22];
  return [0, 22];
}

function formatClock(secTotal: number): string {
  const s = Math.max(0, Math.floor(secTotal));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export const PitchTrainer: React.FC<PitchTrainerProps> = ({
  instrument,
  bassStrings,
  tuningId,
  guitarTuningId,
  harmonicaKeyPc,
  darkMode,
  presetRequest,
  onActivePresetChange,
}) => {
  const { notation: globalNotation } = useAppSettings();
  const [workspaceTab, setWorkspaceTab] = useState<'ear' | 'fretboard'>('ear');
  const [config, setConfig] = useState<PitchTrainerConfig>(() => {
    const saved = loadSavedConfig();
    if (globalNotation === 'solfege') {
      return { ...saved, notation: 'solfege' };
    }
    return saved;
  });
  const [settingsTab, setSettingsTab] = useState<'timing' | 'neck'>('timing');
  const isHarmonica = instrument === 'harmonica';
  const harmonicaKeyOpt = useMemo(
    () => getHarmonicaKeyOption(harmonicaKeyPc),
    [harmonicaKeyPc]
  );
  const harmonicaKeyDisplay = formatNoteName(harmonicaKeyOpt.label, globalNotation);

  const prevGlobalNotationRef = useRef(globalNotation);
  useEffect(() => {
    if (prevGlobalNotationRef.current !== globalNotation) {
      prevGlobalNotationRef.current = globalNotation;
      setConfig((prev) => ({ ...prev, notation: globalNotation }));
    }
  }, [globalNotation]);

  // Resolve active neck tuning (if top bar is on Piano or Harmonica, keep active Guitar neck & tuning for fallback)
  const neckInfo = useMemo(() => {
    const snap = getEngineSnapshot();
    const isBass = instrument === 'bass';
    if (instrument === 'piano' || instrument === 'harmonica') {
      const gTunings = getTuningsForInstrument('guitar', 4);
      const found = gTunings.find((t) => t.id === guitarTuningId) || gTunings[0];
      return {
        isBass: false,
        isPianoFallback: instrument === 'piano',
        tuningName: found.name,
        stringNames: found.strings,
        openMidis: found.midi,
        audioInstrument: instrument === 'harmonica' ? ('harmonica' as const) : ('guitar' as const),
      };
    }
    const list = getTuningsForInstrument(instrument, bassStrings);
    const found = list.find((t) => t.id === tuningId) || list[0];
    return {
      isBass,
      isPianoFallback: false,
      tuningName: found?.name || 'Estándar',
      stringNames: snap.STRING_NAMES.length ? snap.STRING_NAMES : found.strings,
      openMidis: snap.STRING_OPEN_MIDI.length ? snap.STRING_OPEN_MIDI : found.midi,
      audioInstrument: isBass ? ('bass' as const) : ('guitar' as const),
    };
  }, [instrument, bassStrings, tuningId, guitarTuningId]);

  const numStrings = neckInfo.stringNames.length;
  const [enabledStrings, setEnabledStrings] = useState<number[]>(() =>
    Array.from({ length: numStrings }, (_, i) => i)
  );

  // Sync enabledStrings & lockedString when string count changes (e.g. Guitar 6c <-> Bass 4c/5c/6c)
  useEffect(() => {
    setEnabledStrings((prev) => {
      const valid = prev.filter((s) => s >= 0 && s < numStrings);
      if (valid.length === 0 || prev.length !== numStrings) {
        return Array.from({ length: numStrings }, (_, i) => i);
      }
      return valid;
    });
    setConfig((prev) =>
      prev.lockedString >= numStrings ? { ...prev, lockedString: 0 } : prev
    );
  }, [numStrings]);

  // Persist user preferences to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  const challengeCounterRef = useRef<number>(1);

  const effectiveStringsForRender = useMemo(() => {
    if (!config.randomStringChange && config.scope === 'single_random') {
      const clamped = Math.max(0, Math.min(numStrings - 1, config.lockedString));
      return [clamped];
    }
    return enabledStrings;
  }, [config.randomStringChange, config.scope, config.lockedString, numStrings, enabledStrings]);

  const buildChallenge = useCallback(
    (
      avoid?: { pitchClass: number; targetString: number; targetFret: number } | null,
      overrideCfg?: PitchTrainerConfig,
      overrideStrings?: number[]
    ): TrainerChallenge => {
      const cfg = overrideCfg || config;
      const totalStr = neckInfo.openMidis.length;
      const lockedIdx = Math.max(0, Math.min(totalStr - 1, cfg.lockedString));

      // When random string jumping is OFF in single_random mode, strictly stay on lockedString
      const rawPool =
        !cfg.randomStringChange && cfg.scope === 'single_random'
          ? [lockedIdx]
          : (overrideStrings || enabledStrings).filter((s) => s >= 0 && s < totalStr);

      const strPool =
        rawPool.length > 0 ? rawPool : Array.from({ length: totalStr }, (_, i) => i);

      const [minF, maxF] = getFretBounds(cfg.fretRange);

      const allowedPcs =
        cfg.notePool === 'natural'
          ? Array.from(NATURAL_PCS)
          : cfg.notePool === 'accidentals'
          ? Array.from(ACCIDENTAL_PCS)
          : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

      // Build all valid positions on the active string pool within fret bounds
      const candidatesByPc = new Map<number, NotePosition[]>();
      for (const pc of allowedPcs) {
        const list: NotePosition[] = [];
        for (const s of strPool) {
          const openM = neckInfo.openMidis[s];
          if (openM === undefined) continue;
          for (let f = minF; f <= maxF; f++) {
            const midi = openM + f;
            if (((midi % 12) + 12) % 12 === pc) {
              list.push({ string: s, fret: f, midi });
            }
          }
        }
        if (list.length > 0) {
          candidatesByPc.set(pc, list);
        }
      }

      const validPcs = Array.from(candidatesByPc.keys());
      const nonRepeatingPcs =
        avoid && validPcs.length > 1
          ? validPcs.filter((pc) => pc !== avoid.pitchClass)
          : validPcs;
      const pcPool = nonRepeatingPcs.length > 0 ? nonRepeatingPcs : validPcs;
      const chosenPc = pcPool[Math.floor(Math.random() * pcPool.length)] ?? 0;

      const positionsInZone = candidatesByPc.get(chosenPc) || [
        { string: strPool[0] ?? 0, fret: 0, midi: neckInfo.openMidis[strPool[0] ?? 0] ?? 40 },
      ];

      const filteredPos =
        avoid && positionsInZone.length > 1
          ? positionsInZone.filter(
              (p) => !(p.string === avoid.targetString && p.fret === avoid.targetFret)
            )
          : positionsInZone;
      const chosenPos =
        filteredPos[Math.floor(Math.random() * filteredPos.length)] || positionsInZone[0];

      // Collect all positions of chosenPc across enabled strings within active fret bounds
      const allStrPool =
        cfg.scope === 'all_positions' && !cfg.randomStringChange
          ? [lockedIdx]
          : (overrideStrings || enabledStrings).filter((s) => s >= 0 && s < totalStr);
      const finalAllPool =
        allStrPool.length > 0 ? allStrPool : Array.from({ length: totalStr }, (_, i) => i);

      const allPositions: NotePosition[] = [];
      for (const s of finalAllPool) {
        const openM = neckInfo.openMidis[s];
        if (openM === undefined) continue;
        for (let f = minF; f <= maxF; f++) {
          const midi = openM + f;
          if (((midi % 12) + 12) % 12 === chosenPc) {
            allPositions.push({ string: s, fret: f, midi });
          }
        }
      }

      challengeCounterRef.current += 1;
      return {
        id: challengeCounterRef.current,
        pitchClass: chosenPc,
        midi: chosenPos.midi,
        targetString: chosenPos.string,
        targetFret: chosenPos.fret,
        allPositions,
      };
    },
    [config, enabledStrings, neckInfo.openMidis]
  );

  // Initial pair (current + upcoming preview queue)
  const [challengePair, setChallengePair] = useState<{
    current: TrainerChallenge;
    upcoming: TrainerChallenge;
  }>(() => {
    const first = buildChallenge(null);
    const second = buildChallenge(first);
    return { current: first, upcoming: second };
  });

  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [phase, setPhase] = useState<TrainerPhase>('idle');
  const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [phaseRemainingMs, setPhaseRemainingMs] = useState<number>(config.noteDurationSec * 1000);
  const [phaseTotalMs, setPhaseTotalMs] = useState<number>(config.noteDurationSec * 1000);
  const [notesPracticed, setNotesPracticed] = useState<number>(0);
  const [sessionElapsedSec, setSessionElapsedSec] = useState<number>(0);
  const [lastClickedNote, setLastClickedNote] = useState<string | null>(null);

  // Refs for clean rAF timer without stale closures
  const configRef = useRef(config);
  configRef.current = config;
  const challengePairRef = useRef(challengePair);
  challengePairRef.current = challengePair;
  const isRevealedRef = useRef(isRevealed);
  isRevealedRef.current = isRevealed;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const isAutoRunningRef = useRef(isAutoRunning);
  isAutoRunningRef.current = isAutoRunning;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const notesPracticedRef = useRef(notesPracticed);
  notesPracticedRef.current = notesPracticed;
  const sessionElapsedMsRef = useRef<number>(0);
  const phaseEndTimeRef = useRef<number>(0);
  const phaseTotalMsRef = useRef<number>(config.noteDurationSec * 1000);
  const pausedRemainingMsRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const countdownStepRef = useRef<number>(3);
  const audioInstrumentRef = useRef(neckInfo.audioInstrument);
  audioInstrumentRef.current = neckInfo.audioInstrument;
  const buildChallengeRef = useRef(buildChallenge);
  buildChallengeRef.current = buildChallenge;

  const current = challengePair.current;
  const upcoming = challengePair.upcoming;

  const hasHiddenElement = useCallback((cfg: PitchTrainerConfig) => {
    return cfg.showNoteName === 'on_reveal' || cfg.showFretboard === 'on_reveal';
  }, []);

  // Adaptive note duration so rapid speeds (0.4s - 1.0s) stay crisp and unmuddied
  const playTargetAudio = useCallback((midi: number) => {
    const dur = Math.max(0.32, Math.min(1.3, configRef.current.noteDurationSec * 0.88));
    playMidiNote(midi, audioInstrumentRef.current, 0, dur, { velocity: 0.92 });
  }, []);

  // Regenerate fresh notes when tuning / string lock / string filter / fret range / note pool changes
  const prevFilterSigRef = useRef<string>('');
  const filterSig = `${neckInfo.openMidis.join(',')}|${enabledStrings.join(',')}|${config.randomStringChange ? 'rnd' : `fix-${config.lockedString}`}|${config.notePool}|${config.fretRange}`;
  useEffect(() => {
    if (prevFilterSigRef.current === '') {
      prevFilterSigRef.current = filterSig;
      return;
    }
    if (prevFilterSigRef.current !== filterSig) {
      prevFilterSigRef.current = filterSig;
      const first = buildChallenge(null);
      const second = buildChallenge(first);
      setChallengePair({ current: first, upcoming: second });
      setIsRevealed(false);
      if (isAutoRunningRef.current && !isPausedRef.current) {
        const durMs = configRef.current.noteDurationSec * 1000;
        phaseTotalMsRef.current = durMs;
        phaseEndTimeRef.current = performance.now() + durMs;
        setPhase('active');
        setPhaseTotalMs(durMs);
        setPhaseRemainingMs(durMs);
        playTargetAudio(first.midi);
      }
    }
  }, [filterSig, buildChallenge, playTargetAudio]);

  const isFretboardVisibleNow =
    phase !== 'gap' &&
    phase !== 'countdown' &&
    (config.showFretboard === 'always' || isRevealed);

  // Apply sidebar preset jump requests
  const applyPreset = useCallback(
    (presetId: PitchTrainerPresetId) => {
      const found = PITCH_TRAINER_PRESETS.find((p) => p.id === presetId);
      if (!found) return;
      setConfig((prev) => ({
        ...prev,
        activePreset: presetId,
        ...found.patch,
      }));
      setIsRevealed(false);
      onActivePresetChange?.(presetId);
    },
    [onActivePresetChange]
  );

  const lastPresetNonceRef = useRef<number>(0);
  useEffect(() => {
    if (presetRequest && presetRequest.nonce !== lastPresetNonceRef.current) {
      lastPresetNonceRef.current = presetRequest.nonce;
      setWorkspaceTab('fretboard');
      applyPreset(presetRequest.preset);
    }
  }, [presetRequest, applyPreset]);

  const checkGoalReached = useCallback((nextNotesCount: number, elapsedMs: number): boolean => {
    const goal = configRef.current.sessionGoal;
    if (goal === '15' && nextNotesCount >= 15) return true;
    if (goal === '30' && nextNotesCount >= 30) return true;
    if (goal === '2m' && elapsedMs >= 120_000) return true;
    if (goal === '5m' && elapsedMs >= 300_000) return true;
    return false;
  }, []);

  const advanceToNext = useCallback(
    (fromAuto: boolean) => {
      const nextCount = notesPracticedRef.current + 1;
      setNotesPracticed(nextCount);
      notesPracticedRef.current = nextCount;

      if (fromAuto && checkGoalReached(nextCount, sessionElapsedMsRef.current)) {
        setIsAutoRunning(false);
        isAutoRunningRef.current = false;
        setIsPaused(false);
        isPausedRef.current = false;
        setPhase('completed');
        phaseRef.current = 'completed';
        playClickCue(true);
        return;
      }

      const nextCurr = challengePairRef.current.upcoming;
      const nextUp = buildChallengeRef.current(nextCurr);
      setChallengePair({ current: nextCurr, upcoming: nextUp });
      challengePairRef.current = { current: nextCurr, upcoming: nextUp };

      setIsRevealed(false);
      isRevealedRef.current = false;
      setLastClickedNote(null);

      playTargetAudio(nextCurr.midi);

      if (isAutoRunningRef.current) {
        const durMs = configRef.current.noteDurationSec * 1000;
        phaseTotalMsRef.current = durMs;
        phaseEndTimeRef.current = performance.now() + durMs;
        pausedRemainingMsRef.current = durMs;
        setPhase('active');
        phaseRef.current = 'active';
        setPhaseTotalMs(durMs);
        setPhaseRemainingMs(durMs);
        if (configRef.current.playTickCue) {
          playClickCue(false);
        }
      } else {
        setPhase('idle');
        phaseRef.current = 'idle';
      }
    },
    [checkGoalReached, playTargetAudio]
  );

  const handleToggleAuto = useCallback(() => {
    if (phaseRef.current === 'completed') {
      setNotesPracticed(0);
      notesPracticedRef.current = 0;
      sessionElapsedMsRef.current = 0;
      setSessionElapsedSec(0);
    }

    if (!isAutoRunningRef.current) {
      setIsAutoRunning(true);
      isAutoRunningRef.current = true;
      setIsPaused(false);
      isPausedRef.current = false;
      lastFrameTimeRef.current = performance.now();

      if (configRef.current.useCountdown) {
        const stepMs = 700;
        countdownStepRef.current = 3;
        setCountdownNum(3);
        setPhase('countdown');
        phaseRef.current = 'countdown';
        phaseTotalMsRef.current = stepMs;
        phaseEndTimeRef.current = performance.now() + stepMs;
        setPhaseTotalMs(stepMs);
        setPhaseRemainingMs(stepMs);
        playClickCue(false);
      } else {
        const durMs = configRef.current.noteDurationSec * 1000;
        setIsRevealed(false);
        isRevealedRef.current = false;
        setPhase('active');
        phaseRef.current = 'active';
        phaseTotalMsRef.current = durMs;
        phaseEndTimeRef.current = performance.now() + durMs;
        setPhaseTotalMs(durMs);
        setPhaseRemainingMs(durMs);
        playTargetAudio(challengePairRef.current.current.midi);
      }
      return;
    }

    if (!isPausedRef.current) {
      const rem = Math.max(0, phaseEndTimeRef.current - performance.now());
      pausedRemainingMsRef.current = rem;
      setPhaseRemainingMs(rem);
      setIsPaused(true);
      isPausedRef.current = true;
    } else {
      const rem = Math.max(100, pausedRemainingMsRef.current);
      phaseEndTimeRef.current = performance.now() + rem;
      lastFrameTimeRef.current = performance.now();
      setIsPaused(false);
      isPausedRef.current = false;
    }
  }, [playTargetAudio]);

  const handleStopAuto = useCallback(() => {
    setIsAutoRunning(false);
    isAutoRunningRef.current = false;
    setIsPaused(false);
    isPausedRef.current = false;
    setPhase('idle');
    phaseRef.current = 'idle';
    const durMs = configRef.current.noteDurationSec * 1000;
    setPhaseTotalMs(durMs);
    setPhaseRemainingMs(durMs);
  }, []);

  const handleResetSession = useCallback(() => {
    handleStopAuto();
    setNotesPracticed(0);
    notesPracticedRef.current = 0;
    sessionElapsedMsRef.current = 0;
    setSessionElapsedSec(0);
    const first = buildChallengeRef.current(null);
    const second = buildChallengeRef.current(first);
    setChallengePair({ current: first, upcoming: second });
    setIsRevealed(false);
    setLastClickedNote(null);
  }, [handleStopAuto]);

  const handleToggleReveal = useCallback(() => {
    setIsRevealed((prev) => {
      const next = !prev;
      isRevealedRef.current = next;
      if (next && configRef.current.replayOnReveal) {
        playTargetAudio(challengePairRef.current.current.midi);
      }
      return next;
    });
  }, [playTargetAudio]);

  // High-precision requestAnimationFrame loop for Contrarreloj state machine
  useEffect(() => {
    if (!isAutoRunning || isPaused) return;

    let rafId = 0;
    lastFrameTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!isAutoRunningRef.current || isPausedRef.current) return;

      const dt = Math.min(250, Math.max(0, now - lastFrameTimeRef.current));
      lastFrameTimeRef.current = now;

      if (phaseRef.current !== 'countdown') {
        sessionElapsedMsRef.current += dt;
        const sec = Math.floor(sessionElapsedMsRef.current / 1000);
        setSessionElapsedSec((prev) => (prev === sec ? prev : sec));

        const goal = configRef.current.sessionGoal;
        if (
          (goal === '2m' && sessionElapsedMsRef.current >= 120_000) ||
          (goal === '5m' && sessionElapsedMsRef.current >= 300_000)
        ) {
          setIsAutoRunning(false);
          isAutoRunningRef.current = false;
          setPhase('completed');
          phaseRef.current = 'completed';
          playClickCue(true);
          return;
        }
      }

      const rem = phaseEndTimeRef.current - now;
      if (rem > 0) {
        setPhaseRemainingMs(rem);
        rafId = requestAnimationFrame(tick);
        return;
      }

      const curPhase = phaseRef.current;
      const cfg = configRef.current;

      if (curPhase === 'countdown') {
        if (countdownStepRef.current > 1) {
          countdownStepRef.current -= 1;
          setCountdownNum(countdownStepRef.current);
          const stepMs = 700;
          phaseTotalMsRef.current = stepMs;
          phaseEndTimeRef.current = now + stepMs;
          setPhaseTotalMs(stepMs);
          setPhaseRemainingMs(stepMs);
          playClickCue(false);
        } else {
          const durMs = cfg.noteDurationSec * 1000;
          setIsRevealed(false);
          isRevealedRef.current = false;
          setPhase('active');
          phaseRef.current = 'active';
          phaseTotalMsRef.current = durMs;
          phaseEndTimeRef.current = now + durMs;
          setPhaseTotalMs(durMs);
          setPhaseRemainingMs(durMs);
          playClickCue(true);
          playTargetAudio(challengePairRef.current.current.midi);
        }
      } else if (curPhase === 'active') {
        const needsRevealStage =
          (cfg.timedStyle === 'search_then_reveal' || hasHiddenElement(cfg)) &&
          !isRevealedRef.current;

        if (needsRevealStage) {
          setIsRevealed(true);
          isRevealedRef.current = true;
          const revMs = cfg.revealDurationSec * 1000;
          setPhase('revealing');
          phaseRef.current = 'revealing';
          phaseTotalMsRef.current = revMs;
          phaseEndTimeRef.current = now + revMs;
          setPhaseTotalMs(revMs);
          setPhaseRemainingMs(revMs);
          if (cfg.playTickCue) playClickCue(true);
          if (cfg.replayOnReveal) {
            playTargetAudio(challengePairRef.current.current.midi);
          }
        } else if (cfg.gapDurationSec > 0) {
          const gapMs = cfg.gapDurationSec * 1000;
          setPhase('gap');
          phaseRef.current = 'gap';
          phaseTotalMsRef.current = gapMs;
          phaseEndTimeRef.current = now + gapMs;
          setPhaseTotalMs(gapMs);
          setPhaseRemainingMs(gapMs);
        } else {
          advanceToNext(true);
        }
      } else if (curPhase === 'revealing') {
        if (cfg.gapDurationSec > 0) {
          const gapMs = cfg.gapDurationSec * 1000;
          setPhase('gap');
          phaseRef.current = 'gap';
          phaseTotalMsRef.current = gapMs;
          phaseEndTimeRef.current = now + gapMs;
          setPhaseTotalMs(gapMs);
          setPhaseRemainingMs(gapMs);
        } else {
          advanceToNext(true);
        }
      } else if (curPhase === 'gap') {
        advanceToNext(true);
      }

      if (isAutoRunningRef.current && !isPausedRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoRunning, isPaused, advanceToNext, hasHiddenElement, playTargetAudio]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  // Hands-free keyboard shortcuts (scoped to classic fretboard tab)
  useEffect(() => {
    if (workspaceTab !== 'fretboard') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleAuto();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        playTargetAudio(challengePairRef.current.current.midi);
      } else if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        handleToggleReveal();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (tag === 'BUTTON') return;
        e.preventDefault();
        advanceToNext(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [workspaceTab, handleToggleAuto, playTargetAudio, handleToggleReveal, advanceToNext]);

  // Build notes array for the vertical fretboard SVG
  const verticalNotes = useMemo<VerticalFretboardNote[]>(() => {
    if (!isFretboardVisibleNow) return [];

    const { label, subLabel } = formatCircleNote(current.pitchClass, config.notation);
    const isConfirmStage = phase === 'revealing' || (isRevealed && config.showFretboard === 'on_reveal');
    const primaryVariant: VerticalFretboardNote['variant'] = isConfirmStage ? 'confirm' : 'primary';

    if (config.scope === 'all_positions') {
      return current.allPositions.map((pos) => ({
        string: pos.string,
        fret: pos.fret,
        midi: pos.midi,
        label,
        subLabel,
        variant: primaryVariant,
      }));
    }

    const result: VerticalFretboardNote[] = [
      {
        string: current.targetString,
        fret: current.targetFret,
        midi: current.midi,
        label,
        subLabel,
        variant: primaryVariant,
      },
    ];

    if (config.showSecondaryOctaves) {
      current.allPositions.forEach((pos) => {
        if (pos.string === current.targetString && pos.fret === current.targetFret) return;
        result.push({
          string: pos.string,
          fret: pos.fret,
          midi: pos.midi,
          label,
          subLabel,
          variant: 'secondary',
        });
      });
    }

    return result;
  }, [
    isFretboardVisibleNow,
    current,
    config.notation,
    config.scope,
    config.showSecondaryOctaves,
    config.showFretboard,
    phase,
    isRevealed,
  ]);

  const highlightTargetString = useMemo<number | null>(() => {
    if (phase === 'countdown' || phase === 'gap') return null;
    if (!config.randomStringChange) {
      return Math.max(0, Math.min(numStrings - 1, config.lockedString));
    }
    if (config.scope !== 'single_random') return null;
    if (config.showNoteName === 'always' || isRevealed) {
      return current.targetString;
    }
    return null;
  }, [
    phase,
    config.randomStringChange,
    config.lockedString,
    numStrings,
    config.scope,
    config.showNoteName,
    isRevealed,
    current.targetString,
  ]);

  const verticalFretboardSvg = useMemo(
    () =>
      renderFixedVerticalFretboardSVG({
        stringNames: neckInfo.stringNames,
        isBass: neckInfo.isBass,
        oledMode: darkMode,
        notes: verticalNotes,
        enabledStrings: effectiveStringsForRender,
        highlightString: highlightTargetString,
        activeFretRange: config.fretRange,
      }),
    [
      neckInfo.stringNames,
      neckInfo.isBass,
      darkMode,
      verticalNotes,
      effectiveStringsForRender,
      highlightTargetString,
      config.fretRange,
      globalNotation,
    ]
  );

  const headerLayout = useMemo(
    () => getVerticalFretboardHeaderLayout(neckInfo.stringNames.length),
    [neckInfo.stringNames.length]
  );

  // Harmonica target mapping & interactive 10-hole diagram when instrument === 'harmonica'
  const harmonicaTargetCells = useMemo(() => {
    if (!isHarmonica) return [];
    const layout = getHarmonicaLayout(harmonicaKeyPc);
    const naturalSlots = [...layout.blow, ...layout.draw];
    const matchingNatural = naturalSlots.filter((c) => c.pc === current.pitchClass);
    if (matchingNatural.length > 0) return matchingNatural;
    const matchingBends = layout.bends.filter((c) => !c.overblow && c.pc === current.pitchClass);
    if (matchingBends.length > 0) return matchingBends;
    const mapped = mapMidiToHarmonicaTab(60 + current.pitchClass, harmonicaKeyPc);
    return mapped ? [mapped] : [];
  }, [isHarmonica, harmonicaKeyPc, current.pitchClass]);

  const harmonicaTrainerSvg = useMemo(() => {
    if (!isHarmonica) return '';
    const tones = isFretboardVisibleNow
      ? [
          {
            semi: 0,
            deg: '1',
            note: ANGLO_NAMES[current.pitchClass],
            pc: current.pitchClass,
            isRoot: true,
          },
        ]
      : [];
    const highlightMidis = isFretboardVisibleNow
      ? harmonicaTargetCells.map((c) => c.midi)
      : [];
    return renderHarmonicaDiagramSVG({
      harmonicaKeyPc,
      tones,
      rootPc: current.pitchClass,
      highlightMidis,
      showAllNoteNames: true,
      darkMode,
    });
  }, [isHarmonica, isFretboardVisibleNow, current.pitchClass, harmonicaTargetCells, harmonicaKeyPc, darkMode, globalNotation]);

  const handleNeckClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = (e.target as HTMLElement | null)?.closest('.fb-note-hit') as HTMLElement | null;
      if (!target) return;
      const midi = Number(target.dataset.midi);
      const fret = Number(target.dataset.fret);
      const strIdx = Number(target.dataset.string);
      if (Number.isFinite(midi)) {
        playTargetAudio(midi);
        if (Number.isFinite(strIdx) && Number.isFinite(fret)) {
          const strName = formatNoteName(neckInfo.stringNames[strIdx] || '', globalNotation);
          setLastClickedNote(
            `${formatNoteCompact(midi % 12, config.notation)} · ${getStringOrdinalLabel(
              strIdx,
              neckInfo.stringNames.length,
              strName
            )} · Traste ${fret}`
          );
        }
      }
    },
    [playTargetAudio, neckInfo.stringNames, config.notation, globalNotation]
  );

  const toggleStringFilter = useCallback((sIdx: number) => {
    setEnabledStrings((prev) => {
      if (prev.includes(sIdx)) {
        if (prev.length <= 1) return prev;
        return prev.filter((x) => x !== sIdx);
      }
      return [...prev, sIdx].sort((a, b) => a - b);
    });
  }, []);

  const isNameVisibleNow =
    phase !== 'countdown' &&
    phase !== 'gap' &&
    (config.showNoteName === 'always' || isRevealed);

  const noteHeadline = formatNoteHeadline(current.pitchClass, config.notation);
  const targetStrName = formatNoteName(neckInfo.stringNames[current.targetString] || '', globalNotation);
  const targetStrLabel = getStringOrdinalLabel(
    current.targetString,
    neckInfo.stringNames.length,
    targetStrName
  );

  const progressRatio =
    phaseTotalMs > 0 ? Math.max(0, Math.min(1, phaseRemainingMs / phaseTotalMs)) : 0;

  const phaseMeta = useMemo(() => {
    if (phase === 'countdown') {
      return {
        label: `Prepárate con tu guitarra · ${countdownNum}`,
        barClass: 'bg-stone-500 dark:bg-slate-400',
        textClass: 'text-stone-700 dark:text-slate-300',
      };
    }
    if (phase === 'revealing') {
      return {
        label: 'Confirmando posición en el diapasón',
        barClass: 'bg-emerald-600 dark:bg-emerald-500',
        textClass: 'text-emerald-700 dark:text-emerald-400',
      };
    }
    if (phase === 'gap') {
      return {
        label: 'Respiro antes de la siguiente nota',
        barClass: 'bg-stone-400 dark:bg-slate-600',
        textClass: 'text-stone-500 dark:text-slate-400',
      };
    }
    if (phase === 'active') {
      return {
        label:
          config.showFretboard === 'always'
            ? 'Toca esta nota en tu guitarra'
            : 'Encuéntrala en tu guitarra antes de revelar',
        barClass: 'bg-amber-700 dark:bg-amber-500',
        textClass: 'text-amber-800 dark:text-amber-400',
      };
    }
    if (phase === 'completed') {
      return {
        label: 'Meta de sesión completada',
        barClass: 'bg-emerald-600 dark:bg-emerald-500',
        textClass: 'text-emerald-700 dark:text-emerald-400',
      };
    }
    return {
      label: 'Modo manual · A tu ritmo (sin micrófono)',
      barClass: 'bg-stone-300 dark:bg-slate-700',
      textClass: 'text-stone-500 dark:text-slate-400',
    };
  }, [phase, countdownNum, config.showFretboard]);

  const positionsByStringSummary = useMemo(() => {
    const map = new Map<number, number[]>();
    current.allPositions.forEach((p) => {
      const arr = map.get(p.string) || [];
      arr.push(p.fret);
      map.set(p.string, arr);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([strIdx, frets]) => ({
        strIdx,
        strNum: neckInfo.stringNames.length - strIdx,
        strName: formatNoteName(neckInfo.stringNames[strIdx] || '', globalNotation),
        frets: frets.sort((a, b) => a - b),
      }));
  }, [current.allPositions, neckInfo.stringNames, globalNotation]);

  const handleWorkspaceSwitch = useCallback((nextTab: 'ear' | 'fretboard') => {
    if (nextTab === 'ear') {
      stopAllAudio();
      setIsAutoRunning(false);
      isAutoRunningRef.current = false;
      setIsPaused(false);
      isPausedRef.current = false;
    }
    setWorkspaceTab(nextTab);
  }, []);

  return (
    <section
      id="sec-pitch-trainer"
      aria-label="Entrenamiento Auditivo y Posiciones en el Diapasón"
      className="space-y-5"
    >
      {/* Unified Part XIV Workspace Switcher */}
      <div
        role="tablist"
        aria-label="Espacio de entrenamiento"
        className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={workspaceTab === 'ear'}
          onClick={() => handleWorkspaceSwitch('ear')}
          className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
            workspaceTab === 'ear'
              ? 'bg-[var(--accent-primary)] text-white dark:text-[#120b24] shadow-sm'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <Ear className="w-4 h-4 shrink-0" />
          <span>Entrenamiento Auditivo</span>
          <span className="text-[11px] font-mono-tab opacity-80 hidden sm:inline">
            5 módulos
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={workspaceTab === 'fretboard'}
          onClick={() => handleWorkspaceSwitch('fretboard')}
          className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
            workspaceTab === 'fretboard'
              ? 'bg-[var(--accent-primary)] text-white dark:text-[#120b24] shadow-sm'
              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" />
          <span>Posiciones del Diapasón</span>
          <span className="text-[11px] font-mono-tab opacity-80 hidden sm:inline">
            Clásico
          </span>
        </button>
      </div>

      {workspaceTab === 'ear' ? (
        <EarTrainingHub />
      ) : (
      <div className="space-y-5">
      {/* Clean Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-stone-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400 mb-1">
            Explorador Interactivo · Práctica con tu guitarra real · Sin acceso al micrófono
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-slate-100">
            Pitch Trainer y Posiciones del Diapasón
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-slate-400 font-mono-tab">
          <span>
            {isHarmonica ? 'Armónica: ' : 'Afinación: '}
            <strong className="text-stone-900 dark:text-slate-100">
              {isHarmonica
                ? `Diatónica 10 celdas en ${harmonicaKeyDisplay}`
                : `${neckInfo.tuningName} (${neckInfo.stringNames.map((s) => formatNoteName(s, globalNotation)).join(' ')})`}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Practicadas:{' '}
            <strong className="text-stone-900 dark:text-slate-100">{notesPracticed}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tiempo:{' '}
            <strong className="text-stone-900 dark:text-slate-100">
              {formatClock(sessionElapsedSec)}
            </strong>
          </span>
        </div>
      </div>

      {neckInfo.isPianoFallback && (
        <div className="text-xs text-stone-600 dark:text-slate-300 bg-stone-100/80 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl px-4 py-2.5">
          Tienes Piano seleccionado en la barra superior; el Pitch Trainer mantiene el mástil vertical de guitarra en afinación{' '}
          <strong className="font-mono-tab text-stone-900 dark:text-slate-100">
            {neckInfo.tuningName}
          </strong>{' '}
          para entrenar posiciones de trastes.
        </div>
      )}

      {/* 4 One-Click Function Presets */}
      <div
        role="group"
        aria-label="Modos rápidos de práctica"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5"
      >
        {PITCH_TRAINER_PRESETS.map((preset) => {
          const active = config.activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                active
                  ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-700/70 dark:border-amber-500/70 text-stone-900 dark:text-slate-100'
                  : 'bg-white dark:bg-[#0a0f1a] border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-300 hover:border-stone-400 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`text-sm font-bold ${
                    active ? 'text-amber-900 dark:text-amber-300' : 'text-stone-900 dark:text-slate-100'
                  }`}
                >
                  {preset.title}
                </span>
                {active && (
                  <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-400 whitespace-nowrap shrink-0">
                    Activo
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* TOP MENU & CONTROLS DECK (Side-by-side on desktop so the entire vertical fretboard sits cleanly below!) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Active Challenge + Transport + Random String Jump Toggle */}
        <div className="xl:col-span-6 rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] p-5 flex flex-col justify-between gap-4">
          {/* Phase Status & Progress Bar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={`font-semibold ${phaseMeta.textClass}`}>{phaseMeta.label}</span>
              <span className="font-mono-tab font-bold text-stone-700 dark:text-slate-300">
                {isAutoRunning && phase !== 'completed'
                  ? isPaused
                    ? `Pausado · ${(phaseRemainingMs / 1000).toFixed(1)} s`
                    : `${(phaseRemainingMs / 1000).toFixed(1)} s`
                  : `${config.noteDurationSec.toFixed(1)} s / nota`}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-stone-100 dark:bg-slate-800/90 overflow-hidden">
              <div
                className={`h-full transition-colors duration-150 ${phaseMeta.barClass}`}
                style={{
                  width:
                    phase === 'idle' || phase === 'completed'
                      ? '100%'
                      : `${(progressRatio * 100).toFixed(1)}%`,
                }}
              />
            </div>
          </div>

          {/* Central Prompt Display */}
          {phase === 'completed' ? (
            <div className="py-5 text-center space-y-2.5 border-y border-stone-200/80 dark:border-slate-800">
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-slate-100">
                Sesión completada
              </h2>
              <p className="text-sm text-stone-600 dark:text-slate-400 font-mono-tab">
                {notesPracticed} notas practicadas · {formatClock(sessionElapsedSec)}
              </p>
              <div className="pt-1 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleAuto}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-800 hover:bg-amber-900 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition cursor-pointer"
                >
                  Repetir rutina
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfig((p) => ({ ...p, sessionGoal: 'infinite' }));
                    handleResetSession();
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Seguir libre
                </button>
              </div>
            </div>
          ) : phase === 'countdown' ? (
            <div className="py-6 text-center space-y-1.5 border-y border-stone-200/80 dark:border-slate-800">
              <p className="text-xs font-semibold text-stone-500 dark:text-slate-400">
                Toma tu guitarra y prepárate
              </p>
              <div className="font-mono-tab text-5xl font-extrabold text-amber-800 dark:text-amber-400">
                {countdownNum}
              </div>
            </div>
          ) : phase === 'gap' ? (
            <div className="py-6 text-center space-y-1.5 border-y border-stone-200/80 dark:border-slate-800">
              <p className="text-sm font-semibold text-stone-500 dark:text-slate-400">
                Recoloca la mano…
              </p>
              {config.showNextPreview && (
                <p className="text-xs text-stone-500 dark:text-slate-400 font-mono-tab">
                  Viene: {formatNoteCompact(upcoming.pitchClass, config.notation)}
                  {config.scope === 'single_random'
                    ? ` · ${getStringOrdinalLabel(
                        upcoming.targetString,
                        neckInfo.stringNames.length,
                        formatNoteName(neckInfo.stringNames[upcoming.targetString] || '', globalNotation)
                      )}`
                    : ''}
                </p>
              )}
            </div>
          ) : (
            <div className="py-4 border-y border-stone-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                {isNameVisibleNow ? (
                  <>
                    <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-stone-900 dark:text-slate-100 leading-none">
                      {noteHeadline.primary}
                    </div>
                    <div className="text-sm text-stone-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {isHarmonica ? (
                        <>
                          <span className="font-semibold text-violet-700 dark:text-violet-300">
                            Armónica en {harmonicaKeyDisplay}
                          </span>
                          {isFretboardVisibleNow && harmonicaTargetCells.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tab font-bold text-stone-800 dark:text-slate-200">
                                Celdas: {harmonicaTargetCells.map((c) => c.arrowSymbol).join(' / ')}
                              </span>
                            </>
                          )}
                        </>
                      ) : config.scope === 'single_random' ? (
                        <>
                          <span className="font-semibold text-amber-900 dark:text-amber-300">
                            {targetStrLabel}
                          </span>
                          {isFretboardVisibleNow && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tab font-semibold text-stone-800 dark:text-slate-200">
                                Traste {current.targetFret}
                              </span>
                            </>
                          )}
                        </>
                      ) : (
                        <span>
                          Todas las posiciones ({current.allPositions.length} en el rango activo)
                        </span>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="text-xs text-stone-500 dark:text-slate-400">
                        {noteHeadline.secondary}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-display text-3xl font-bold tracking-tight text-stone-400 dark:text-slate-500 leading-tight">
                      Nota oculta
                    </div>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-slate-400">
                      Escucha el sonido, encuéntrala en tu guitarra y pulsa{' '}
                      <strong className="text-stone-800 dark:text-slate-200">Revelar</strong> para comprobar.
                    </p>
                  </>
                )}

                {config.showNextPreview && config.showNoteName === 'always' && (
                  <div className="pt-1 text-xs text-stone-500 dark:text-slate-400 font-mono-tab">
                    Siguiente:{' '}
                    <span className="font-semibold text-stone-700 dark:text-slate-300">
                      {formatNoteCompact(upcoming.pitchClass, config.notation)}
                      {config.scope === 'single_random'
                        ? ` · ${getStringOrdinalLabel(
                            upcoming.targetString,
                            neckInfo.stringNames.length,
                            formatNoteName(neckInfo.stringNames[upcoming.targetString] || '', globalNotation)
                          )}`
                        : ''}
                    </span>
                  </div>
                )}
              </div>

              {isFretboardVisibleNow && config.scope === 'all_positions' && (
                <div className="sm:text-right shrink-0 space-y-0.5 text-xs font-mono-tab text-stone-600 dark:text-slate-400">
                  {positionsByStringSummary.map((row) => (
                    <div key={row.strIdx}>
                      <span className="font-bold text-stone-800 dark:text-slate-200">
                        {row.strNum}.ª {row.strName}:
                      </span>{' '}
                      <span>trastes {row.frets.join(', ')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Direct String-Jump Control (Put ON / OFF anytime) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                Cambio de cuerda entre notas
              </span>
              <div
                role="group"
                aria-label="Salto de cuerda entre notas"
                className="inline-flex rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-xs font-semibold"
              >
                <button
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, randomStringChange: true }))}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
                    config.randomStringChange
                      ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-300 shadow-xs'
                      : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Saltar de cuerda</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfig((p) => ({
                      ...p,
                      randomStringChange: false,
                      lockedString: current.targetString,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap shrink-0 ${
                    !config.randomStringChange
                      ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-300 shadow-xs'
                      : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Cuerda fija</span>
                </button>
              </div>
            </div>

            {!config.randomStringChange && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-stone-500 dark:text-slate-400 mr-1">
                  Entrenar solo en:
                </span>
                {neckInfo.stringNames.map((name, idx) => {
                  const isLocked = config.lockedString === idx;
                  const strNum = neckInfo.stringNames.length - idx;
                  const displayStr = formatNoteName(name, globalNotation);
                  return (
                    <button
                      key={`lock-${idx}-${name}`}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, lockedString: idx }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono-tab font-bold border transition cursor-pointer ${
                        isLocked
                          ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                          : 'bg-stone-50 dark:bg-slate-900 text-stone-600 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-amber-600'
                      }`}
                    >
                      {strNum}.ª {displayStr}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Primary Transport Controls */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAuto}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  isAutoRunning && !isPaused
                    ? 'bg-stone-900 hover:bg-stone-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900'
                    : 'bg-amber-800 hover:bg-amber-900 dark:bg-amber-600 dark:hover:bg-amber-500 text-white'
                }`}
              >
                {isAutoRunning && !isPaused ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pausar Auto</span>
                  </>
                ) : isAutoRunning && isPaused ? (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Reanudar Auto</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Iniciar Auto</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => advanceToNext(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-stone-300 dark:border-slate-700 bg-stone-50 dark:bg-slate-900 text-stone-900 dark:text-slate-100 hover:border-amber-700 dark:hover:border-amber-500 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <SkipForward className="w-4 h-4" />
                <span>Siguiente nota</span>
              </button>

              <button
                type="button"
                onClick={() => playTargetAudio(current.midi)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] text-stone-800 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800/80 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4 text-amber-800 dark:text-amber-400" />
                <span>Escuchar</span>
              </button>

              {hasHiddenElement(config) && (
                <button
                  type="button"
                  onClick={handleToggleReveal}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer whitespace-nowrap shrink-0 ${
                    isRevealed
                      ? 'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] text-stone-800 dark:text-slate-200 hover:bg-stone-50 dark:hover:bg-slate-800/80'
                  }`}
                >
                  {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{isRevealed ? 'Ocultar' : 'Revelar'}</span>
                </button>
              )}

              {(isAutoRunning || notesPracticed > 0) && (
                <button
                  type="button"
                  onClick={handleResetSession}
                  title="Reiniciar contador y detener automático"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-100 hover:bg-stone-100 dark:hover:bg-slate-800/70 transition cursor-pointer ml-auto whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-400 dark:text-slate-500 font-mono-tab">
              <span>Atajos:</span>
              <span>Espacio = Auto</span>
              <span aria-hidden="true">·</span>
              <span>→ / Enter = Siguiente</span>
              <span aria-hidden="true">·</span>
              <span>R = Repetir sonido</span>
              <span aria-hidden="true">·</span>
              <span>V = Revelar</span>
            </div>
          </div>
        </div>

        {/* Right: 2-Tab Configuration Deck (Tiempos y Contrarreloj | Notas y Mástil) */}
        <div className="xl:col-span-6 rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] overflow-hidden flex flex-col">
          <div
            role="tablist"
            aria-label="Ajustes del Pitch Trainer"
            className="flex border-b border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/50 p-1.5 gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={settingsTab === 'timing'}
              onClick={() => setSettingsTab('timing')}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                settingsTab === 'timing'
                  ? 'bg-white dark:bg-[#0a0f1a] text-stone-900 dark:text-slate-100 shadow-xs border border-stone-200/80 dark:border-slate-700'
                  : 'text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Tiempos y Contrarreloj</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={settingsTab === 'neck'}
              onClick={() => setSettingsTab('neck')}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                settingsTab === 'neck'
                  ? 'bg-white dark:bg-[#0a0f1a] text-stone-900 dark:text-slate-100 shadow-xs border border-stone-200/80 dark:border-slate-700'
                  : 'text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Notas, Visibilidad y Mástil</span>
            </button>
          </div>

          {settingsTab === 'timing' ? (
            <div className="p-5 space-y-4 flex-1">
              {/* 2 Forms of Contrarreloj */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                  Forma del modo Contrarreloj
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfig((p) => ({
                        ...p,
                        timedStyle: 'instant',
                        showFretboard: 'always',
                      }));
                      setIsRevealed(false);
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                      config.timedStyle === 'instant'
                        ? 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-700/70 dark:border-amber-500/70 text-stone-900 dark:text-slate-100'
                        : 'bg-stone-50/50 dark:bg-slate-900/40 border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-400 hover:border-stone-400'
                    }`}
                  >
                    <div className="font-bold mb-0.5">1. Inmediato (Ve y toca)</div>
                    <div className="text-[11px] opacity-85">
                      Aparece al instante en el mástil y cambia al terminar el reloj.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfig((p) => ({
                        ...p,
                        timedStyle: 'search_then_reveal',
                        showFretboard: 'on_reveal',
                      }));
                      setIsRevealed(false);
                    }}
                    className={`text-left p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                      config.timedStyle === 'search_then_reveal'
                        ? 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-700/70 dark:border-amber-500/70 text-stone-900 dark:text-slate-100'
                        : 'bg-stone-50/50 dark:bg-slate-900/40 border-stone-200 dark:border-slate-800 text-stone-600 dark:text-slate-400 hover:border-stone-400'
                    }`}
                  >
                    <div className="font-bold mb-0.5">2. Buscar y confirmar</div>
                    <div className="text-[11px] opacity-85">
                      Oculta durante la búsqueda, revela para verificar y luego avanza.
                    </div>
                  </button>
                </div>
              </div>

              {/* Duration Slider 1: Time per Note / Search (ultra-fast down to 0.4s!) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <label
                    htmlFor="pt-note-duration"
                    className="text-xs font-semibold text-stone-700 dark:text-slate-300"
                  >
                    {config.timedStyle === 'instant'
                      ? 'Tiempo por nota (0.4 s – 15 s)'
                      : 'Tiempo de búsqueda (0.4 s – 15 s)'}
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {[
                      { label: '0.5s', val: 0.5 },
                      { label: '1s', val: 1 },
                      { label: '2s', val: 2 },
                      { label: '4s', val: 4 },
                      { label: '7s', val: 7 },
                      { label: '10s', val: 10 },
                    ].map((q) => (
                      <button
                        key={q.val}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, noteDurationSec: q.val }))}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-mono-tab font-semibold transition cursor-pointer ${
                          Math.abs(config.noteDurationSec - q.val) < 0.05
                            ? 'bg-stone-900 dark:bg-amber-600 text-white'
                            : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="pt-note-duration"
                    type="range"
                    min={0.4}
                    max={15}
                    step={0.1}
                    value={config.noteDurationSec}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, noteDurationSec: Number(e.target.value) }))
                    }
                    className="flex-1 accent-amber-700 dark:accent-amber-500 cursor-pointer"
                  />
                  <span className="font-mono-tab text-xs font-bold text-stone-900 dark:text-slate-100 w-12 text-right">
                    {config.noteDurationSec.toFixed(1)} s
                  </span>
                </div>
              </div>

              {/* Duration Sliders 2 & 3: Confirmation Hold (down to 0.4s!) + Gap Between Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="pt-reveal-duration"
                      className="font-semibold text-stone-700 dark:text-slate-300"
                    >
                      Confirmación visual
                    </label>
                    <span className="font-mono-tab font-bold text-stone-900 dark:text-slate-100">
                      {config.revealDurationSec.toFixed(1)} s
                    </span>
                  </div>
                  <input
                    id="pt-reveal-duration"
                    type="range"
                    min={0.4}
                    max={5}
                    step={0.1}
                    value={config.revealDurationSec}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, revealDurationSec: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-700 dark:accent-emerald-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="pt-gap-duration"
                      className="font-semibold text-stone-700 dark:text-slate-300"
                    >
                      Respiro entre notas
                    </label>
                    <span className="font-mono-tab font-bold text-stone-900 dark:text-slate-100">
                      {config.gapDurationSec === 0 ? 'Sin pausa' : `${config.gapDurationSec.toFixed(1)} s`}
                    </span>
                  </div>
                  <input
                    id="pt-gap-duration"
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={config.gapDurationSec}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, gapDurationSec: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-700 dark:accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Session Goal */}
              <div className="space-y-1.5 pt-2.5 border-t border-stone-200/80 dark:border-slate-800">
                <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                  Meta de sesión
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'infinite', label: 'Libre (∞)' },
                      { id: '15', label: '15 notas' },
                      { id: '30', label: '30 notas' },
                      { id: '2m', label: '2 min' },
                      { id: '5m', label: '5 min' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, sessionGoal: g.id }))}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        config.sessionGoal === g.id
                          ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600'
                          : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-stone-400'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Helpers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2.5 border-t border-stone-200/80 dark:border-slate-800 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={config.useCountdown}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, useCountdown: e.target.checked }))
                    }
                    className="rounded accent-amber-700 dark:accent-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Cuenta inicial 3 · 2 · 1</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={config.showNextPreview}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, showNextPreview: e.target.checked }))
                    }
                    className="rounded accent-amber-700 dark:accent-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Vista previa siguiente nota</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={config.replayOnReveal}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, replayOnReveal: e.target.checked }))
                    }
                    className="rounded accent-amber-700 dark:accent-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Volver a sonar al revelar</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={config.playTickCue}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, playTickCue: e.target.checked }))
                    }
                    className="rounded accent-amber-700 dark:accent-amber-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Clic guía en cambios</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-4 flex-1">
              {/* Visibility & Scope Combinable Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Nombre de nota
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-stone-100 dark:bg-slate-900 border border-stone-200 dark:border-slate-800">
                    {(
                      [
                        { id: 'always', label: 'Visible' },
                        { id: 'on_reveal', label: 'Oculto' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, showNoteName: opt.id }))}
                        className={`py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                          config.showNoteName === opt.id
                            ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Guía en mástil
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-stone-100 dark:bg-slate-900 border border-stone-200 dark:border-slate-800">
                    {(
                      [
                        { id: 'always', label: 'Visible' },
                        { id: 'on_reveal', label: 'Oculto' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            showFretboard: opt.id,
                            timedStyle: opt.id === 'on_reveal' ? 'search_then_reveal' : 'instant',
                          }))
                        }
                        className={`py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                          config.showFretboard === opt.id
                            ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Posiciones
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-stone-100 dark:bg-slate-900 border border-stone-200 dark:border-slate-800">
                    {(
                      [
                        { id: 'single_random', label: '1 random' },
                        { id: 'all_positions', label: 'Todas' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, scope: opt.id }))}
                        className={`py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                          config.scope === opt.id
                            ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                            : 'text-stone-500 dark:text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Note Pool & Notation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-stone-200/80 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Conjunto de notas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: '12 Cromáticas' },
                        { id: 'natural', label: 'Naturales' },
                        { id: 'accidentals', label: 'Alteradas (#/b)' },
                      ] as const
                    ).map((np) => (
                      <button
                        key={np.id}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, notePool: np.id }))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          config.notePool === np.id
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800'
                        }`}
                      >
                        {np.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    Notación
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'both', label: 'C · Do' },
                        { id: 'anglo', label: 'C D E' },
                        { id: 'solfege', label: 'Do Re Mi' },
                      ] as const
                    ).map((nt) => (
                      <button
                        key={nt.id}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, notation: nt.id }))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          config.notation === nt.id
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800'
                        }`}
                      >
                        {nt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Strings Pool (when jumping across strings) */}
              <div className="space-y-2 pt-2.5 border-t border-stone-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                    {config.randomStringChange
                      ? 'Cuerdas incluidas en el sorteo aleatorio'
                      : 'Cuerda fija seleccionada'}
                  </span>
                  {config.randomStringChange && (
                    <button
                      type="button"
                      onClick={() =>
                        setEnabledStrings(Array.from({ length: numStrings }, (_, i) => i))
                      }
                      className="text-xs font-semibold text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Activar todas
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {neckInfo.stringNames.map((name, idx) => {
                    const active = config.randomStringChange
                      ? enabledStrings.includes(idx)
                      : config.lockedString === idx;
                    const strNum = neckInfo.stringNames.length - idx;
                    const displayStr = formatNoteName(name, globalNotation);
                    return (
                      <button
                        key={`${idx}-${name}`}
                        type="button"
                        onClick={() =>
                          config.randomStringChange
                            ? toggleStringFilter(idx)
                            : setConfig((p) => ({ ...p, lockedString: idx }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono-tab font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-500 dark:text-slate-400 border-stone-200 dark:border-slate-800'
                        }`}
                      >
                        {strNum}.ª {displayStr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fret Zone & Secondary Octaves */}
              <div className="space-y-2.5 pt-2.5 border-t border-stone-200/80 dark:border-slate-800">
                <div className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                  Zona de trastes sorteados (el mástil completo 0–22 siempre permanece visible)
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: '0-22', label: 'Todo (0–22)' },
                        { id: '0-12', label: 'Grave (0–12)' },
                        { id: '12-22', label: 'Aguda (12–22)' },
                      ] as const
                    ).map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, fretRange: fr.id }))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          config.fretRange === fr.id
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-800'
                        }`}
                      >
                        {fr.label}
                      </button>
                    ))}
                  </div>

                  {config.scope === 'single_random' && (
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-700 dark:text-slate-300 select-none">
                      <input
                        type="checkbox"
                        checked={config.showSecondaryOctaves}
                        onChange={(e) =>
                          setConfig((p) => ({ ...p, showSecondaryOctaves: e.target.checked }))
                        }
                        className="rounded accent-amber-700 dark:accent-amber-500 w-4 h-4 cursor-pointer"
                      />
                      <span>Mostrar octavas en segundo plano</span>
                    </label>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FULL HARMONICA BOARD OR FULL VERTICAL 0–22 FRETBOARD DIRECTLY ON THE PAGE */}
      {isHarmonica ? (
        <div className="rounded-2xl border border-violet-200/80 dark:border-violet-400/20 bg-white/92 dark:bg-[#130e24]/88 backdrop-blur-md">
          <div className="px-5 py-3.5 border-b border-violet-100 dark:border-violet-400/15 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-stone-900 dark:text-slate-100">
                Armónica Diatónica Completa · 10 Celdas en {harmonicaKeyDisplay}
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                {lastClickedNote
                  ? `Última nota escuchada: ${lastClickedNote}`
                  : 'Haz clic en cualquier celda (↑ soplar, ↓ aspirar o bendings) para comprobar el tono.'}
              </p>
            </div>
            <div className="text-xs font-mono-tab text-violet-700 dark:text-violet-300">
              ↑ Soplar · ↓ Aspirar · &apos; Bending · ° Overblow
            </div>
          </div>
          <div
            className="harmonica-wrap p-4 sm:p-6 flex justify-center overflow-x-auto"
            onClick={(e) => {
              const target = (e.target as HTMLElement | null)?.closest('[data-midi]');
              if (!target) return;
              const midi = Number(target.getAttribute('data-midi'));
              const tab = target.getAttribute('data-tab') || '';
              if (Number.isFinite(midi)) {
                playMidiNote(midi, 'harmonica', 0, 0.85);
                setLastClickedNote(
                  `${formatNoteCompact(midi % 12, config.notation)}${tab ? ` · Celda ${tab}` : ''}`
                );
              }
            }}
            dangerouslySetInnerHTML={{ __html: harmonicaTrainerSvg }}
          />
        </div>
      ) : (
      <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0a0f1a]">
        {/* Neck Card Header */}
        <div className="px-5 py-3.5 border-b border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-stone-900 dark:text-slate-100">
              Diapasón Vertical Completo (Trastes 0 a 22)
            </h2>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              {lastClickedNote
                ? `Última nota escuchada: ${lastClickedNote}`
                : 'Se muestra completo de arriba a abajo en la página · Haz clic en cualquier nota o cuerda para escucharla.'}
            </p>
          </div>
          <div className="text-xs font-mono-tab text-stone-500 dark:text-slate-400">
            {config.randomStringChange
              ? `Salto de cuerda activo (${enabledStrings.length}c)`
              : `Cuerda fija: ${getStringOrdinalLabel(
                  config.lockedString,
                  neckInfo.stringNames.length,
                  formatNoteName(neckInfo.stringNames[config.lockedString] || '', globalNotation)
                )}`}
          </div>
        </div>

        {/* Page-Sticky String Header + Quick Live Mini-Cue while scrolling down to fret 22 */}
        <div className="sticky top-16 z-20 px-4 py-2 border-b border-stone-200/90 dark:border-slate-800/90 bg-stone-50/95 dark:bg-slate-900/95 backdrop-blur-md">
          <div className="max-w-[460px] mx-auto relative h-9">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-[11px] font-mono-tab font-semibold text-stone-400 dark:text-slate-500">
              Tr.
            </span>
            {neckInfo.stringNames.map((name, idx) => {
              const pct = headerLayout.stringXPercents[idx] ?? 50;
              const strNum = neckInfo.stringNames.length - idx;
              const isTarget = highlightTargetString === idx;
              const isEnabled = effectiveStringsForRender.includes(idx);
              const displayStr = formatNoteName(name, globalNotation);
              return (
                <button
                  key={`hdr-${idx}-${name}`}
                  type="button"
                  onClick={() => playTargetAudio(neckInfo.openMidis[idx])}
                  title={`Escuchar cuerda ${strNum} al aire (${displayStr})`}
                  style={{ left: `${pct.toFixed(3)}%` }}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center leading-none px-1.5 py-1 rounded-md transition cursor-pointer ${
                    isTarget
                      ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300 ring-1 ring-amber-600/50'
                      : isEnabled
                      ? 'text-stone-800 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800'
                      : 'text-stone-400 dark:text-slate-600 opacity-45'
                  }`}
                >
                  <span className="text-[9px] font-mono-tab font-semibold opacity-75">
                    {strNum}ª
                  </span>
                  <span className="text-xs font-mono-tab font-extrabold">{displayStr}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Complete 0-22 Vertical Fretboard SVG rendered natively on the page */}
        <div onClick={handleNeckClick} className="px-4 py-5">
          <div
            className="max-w-[460px] mx-auto"
            dangerouslySetInnerHTML={{ __html: verticalFretboardSvg }}
          />
        </div>
      </div>
      )}
      </div>
      )}
    </section>
  );
};
