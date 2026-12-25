import {
  AccidentalStyle,
  AudioTimbre,
  EAR_CHORDS,
  EAR_INTERVALS,
  EAR_NOTES,
  EAR_PROGRESSIONS,
  EAR_SCALES,
  EAR_SKILL_ORDER,
  EarSkillId,
  IntervalDirection,
  NotationSystem,
  OctaveMode,
  QuestionFormat,
  TimeLimitSec,
  VoicingMode,
} from './earTrainingCatalog';
import {
  EarLessonDef,
  formatItemDisplayLabel,
  getAllLessonsForSkill,
  getDefaultPracticePool,
} from './earTrainingCurriculum';

export interface PracticeConfig {
  skill: EarSkillId;
  poolIds: string[];
  octave: OctaveMode;
  rootPc: number | 'random';
  referencePc: number | null;
  timeLimitSec: TimeLimitSec;
  direction: IntervalDirection;
  voicing: VoicingMode;
  questionFormat: QuestionFormat;
  sessionLength: number; // 0 = free/endless
}

export type EarAudioSpec =
  | { kind: 'note'; midi: number; referenceMidi?: number | null }
  | { kind: 'interval'; lowMidi: number; highMidi: number; direction: 'ascending' | 'descending' | 'harmonic' }
  | { kind: 'chord'; midis: number[]; rootMidi: number }
  | { kind: 'scale'; midis: number[]; rootMidi: number }
  | { kind: 'progression'; chords: number[][]; rootMidi: number; romans: string[] };

export interface EarQuestionOption {
  id: string;
  label: string;
  subLabel?: string;
}

export interface EarQuestion {
  id: string;
  skill: EarSkillId;
  targetItemId: string;
  format: QuestionFormat;
  promptTitle: string;
  promptHint: string;
  /** For yes/no questions: the item displayed in "Is this X?" */
  proposedItemId?: string;
  correctOptionId: string;
  options: EarQuestionOption[];
  audio: EarAudioSpec;
  rootPc: number;
  octaveBaseMidi: number;
  explanation: string;
  sourceRef: string;
  /** For comparison playback on wrong answer */
  buildOptionAudio: (optionId: string) => EarAudioSpec | null;
}

export interface EarItemStat {
  attempts: number;
  correct: number;
}

export interface EarLessonResult {
  completed: boolean;
  bestAccuracy: number; // 0..100
  stars: 0 | 1 | 2 | 3;
  attempts: number;
}

export interface EarPreferences {
  notation: NotationSystem;
  accidentals: AccidentalStyle;
  timbre: AudioTimbre;
}

export interface EarProgressState {
  version: number;
  prefs: EarPreferences;
  statsBySkill: Record<EarSkillId, Record<string, EarItemStat>>;
  lessons: Record<string, EarLessonResult>;
  dailyReps: Record<string, number>; // YYYY-MM-DD -> total answered
  totalSessionsCompleted: number;
}

export interface EvaluationResult {
  isCorrect: boolean;
  skipped: boolean;
  correctOptionId: string;
  selectedOptionId: string | null;
  answerLabel: string;
  selectedLabel: string | null;
  explanation: string;
  sourceRef: string;
  answerAudio: EarAudioSpec;
  selectedAudio: EarAudioSpec | null;
}

export const EAR_STORAGE_KEY = 'cuaderno_ear_training_v1';

/* -------------------------------------------------------------------------
   NOTE & MIDI HELPERS
   ------------------------------------------------------------------------- */
export function formatPitchClass(
  pc: number,
  notation: NotationSystem,
  accidentals: AccidentalStyle
): string {
  const norm = ((pc % 12) + 12) % 12;
  const note = EAR_NOTES[norm] || EAR_NOTES[0];
  const anglo = accidentals === 'flat' ? note.flatAnglo : note.sharpAnglo;
  const solf = accidentals === 'flat' ? note.flatSolfege : note.sharpSolfege;
  if (notation === 'solfege') return solf;
  if (notation === 'both') return `${anglo} (${solf})`;
  return anglo;
}

export function pickOctaveBaseMidi(
  octave: OctaveMode,
  rng: () => number = Math.random
): number {
  if (octave === 'low') return 48; // C3
  if (octave === 'high') return 72; // C5
  if (octave === 'medium') return 60; // C4
  const choices = [48, 60, 72];
  return choices[Math.floor(rng() * choices.length)] ?? 60;
}

export function applyChordInversion(midis: number[], inversion: number): number[] {
  if (midis.length <= 1 || inversion <= 0) return [...midis].sort((a, b) => a - b);
  const sorted = [...midis].sort((a, b) => a - b);
  const steps = inversion % sorted.length;
  for (let i = 0; i < steps; i++) {
    const lowest = sorted.shift();
    if (lowest !== undefined) sorted.push(lowest + 12);
  }
  return sorted.sort((a, b) => a - b);
}

export function buildAudioSpecForItem(
  skill: EarSkillId,
  itemId: string,
  rootPc: number,
  octaveBaseMidi: number,
  opts: {
    direction?: IntervalDirection;
    voicing?: VoicingMode;
    referencePc?: number | null;
    inversionIdx?: number;
  } = {}
): EarAudioSpec {
  const normRoot = ((rootPc % 12) + 12) % 12;
  const rootMidi = octaveBaseMidi + normRoot;

  if (skill === 'pitch') {
    const pc = ((Number(itemId) % 12) + 12) % 12;
    const midi = octaveBaseMidi + pc;
    const referenceMidi =
      typeof opts.referencePc === 'number'
        ? octaveBaseMidi + (((opts.referencePc % 12) + 12) % 12)
        : null;
    return { kind: 'note', midi, referenceMidi };
  }

  if (skill === 'interval') {
    const iv = EAR_INTERVALS.find((i) => i.id === itemId) || EAR_INTERVALS[0];
    const dir: 'ascending' | 'descending' | 'harmonic' =
      opts.direction === 'descending'
        ? 'descending'
        : opts.direction === 'harmonic'
        ? 'harmonic'
        : 'ascending';
    return {
      kind: 'interval',
      lowMidi: rootMidi,
      highMidi: rootMidi + iv.semitones,
      direction: dir,
    };
  }

  if (skill === 'chord') {
    const ch = EAR_CHORDS.find((c) => c.id === itemId) || EAR_CHORDS[0];
    const raw = ch.intervals.map((semi) => rootMidi + semi);
    const midis =
      opts.voicing === 'inversions'
        ? applyChordInversion(raw, opts.inversionIdx ?? 1)
        : raw;
    return { kind: 'chord', midis, rootMidi };
  }

  if (skill === 'scale') {
    const sc = EAR_SCALES.find((s) => s.id === itemId) || EAR_SCALES[0];
    return {
      kind: 'scale',
      midis: sc.intervals.map((semi) => rootMidi + semi),
      rootMidi,
    };
  }

  const prog = EAR_PROGRESSIONS.find((p) => p.id === itemId) || EAR_PROGRESSIONS[0];
  const chords = prog.steps.map((step, idx) => {
    const base = rootMidi - 12 + ((step.rootOffset + 12) % 12);
    const raw = step.intervals.map((semi) => base + semi);
    if (opts.voicing === 'inversions' && idx > 0) {
      return applyChordInversion(raw, (idx + (opts.inversionIdx ?? 1)) % raw.length);
    }
    return raw;
  });
  return {
    kind: 'progression',
    chords,
    rootMidi: rootMidi - 12,
    romans: prog.steps.map((s) => s.roman),
  };
}

export function getItemExplanation(
  skill: EarSkillId,
  itemId: string,
  notation: NotationSystem,
  accidentals: AccidentalStyle
): { explanation: string; sourceRef: string } {
  if (skill === 'pitch') {
    const pc = ((Number(itemId) % 12) + 12) % 12;
    const note = EAR_NOTES[pc] || EAR_NOTES[0];
    const lbl = formatPitchClass(pc, notation, accidentals);
    return {
      explanation: `${lbl} — ${note.character}. ${note.motifDescription}`,
      sourceRef: 'Parte XI · Fundamentos U1–U2',
    };
  }
  if (skill === 'interval') {
    const iv = EAR_INTERVALS.find((i) => i.id === itemId) || EAR_INTERVALS[0];
    return {
      explanation: `${iv.nameEs} (${iv.semitones} st · Inversión: ${iv.inversion}). ${iv.character}`,
      sourceRef: iv.sourceRef,
    };
  }
  if (skill === 'chord') {
    const ch = EAR_CHORDS.find((c) => c.id === itemId) || EAR_CHORDS[0];
    return {
      explanation: `${ch.nameEs} [${ch.formula}]. ${ch.character}`,
      sourceRef: ch.sourceRef,
    };
  }
  if (skill === 'scale') {
    const sc = EAR_SCALES.find((s) => s.id === itemId) || EAR_SCALES[0];
    return {
      explanation: `${sc.nameEs} [${sc.formula}] · Rasgo: ${sc.characteristicDegree}. ${sc.character}`,
      sourceRef: sc.sourceRef,
    };
  }
  const pr = EAR_PROGRESSIONS.find((p) => p.id === itemId) || EAR_PROGRESSIONS[0];
  return {
    explanation: `${pr.nameEs}. ${pr.character}`,
    sourceRef: pr.sourceRef,
  };
}

/* -------------------------------------------------------------------------
   QUESTION & SESSION GENERATION
   ------------------------------------------------------------------------- */
function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function getAllCatalogIds(skill: EarSkillId): string[] {
  if (skill === 'pitch') return EAR_NOTES.map((n) => String(n.pc));
  if (skill === 'interval') return EAR_INTERVALS.map((i) => i.id);
  if (skill === 'chord') return EAR_CHORDS.map((c) => c.id);
  if (skill === 'scale') return EAR_SCALES.map((s) => s.id);
  return EAR_PROGRESSIONS.map((p) => p.id);
}

export function createDefaultPracticeConfig(skill: EarSkillId): PracticeConfig {
  return {
    skill,
    poolIds: getDefaultPracticePool(skill, skill === 'pitch' ? 'intermediate' : 'basic'),
    octave: 'medium',
    rootPc: skill === 'progression' ? 0 : 'random',
    referencePc: skill === 'pitch' ? 0 : null,
    timeLimitSec: 0,
    direction: 'ascending',
    voicing: 'root',
    questionFormat: 'multiple',
    sessionLength: 10,
  };
}

export function generateQuestion(
  config: PracticeConfig,
  prefs: EarPreferences,
  opts: {
    avoidTargetId?: string | null;
    questionIndex?: number;
    rng?: () => number;
  } = {}
): EarQuestion {
  const rng = opts.rng ?? Math.random;
  const fallbackPool = getAllCatalogIds(config.skill);
  const validPool = config.poolIds.filter((id) => fallbackPool.includes(id));
  const pool = validPool.length > 0 ? validPool : fallbackPool;

  const nonRepeating =
    opts.avoidTargetId && pool.length > 1
      ? pool.filter((id) => id !== opts.avoidTargetId)
      : pool;
  const targetPool = nonRepeating.length > 0 ? nonRepeating : pool;
  const targetItemId = targetPool[Math.floor(rng() * targetPool.length)] ?? pool[0];

  const octaveBaseMidi = pickOctaveBaseMidi(config.octave, rng);
  const rootPc =
    config.skill === 'pitch'
      ? Number(targetItemId)
      : typeof config.rootPc === 'number'
      ? ((config.rootPc % 12) + 12) % 12
      : Math.floor(rng() * 12);

  const resolvedDirection: 'ascending' | 'descending' | 'harmonic' =
    config.direction === 'mixed'
      ? (['ascending', 'descending', 'harmonic'] as const)[Math.floor(rng() * 3)]
      : config.direction;

  const inversionIdx =
    config.voicing === 'inversions' ? 1 + Math.floor(rng() * 2) : 0;

  const audio = buildAudioSpecForItem(config.skill, targetItemId, rootPc, octaveBaseMidi, {
    direction: resolvedDirection,
    voicing: config.voicing,
    referencePc: config.referencePc,
    inversionIdx,
  });

  const { explanation, sourceRef } = getItemExplanation(
    config.skill,
    targetItemId,
    prefs.notation,
    prefs.accidentals
  );

  // Determine question format
  const effectiveFormat: QuestionFormat =
    config.questionFormat === 'yesno' && config.skill === 'pitch' ? 'yesno' : 'multiple';

  const qIdx = opts.questionIndex ?? 0;
  const id = `q-${config.skill}-${qIdx}-${targetItemId}-${rootPc}-${octaveBaseMidi}`;

  const promptBySkill: Record<EarSkillId, { title: string; hint: string }> = {
    pitch: {
      title: '¿Qué nota está sonando?',
      hint:
        typeof config.referencePc === 'number'
          ? `Nota de referencia activa: ${formatPitchClass(config.referencePc, prefs.notation, prefs.accidentals)}`
          : 'Sin nota de referencia — escucha su altura exacta',
    },
    interval: {
      title: '¿Qué intervalo escuchas?',
      hint:
        resolvedDirection === 'harmonic'
          ? 'Intervalo armónico (ambas notas juntas)'
          : resolvedDirection === 'descending'
          ? 'Intervalo melódico descendente'
          : 'Intervalo melódico ascendente',
    },
    chord: {
      title: '¿Qué calidad de acorde es?',
      hint: config.voicing === 'inversions' ? 'Incluye inversiones' : 'Posición fundamental',
    },
    scale: {
      title: '¿Qué escala o modo suena?',
      hint: `Desde ${formatPitchClass(rootPc, prefs.notation, prefs.accidentals)}`,
    },
    progression: {
      title: '¿Qué progresión escuchas?',
      hint: `Centro tonal: ${formatPitchClass(rootPc, prefs.notation, prefs.accidentals)}${
        config.voicing === 'inversions' ? ' · Con inversiones' : ' · Fundamental'
      }`,
    },
  };

  if (effectiveFormat === 'yesno') {
    const showTrue = rng() < 0.5;
    const altPool = pool.filter((x) => x !== targetItemId);
    const otherChoices = altPool.length > 0 ? altPool : fallbackPool.filter((x) => x !== targetItemId);
    const proposedItemId = showTrue
      ? targetItemId
      : otherChoices[Math.floor(rng() * otherChoices.length)] ?? targetItemId;
    const proposedLabel = formatItemDisplayLabel(
      config.skill,
      proposedItemId,
      prefs.notation,
      prefs.accidentals
    ).short;

    return {
      id,
      skill: config.skill,
      targetItemId,
      format: 'yesno',
      proposedItemId,
      promptTitle: `¿Es ${proposedLabel}?`,
      promptHint: promptBySkill[config.skill].hint,
      correctOptionId: showTrue ? 'yes' : 'no',
      options: [
        { id: 'yes', label: 'Sí' },
        { id: 'no', label: 'No' },
      ],
      audio,
      rootPc,
      octaveBaseMidi,
      explanation,
      sourceRef,
      buildOptionAudio: (optionId: string) => {
        if (optionId === 'yes') {
          return buildAudioSpecForItem(config.skill, proposedItemId, rootPc, octaveBaseMidi, {
            direction: resolvedDirection,
            voicing: config.voicing,
            referencePc: config.referencePc,
            inversionIdx,
          });
        }
        return audio;
      },
    };
  }

  // Multiple choice: up to 4 choices on larger pools (6 if user explicitly plays pitch <=6? keep crisp 3-4 options for mobile & desktop)
  const maxChoices = pool.length <= 4 ? pool.length : pool.length >= 6 ? 4 : pool.length;
  const distractors = shuffleWithRng(
    pool.filter((id) => id !== targetItemId),
    rng
  ).slice(0, Math.max(0, maxChoices - 1));
  const choiceIds = shuffleWithRng([targetItemId, ...distractors], rng);

  const options: EarQuestionOption[] = choiceIds.map((cid) => {
    const lbl = formatItemDisplayLabel(config.skill, cid, prefs.notation, prefs.accidentals);
    return {
      id: cid,
      label: lbl.short,
      subLabel:
        config.skill === 'interval'
          ? `${EAR_INTERVALS.find((i) => i.id === cid)?.semitones ?? ''} st`
          : config.skill === 'chord'
          ? EAR_CHORDS.find((c) => c.id === cid)?.nameEs
          : config.skill === 'scale'
          ? EAR_SCALES.find((s) => s.id === cid)?.characteristicDegree
          : config.skill === 'progression'
          ? EAR_PROGRESSIONS.find((p) => p.id === cid)?.category
          : undefined,
    };
  });

  return {
    id,
    skill: config.skill,
    targetItemId,
    format: 'multiple',
    promptTitle: promptBySkill[config.skill].title,
    promptHint: promptBySkill[config.skill].hint,
    correctOptionId: targetItemId,
    options,
    audio,
    rootPc,
    octaveBaseMidi,
    explanation,
    sourceRef,
    buildOptionAudio: (optionId: string) => {
      if (!fallbackPool.includes(optionId)) return null;
      return buildAudioSpecForItem(config.skill, optionId, rootPc, octaveBaseMidi, {
        direction: resolvedDirection,
        voicing: config.voicing,
        referencePc: config.referencePc,
        inversionIdx,
      });
    },
  };
}

export function generateMixedTryoutSession(
  prefs: EarPreferences,
  rng: () => number = Math.random
): EarQuestion[] {
  const configs: PracticeConfig[] = [
    {
      skill: 'pitch',
      poolIds: ['0', '2', '4'],
      octave: 'medium',
      rootPc: 'random',
      referencePc: 0,
      timeLimitSec: 0,
      direction: 'ascending',
      voicing: 'root',
      questionFormat: 'multiple',
      sessionLength: 1,
    },
    {
      skill: 'interval',
      poolIds: ['m2', 'M2', 'm3', 'M3', 'P5'],
      octave: 'medium',
      rootPc: 0,
      referencePc: null,
      timeLimitSec: 0,
      direction: 'ascending',
      voicing: 'root',
      questionFormat: 'multiple',
      sessionLength: 1,
    },
    {
      skill: 'chord',
      poolIds: ['maj', 'min', 'dim'],
      octave: 'medium',
      rootPc: 0,
      referencePc: null,
      timeLimitSec: 0,
      direction: 'ascending',
      voicing: 'root',
      questionFormat: 'multiple',
      sessionLength: 1,
    },
    {
      skill: 'scale',
      poolIds: ['major', 'nat_minor', 'blues'],
      octave: 'medium',
      rootPc: 0,
      referencePc: null,
      timeLimitSec: 0,
      direction: 'ascending',
      voicing: 'root',
      questionFormat: 'multiple',
      sessionLength: 1,
    },
    {
      skill: 'progression',
      poolIds: ['I_IV_V_I', 'I_V_vi_IV'],
      octave: 'medium',
      rootPc: 0,
      referencePc: null,
      timeLimitSec: 0,
      direction: 'ascending',
      voicing: 'root',
      questionFormat: 'multiple',
      sessionLength: 1,
    },
  ];

  return configs.map((cfg, idx) => generateQuestion(cfg, prefs, { questionIndex: idx, rng }));
}

export function generateLessonQuestions(
  lesson: EarLessonDef,
  prefs: EarPreferences,
  rng: () => number = Math.random
): EarQuestion[] {
  const cfg: PracticeConfig = {
    skill: lesson.skill,
    poolIds: lesson.itemIds,
    octave: lesson.octave,
    rootPc: lesson.skill === 'progression' ? 0 : 'random',
    referencePc: lesson.referencePc ?? null,
    timeLimitSec: 0,
    direction: lesson.direction ?? 'ascending',
    voicing: lesson.voicing ?? 'root',
    questionFormat: lesson.questionFormat ?? 'multiple',
    sessionLength: lesson.questionCount,
  };
  const out: EarQuestion[] = [];
  let prevTarget: string | null = null;
  for (let i = 0; i < lesson.questionCount; i++) {
    const q = generateQuestion(cfg, prefs, { avoidTargetId: prevTarget, questionIndex: i, rng });
    prevTarget = q.targetItemId;
    out.push(q);
  }
  return out;
}

export function evaluateAnswer(
  question: EarQuestion,
  selectedOptionId: string | null,
  prefs: EarPreferences,
  skipped = false
): EvaluationResult {
  const isCorrect = !skipped && selectedOptionId === question.correctOptionId;
  const answerLabel = formatItemDisplayLabel(
    question.skill,
    question.targetItemId,
    prefs.notation,
    prefs.accidentals
  ).short;

  let selectedLabel: string | null = null;
  let selectedAudio: EarAudioSpec | null = null;

  if (!skipped && selectedOptionId) {
    if (question.format === 'yesno') {
      selectedLabel = selectedOptionId === 'yes' ? 'Sí' : 'No';
      if (selectedOptionId === 'yes' && question.proposedItemId && !isCorrect) {
        selectedAudio = question.buildOptionAudio('yes');
      }
    } else {
      selectedLabel = formatItemDisplayLabel(
        question.skill,
        selectedOptionId,
        prefs.notation,
        prefs.accidentals
      ).short;
      if (!isCorrect) {
        selectedAudio = question.buildOptionAudio(selectedOptionId);
      }
    }
  }

  return {
    isCorrect,
    skipped,
    correctOptionId: question.correctOptionId,
    selectedOptionId,
    answerLabel,
    selectedLabel,
    explanation: question.explanation,
    sourceRef: question.sourceRef,
    answerAudio: question.audio,
    selectedAudio,
  };
}

/* -------------------------------------------------------------------------
   PROGRESS, STATS & PERSISTENCE
   ------------------------------------------------------------------------- */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProgress(): EarProgressState {
  return {
    version: 1,
    prefs: {
      notation: 'both',
      accidentals: 'sharp',
      timbre: 'piano',
    },
    statsBySkill: {
      pitch: {},
      interval: {},
      chord: {},
      scale: {},
      progression: {},
    },
    lessons: {},
    dailyReps: {},
    totalSessionsCompleted: 0,
  };
}

export function loadEarProgress(): EarProgressState {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(EAR_STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<EarProgressState>;
    const def = createDefaultProgress();
    return {
      version: 1,
      prefs: {
        ...def.prefs,
        ...(parsed.prefs || {}),
      },
      statsBySkill: {
        pitch: parsed.statsBySkill?.pitch || {},
        interval: parsed.statsBySkill?.interval || {},
        chord: parsed.statsBySkill?.chord || {},
        scale: parsed.statsBySkill?.scale || {},
        progression: parsed.statsBySkill?.progression || {},
      },
      lessons: parsed.lessons || {},
      dailyReps: parsed.dailyReps || {},
      totalSessionsCompleted: Number(parsed.totalSessionsCompleted) || 0,
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveEarProgress(state: EarProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EAR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function recordAttempt(
  state: EarProgressState,
  skill: EarSkillId,
  itemId: string,
  isCorrect: boolean,
  dateKey: string = getLocalDateKey()
): EarProgressState {
  const skillMap = state.statsBySkill[skill] || {};
  const prev = skillMap[itemId] || { attempts: 0, correct: 0 };
  return {
    ...state,
    statsBySkill: {
      ...state.statsBySkill,
      [skill]: {
        ...skillMap,
        [itemId]: {
          attempts: prev.attempts + 1,
          correct: prev.correct + (isCorrect ? 1 : 0),
        },
      },
    },
    dailyReps: {
      ...state.dailyReps,
      [dateKey]: (state.dailyReps[dateKey] || 0) + 1,
    },
  };
}

export function calcStarsFromAccuracy(accuracyPct: number, minPass: number): 0 | 1 | 2 | 3 {
  if (accuracyPct >= 92) return 3;
  if (accuracyPct >= Math.max(minPass + 10, 78)) return 2;
  if (accuracyPct >= minPass) return 1;
  return 0;
}

export function recordLessonCompletion(
  state: EarProgressState,
  lesson: EarLessonDef,
  accuracyPct: number
): EarProgressState {
  const rounded = Math.round(accuracyPct);
  const prev = state.lessons[lesson.id];
  const passed = rounded >= lesson.minAccuracyToPass;
  const stars = calcStarsFromAccuracy(rounded, lesson.minAccuracyToPass);
  return {
    ...state,
    totalSessionsCompleted: state.totalSessionsCompleted + 1,
    lessons: {
      ...state.lessons,
      [lesson.id]: {
        completed: Boolean(prev?.completed || passed),
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, rounded),
        stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
        attempts: (prev?.attempts ?? 0) + 1,
      },
    },
  };
}

export function isLessonUnlocked(
  state: EarProgressState,
  skill: EarSkillId,
  lessonId: string
): boolean {
  const all = getAllLessonsForSkill(skill);
  const idx = all.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return true;
  // First lesson in each unit is accessible if previous unit's last lesson is done OR lesson before is completed
  return Boolean(state.lessons[all[idx - 1].id]?.completed);
}

export interface SkillSummary {
  skill: EarSkillId;
  totalAttempts: number;
  totalCorrect: number;
  accuracyPct: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  bestItemId: string | null;
  bestItemAccuracy: number;
  weakestItemId: string | null;
  weakestItemAccuracy: number;
}

export function getSkillSummary(state: EarProgressState, skill: EarSkillId): SkillSummary {
  const map = state.statsBySkill[skill] || {};
  let totalAttempts = 0;
  let totalCorrect = 0;
  let bestItemId: string | null = null;
  let bestItemScore = -1;
  let bestItemAccuracy = 0;
  let weakestItemId: string | null = null;
  let weakestItemAccuracy = 101;

  for (const [itemId, stat] of Object.entries(map)) {
    if (stat.attempts <= 0) continue;
    totalAttempts += stat.attempts;
    totalCorrect += stat.correct;
    const acc = (stat.correct / stat.attempts) * 100;
    // Slight preference to items with >=2 attempts when accuracy ties
    const weighted = acc + Math.min(stat.attempts, 5) * 0.01;
    if (weighted > bestItemScore) {
      bestItemScore = weighted;
      bestItemId = itemId;
      bestItemAccuracy = Math.round(acc);
    }
    if (acc < weakestItemAccuracy) {
      weakestItemAccuracy = Math.round(acc);
      weakestItemId = itemId;
    }
  }

  const allLessons = getAllLessonsForSkill(skill);
  const lessonsCompleted = allLessons.filter((l) => state.lessons[l.id]?.completed).length;

  return {
    skill,
    totalAttempts,
    totalCorrect,
    accuracyPct: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0,
    lessonsCompleted,
    lessonsTotal: allLessons.length,
    bestItemId,
    bestItemAccuracy,
    weakestItemId,
    weakestItemAccuracy: weakestItemId ? weakestItemAccuracy : 0,
  };
}

export function getOverallEarStats(state: EarProgressState): {
  totalReps: number;
  accuracyPct: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  streakDays: number;
} {
  let totalReps = 0;
  let totalCorrect = 0;
  let lessonsCompleted = 0;
  let lessonsTotal = 0;
  for (const skill of EAR_SKILL_ORDER) {
    const s = getSkillSummary(state, skill);
    totalReps += s.totalAttempts;
    totalCorrect += s.totalCorrect;
    lessonsCompleted += s.lessonsCompleted;
    lessonsTotal += s.lessonsTotal;
  }

  // Consecutive days streak ending today (or yesterday if not practiced yet today)
  let streakDays = 0;
  const cursor = new Date();
  if ((state.dailyReps[getLocalDateKey(cursor)] || 0) === 0) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    const k = getLocalDateKey(cursor);
    if ((state.dailyReps[k] || 0) > 0) {
      streakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    totalReps,
    accuracyPct: totalReps > 0 ? Math.round((totalCorrect / totalReps) * 100) : 0,
    lessonsCompleted,
    lessonsTotal,
    streakDays,
  };
}

export function getWeeklyActivity(
  state: EarProgressState,
  now: Date = new Date()
): { dayLabel: string; dateKey: string; reps: number; isToday: boolean }[] {
  const labels = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const out: { dayLabel: string; dateKey: string; reps: number; isToday: boolean }[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = getLocalDateKey(d);
    out.push({
      dayLabel: labels[d.getDay()],
      dateKey: key,
      reps: state.dailyReps[key] || 0,
      isToday: offset === 0,
    });
  }
  return out;
}
