/**
 * Authentic, repository-grounded catalog for the 5 Ear Training modules.
 * All intervals, chord formulas, scales, modes, progressions, blues forms,
 * and jazz standards originate from Parts I–XIII already inside this workbook:
 * - Part XI (Don Latarski + Tom Kolb): Theory Units, Drills #1–#7, Chord Formulas
 * - Part XII (Bert Ligon): Connecting Chords with Linear Harmony (6 Standards)
 * - Part IV/III: CHORD_PROGRESSIONS & Harmonic Library
 */

export type EarSkillId = 'pitch' | 'interval' | 'chord' | 'scale' | 'progression';
export type NotationSystem = 'anglo' | 'solfege' | 'both';
export type AccidentalStyle = 'sharp' | 'flat';
export type OctaveMode = 'low' | 'medium' | 'high' | 'random';
export type IntervalDirection = 'ascending' | 'descending' | 'harmonic' | 'mixed';
export type VoicingMode = 'root' | 'inversions';
export type TimeLimitSec = 0 | 5 | 15 | 30;
export type QuestionFormat = 'multiple' | 'yesno';
export type AudioTimbre = 'piano' | 'guitar' | 'bass' | 'harmonica' | 'random';

export interface EarNoteInfo {
  pc: number;
  sharpAnglo: string;
  flatAnglo: string;
  sharpSolfege: string;
  flatSolfege: string;
  isNatural: boolean;
  character: string;
  roleInC: string;
  /** Real intervalic/harmonic motif relative to C (in semitones from root) */
  motifLabel: string;
  motifDescription: string;
  motifSemis: number[];
}

export interface EarIntervalInfo {
  id: string;
  semitones: number;
  shortLabel: string;
  nameEs: string;
  inversion: string;
  compound: string;
  qualityClass: 'Consonancia perfecta' | 'Consonancia imperfecta' | 'Disonancia' | 'Tritono';
  character: string;
  sourceRef: string;
  /** Short 2–4 note ear motif (semitones from lower note) */
  motifLabel: string;
  motifSemis: number[];
  tier: 'basic' | 'intermediate' | 'all';
}

export interface EarChordInfo {
  id: string;
  shortLabel: string;
  nameEs: string;
  family: 'Tríadas' | 'Séptimas' | 'Suspendidos y 6.ªs' | 'Extendidos y Alterados';
  intervals: number[];
  formula: string;
  character: string;
  sourceRef: string;
  tier: 'basic' | 'intermediate' | 'all';
}

export interface EarScaleInfo {
  id: string;
  shortLabel: string;
  nameEs: string;
  group: 'Fundamentales y Pentatónicas' | 'Modos Griegos' | 'Menor Armónica y Melódica' | 'Simétricas y Avanzadas';
  intervals: number[];
  formula: string;
  characteristicDegree: string;
  character: string;
  sourceRef: string;
  tier: 'basic' | 'intermediate' | 'all';
}

export interface ProgressionChordStep {
  rootOffset: number;
  intervals: number[];
  roman: string;
  label?: string;
}

export interface EarProgressionInfo {
  id: string;
  shortLabel: string;
  nameEs: string;
  category: 'Cadencias y Básicas' | 'Pop y Menores' | 'Intercambio Modal' | 'Blues y Jazz (Ligon)';
  isMinor: boolean;
  steps: ProgressionChordStep[];
  character: string;
  sourceRef: string;
  tier: 'basic' | 'intermediate' | 'all';
  /** Optional authentic tuning reference note (e.g., from Part XII Bert Ligon) */
  origKeyPc?: number;
}

export const EAR_SKILL_META: Record<
  EarSkillId,
  {
    id: EarSkillId;
    title: string;
    shortTitle: string;
    subtitle: string;
    accentHex: string;
    accentName: 'amber' | 'sky' | 'violet' | 'gold' | 'emerald';
    sourceTag: string;
  }
> = {
  pitch: {
    id: 'pitch',
    title: 'Pitch Trainer',
    shortTitle: 'Notas',
    subtitle: 'Identifica alturas individuales en 3 octavas',
    accentHex: '#f59e0b',
    accentName: 'amber',
    sourceTag: 'Fundamentos · U1',
  },
  interval: {
    id: 'interval',
    title: 'Intervalos',
    shortTitle: 'Intervalos',
    subtitle: 'Distancia melódica y armónica entre dos notas',
    accentHex: '#38bdf8',
    accentName: 'sky',
    sourceTag: 'Parte XI · Drill #1',
  },
  chord: {
    id: 'chord',
    title: 'Acordes',
    shortTitle: 'Acordes',
    subtitle: 'Tríadas, séptimas, suspendidos y alterados',
    accentHex: '#a78bfa',
    accentName: 'violet',
    sourceTag: 'Parte XI · Drill #2',
  },
  scale: {
    id: 'scale',
    title: 'Escalas y Modos',
    shortTitle: 'Escalas',
    subtitle: 'Pentatónicas, blues, modos y simétricas',
    accentHex: '#eab308',
    accentName: 'gold',
    sourceTag: 'Parte XI · Drills #5–#7',
  },
  progression: {
    id: 'progression',
    title: 'Progresiones',
    shortTitle: 'Progresiones',
    subtitle: 'Cadencias, intercambio modal, blues y jazz',
    accentHex: '#10b981',
    accentName: 'emerald',
    sourceTag: 'Partes XI–XII · Ligon',
  },
};

export const EAR_SKILL_ORDER: EarSkillId[] = [
  'pitch',
  'interval',
  'chord',
  'scale',
  'progression',
];

/* -------------------------------------------------------------------------
   1. 12 CHROMATIC NOTES
   ------------------------------------------------------------------------- */
export const EAR_NOTES: EarNoteInfo[] = [
  {
    pc: 0,
    sharpAnglo: 'C',
    flatAnglo: 'C',
    sharpSolfege: 'Do',
    flatSolfege: 'Do',
    isNatural: true,
    character: 'Centro de reposo y gravedad tonal',
    roleInC: 'Grado 1 (Tónica)',
    motifLabel: 'Acorde de tónica C',
    motifDescription: 'Base estable de la escala mayor de Do (sin alteraciones en la armadura, Parte XI U2).',
    motifSemis: [0, 4, 7, 12],
  },
  {
    pc: 1,
    sharpAnglo: 'C#',
    flatAnglo: 'Db',
    sharpSolfege: 'Do#',
    flatSolfege: 'Reb',
    isNatural: false,
    character: 'Oscuro y de empuje semitonal (b2 / b9)',
    roleInC: 'b2 / Sensible de D',
    motifLabel: 'Tensión Frigia (b2 → 1)',
    motifDescription: 'A un semitono por encima de C: color característico del modo Frigio y la b9 dominante.',
    motifSemis: [0, 1, 0],
  },
  {
    pc: 2,
    sharpAnglo: 'D',
    flatAnglo: 'D',
    sharpSolfege: 'Re',
    flatSolfege: 'Re',
    isNatural: true,
    character: 'Abierto, en movimiento suave hacia C o E',
    roleInC: 'Grado 2 (Supertónica)',
    motifLabel: 'Paso diatónico (1–2–3)',
    motifDescription: 'Segunda mayor desde C; centro habitual del acorde ii7 (Dm7) en el ciclo ii–V–I.',
    motifSemis: [0, 2, 4],
  },
  {
    pc: 3,
    sharpAnglo: 'D#',
    flatAnglo: 'Eb',
    sharpSolfege: 'Re#',
    flatSolfege: 'Mib',
    isNatural: false,
    character: 'Melancólico, define el color menor (b3)',
    roleInC: 'b3 / Tercera menor',
    motifLabel: 'Color menor (1–b3–5)',
    motifDescription: 'Al bajar un semitono la 3.ª de C mayor obtienes inmediatamente la gravedad menor.',
    motifSemis: [0, 3, 7],
  },
  {
    pc: 4,
    sharpAnglo: 'E',
    flatAnglo: 'E',
    sharpSolfege: 'Mi',
    flatSolfege: 'Mi',
    isNatural: true,
    character: 'Luminoso y cálido, define el modo mayor',
    roleInC: 'Grado 3 (Mediante)',
    motifLabel: 'Tercera mayor (1–3)',
    motifDescription: 'Nota guía que diferencia al instante una tríada mayor de una menor.',
    motifSemis: [0, 4, 7],
  },
  {
    pc: 5,
    sharpAnglo: 'F',
    flatAnglo: 'F',
    sharpSolfege: 'Fa',
    flatSolfege: 'Fa',
    isNatural: true,
    character: 'Subdominante expectante, pide movimiento',
    roleInC: 'Grado 4 (Subdominante)',
    motifLabel: 'Salto de 4.ª justa (1–4)',
    motifDescription: 'Base del acorde IV (F) y primera alteración de bemoles en el Círculo de Quintas (Parte XI U2).',
    motifSemis: [0, 5, 4],
  },
  {
    pc: 6,
    sharpAnglo: 'F#',
    flatAnglo: 'Gb',
    sharpSolfege: 'Fa#',
    flatSolfege: 'Solb',
    isNatural: false,
    character: 'Brillante y tenso: tritono / #4 lidia',
    roleInC: '#4 / b5 (Tritono)',
    motifLabel: 'Elevación Lidia (1–#4–5)',
    motifDescription: 'Divide la octava exactamente en dos mitades iguales (6 semitonos). Nota clave del modo Lidio y la escala Blues.',
    motifSemis: [0, 6, 7],
  },
  {
    pc: 7,
    sharpAnglo: 'G',
    flatAnglo: 'G',
    sharpSolfege: 'Sol',
    flatSolfege: 'Sol',
    isNatural: true,
    character: 'Sólido, resonante y de gran estabilidad',
    roleInC: 'Grado 5 (Dominante)',
    motifLabel: 'Quinta justa (1–5)',
    motifDescription: 'Consonancia perfecta de máximo soporte armónico; raíz del acorde V7 en Do mayor.',
    motifSemis: [0, 7, 12],
  },
  {
    pc: 8,
    sharpAnglo: 'G#',
    flatAnglo: 'Ab',
    sharpSolfege: 'Sol#',
    flatSolfege: 'Lab',
    isNatural: false,
    character: 'Dramático e intenso (b6 / #5)',
    roleInC: 'b6 / #5',
    motifLabel: 'Tensión b6 menor (1–5–b6–5)',
    motifDescription: 'Un semitono arriba de G: nota característica del modo Eólico y del intercambio modal bVI.',
    motifSemis: [0, 7, 8, 7],
  },
  {
    pc: 9,
    sharpAnglo: 'A',
    flatAnglo: 'A',
    sharpSolfege: 'La',
    flatSolfege: 'La',
    isNatural: true,
    character: 'Lírico y nostálgico; relativa menor natural',
    roleInC: 'Grado 6 (Superdominante)',
    motifLabel: 'Color Dórico / Mayor 6',
    motifDescription: 'Tónica de la relativa menor (Am) de C mayor y nota de referencia de afinación estándar (440 Hz).',
    motifSemis: [0, 4, 7, 9],
  },
  {
    pc: 10,
    sharpAnglo: 'A#',
    flatAnglo: 'Bb',
    sharpSolfege: 'La#',
    flatSolfege: 'Sib',
    isNatural: false,
    character: 'Relajado, blusero y dominante (b7)',
    roleInC: 'b7 (Subtónica)',
    motifLabel: 'Color Mixolidio (1–b7–5)',
    motifDescription: 'Nota característica del modo Mixolidio y de los acordes de séptima dominante (C7).',
    motifSemis: [0, 10, 7],
  },
  {
    pc: 11,
    sharpAnglo: 'B',
    flatAnglo: 'B',
    sharpSolfege: 'Si',
    flatSolfege: 'Si',
    isNatural: true,
    character: 'Magnético y tenso; empuja directo a C',
    roleInC: 'Grado 7 (Sensible)',
    motifLabel: 'Resolución de sensible (7 → 8)',
    motifDescription: 'A solo un semitono debajo de la tónica: crea la máxima atracción melódica hacia Do.',
    motifSemis: [0, 11, 12],
  },
];

/* -------------------------------------------------------------------------
   2. 12 INTERVALS (m2 → P8) — Grounded in Part XI Unit 3 & Drill #1
   ------------------------------------------------------------------------- */
export const EAR_INTERVALS: EarIntervalInfo[] = [
  {
    id: 'm2',
    semitones: 1,
    shortLabel: 'm2',
    nameEs: 'Segunda menor',
    inversion: 'M7 (11 st)',
    compound: 'b9 (9.ª menor)',
    qualityClass: 'Disonancia',
    character: 'Fricción inmediata de un semitono; tensión de sensible (7→8) o b2 frigia.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. A)',
    motifLabel: 'Aproximación cromática (0–1–0)',
    motifSemis: [0, 1, 0, 1],
    tier: 'basic',
  },
  {
    id: 'M2',
    semitones: 2,
    shortLabel: 'M2',
    nameEs: 'Segunda mayor',
    inversion: 'm7 (10 st)',
    compound: '9 (9.ª mayor)',
    qualityClass: 'Disonancia',
    character: 'Paso natural de un tono entero; inicio de la escala mayor (1–2).',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. A)',
    motifLabel: 'Inicio de escala (1–2–3)',
    motifSemis: [0, 2, 4],
    tier: 'basic',
  },
  {
    id: 'm3',
    semitones: 3,
    shortLabel: 'm3',
    nameEs: 'Tercera menor',
    inversion: 'M6 (9 st)',
    compound: '#9 / b10',
    qualityClass: 'Consonancia imperfecta',
    character: 'Sonoridad sombría o introspectiva; base de todas las tríadas menores y disminuidas.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. A)',
    motifLabel: 'Base menor (1–b3–5)',
    motifSemis: [0, 3, 7],
    tier: 'basic',
  },
  {
    id: 'M3',
    semitones: 4,
    shortLabel: 'M3',
    nameEs: 'Tercera mayor',
    inversion: 'm6 (8 st)',
    compound: '10 (10.ª mayor)',
    qualityClass: 'Consonancia imperfecta',
    character: 'Luminosa y clara; define el carácter de las tríadas mayores y aumentadas.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. A)',
    motifLabel: 'Base mayor (1–3–5)',
    motifSemis: [0, 4, 7],
    tier: 'basic',
  },
  {
    id: 'P4',
    semitones: 5,
    shortLabel: 'P4',
    nameEs: 'Cuarta justa',
    inversion: 'P5 (7 st)',
    compound: '11 (11.ª justa)',
    qualityClass: 'Consonancia perfecta',
    character: 'Abierta y resuelta hacia arriba; distancia entre cuerdas adyacentes en guitarra (E–A–D–G).',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. B)',
    motifLabel: 'Afinación de cuerdas (1–4)',
    motifSemis: [0, 5, 0, 5],
    tier: 'intermediate',
  },
  {
    id: 'TT',
    semitones: 6,
    shortLabel: 'A4/d5',
    nameEs: 'Tritono (4.ª Aum / 5.ª Dism)',
    inversion: 'd5 / A4 (6 st)',
    compound: '#11 / b12',
    qualityClass: 'Tritono',
    character: 'Máxima inestabilidad simétrica; divide la octava en dos mitades y vive entre 3 y b7 de V7.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. B)',
    motifLabel: 'Tensión lidia/blues (1–b5–5)',
    motifSemis: [0, 6, 7],
    tier: 'intermediate',
  },
  {
    id: 'P5',
    semitones: 7,
    shortLabel: 'P5',
    nameEs: 'Quinta justa',
    inversion: 'P4 (5 st)',
    compound: '12 (12.ª justa)',
    qualityClass: 'Consonancia perfecta',
    character: 'Potente, hueca y sumamente estable; esencia de los power chords (I5).',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. B)',
    motifLabel: 'Power chord / Quinta (1–5–1)',
    motifSemis: [0, 7, 0],
    tier: 'basic',
  },
  {
    id: 'm6',
    semitones: 8,
    shortLabel: 'm6',
    nameEs: 'Sexta menor',
    inversion: 'M3 (4 st)',
    compound: 'b13 (13.ª menor)',
    qualityClass: 'Consonancia imperfecta',
    character: 'Dramática y expansiva; inversión directa de la tercera mayor.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. C)',
    motifLabel: 'Expresión b6 (1–b6–5)',
    motifSemis: [0, 8, 7],
    tier: 'all',
  },
  {
    id: 'M6',
    semitones: 9,
    shortLabel: 'M6',
    nameEs: 'Sexta mayor',
    inversion: 'm3 (3 st)',
    compound: '13 (13.ª mayor)',
    qualityClass: 'Consonancia imperfecta',
    character: 'Cálida y pastoral; aporta el color característico de los acordes maj6 y Dórico.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. C)',
    motifLabel: 'Color sexta (1–6–5)',
    motifSemis: [0, 9, 7],
    tier: 'all',
  },
  {
    id: 'm7',
    semitones: 10,
    shortLabel: 'm7',
    nameEs: 'Séptima menor',
    inversion: 'M2 (2 st)',
    compound: 'b14',
    qualityClass: 'Disonancia',
    character: 'Bluesy e inquieta sin llegar a ser áspera; fundamental en acordes 7 y m7.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. C)',
    motifLabel: 'Empuje dominante (1–b7–5)',
    motifSemis: [0, 10, 7],
    tier: 'all',
  },
  {
    id: 'M7',
    semitones: 11,
    shortLabel: 'M7',
    nameEs: 'Séptima mayor',
    inversion: 'm2 (1 st)',
    compound: '14',
    qualityClass: 'Disonancia',
    character: 'Cristalina y sofisticada; a un solo semitono debajo de la octava justa.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. C)',
    motifLabel: 'Tensión hacia octava (1–7–8)',
    motifSemis: [0, 11, 12],
    tier: 'all',
  },
  {
    id: 'P8',
    semitones: 12,
    shortLabel: 'P8',
    nameEs: 'Octava justa',
    inversion: 'P1 (0 st)',
    compound: '15 (Doble octava)',
    qualityClass: 'Consonancia perfecta',
    character: 'Fusión total: la misma nota doblada en el registro superior o inferior.',
    sourceRef: 'Parte XI · U3 · Drill #1 (Sec. B)',
    motifLabel: 'Salto de octava (1–8)',
    motifSemis: [0, 12, 0],
    tier: 'intermediate',
  },
];

/* -------------------------------------------------------------------------
   3. CHORD QUALITIES — Grounded in CHORD_FORMULAS_MASTER (Part XI U4–U5)
   ------------------------------------------------------------------------- */
export const EAR_CHORDS: EarChordInfo[] = [
  {
    id: 'maj',
    shortLabel: 'Maj',
    nameEs: 'Tríada Mayor',
    family: 'Tríadas',
    intervals: [0, 4, 7],
    formula: '1 – 3 – 5',
    character: 'Acorde estable de tónica (I) o subdominante (IV); base consonante universal.',
    sourceRef: 'Parte XI · U4 · Drill #2',
    tier: 'basic',
  },
  {
    id: 'min',
    shortLabel: 'Min',
    nameEs: 'Tríada Menor',
    family: 'Tríadas',
    intervals: [0, 3, 7],
    formula: '1 – b3 – 5',
    character: 'Acorde de tónica menor (i) o grados ii, iii y vi en tonalidad mayor.',
    sourceRef: 'Parte XI · U4 · Drill #2',
    tier: 'basic',
  },
  {
    id: 'dim',
    shortLabel: 'Dim',
    nameEs: 'Tríada Disminuida',
    family: 'Tríadas',
    intervals: [0, 3, 6],
    formula: '1 – b3 – b5',
    character: 'Dos terceras menores apiladas (tritono 1–b5); alta tensión hacia la tónica.',
    sourceRef: 'Parte XI · U4 · Drill #2',
    tier: 'basic',
  },
  {
    id: 'aug',
    shortLabel: 'Aug',
    nameEs: 'Tríada Aumentada',
    family: 'Tríadas',
    intervals: [0, 4, 8],
    formula: '1 – 3 – #5',
    character: 'Dos terceras mayores apiladas (simétrica); tensión expansiva o paso cromático.',
    sourceRef: 'Parte XI · U4 · Drill #2',
    tier: 'basic',
  },
  {
    id: 'maj7',
    shortLabel: 'Maj7',
    nameEs: 'Mayor 7',
    family: 'Séptimas',
    intervals: [0, 4, 7, 11],
    formula: '1 – 3 – 5 – 7',
    character: 'Timbre lírico y sofisticado propio de Imaj7 y IVmaj7.',
    sourceRef: 'Parte XI · U5 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'min7',
    shortLabel: 'm7',
    nameEs: 'Menor 7',
    family: 'Séptimas',
    intervals: [0, 3, 7, 10],
    formula: '1 – b3 – 5 – b7',
    character: 'Sonoridad cálida y relajada de los grados ii7, iii7, vi7 y i7.',
    sourceRef: 'Parte XI · U5 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'dom7',
    shortLabel: '7',
    nameEs: 'Dominante 7',
    family: 'Séptimas',
    intervals: [0, 4, 7, 10],
    formula: '1 – 3 – 5 – b7',
    character: 'Contiene el tritono guía (3 y b7) que exige resolución (V7 → I) y base del blues.',
    sourceRef: 'Parte XI · U5 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'm7b5',
    shortLabel: 'ø7',
    nameEs: 'Semidisminuido (m7b5)',
    family: 'Séptimas',
    intervals: [0, 3, 6, 10],
    formula: '1 – b3 – b5 – b7',
    character: 'Grado viiø7 en mayor y iiø7 en cadencias iiø7–V7–i menores.',
    sourceRef: 'Parte XI · U5 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'dim7',
    shortLabel: '°7',
    nameEs: 'Disminuido 7',
    family: 'Séptimas',
    intervals: [0, 3, 6, 9],
    formula: '1 – b3 – b5 – bb7',
    character: 'Cuatro terceras menores simétricas; sustituye a V7b9 en menor armónica.',
    sourceRef: 'Parte XI · U5',
    tier: 'intermediate',
  },
  {
    id: 'mmaj7',
    shortLabel: 'm(Δ7)',
    nameEs: 'Menor con 7.ª Mayor',
    family: 'Séptimas',
    intervals: [0, 3, 7, 11],
    formula: '1 – b3 – 5 – 7',
    character: 'Grado i de menor armónica y melódica; tensión cinematográfica de jazz.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'sus2',
    shortLabel: 'sus2',
    nameEs: 'Suspendido 2',
    family: 'Suspendidos y 6.ªs',
    intervals: [0, 2, 7],
    formula: '1 – 2 – 5',
    character: 'Sonoridad neutra (ni mayor ni menor); reemplaza con frescura acordes estáticos.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'sus4',
    shortLabel: 'sus4',
    nameEs: 'Suspendido 4',
    family: 'Suspendidos y 6.ªs',
    intervals: [0, 5, 7],
    formula: '1 – 4 – 5',
    character: 'La 4.ª justa sustituye a la 3.ª pidiendo resolver hacia la tríada mayor.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'maj6',
    shortLabel: '6',
    nameEs: 'Mayor 6',
    family: 'Suspendidos y 6.ªs',
    intervals: [0, 4, 7, 9],
    formula: '1 – 3 – 5 – 6',
    character: 'Sustituto cálido del Maj7 en tónica; evita el choque de semitono con la raíz.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'maj9',
    shortLabel: 'maj9',
    nameEs: 'Mayor 9',
    family: 'Extendidos y Alterados',
    intervals: [0, 4, 7, 11, 14],
    formula: '1 – 3 – 5 – 7 – 9',
    character: 'Color luminoso y abierto sobre base maj7.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'dom7b9',
    shortLabel: '7b9',
    nameEs: 'Dominante 7b9',
    family: 'Extendidos y Alterados',
    intervals: [0, 4, 7, 10, 13],
    formula: '1 – 3 – 5 – b7 – b9',
    character: 'Sus voces superiores forman un disminuido 7 completo; ideal hacia i menor.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
  {
    id: 'dom7s9',
    shortLabel: '7#9',
    nameEs: 'Dominante 7#9',
    family: 'Extendidos y Alterados',
    intervals: [0, 4, 7, 10, 15],
    formula: '1 – 3 – 5 – b7 – #9',
    character: 'Combina 3.ª mayor con #9 (enarmónica de b3); clave en blues-rock y funk.',
    sourceRef: 'Parte XI · U5',
    tier: 'all',
  },
];

/* -------------------------------------------------------------------------
   4. SCALES & MODES — Grounded in Part XI Drills #5, #6, #7 & Units 8–11
   ------------------------------------------------------------------------- */
export const EAR_SCALES: EarScaleInfo[] = [
  {
    id: 'major',
    shortLabel: 'Mayor',
    nameEs: 'Mayor (Jónica)',
    group: 'Fundamentales y Pentatónicas',
    intervals: [0, 2, 4, 5, 7, 9, 11, 12],
    formula: '1–2–3–4–5–6–7',
    characteristicDegree: '4 y 7',
    character: 'Referencia diatónica brillante y equilibrada (T–T–S–T–T–T–S).',
    sourceRef: 'Parte XI · U2 · Drill #6',
    tier: 'basic',
  },
  {
    id: 'nat_minor',
    shortLabel: 'Menor Nat.',
    nameEs: 'Menor Natural (Eólica)',
    group: 'Fundamentales y Pentatónicas',
    intervals: [0, 2, 3, 5, 7, 8, 10, 12],
    formula: '1–2–b3–4–5–b6–b7',
    characteristicDegree: 'b6',
    character: 'Referencia menor melancólica sin alteración de sensible.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'basic',
  },
  {
    id: 'pent_maj',
    shortLabel: 'Pent. Mayor',
    nameEs: 'Pentatónica Mayor',
    group: 'Fundamentales y Pentatónicas',
    intervals: [0, 2, 4, 7, 9, 12],
    formula: '1–2–3–5–6',
    characteristicDegree: 'Sin semitonos (3 y 6)',
    character: 'Abierta, alegre y cantabile; 5 notas sin semitonos.',
    sourceRef: 'Parte XI · U8 · Drill #5',
    tier: 'basic',
  },
  {
    id: 'pent_min',
    shortLabel: 'Pent. Menor',
    nameEs: 'Pentatónica Menor',
    group: 'Fundamentales y Pentatónicas',
    intervals: [0, 3, 5, 7, 10, 12],
    formula: '1–b3–4–5–b7',
    characteristicDegree: 'Sin semitonos (b3 y b7)',
    character: 'Base universal de improvisación rock, pop y blues; 5 notas.',
    sourceRef: 'Parte XI · U8 · Drill #5',
    tier: 'basic',
  },
  {
    id: 'blues',
    shortLabel: 'Blues',
    nameEs: 'Escala Blues',
    group: 'Fundamentales y Pentatónicas',
    intervals: [0, 3, 5, 6, 7, 10, 12],
    formula: '1–b3–4–b5–5–b7',
    characteristicDegree: 'b5 (Blue note)',
    character: 'Pentatónica menor más la b5 cromática que genera mordida expresiva.',
    sourceRef: 'Parte XI · U8 · Drill #5',
    tier: 'basic',
  },
  {
    id: 'dorian',
    shortLabel: 'Dórico',
    nameEs: 'Dórico',
    group: 'Modos Griegos',
    intervals: [0, 2, 3, 5, 7, 9, 10, 12],
    formula: '1–2–b3–4–5–6–b7',
    characteristicDegree: '6 natural',
    character: 'Menor brillante y groovy; preferido sobre ii7 y vamps modales menores.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'intermediate',
  },
  {
    id: 'phrygian',
    shortLabel: 'Frigio',
    nameEs: 'Frigio',
    group: 'Modos Griegos',
    intervals: [0, 1, 3, 5, 7, 8, 10, 12],
    formula: '1–b2–b3–4–5–b6–b7',
    characteristicDegree: 'b2',
    character: 'Menor oscuro de raíz española/flamenca por su semitono inicial 1–b2.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'intermediate',
  },
  {
    id: 'lydian',
    shortLabel: 'Lidio',
    nameEs: 'Lidio',
    group: 'Modos Griegos',
    intervals: [0, 2, 4, 6, 7, 9, 11, 12],
    formula: '1–2–3–#4–5–6–7',
    characteristicDegree: '#4 brillante',
    character: 'El modo diatónico más luminoso; sensación suspendida y cinematográfica.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'intermediate',
  },
  {
    id: 'mixolydian',
    shortLabel: 'Mixolidio',
    nameEs: 'Mixolidio',
    group: 'Modos Griegos',
    intervals: [0, 2, 4, 5, 7, 9, 10, 12],
    formula: '1–2–3–4–5–6–b7',
    characteristicDegree: 'b7 dominante',
    character: 'Mayor relajado y rockero/blusero; modo natural del acorde V7.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'intermediate',
  },
  {
    id: 'locrian',
    shortLabel: 'Locrio',
    nameEs: 'Locrio',
    group: 'Modos Griegos',
    intervals: [0, 1, 3, 5, 6, 8, 10, 12],
    formula: '1–b2–b3–4–b5–b6–b7',
    characteristicDegree: 'b2 y b5',
    character: 'El modo diatónico más oscuro e inestable; asociado a m7b5.',
    sourceRef: 'Parte XI · U9 · Drill #6',
    tier: 'intermediate',
  },
  {
    id: 'harm_minor',
    shortLabel: 'Men. Arm.',
    nameEs: 'Menor Armónica',
    group: 'Menor Armónica y Melódica',
    intervals: [0, 2, 3, 5, 7, 8, 11, 12],
    formula: '1–2–b3–4–5–b6–7',
    characteristicDegree: 'b6 → 7 (salto 1.5 tonos)',
    character: 'Combina color menor con sensible mayor; sonido clásico y neoclásico.',
    sourceRef: 'Parte XI · U10 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'mel_minor',
    shortLabel: 'Men. Mel.',
    nameEs: 'Menor Melódica (Jazz Minor)',
    group: 'Menor Armónica y Melódica',
    intervals: [0, 2, 3, 5, 7, 9, 11, 12],
    formula: '1–2–b3–4–5–6–7',
    characteristicDegree: 'b3 con 6 y 7 mayores',
    character: 'Solo difiere de la escala mayor en la b3; pilar del jazz moderno.',
    sourceRef: 'Parte XI · U10 · Drill #7',
    tier: 'intermediate',
  },
  {
    id: 'phryg_dom',
    shortLabel: 'Frig. Dom.',
    nameEs: 'Frigio Dominante',
    group: 'Menor Armónica y Melódica',
    intervals: [0, 1, 4, 5, 7, 8, 10, 12],
    formula: '1–b2–3–4–5–b6–b7',
    characteristicDegree: 'b2 y 3 mayor',
    character: '5.º modo de Menor Armónica; estándar sobre V7b9 hacia i menor y metal/flamenco.',
    sourceRef: 'Parte XI · U10 · Drill #7',
    tier: 'all',
  },
  {
    id: 'lydian_dom',
    shortLabel: 'Lid. Dom.',
    nameEs: 'Lidia Dominante',
    group: 'Menor Armónica y Melódica',
    intervals: [0, 2, 4, 6, 7, 9, 10, 12],
    formula: '1–2–3–#4–5–6–b7',
    characteristicDegree: '#4 y b7',
    character: '4.º modo de Menor Melódica; ideal sobre dominantes 7#11 y sustituciones de tritono.',
    sourceRef: 'Parte XI · U10 · Drill #7',
    tier: 'all',
  },
  {
    id: 'whole_tone',
    shortLabel: 'Tonos Ent.',
    nameEs: 'Tonos Enteros',
    group: 'Simétricas y Avanzadas',
    intervals: [0, 2, 4, 6, 8, 10, 12],
    formula: '1–2–3–#4–#5–b7',
    characteristicDegree: 'Solo tonos enteros (T–T–T–T–T–T)',
    character: 'Simétrica de 6 notas con atmósfera flotante y onírica; sin tónica fuerte.',
    sourceRef: 'Parte XI · U11 · Drill #7',
    tier: 'all',
  },
  {
    id: 'dim_wh',
    shortLabel: 'Dism. T–S',
    nameEs: 'Disminuida (Tono–Semitono)',
    group: 'Simétricas y Avanzadas',
    intervals: [0, 2, 3, 5, 6, 8, 9, 11, 12],
    formula: 'T–S–T–S–T–S–T–S',
    characteristicDegree: 'Octatónica simétrica',
    character: '8 notas sobre acordes °7; aporta cuatro tensiones un tono arriba.',
    sourceRef: 'Parte XI · U11 · Drill #7',
    tier: 'all',
  },
  {
    id: 'altered',
    shortLabel: 'Alterada',
    nameEs: 'Escala Alterada (Super Locria)',
    group: 'Simétricas y Avanzadas',
    intervals: [0, 1, 3, 4, 6, 8, 10, 12],
    formula: '1–b9–#9–3–b5–#5–b7',
    characteristicDegree: 'Todas las alteraciones V7alt',
    character: '7.º modo de Menor Melódica; máxima tensión sobre V7 antes de resolver.',
    sourceRef: 'Parte XI · U10 · Drill #7',
    tier: 'all',
  },
  {
    id: 'chromatic',
    shortLabel: 'Cromática',
    nameEs: 'Escala Cromática',
    group: 'Simétricas y Avanzadas',
    intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    formula: '12 semitonos consecutivos',
    characteristicDegree: 'Solo semitonos',
    character: 'Todas las 12 alturas de la octava en sucesión ascendente o descendente.',
    sourceRef: 'Parte XI · U11 · Drill #7',
    tier: 'all',
  },
];

/* -------------------------------------------------------------------------
   5. CHORD PROGRESSIONS — Grounded in CHORD_PROGRESSIONS, Part XI Drills #3–#4,
      and Part XII Bert Ligon (Blues, Rhythm Changes, All the Things, Stella,
      Bird Blues, Giant Steps)
   ------------------------------------------------------------------------- */
const MAJ = [0, 4, 7];
const MIN = [0, 3, 7];
const MAJ7 = [0, 4, 7, 11];
const MIN7 = [0, 3, 7, 10];
const DOM7 = [0, 4, 7, 10];
const HDIM7 = [0, 3, 6, 10];
const DIM7 = [0, 3, 6, 9];

export const EAR_PROGRESSIONS: EarProgressionInfo[] = [
  {
    id: 'I_IV_V_I',
    shortLabel: 'I–IV–V–I',
    nameEs: 'Cadencia Mayor Clásica (I–IV–V–I)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
    ],
    character: 'El pilar funcional de la música tonal: Tónica → Subdominante → Dominante → Tónica.',
    sourceRef: 'Parte XI · Drill #3 (Sec. A)',
    tier: 'basic',
  },
  {
    id: 'I_V_vi_IV',
    shortLabel: 'I–V–vi–IV',
    nameEs: 'Progresión Pop / Rock (I–V–vi–IV)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
      { rootOffset: 9, intervals: MIN, roman: 'vi' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
    ],
    character: 'Ciclo luminoso y emotivo presente en cientos de temas de pop y rock.',
    sourceRef: 'Explorador · CHORD_PROGRESSIONS',
    tier: 'basic',
  },
  {
    id: 'I_vi_IV_V',
    shortLabel: 'I–vi–IV–V',
    nameEs: 'Turnaround 50s (I–vi–IV–V)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 9, intervals: MIN, roman: 'vi' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
    ],
    character: 'Movimiento suave por terceras (I–vi–IV) seguido de impulso dominante V.',
    sourceRef: 'Parte XI · Drill #4 (Sec. A)',
    tier: 'basic',
  },
  {
    id: 'I_iii_IV_V',
    shortLabel: 'I–iii–IV–V',
    nameEs: 'Ascenso Diatónico (I–iii–IV–V)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 4, intervals: MIN, roman: 'iii' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
    ],
    character: 'La mediante menor (iii) suaviza la subida hacia el IV y culmina en V.',
    sourceRef: 'Parte XI · Drill #4 (Sec. B)',
    tier: 'basic',
  },
  {
    id: 'vi_IV_I_V',
    shortLabel: 'vi–IV–I–V',
    nameEs: 'Rotación Menor-Mayor (vi–IV–I–V)',
    category: 'Pop y Menores',
    isMinor: true,
    steps: [
      { rootOffset: 9, intervals: MIN, roman: 'vi' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
    ],
    character: 'Inicia desde la relativa menor generando una atmósfera nostálgica pero abierta.',
    sourceRef: 'Parte XI · U7 (Sustitución por notas comunes)',
    tier: 'basic',
  },
  {
    id: 'I_IV_I_V',
    shortLabel: 'I–IV–I–V',
    nameEs: 'Esqueleto Abierto (I–IV–I–V)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
    ],
    character: 'Alternancia plagal I–IV–I que queda abierta en suspenso sobre el V grado.',
    sourceRef: 'Parte XI · U7',
    tier: 'basic',
  },
  {
    id: 'ii_V_I',
    shortLabel: 'ii–V–I',
    nameEs: 'Cadencia Jazz ii–V–I (Mayor)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 2, intervals: MIN7, roman: 'ii7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
      { rootOffset: 0, intervals: MAJ7, roman: 'Imaj7' },
    ],
    character: 'Movimiento de fundamentales por quintas descendentes: máxima fuerza tonal.',
    sourceRef: 'Parte XII (Ligon) · CHORD_PROGRESSIONS',
    tier: 'intermediate',
  },
  {
    id: 'ii_V_i_min',
    shortLabel: 'iiø–V7–i',
    nameEs: 'Cadencia Menor iiø7–V7–im7',
    category: 'Pop y Menores',
    isMinor: true,
    steps: [
      { rootOffset: 2, intervals: HDIM7, roman: 'iiø7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
      { rootOffset: 0, intervals: MIN7, roman: 'im7' },
    ],
    character: 'El acorde semidisminuido (b5) empuja con gravedad hacia el dominante y la tónica menor.',
    sourceRef: 'Explorador · CHORD_PROGRESSIONS',
    tier: 'intermediate',
  },
  {
    id: 'i_bVI_bIII_bVII',
    shortLabel: 'i–bVI–bIII–bVII',
    nameEs: 'Progresión Menor Moderna (i–bVI–bIII–bVII)',
    category: 'Pop y Menores',
    isMinor: true,
    steps: [
      { rootOffset: 0, intervals: MIN, roman: 'i' },
      { rootOffset: 8, intervals: MAJ, roman: 'bVI' },
      { rootOffset: 3, intervals: MAJ, roman: 'bIII' },
      { rootOffset: 10, intervals: MAJ, roman: 'bVII' },
    ],
    character: 'Cuatro acordes de menor natural con gran peso épico e impulso circular.',
    sourceRef: 'Parte XI · U7 / U9',
    tier: 'intermediate',
  },
  {
    id: 'i_iv_i_V',
    shortLabel: 'i–iv–i–V',
    nameEs: 'Menor Armónica (i–iv–i–V)',
    category: 'Pop y Menores',
    isMinor: true,
    steps: [
      { rootOffset: 0, intervals: MIN, roman: 'i' },
      { rootOffset: 5, intervals: MIN, roman: 'iv' },
      { rootOffset: 0, intervals: MIN, roman: 'i' },
      { rootOffset: 7, intervals: MAJ, roman: 'V' },
    ],
    character: 'El V mayor (sensible elevada de menor armónica) tensa el regreso hacia i.',
    sourceRef: 'Parte XI · U6 / Drill #3',
    tier: 'intermediate',
  },
  {
    id: 'I_vi_ii_V',
    shortLabel: 'I–vi–ii–V',
    nameEs: 'Turnaround Jazz (Imaj7–vi7–ii7–V7)',
    category: 'Cadencias y Básicas',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ7, roman: 'Imaj7' },
      { rootOffset: 9, intervals: MIN7, roman: 'vi7' },
      { rootOffset: 2, intervals: MIN7, roman: 'ii7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
    ],
    character: 'Vuelta estándar de cierre de coro (compases 1–2 de Rhythm Changes y blues jazz).',
    sourceRef: 'Explorador · CHORD_PROGRESSIONS',
    tier: 'intermediate',
  },
  {
    id: 'modal_iv',
    shortLabel: 'I–IV–iv–I',
    nameEs: 'Intercambio Modal (I–IV–iv–I)',
    category: 'Intercambio Modal',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 5, intervals: MAJ, roman: 'IV' },
      { rootOffset: 5, intervals: MIN, roman: 'iv*' },
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
    ],
    character: 'Contraste cinematográfico al convertir el IV mayor diatónico en iv menor prestado.',
    sourceRef: 'Parte XI · U7 (Ej. 7.1 · Drill #4 Sec. B)',
    tier: 'intermediate',
  },
  {
    id: 'modal_bVI_bVII',
    shortLabel: 'I–bVI–bVII–I',
    nameEs: 'Intercambio Modal (I–bVI–bVII–I)',
    category: 'Intercambio Modal',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
      { rootOffset: 8, intervals: MAJ, roman: 'bVI*' },
      { rootOffset: 10, intervals: MAJ, roman: 'bVII*' },
      { rootOffset: 0, intervals: MAJ, roman: 'I' },
    ],
    character: 'Cadencia heroica que toma bVI y bVII prestados de la tonalidad menor paralela.',
    sourceRef: 'Parte XI · U7 (Tabla 7.2 · Drill #4 Sec. B)',
    tier: 'intermediate',
  },
  {
    id: 'blues_12_std',
    shortLabel: 'Blues 12c',
    nameEs: 'Blues Estándar (Extracto I7–IV7–I7–V7–IV7–I7)',
    category: 'Blues y Jazz (Ligon)',
    isMinor: false,
    steps: [
      { rootOffset: 0, intervals: DOM7, roman: 'I7' },
      { rootOffset: 5, intervals: DOM7, roman: 'IV7' },
      { rootOffset: 0, intervals: DOM7, roman: 'I7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
      { rootOffset: 5, intervals: DOM7, roman: 'IV7' },
      { rootOffset: 0, intervals: DOM7, roman: 'I7' },
    ],
    character: 'Forma básica de blues donde I, IV y V son acordes dominantes 7 (Unidad 8).',
    sourceRef: 'Parte XI · U8 (Blues de 12 compases)',
    tier: 'all',
  },
  {
    id: 'ligon_jazz_blues',
    shortLabel: 'Jazz Blues',
    nameEs: 'Blues Jazz en Bb (I7–IV7–#iv°7–iiø–V–ii–V)',
    category: 'Blues y Jazz (Ligon)',
    isMinor: false,
    origKeyPc: 10,
    steps: [
      { rootOffset: 0, intervals: DOM7, roman: 'I7' },
      { rootOffset: 5, intervals: DOM7, roman: 'IV7' },
      { rootOffset: 6, intervals: DIM7, roman: '#iv°7' },
      { rootOffset: 4, intervals: HDIM7, roman: 'iiiø7' },
      { rootOffset: 9, intervals: DOM7, roman: 'VI7' },
      { rootOffset: 2, intervals: MIN7, roman: 'ii7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
    ],
    character: 'Esqueleto real de Blues en Bb de Bert Ligon con paso disminuido y turnaround iiø–V–ii–V.',
    sourceRef: 'Parte XII · Bert Ligon (pp. 102–103)',
    tier: 'all',
  },
  {
    id: 'ligon_rhythm_bridge',
    shortLabel: 'Rhythm B',
    nameEs: 'Rhythm Changes · Puente (III7–VI7–II7–V7)',
    category: 'Blues y Jazz (Ligon)',
    isMinor: false,
    origKeyPc: 10,
    steps: [
      { rootOffset: 4, intervals: DOM7, roman: 'III7' },
      { rootOffset: 9, intervals: DOM7, roman: 'VI7' },
      { rootOffset: 2, intervals: DOM7, roman: 'II7' },
      { rootOffset: 7, intervals: DOM7, roman: 'V7' },
    ],
    character: 'Ciclo de dominantes por quintas descendentes (en Bb: D7–G7–C7–F7).',
    sourceRef: 'Parte XII · Bert Ligon (pp. 103–107)',
    tier: 'all',
  },
  {
    id: 'ligon_bird_blues',
    shortLabel: 'Bird Blues',
    nameEs: 'Bird Blues · Cascada (Imaj7–viiø–III7–vi–II7–v–I7)',
    category: 'Blues y Jazz (Ligon)',
    isMinor: false,
    origKeyPc: 5,
    steps: [
      { rootOffset: 0, intervals: MAJ7, roman: 'Imaj7' },
      { rootOffset: 11, intervals: HDIM7, roman: 'viiø7' },
      { rootOffset: 4, intervals: DOM7, roman: 'III7' },
      { rootOffset: 9, intervals: MIN7, roman: 'vi7' },
      { rootOffset: 2, intervals: DOM7, roman: 'II7' },
      { rootOffset: 7, intervals: MIN7, roman: 'v7' },
      { rootOffset: 0, intervals: DOM7, roman: 'I7' },
    ],
    character: 'Sustituciones ii–V en cascada descendente al IV (“Blues for Alice”, Parte XII).',
    sourceRef: 'Parte XII · Bert Ligon (pp. 118–122)',
    tier: 'all',
  },
  {
    id: 'ligon_giant_steps',
    shortLabel: 'Coltrane 3.ªs',
    nameEs: 'Giant Steps · Ciclo de 3.ªs Mayores',
    category: 'Blues y Jazz (Ligon)',
    isMinor: false,
    origKeyPc: 11,
    steps: [
      { rootOffset: 0, intervals: MAJ7, roman: 'I(B)' },
      { rootOffset: 3, intervals: DOM7, roman: 'V/bVI' },
      { rootOffset: 8, intervals: MAJ7, roman: 'bVI(G)' },
      { rootOffset: 11, intervals: DOM7, roman: 'V/III' },
      { rootOffset: 4, intervals: MAJ7, roman: 'III(Eb)' },
    ],
    character: 'Tres centros tonales simétricos a distancia de tercera mayor enlazados por V7–I.',
    sourceRef: 'Parte XII · Bert Ligon (pp. 123–127)',
    tier: 'all',
  },
];
