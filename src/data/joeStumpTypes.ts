/**
 * Compact playable TAB column step.
 * String index follows standard guitar notation: 0 = 1st string (high e) ... 5 = 6th string (low E).
 */
export interface StumpTabStep {
  /** Single note [stringIdx, fret] or multi-note chord [[stringIdx, fret], ...] */
  n: [number, number] | [number, number][];
  /** Duration in quarter-note beats (default 0.25 for 16ths, 0.1667 for sextuplets, 0.333 for triplets) */
  d?: number;
  /** Articulation / technique badge: H, P, T, /, \, b, PM, vib */
  t?: string;
  /** Pick stroke indicator: Π, V, Π→, V→ */
  p?: string;
  /** Chord label displayed above this beat */
  c?: string;
  /** Barline before this column (optional bar number string like '1', '2') */
  bar?: string | boolean;
  /** Rest flag */
  rest?: boolean;
}

export type StumpScaleId =
  | 'minor'
  | 'harm_minor'
  | 'phryg_dom'
  | 'hung_minor'
  | 'mixed_minor'
  | 'major'
  | 'dim7'
  | 'dim_triad'
  | 'minor_triad'
  | 'major_triad'
  | 'aug_triad'
  | 'dom7'
  | 'm7b5'
  | 'hex_minor'
  | 'blues_minor'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'locrian'
  | 'double_harm_minor'
  | 'melodic_minor'
  | 'lydian_dom'
  | 'lydian_aug'
  | 'altered'
  | 'locrian_nat2'
  | 'whole_tone'
  | 'dim_wh'
  | 'dim_hw'
  | 'augmented'
  | 'chromatic'
  | 'maj_pent'
  | 'min_pent'
  | 'blues_hybrid'
  | 'bebop_dom'
  | 'bebop_maj'
  | 'maj7'
  | 'min7';

export interface StumpScaleDef {
  id: StumpScaleId;
  nameEs: string;
  shortTag: string;
  isScale: boolean;
  tones: [number, string][];
}

export const STUMP_SCALES: Record<StumpScaleId, StumpScaleDef> = {
  minor: {
    id: 'minor',
    nameEs: 'Menor Natural (Eólica)',
    shortTag: 'Menor Natural',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
  },
  harm_minor: {
    id: 'harm_minor',
    nameEs: 'Menor Armónica',
    shortTag: 'Menor Armónica',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [11, '7'],
    ],
  },
  phryg_dom: {
    id: 'phryg_dom',
    nameEs: 'Frigio Dominante (5.º Modo Menor Armónica)',
    shortTag: 'Frigio Dominante',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
  },
  hung_minor: {
    id: 'hung_minor',
    nameEs: 'Menor Húngara (Armónica #4)',
    shortTag: 'Menor Húngara',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [6, '#4'],
      [7, '5'],
      [8, 'b6'],
      [11, '7'],
    ],
  },
  mixed_minor: {
    id: 'mixed_minor',
    nameEs: 'Menor Mixta (Natural + Armónica: b7 y 7)',
    shortTag: 'Menor Mixta',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [10, 'b7'],
      [11, '7'],
    ],
  },
  double_harm_minor: {
    id: 'double_harm_minor',
    nameEs: 'Doble Armónica Mayor / Bizantina',
    shortTag: 'Doble Armónica',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [11, '7'],
    ],
  },
  major: {
    id: 'major',
    nameEs: 'Mayor (Jónica)',
    shortTag: 'Mayor',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
  },
  dorian: {
    id: 'dorian',
    nameEs: 'Dórica',
    shortTag: 'Dórica',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
  },
  phrygian: {
    id: 'phrygian',
    nameEs: 'Frigia',
    shortTag: 'Frigia',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
  },
  mixolydian: {
    id: 'mixolydian',
    nameEs: 'Mixolidia',
    shortTag: 'Mixolidia',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
  },
  hex_minor: {
    id: 'hex_minor',
    nameEs: 'Hexatónica Menor (Sin 6.ª)',
    shortTag: 'Hexatónica Menor',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [10, 'b7'],
    ],
  },
  blues_minor: {
    id: 'blues_minor',
    nameEs: 'Pentatónica Menor / Blues',
    shortTag: 'Blues Menor',
    isScale: true,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [5, '4'],
      [6, 'b5'],
      [7, '5'],
      [10, 'b7'],
    ],
  },
  minor_triad: {
    id: 'minor_triad',
    nameEs: 'Arpegio Tríada Menor',
    shortTag: 'Tríada Menor',
    isScale: false,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [7, '5'],
    ],
  },
  major_triad: {
    id: 'major_triad',
    nameEs: 'Arpegio Tríada Mayor',
    shortTag: 'Tríada Mayor',
    isScale: false,
    tones: [
      [0, '1'],
      [4, '3'],
      [7, '5'],
    ],
  },
  dim_triad: {
    id: 'dim_triad',
    nameEs: 'Arpegio Tríada Disminuida',
    shortTag: 'Tríada Dism.',
    isScale: false,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [6, 'b5'],
    ],
  },
  dim7: {
    id: 'dim7',
    nameEs: 'Arpegio Disminuido 7 (Simétrico en 3.ªs menores)',
    shortTag: 'Disminuido 7',
    isScale: false,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [6, 'b5'],
      [9, 'bb7'],
    ],
  },
  aug_triad: {
    id: 'aug_triad',
    nameEs: 'Arpegio Tríada Aumentada',
    shortTag: 'Tríada Aum.',
    isScale: false,
    tones: [
      [0, '1'],
      [4, '3'],
      [8, '#5'],
    ],
  },
  dom7: {
    id: 'dom7',
    nameEs: 'Arpegio Dominante 7',
    shortTag: 'Dominante 7',
    isScale: false,
    tones: [
      [0, '1'],
      [4, '3'],
      [7, '5'],
      [10, 'b7'],
    ],
  },
  m7b5: {
    id: 'm7b5',
    nameEs: 'Arpegio Semidisminuido (m7b5)',
    shortTag: 'm7b5',
    isScale: false,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [6, 'b5'],
      [10, 'b7'],
    ],
  },
  lydian: {
    id: 'lydian',
    nameEs: 'Lidia (4.º Modo Mayor)',
    shortTag: 'Lidia',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
  },
  locrian: {
    id: 'locrian',
    nameEs: 'Locria (7.º Modo Mayor)',
    shortTag: 'Locria',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [3, 'b3'],
      [5, '4'],
      [6, 'b5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
  },
  melodic_minor: {
    id: 'melodic_minor',
    nameEs: 'Menor Melódica (Jazz Minor)',
    shortTag: 'Menor Melódica',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
  },
  lydian_dom: {
    id: 'lydian_dom',
    nameEs: 'Lidia Dominante (Lidia b7)',
    shortTag: 'Lidia Dominante',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
  },
  lydian_aug: {
    id: 'lydian_aug',
    nameEs: 'Lidia Aumentada (3.º Modo Menor Melódica)',
    shortTag: 'Lidia Aumentada',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#4'],
      [8, '#5'],
      [9, '6'],
      [11, '7'],
    ],
  },
  altered: {
    id: 'altered',
    nameEs: 'Alterada (Super Locria)',
    shortTag: 'Alterada',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [3, '#2'],
      [4, '3'],
      [6, 'b5'],
      [8, '#5'],
      [10, 'b7'],
    ],
  },
  locrian_nat2: {
    id: 'locrian_nat2',
    nameEs: 'Locria #2 (6.º Modo Menor Melódica)',
    shortTag: 'Locria #2',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [6, 'b5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
  },
  whole_tone: {
    id: 'whole_tone',
    nameEs: 'Escala de Tonos Enteros',
    shortTag: 'Tonos Enteros',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#4'],
      [8, '#5'],
      [10, 'b7'],
    ],
  },
  dim_wh: {
    id: 'dim_wh',
    nameEs: 'Disminuida (Tono–Semitono)',
    shortTag: 'Disminuida T–S',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [6, 'b5'],
      [8, 'b6'],
      [9, '6'],
      [11, '7'],
    ],
  },
  dim_hw: {
    id: 'dim_hw',
    nameEs: 'Dominante Disminuida (Semitono–Tono)',
    shortTag: 'Dom. Disminuida S–T',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [3, '#2'],
      [4, '3'],
      [6, '#4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
  },
  augmented: {
    id: 'augmented',
    nameEs: 'Escala Aumentada Simétrica',
    shortTag: 'Aumentada',
    isScale: true,
    tones: [
      [0, '1'],
      [3, '#2'],
      [4, '3'],
      [7, '5'],
      [8, '#5'],
      [11, '7'],
    ],
  },
  chromatic: {
    id: 'chromatic',
    nameEs: 'Escala Cromática (12 Semitonos)',
    shortTag: 'Cromática',
    isScale: true,
    tones: [
      [0, '1'],
      [1, 'b2'],
      [2, '2'],
      [3, 'b3'],
      [4, '3'],
      [5, '4'],
      [6, 'b5'],
      [7, '5'],
      [8, 'b6'],
      [9, '6'],
      [10, 'b7'],
      [11, '7'],
    ],
  },
  maj_pent: {
    id: 'maj_pent',
    nameEs: 'Pentatónica Mayor',
    shortTag: 'Pent. Mayor',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [7, '5'],
      [9, '6'],
    ],
  },
  min_pent: {
    id: 'min_pent',
    nameEs: 'Pentatónica Menor',
    shortTag: 'Pent. Menor',
    isScale: true,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [10, 'b7'],
    ],
  },
  blues_hybrid: {
    id: 'blues_hybrid',
    nameEs: 'Pentatónica Paralela Mayor/Menor (8 Notas)',
    shortTag: 'Pent. Híbrida',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
  },
  bebop_dom: {
    id: 'bebop_dom',
    nameEs: 'Escala Bebop Dominante',
    shortTag: 'Bebop Dom.',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
      [11, '7'],
    ],
  },
  bebop_maj: {
    id: 'bebop_maj',
    nameEs: 'Escala Bebop Mayor',
    shortTag: 'Bebop Mayor',
    isScale: true,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [8, '#5'],
      [9, '6'],
      [11, '7'],
    ],
  },
  maj7: {
    id: 'maj7',
    nameEs: 'Arpegio Mayor 7 (Maj7)',
    shortTag: 'Maj7',
    isScale: false,
    tones: [
      [0, '1'],
      [4, '3'],
      [7, '5'],
      [11, '7'],
    ],
  },
  min7: {
    id: 'min7',
    nameEs: 'Arpegio Menor 7 (m7)',
    shortTag: 'm7',
    isScale: false,
    tones: [
      [0, '1'],
      [3, 'b3'],
      [7, '5'],
      [10, 'b7'],
    ],
  },
};

export interface StumpFigure {
  id: string;
  fig: string;
  title: string;
  page: string;
  tracks: string;
  bpm: number;
  subdivision: string;
  origKeyPc: number;
  scaleId: StumpScaleId;
  chordProg?: string;
  pickPattern?: string;
  description: string;
  tab: StumpTabStep[];
}

export interface StumpChapter {
  id: string;
  book: 1 | 2;
  chapterNum: number;
  shortLabel: string;
  title: string;
  subtitle?: string;
  pages: string;
  tracksRange?: string;
  intro: string;
  keyTakeaways?: string[];
  figures: StumpFigure[];
}

const NOTE_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC_BY_NAME: Record<string, number> = {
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
 * Transpose a chord symbol or progression string by `delta` semitones.
 * Handles slash chords (E/G#, F#/A#), diminished (°7, dim), minor (mi, m), etc.
 */
export function transposeChordText(text: string, delta: number, preferFlats = false): string {
  const shift = ((delta % 12) + 12) % 12;
  if (shift === 0 || !text) return text;
  const table = preferFlats ? NOTE_FLAT : NOTE_SHARP;
  return text.replace(
    /(^|[\s–—\-\(\/→,])([A-G](?:#|b)?)(?=(?:mi|m|maj|dim|aug|sus|add|°|\+|7|9|11|13|b5|#5|\/|\s|$|–|—|-|\)|,|→))/g,
    (match, prefix: string, note: string) => {
      const pc = PC_BY_NAME[note];
      if (pc === undefined) return match;
      return `${prefix}${table[(pc + shift) % 12]}`;
    }
  );
}

/**
 * Quick helper to turn compact note tuples `[stringIdx, fret, tech?, pick?, chord?, bar?]`
 * into `StumpTabStep[]` with uniform beat duration `dur`.
 */
export type CompactNote =
  | [number, number]
  | [number, number, string]
  | [number, number, string, string]
  | [number, number, string, string, string]
  | [number, number, string, string, string, string | boolean];

export function mkTab(dur: number, items: (CompactNote | StumpTabStep)[]): StumpTabStep[] {
  return items.map((item) => {
    if (!Array.isArray(item)) {
      return { ...item, d: item.d ?? dur };
    }
    const [s, f, t, p, c, bar] = item;
    const step: StumpTabStep = { n: [s, f], d: dur };
    if (t) step.t = t;
    if (p) step.p = p;
    if (c) step.c = c;
    if (bar !== undefined && bar !== false) step.bar = bar;
    return step;
  });
}
