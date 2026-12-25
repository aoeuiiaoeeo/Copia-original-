/**
 * Pure mathematical & music-theoretical engine for:
 * 1. Circle of Fifths (interactive mechanical wheel, diatonic windows, key signatures, dodecagram)
 * 2. Generalized 2D Tonnetz (all 12 partitions of 12 + Dual graph + Neo-Riemannian PLR algebra)
 * 3. 3D Tonnetz Torus parametric lattice & Tension (Relaxed / Tense / Neutral) analysis
 * 4. Elaine Chew's Spiral Array Model (5 concentric helices, Center of Effect, CEG key detection)
 * 5. Smooth treble-clef voice-leading & chord progression parser
 */

export type TriadQuality = 'maj' | 'min' | 'dim' | 'aug';

export interface ParsedChord {
  symbol: string;
  rootPc: number;
  rootName: string;
  quality: TriadQuality;
  hasMinor7th: boolean;
  hasMajor7th: boolean;
  pitchClasses: number[];
  fifthIndex: number; // Preferred position on line of fifths (C=0, G=1, F=-1, ...)
}

export interface CircleKeyEntry {
  index: number; // 0..11 clockwise starting at C (12 o'clock)
  pc: number;
  majorSym: string;
  majorEnharmonic?: string;
  majorNameEs: string;
  minorSym: string;
  minorEnharmonic?: string;
  minorPc: number;
  minorNameEs: string;
  dimSym: string;
  dimPc: number;
  accidentalType: 'natural' | 'sharp' | 'flat';
  accidentalCount: number;
  signatureLabel: string;
  enharmonicSignatureLabel?: string;
  accidentalNotes: string[];
  preferFlats: boolean;
}

export interface DiatonicWheelChord {
  roman: string;
  roman7: string;
  symbol: string;
  symbol7: string;
  rootPc: number;
  quality: TriadQuality;
  circleIndex: number;
  ring: 'major' | 'minor' | 'dim';
  functionEs: string;
  midis: number[];
}

export const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
export const NOTE_NAMES_ES_SHARP = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'] as const;
export const NOTE_NAMES_ES_FLAT = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'] as const;

export const ORDER_OF_SHARPS = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'] as const;
export const ORDER_OF_FLATS = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'] as const;

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function pcToName(pc: number, preferFlats = false): string {
  const m = mod12(pc);
  return preferFlats ? FLAT_NAMES[m] : SHARP_NAMES[m];
}

export const CIRCLE_OF_FIFTHS_KEYS: CircleKeyEntry[] = [
  {
    index: 0,
    pc: 0,
    majorSym: 'C',
    majorNameEs: 'Do Mayor',
    minorSym: 'Am',
    minorPc: 9,
    minorNameEs: 'La menor',
    dimSym: 'B°',
    dimPc: 11,
    accidentalType: 'natural',
    accidentalCount: 0,
    signatureLabel: '0',
    accidentalNotes: [],
    preferFlats: false,
  },
  {
    index: 1,
    pc: 7,
    majorSym: 'G',
    majorNameEs: 'Sol Mayor',
    minorSym: 'Em',
    minorPc: 4,
    minorNameEs: 'Mi menor',
    dimSym: 'F#°',
    dimPc: 6,
    accidentalType: 'sharp',
    accidentalCount: 1,
    signatureLabel: '1♯',
    accidentalNotes: ['F#'],
    preferFlats: false,
  },
  {
    index: 2,
    pc: 2,
    majorSym: 'D',
    majorNameEs: 'Re Mayor',
    minorSym: 'Bm',
    minorPc: 11,
    minorNameEs: 'Si menor',
    dimSym: 'C#°',
    dimPc: 1,
    accidentalType: 'sharp',
    accidentalCount: 2,
    signatureLabel: '2♯',
    accidentalNotes: ['F#', 'C#'],
    preferFlats: false,
  },
  {
    index: 3,
    pc: 9,
    majorSym: 'A',
    majorNameEs: 'La Mayor',
    minorSym: 'F#m',
    minorPc: 6,
    minorNameEs: 'Fa♯ menor',
    dimSym: 'G#°',
    dimPc: 8,
    accidentalType: 'sharp',
    accidentalCount: 3,
    signatureLabel: '3♯',
    accidentalNotes: ['F#', 'C#', 'G#'],
    preferFlats: false,
  },
  {
    index: 4,
    pc: 4,
    majorSym: 'E',
    majorNameEs: 'Mi Mayor',
    minorSym: 'C#m',
    minorPc: 1,
    minorNameEs: 'Do♯ menor',
    dimSym: 'D#°',
    dimPc: 3,
    accidentalType: 'sharp',
    accidentalCount: 4,
    signatureLabel: '4♯',
    accidentalNotes: ['F#', 'C#', 'G#', 'D#'],
    preferFlats: false,
  },
  {
    index: 5,
    pc: 11,
    majorSym: 'B',
    majorEnharmonic: 'Cb',
    majorNameEs: 'Si Mayor',
    minorSym: 'G#m',
    minorEnharmonic: 'Abm',
    minorPc: 8,
    minorNameEs: 'Sol♯ menor',
    dimSym: 'A#°',
    dimPc: 10,
    accidentalType: 'sharp',
    accidentalCount: 5,
    signatureLabel: '5♯',
    enharmonicSignatureLabel: '7♭',
    accidentalNotes: ['F#', 'C#', 'G#', 'D#', 'A#'],
    preferFlats: false,
  },
  {
    index: 6,
    pc: 6,
    majorSym: 'F#',
    majorEnharmonic: 'Gb',
    majorNameEs: 'Fa♯ / Sol♭ Mayor',
    minorSym: 'D#m',
    minorEnharmonic: 'Ebm',
    minorPc: 3,
    minorNameEs: 'Re♯ / Mi♭ menor',
    dimSym: 'E#°',
    dimPc: 5,
    accidentalType: 'sharp',
    accidentalCount: 6,
    signatureLabel: '6♯ / 6♭',
    enharmonicSignatureLabel: '6♭',
    accidentalNotes: ['F#', 'C#', 'G#', 'D#', 'A#', 'E#'],
    preferFlats: false,
  },
  {
    index: 7,
    pc: 1,
    majorSym: 'Db',
    majorEnharmonic: 'C#',
    majorNameEs: 'Re♭ Mayor',
    minorSym: 'Bbm',
    minorEnharmonic: 'A#m',
    minorPc: 10,
    minorNameEs: 'Si♭ menor',
    dimSym: 'C°',
    dimPc: 0,
    accidentalType: 'flat',
    accidentalCount: 5,
    signatureLabel: '5♭',
    enharmonicSignatureLabel: '7♯',
    accidentalNotes: ['Bb', 'Eb', 'Ab', 'Db', 'Gb'],
    preferFlats: true,
  },
  {
    index: 8,
    pc: 8,
    majorSym: 'Ab',
    majorNameEs: 'La♭ Mayor',
    minorSym: 'Fm',
    minorPc: 5,
    minorNameEs: 'Fa menor',
    dimSym: 'G°',
    dimPc: 7,
    accidentalType: 'flat',
    accidentalCount: 4,
    signatureLabel: '4♭',
    accidentalNotes: ['Bb', 'Eb', 'Ab', 'Db'],
    preferFlats: true,
  },
  {
    index: 9,
    pc: 3,
    majorSym: 'Eb',
    majorNameEs: 'Mi♭ Mayor',
    minorSym: 'Cm',
    minorPc: 0,
    minorNameEs: 'Do menor',
    dimSym: 'D°',
    dimPc: 2,
    accidentalType: 'flat',
    accidentalCount: 3,
    signatureLabel: '3♭',
    accidentalNotes: ['Bb', 'Eb', 'Ab'],
    preferFlats: true,
  },
  {
    index: 10,
    pc: 10,
    majorSym: 'Bb',
    majorNameEs: 'Si♭ Mayor',
    minorSym: 'Gm',
    minorPc: 7,
    minorNameEs: 'Sol menor',
    dimSym: 'A°',
    dimPc: 9,
    accidentalType: 'flat',
    accidentalCount: 2,
    signatureLabel: '2♭',
    accidentalNotes: ['Bb', 'Eb'],
    preferFlats: true,
  },
  {
    index: 11,
    pc: 5,
    majorSym: 'F',
    majorNameEs: 'Fa Mayor',
    minorSym: 'Dm',
    minorPc: 2,
    minorNameEs: 'Re menor',
    dimSym: 'E°',
    dimPc: 4,
    accidentalType: 'flat',
    accidentalCount: 1,
    signatureLabel: '1♭',
    accidentalNotes: ['Bb'],
    preferFlats: true,
  },
];

export function pcToCircleIndex(pc: number): number {
  const m = mod12(pc);
  const found = CIRCLE_OF_FIFTHS_KEYS.find((k) => k.pc === m);
  return found ? found.index : 0;
}

export function buildTriadMidis(rootPc: number, quality: TriadQuality, baseOctaveMidi = 60, addMinor7th = false): number[] {
  const r = baseOctaveMidi + mod12(rootPc);
  const intervals =
    quality === 'maj'
      ? [0, 4, 7]
      : quality === 'min'
      ? [0, 3, 7]
      : quality === 'dim'
      ? [0, 3, 6]
      : [0, 4, 8];
  const midis = intervals.map((iv) => r + iv);
  if (addMinor7th) {
    midis.push(r + 10);
  }
  return midis;
}

/**
 * Returns the 7 diatonic chords framed by the rotating mechanical Circle-of-Fifths window
 * for a given major key at `circleIndex` (0..11).
 */
export function getDiatonicWheelWindow(circleIndex: number): DiatonicWheelChord[] {
  const idx = mod12(circleIndex);
  const ivKey = CIRCLE_OF_FIFTHS_KEYS[mod12(idx - 1)];
  const iKey = CIRCLE_OF_FIFTHS_KEYS[idx];
  const vKey = CIRCLE_OF_FIFTHS_KEYS[mod12(idx + 1)];

  return [
    {
      roman: 'I',
      roman7: 'Imaj7',
      symbol: iKey.majorSym,
      symbol7: `${iKey.majorSym}maj7`,
      rootPc: iKey.pc,
      quality: 'maj',
      circleIndex: iKey.index,
      ring: 'major',
      functionEs: 'Tónica (reposo)',
      midis: buildTriadMidis(iKey.pc, 'maj', 60),
    },
    {
      roman: 'IV',
      roman7: 'IVmaj7',
      symbol: ivKey.majorSym,
      symbol7: `${ivKey.majorSym}maj7`,
      rootPc: ivKey.pc,
      quality: 'maj',
      circleIndex: ivKey.index,
      ring: 'major',
      functionEs: 'Subdominante',
      midis: buildTriadMidis(ivKey.pc, 'maj', 60),
    },
    {
      roman: 'V',
      roman7: 'V7',
      symbol: vKey.majorSym,
      symbol7: `${vKey.majorSym}7`,
      rootPc: vKey.pc,
      quality: 'maj',
      circleIndex: vKey.index,
      ring: 'major',
      functionEs: 'Dominante (tensión)',
      midis: buildTriadMidis(vKey.pc, 'maj', 60),
    },
    {
      roman: 'ii',
      roman7: 'iim7',
      symbol: ivKey.minorSym,
      symbol7: `${ivKey.minorSym}7`,
      rootPc: ivKey.minorPc,
      quality: 'min',
      circleIndex: ivKey.index,
      ring: 'minor',
      functionEs: 'Subdominante relativa',
      midis: buildTriadMidis(ivKey.minorPc, 'min', 60),
    },
    {
      roman: 'vi',
      roman7: 'vim7',
      symbol: iKey.minorSym,
      symbol7: `${iKey.minorSym}7`,
      rootPc: iKey.minorPc,
      quality: 'min',
      circleIndex: iKey.index,
      ring: 'minor',
      functionEs: 'Tónica relativa menor',
      midis: buildTriadMidis(iKey.minorPc, 'min', 60),
    },
    {
      roman: 'iii',
      roman7: 'iiim7',
      symbol: vKey.minorSym,
      symbol7: `${vKey.minorSym}7`,
      rootPc: vKey.minorPc,
      quality: 'min',
      circleIndex: vKey.index,
      ring: 'minor',
      functionEs: 'Mediante',
      midis: buildTriadMidis(vKey.minorPc, 'min', 60),
    },
    {
      roman: 'vii°',
      roman7: 'viiø7',
      symbol: iKey.dimSym,
      symbol7: `${iKey.dimSym.replace('°', '')}m7b5`,
      rootPc: iKey.dimPc,
      quality: 'dim',
      circleIndex: vKey.index,
      ring: 'dim',
      functionEs: 'Sensible (dominante sin raíz)',
      midis: buildTriadMidis(iKey.dimPc, 'dim', 60),
    },
  ];
}

/**
 * Computes the Pythagorean Comma ratio and cents between 12 pure fifths (3/2)^12 and 7 octaves (2^7).
 */
export function getPythagoreanCommaInfo(): { ratio: number; cents: number } {
  const ratio = Math.pow(1.5, 12) / Math.pow(2, 7);
  const cents = 1200 * Math.log2(ratio);
  return { ratio, cents };
}

/* ============================================================================
   2. GENERALIZED 2D TONNETZ (ALL 12 PARTITIONS OF 12) + DUAL + NEO-RIEMANNIAN
   ============================================================================ */

export type TonnetzPartition = readonly [number, number, number];

export const TONNETZ_PARTITIONS: readonly TonnetzPartition[] = [
  [1, 1, 10],
  [1, 2, 9],
  [1, 3, 8],
  [1, 4, 7],
  [1, 5, 6],
  [2, 2, 8],
  [2, 3, 7],
  [2, 4, 6],
  [2, 5, 5],
  [3, 4, 5],
  [3, 3, 6],
  [4, 4, 4],
] as const;

export function partitionToId(p: TonnetzPartition): string {
  return `${p[0]}, ${p[1]}, ${p[2]}`;
}

export interface CanonicalPartitionTriangle {
  pcs: [number, number, number];
  rootPc: number;
  label: string;
  quality: TriadQuality | 'cluster';
  spiralKIndices: [number, number, number];
}

/**
 * Returns the canonical origin triangle for any of the 12 Tonnetz partitions [a, b, c],
 * used so switching partitions immediately highlights a valid triangle of that lattice
 * across 2D Tonnetz, 3D Torus, 3D Spiral Array, Staff, and 2D Instrument.
 */
export function getCanonicalTriangleForPartition(
  partition: TonnetzPartition
): CanonicalPartitionTriangle {
  const [a, b, c] = partition;
  const originPc = a === 4 && b === 4 && c === 4 ? 5 : 0;
  const dx = mod12(12 - c);
  const dy = mod12(b);
  const pcs: [number, number, number] = [originPc, mod12(originPc + dy), mod12(originPc + dx)];
  const detected = detectChordFromPitchClasses(pcs, false);
  const spec = getPartitionSpiralMapping(partition);
  return {
    pcs,
    rootPc: detected.rootPc,
    label: detected.label,
    quality: detected.quality,
    spiralKIndices: [0, 1, spec.upOffset],
  };
}

/**
 * Human-readable Spanish tooltip explaining what a partition [a, b, c] (a + b + c = 12 semitones) represents.
 */
export function getPartitionDescriptionEs(partition: TonnetzPartition): string {
  const key = `${partition[0]},${partition[1]},${partition[2]}`;
  const notesMap: Record<string, string> = {
    '1,1,10': 'Clústeres cromáticos (ej. C–C#–D): lados de 1, 1 y 2 semitonos',
    '1,2,9': 'Tricordos cromáticos (ej. C–C#–D#): lados de 1, 2 y 3 semitonos',
    '1,3,8': 'Tricordos 2m + 3m (ej. C–C#–E): lados de 1, 3 y 4 semitonos',
    '1,4,7': 'Tricordos 2m + 3M (ej. C–C#–F): lados de 1, 4 y 5 semitonos',
    '1,5,6': 'Tricordos de 4.ª y tritono (ej. C–F–F#): lados de 1, 5 y 6 semitonos',
    '2,2,8': 'Clústeres de tonos enteros (ej. C–D–E): lados de 2, 2 y 4 semitonos',
    '2,3,7': 'Tricordos cuartales/suspendidos (ej. C–D–F): lados de 2, 3 y 5 semitonos',
    '2,4,6': 'Red hexáfona de tonos enteros (ej. C–D–F#): lados de 2, 4 y 6 semitonos',
    '2,5,5': 'Tríadas sus2 / sus4 (ej. C–D–G): lados de 2, 5 y 5 semitonos',
    '3,4,5': 'Tonnetz clásico de Euler: tríadas Mayores y menores (3m, 3M y 5J)',
    '3,3,6': 'Tríadas disminuidas (ej. C–D#–F#): lados de 3, 3 y 6 semitonos',
    '4,4,4': 'Tríadas aumentadas (ej. F–A–C#): división simétrica en 3 terceras mayores',
  };
  return notesMap[key] || `Partición de intervalos (${partition[0]} + ${partition[1]} + ${partition[2]} = 12 semitonos)`;
}

export interface Tonnetz2DNode {
  id: string;
  u: number;
  v: number;
  pc: number;
  name: string;
  x: number;
  y: number;
}

export interface Tonnetz2DEdge {
  id: string;
  aId: string;
  bId: string;
  pcs: [number, number];
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  mx: number;
  my: number;
  axis: 'x' | 'y' | 'diag';
}

export interface Tonnetz2DTriangle {
  id: string;
  orientation: 'up' | 'down';
  nodeIds: [string, string, string];
  pcs: [number, number, number];
  points: [[number, number], [number, number], [number, number]];
  cx: number;
  cy: number;
  chordLabel: string;
  rootPc: number;
  quality: TriadQuality | 'cluster';
}

export interface Tonnetz2DDualEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  triAId: string;
  triBId: string;
}

export interface Tonnetz2DLattice {
  partition: TonnetzPartition;
  dxInterval: number;
  dyInterval: number;
  diagInterval: number;
  nodes: Tonnetz2DNode[];
  edges: Tonnetz2DEdge[];
  triangles: Tonnetz2DTriangle[];
  dualEdges: Tonnetz2DDualEdge[];
  width: number;
  height: number;
}

/**
 * Detects a readable chord name from any set of 1–4 pitch classes.
 */
export function detectChordFromPitchClasses(
  pcsInput: number[],
  preferFlats = false
): { label: string; rootPc: number; quality: TriadQuality | 'cluster' } {
  const unique = Array.from(new Set(pcsInput.map(mod12))).sort((a, b) => a - b);
  if (unique.length === 0) return { label: '—', rootPc: 0, quality: 'cluster' };
  if (unique.length === 1) return { label: pcToName(unique[0], preferFlats), rootPc: unique[0], quality: 'cluster' };

  if (unique.length === 2) {
    const diff = mod12(unique[1] - unique[0]);
    const ivNames: Record<number, string> = {
      1: '2m',
      2: '2M',
      3: '3m',
      4: '3M',
      5: '4J',
      6: 'Tritono',
      7: '5J',
      8: '6m',
      9: '6M',
      10: '7m',
      11: '7M',
    };
    const root = diff > 6 ? unique[1] : unique[0];
    const other = diff > 6 ? unique[0] : unique[1];
    const compactDiff = mod12(other - root);
    return {
      label: `${pcToName(root, preferFlats)}–${pcToName(other, preferFlats)} (${ivNames[compactDiff] || ''})`,
      rootPc: root,
      quality: 'cluster',
    };
  }

  // Test every pitch class as candidate root for triads & 7ths
  for (const r of unique) {
    const set = new Set(unique.map((p) => mod12(p - r)));
    if (unique.length === 3) {
      if (set.has(0) && set.has(4) && set.has(7)) return { label: pcToName(r, preferFlats), rootPc: r, quality: 'maj' };
      if (set.has(0) && set.has(3) && set.has(7)) return { label: `${pcToName(r, preferFlats)}m`, rootPc: r, quality: 'min' };
      if (set.has(0) && set.has(3) && set.has(6)) return { label: `${pcToName(r, preferFlats)}°`, rootPc: r, quality: 'dim' };
      if (set.has(0) && set.has(4) && set.has(8)) return { label: `${pcToName(r, preferFlats)}+`, rootPc: r, quality: 'aug' };
      if (set.has(0) && set.has(5) && set.has(7)) return { label: `${pcToName(r, preferFlats)}sus4`, rootPc: r, quality: 'cluster' };
      if (set.has(0) && set.has(2) && set.has(7)) return { label: `${pcToName(r, preferFlats)}sus2`, rootPc: r, quality: 'cluster' };
    }
    if (unique.length === 4) {
      if (set.has(0) && set.has(4) && set.has(7) && set.has(10)) return { label: `${pcToName(r, preferFlats)}7`, rootPc: r, quality: 'maj' };
      if (set.has(0) && set.has(4) && set.has(7) && set.has(11)) return { label: `${pcToName(r, preferFlats)}maj7`, rootPc: r, quality: 'maj' };
      if (set.has(0) && set.has(3) && set.has(7) && set.has(10)) return { label: `${pcToName(r, preferFlats)}m7`, rootPc: r, quality: 'min' };
      if (set.has(0) && set.has(3) && set.has(6) && set.has(10)) return { label: `${pcToName(r, preferFlats)}ø7`, rootPc: r, quality: 'dim' };
      if (set.has(0) && set.has(3) && set.has(6) && set.has(9)) return { label: `${pcToName(r, preferFlats)}°7`, rootPc: r, quality: 'dim' };
    }
  }

  return {
    label: unique.map((p) => pcToName(p, preferFlats)).join(' · '),
    rootPc: unique[0],
    quality: 'cluster',
  };
}

/**
 * Generates a clean 2D triangular Tonnetz lattice + Dual hexagonal graph
 * for any of the 12 integer partitions [a, b, c] of 12.
 */
export function buildTonnetz2DLattice(
  partition: TonnetzPartition,
  opts: {
    cols?: number;
    rows?: number;
    spacing?: number;
    originPc?: number;
    preferFlats?: boolean;
    viewBounds?: { minX: number; maxX: number; minY: number; maxY: number };
  } = {}
): Tonnetz2DLattice {
  const [a, b, c] = partition;
  const cols = opts.cols ?? 9;
  const rows = opts.rows ?? 6;
  const spacing = opts.spacing ?? 74;
  const originPc = mod12(opts.originPc ?? 0);
  const preferFlats = opts.preferFlats ?? false;

  // Classic [3,4,5]: dx = (12 - 5) = 7 (P5 horizontal), dy = 4 (M3 up-right), diag = 3 (m3)
  const dxInterval = mod12(12 - c);
  const dyInterval = mod12(b);
  const diagInterval = mod12(a);

  const rowH = spacing * (Math.sqrt(3) / 2);
  const width = cols * spacing;
  const height = rows * rowH;

  const nodeMap = new Map<string, Tonnetz2DNode>();
  const nodes: Tonnetz2DNode[] = [];

  if (opts.viewBounds) {
    // True infinite plane mode centered at (0, 0) for (u=0, v=0)
    const padX = spacing * 1.6;
    const padY = rowH * 1.6;
    const minX = opts.viewBounds.minX - padX;
    const maxX = opts.viewBounds.maxX + padX;
    const minY = opts.viewBounds.minY - padY;
    const maxY = opts.viewBounds.maxY + padY;

    const vMin = Math.floor(-maxY / rowH);
    const vMax = Math.ceil(-minY / rowH);

    for (let v = vMin; v <= vMax; v++) {
      const y = -v * rowH;
      const uMin = Math.floor(minX / spacing - v * 0.5);
      const uMax = Math.ceil(maxX / spacing - v * 0.5);
      for (let u = uMin; u <= uMax; u++) {
        const x = (u + v * 0.5) * spacing;
        const pc = mod12(originPc + u * dxInterval + v * dyInterval);
        const id = `${u},${v}`;
        const node: Tonnetz2DNode = {
          id,
          u,
          v,
          pc,
          name: pcToName(pc, preferFlats),
          x,
          y,
        };
        nodeMap.set(id, node);
        nodes.push(node);
      }
    }
  } else {
    // Default bounded grid mode (backward compatible)
    const uMin = -Math.ceil(rows / 2) - 1;
    const uMax = cols + 2;
    const vMin = -1;
    const vMax = rows + 1;

    for (let v = vMin; v <= vMax; v++) {
      for (let u = uMin; u <= uMax; u++) {
        // Visual coordinates: u goes right, v goes UP-RIGHT (so SVG y decreases as v increases)
        const x = (u + v * 0.5) * spacing;
        const y = height - v * rowH;
        if (x < -spacing * 1.1 || x > width + spacing * 1.1 || y < -rowH * 1.1 || y > height + rowH * 1.1) {
          continue;
        }
        const pc = mod12(originPc + u * dxInterval + v * dyInterval);
        const id = `${u},${v}`;
        const node: Tonnetz2DNode = {
          id,
          u,
          v,
          pc,
          name: pcToName(pc, preferFlats),
          x,
          y,
        };
        nodeMap.set(id, node);
        nodes.push(node);
      }
    }
  }

  const edges: Tonnetz2DEdge[] = [];
  const edgeSeen = new Set<string>();
  const addEdge = (n1: Tonnetz2DNode | undefined, n2: Tonnetz2DNode | undefined, axis: 'x' | 'y' | 'diag') => {
    if (!n1 || !n2) return;
    const key = n1.id < n2.id ? `${n1.id}|${n2.id}` : `${n2.id}|${n1.id}`;
    if (edgeSeen.has(key)) return;
    edgeSeen.add(key);
    edges.push({
      id: key,
      aId: n1.id,
      bId: n2.id,
      pcs: [n1.pc, n2.pc],
      x1: n1.x,
      y1: n1.y,
      x2: n2.x,
      y2: n2.y,
      mx: (n1.x + n2.x) / 2,
      my: (n1.y + n2.y) / 2,
      axis,
    });
  };

  const triangles: Tonnetz2DTriangle[] = [];
  const triMap = new Map<string, Tonnetz2DTriangle>();

  for (const n of nodes) {
    const nRight = nodeMap.get(`${n.u + 1},${n.v}`);
    const nUpRight = nodeMap.get(`${n.u},${n.v + 1}`);
    const nDownRight = nodeMap.get(`${n.u + 1},${n.v - 1}`);

    addEdge(n, nRight, 'x');
    addEdge(n, nUpRight, 'y');
    addEdge(nUpRight, nRight, 'diag');

    // Upward triangle: (u,v), (u+1,v), (u,v+1) -> Major triad for [3,4,5]
    if (nRight && nUpRight) {
      const pcs: [number, number, number] = [n.pc, nRight.pc, nUpRight.pc];
      const detected = detectChordFromPitchClasses(pcs, preferFlats);
      const id = `up:${n.u},${n.v}`;
      const tri: Tonnetz2DTriangle = {
        id,
        orientation: 'up',
        nodeIds: [n.id, nRight.id, nUpRight.id],
        pcs,
        points: [
          [n.x, n.y],
          [nRight.x, nRight.y],
          [nUpRight.x, nUpRight.y],
        ],
        cx: (n.x + nRight.x + nUpRight.x) / 3,
        cy: (n.y + nRight.y + nUpRight.y) / 3,
        chordLabel: detected.label,
        rootPc: detected.rootPc,
        quality: detected.quality,
      };
      triangles.push(tri);
      triMap.set(id, tri);
    }

    // Downward triangle: (u,v), (u+1,v), (u+1,v-1) -> Minor triad for [3,4,5]
    if (nRight && nDownRight) {
      const pcs: [number, number, number] = [n.pc, nRight.pc, nDownRight.pc];
      const detected = detectChordFromPitchClasses(pcs, preferFlats);
      const id = `dn:${n.u},${n.v}`;
      const tri: Tonnetz2DTriangle = {
        id,
        orientation: 'down',
        nodeIds: [n.id, nRight.id, nDownRight.id],
        pcs,
        points: [
          [n.x, n.y],
          [nRight.x, nRight.y],
          [nDownRight.x, nDownRight.y],
        ],
        cx: (n.x + nRight.x + nDownRight.x) / 3,
        cy: (n.y + nRight.y + nDownRight.y) / 3,
        chordLabel: detected.label,
        rootPc: detected.rootPc,
        quality: detected.quality,
      };
      triangles.push(tri);
      triMap.set(id, tri);
    }
  }

  // Dual hexagonal graph: connect centroids of triangles sharing an edge
  const dualEdges: Tonnetz2DDualEdge[] = [];
  for (const tri of triangles) {
    if (tri.orientation !== 'up') continue;
    const [u, v] = tri.id.replace('up:', '').split(',').map(Number);
    const neighborIds = [
      `dn:${u},${v}`, // shares horizontal edge (P)
      `dn:${u},${v + 1}`, // shares up-right edge (L)
      `dn:${u - 1},${v + 1}`, // shares diag edge (R)
    ];
    for (const nbId of neighborIds) {
      const nb = triMap.get(nbId);
      if (nb) {
        dualEdges.push({
          id: `${tri.id}<>${nb.id}`,
          x1: tri.cx,
          y1: tri.cy,
          x2: nb.cx,
          y2: nb.cy,
          triAId: tri.id,
          triBId: nb.id,
        });
      }
    }
  }

  return {
    partition,
    dxInterval,
    dyInterval,
    diagInterval,
    nodes,
    edges,
    triangles,
    dualEdges,
    width,
    height,
  };
}

/* ============================================================================
   NEO-RIEMANNIAN PLR GROUP OPERATIONS & SHORTEST PATH
   ============================================================================ */

export interface TriadSpec {
  rootPc: number;
  quality: 'maj' | 'min';
}

export function applyPLROp(triad: TriadSpec, op: 'P' | 'L' | 'R'): TriadSpec {
  const r = mod12(triad.rootPc);
  if (triad.quality === 'maj') {
    if (op === 'P') return { rootPc: r, quality: 'min' };
    if (op === 'L') return { rootPc: mod12(r + 4), quality: 'min' };
    return { rootPc: mod12(r + 9), quality: 'min' }; // R
  } else {
    if (op === 'P') return { rootPc: r, quality: 'maj' };
    if (op === 'L') return { rootPc: mod12(r + 8), quality: 'maj' };
    return { rootPc: mod12(r + 3), quality: 'maj' }; // R
  }
}

/**
 * Finds the shortest Neo-Riemannian PLR transformation label between two Major/Minor triads
 * (e.g. C -> Am = "R", C -> Cm = "P", C -> Em = "L", C -> Ab = "PL", C -> G = "LR").
 */
export function findShortestPLRPath(from: TriadSpec, to: TriadSpec): string {
  const startKey = `${mod12(from.rootPc)}:${from.quality}`;
  const goalKey = `${mod12(to.rootPc)}:${to.quality}`;
  if (startKey === goalKey) return '=';

  const queue: Array<{ spec: TriadSpec; path: string }> = [{ spec: { rootPc: mod12(from.rootPc), quality: from.quality }, path: '' }];
  const visited = new Set<string>([startKey]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.path.length >= 6) continue;
    for (const op of ['P', 'L', 'R'] as const) {
      const next = applyPLROp(cur.spec, op);
      const nextKey = `${next.rootPc}:${next.quality}`;
      const nextPath = cur.path + op;
      if (nextKey === goalKey) return nextPath;
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        queue.push({ spec: next, path: nextPath });
      }
    }
  }
  return '—';
}

export type HarmonicTensionClass = 'active' | 'relaxed' | 'neutral' | 'tense';

/**
 * Classifies a target triad's local harmonic tension relative to an active reference triad:
 * - active: identical triad
 * - relaxed: 1-step PLR or 2 common tones or diatonic IV/V/ii/vi/iii neighbor (PLR distance <= 2 and >= 1 common tone)
 * - neutral: PLR distance 2–3 with 1 common tone
 * - tense: 0 common tones or tritone / distant chromatic relation
 */
export function classifyTriadTension(active: TriadSpec | null, target: TriadSpec): HarmonicTensionClass {
  if (!active) return 'neutral';
  const aRoot = mod12(active.rootPc);
  const tRoot = mod12(target.rootPc);
  if (aRoot === tRoot && active.quality === target.quality) return 'active';

  const aPcs = new Set(active.quality === 'maj' ? [aRoot, mod12(aRoot + 4), mod12(aRoot + 7)] : [aRoot, mod12(aRoot + 3), mod12(aRoot + 7)]);
  const tPcs = target.quality === 'maj' ? [tRoot, mod12(tRoot + 4), mod12(tRoot + 7)] : [tRoot, mod12(tRoot + 3), mod12(tRoot + 7)];
  const common = tPcs.filter((p) => aPcs.has(p)).length;

  const path = findShortestPLRPath(active, target);
  if (common >= 2 || path.length === 1) return 'relaxed';
  if (common === 1 && path.length <= 2) return 'relaxed';
  if (common === 1) return 'neutral';
  return 'tense';
}

/* ============================================================================
   3. 3D TONNETZ TORUS PARAMETRIC GEOMETRY
   ============================================================================ */

export interface TorusNode3D {
  index: number;
  u: number;
  v: number;
  pc: number;
  name: string;
  position: [number, number, number];
  normal: [number, number, number];
}

export interface TorusEdge3D {
  a: number;
  b: number;
  type: 'fifth' | 'major3' | 'minor3';
}

export interface TorusTriangle3D {
  id: string;
  u: number;
  v: number;
  orientation: 'up' | 'down';
  indices: [number, number, number];
  rootPc: number;
  quality: TriadQuality | 'cluster';
  label: string;
  pcs: [number, number, number];
  center: [number, number, number];
  normal: [number, number, number];
}

export interface TorusDualEdge3D {
  aTriIdx: number;
  bTriIdx: number;
  op: 'P' | 'L' | 'R';
}

export interface TonnetzTorusData {
  partition: TonnetzPartition;
  dxInterval: number;
  dyInterval: number;
  diagInterval: number;
  majorSegs: number;
  minorSegs: number;
  majorRadius: number;
  tubeRadius: number;
  nodes: TorusNode3D[];
  edges: TorusEdge3D[];
  triangles: TorusTriangle3D[];
  dualEdges: TorusDualEdge3D[];
}

/**
 * Generates seamless 3D Tonnetz Torus coordinates for ANY of the 12 Tonnetz partitions [a, b, c]:
 * - u steps around the major donut ring by dx = (12 - c) mod 12 (classic [3,4,5]: +7 st = P5)
 * - v steps around the minor tube cross-section by dy = b mod 12 (classic [3,4,5]: +4 st = M3)
 * - Diagonal (u, v+1) -> (u+1, v) spans diag = a mod 12 (classic [3,4,5]: +3 st = m3)
 * Automatically enforces seamless pitch closure and builds the exact 3D hexagonal Dual graph.
 */
export function buildTonnetzTorusData(opts: {
  partition?: TonnetzPartition;
  majorSegs?: number;
  minorSegs?: number;
  majorRadius?: number;
  tubeRadius?: number;
  preferFlats?: boolean;
} = {}): TonnetzTorusData {
  const partition: TonnetzPartition = opts.partition ?? [3, 4, 5];
  const [a, b, c] = partition;
  const dxInterval = mod12(12 - c);
  const dyInterval = mod12(b);
  const diagInterval = mod12(a);
  const originPc = a === 4 && b === 4 && c === 4 ? 5 : 0;

  const majorSegs = opts.majorSegs ?? 12;
  const reqMinor = opts.minorSegs ?? 12;
  // Ensure strict pitch-class closure around minor tube (no seam discontinuity)
  const minorSegs = (reqMinor * dyInterval) % 12 === 0 ? reqMinor : 12;
  const majorRadius = opts.majorRadius ?? 2.65;
  const tubeRadius = opts.tubeRadius ?? 1.2;
  const preferFlats = opts.preferFlats ?? false;

  const nodes: TorusNode3D[] = [];
  const nodeIndex = (u: number, v: number) =>
    (((u % majorSegs) + majorSegs) % majorSegs) * minorSegs + (((v % minorSegs) + minorSegs) % minorSegs);

  for (let u = 0; u < majorSegs; u++) {
    const theta = (u / majorSegs) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    for (let v = 0; v < minorSegs; v++) {
      const phi = (v / minorSegs) * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const radial = majorRadius + tubeRadius * cosP;
      const x = radial * cosT;
      const y = tubeRadius * sinP;
      const z = radial * sinT;

      const nx = cosP * cosT;
      const ny = sinP;
      const nz = cosP * sinT;

      const pc = mod12(originPc + u * dxInterval + v * dyInterval);
      nodes.push({
        index: nodeIndex(u, v),
        u,
        v,
        pc,
        name: pcToName(pc, preferFlats),
        position: [x, y, z],
        normal: [nx, ny, nz],
      });
    }
  }

  const edges: TorusEdge3D[] = [];
  const triangles: TorusTriangle3D[] = [];
  const upTriIdx = (u: number, v: number) =>
    ((((u % majorSegs) + majorSegs) % majorSegs) * minorSegs + (((v % minorSegs) + minorSegs) % minorSegs)) * 2;
  const dnTriIdx = (u: number, v: number) => upTriIdx(u, v) + 1;

  for (let u = 0; u < majorSegs; u++) {
    for (let v = 0; v < minorSegs; v++) {
      const i00 = nodeIndex(u, v);
      const i10 = nodeIndex(u + 1, v);
      const i01 = nodeIndex(u, v + 1);
      const i11 = nodeIndex(u + 1, v + 1);

      edges.push({ a: i00, b: i10, type: 'fifth' });
      edges.push({ a: i00, b: i01, type: 'major3' });
      edges.push({ a: i01, b: i10, type: 'minor3' });

      const n00 = nodes[i00];
      const n10 = nodes[i10];
      const n01 = nodes[i01];
      const n11 = nodes[i11];

      // Up triangle: (u,v), (u,v+1), (u+1,v) — Major triad on classic [3,4,5]
      const upPcs: [number, number, number] = [n00.pc, n01.pc, n10.pc];
      const upDet = detectChordFromPitchClasses(upPcs, preferFlats);
      const upCenter: [number, number, number] = [
        (n00.position[0] + n10.position[0] + n01.position[0]) / 3,
        (n00.position[1] + n10.position[1] + n01.position[1]) / 3,
        (n00.position[2] + n10.position[2] + n01.position[2]) / 3,
      ];
      const upNormRaw: [number, number, number] = [
        n00.normal[0] + n10.normal[0] + n01.normal[0],
        n00.normal[1] + n10.normal[1] + n01.normal[1],
        n00.normal[2] + n10.normal[2] + n01.normal[2],
      ];
      const upLen = Math.hypot(upNormRaw[0], upNormRaw[1], upNormRaw[2]) || 1;
      triangles.push({
        id: `up:${u}:${v}`,
        u,
        v,
        orientation: 'up',
        indices: [i00, i01, i10],
        rootPc: upDet.rootPc,
        quality: upDet.quality,
        label: upDet.label,
        pcs: upPcs,
        center: upCenter,
        normal: [upNormRaw[0] / upLen, upNormRaw[1] / upLen, upNormRaw[2] / upLen],
      });

      // Down triangle: (u,v+1), (u+1,v), (u+1,v+1) — Minor triad on classic [3,4,5]
      const dnPcs: [number, number, number] = [n01.pc, n10.pc, n11.pc];
      const dnDet = detectChordFromPitchClasses(dnPcs, preferFlats);
      const dnCenter: [number, number, number] = [
        (n01.position[0] + n10.position[0] + n11.position[0]) / 3,
        (n01.position[1] + n10.position[1] + n11.position[1]) / 3,
        (n01.position[2] + n10.position[2] + n11.position[2]) / 3,
      ];
      const dnNormRaw: [number, number, number] = [
        n01.normal[0] + n10.normal[0] + n11.normal[0],
        n01.normal[1] + n10.normal[1] + n11.normal[1],
        n01.normal[2] + n10.normal[2] + n11.normal[2],
      ];
      const dnLen = Math.hypot(dnNormRaw[0], dnNormRaw[1], dnNormRaw[2]) || 1;
      triangles.push({
        id: `dn:${u}:${v}`,
        u,
        v,
        orientation: 'down',
        indices: [i01, i11, i10],
        rootPc: dnDet.rootPc,
        quality: dnDet.quality,
        label: dnDet.label,
        pcs: dnPcs,
        center: dnCenter,
        normal: [dnNormRaw[0] / dnLen, dnNormRaw[1] / dnLen, dnNormRaw[2] / dnLen],
      });
    }
  }

  // Exact 3D Dual hexagonal graph wrapping seamlessly around the torus
  const dualEdges: TorusDualEdge3D[] = [];
  for (let u = 0; u < majorSegs; u++) {
    for (let v = 0; v < minorSegs; v++) {
      const aIdx = upTriIdx(u, v);
      // 1. Shares x-axis edge (u,v)-(u+1,v) -> P in [3,4,5]
      dualEdges.push({ aTriIdx: aIdx, bTriIdx: dnTriIdx(u, v - 1), op: 'P' });
      // 2. Shares diag edge (u,v+1)-(u+1,v) -> L in [3,4,5]
      dualEdges.push({ aTriIdx: aIdx, bTriIdx: dnTriIdx(u, v), op: 'L' });
      // 3. Shares y-axis edge (u,v)-(u,v+1) -> R in [3,4,5]
      dualEdges.push({ aTriIdx: aIdx, bTriIdx: dnTriIdx(u - 1, v), op: 'R' });
    }
  }

  return {
    partition,
    dxInterval,
    dyInterval,
    diagInterval,
    majorSegs,
    minorSegs,
    majorRadius,
    tubeRadius,
    nodes,
    edges,
    triangles,
    dualEdges,
  };
}

export interface TorusTracePathResult {
  curvePoints: [number, number, number][];
  anchorPoints: [number, number, number][];
}

/**
 * Extracts parametric (u, v) centroid coordinates from a TorusTriangle3D id ("up:u:v" | "dn:u:v" | "maj:u:v" | "min:u:v").
 */
export function parseTorusTriangleUv(id: string): [number, number] | null {
  const parts = id.split(':');
  if (parts.length !== 3) return null;
  const kind = parts[0];
  const u = Number(parts[1]);
  const v = Number(parts[2]);
  if (!Number.isFinite(u) || !Number.isFinite(v)) return null;
  if (kind === 'up' || kind === 'maj') return [u + 1 / 3, v + 1 / 3];
  if (kind === 'dn' || kind === 'min') return [u + 2 / 3, v + 2 / 3];
  return null;
}

/**
 * Evaluates a 3D point on the outer shell of the Tonnetz torus at parametric (u, v).
 */
export function evaluateTorusSurfacePoint(
  u: number,
  v: number,
  majorSegs: number,
  minorSegs: number,
  majorRadius: number,
  tubeRadiusWithOffset: number
): [number, number, number] {
  const theta = (u / majorSegs) * Math.PI * 2;
  const phi = (v / minorSegs) * Math.PI * 2;
  const radial = majorRadius + tubeRadiusWithOffset * Math.cos(phi);
  return [
    radial * Math.cos(theta),
    tubeRadiusWithOffset * Math.sin(phi),
    radial * Math.sin(theta),
  ];
}

function shortestPeriodicDelta(from: number, to: number, period: number): number {
  let d = (to - from) % period;
  if (d > period / 2) d -= period;
  if (d < -period / 2) d += period;
  return d;
}

/**
 * Checks whether a triangle's 3 pitch classes match a target set of pitch classes.
 */
export function triangleMatchesPitchClasses(triPcs: readonly number[], targetPcs: readonly number[]): boolean {
  const aSet = new Set(triPcs.map(mod12));
  const bSet = new Set(targetPcs.map(mod12));
  if (aSet.size !== bSet.size) return false;
  for (const p of aSet) {
    if (!bSet.has(p)) return false;
  }
  return true;
}

/**
 * Computes a Trace path strictly hugging the OUTER surface of the Tonnetz torus.
 * Picks the closest periodic copy in wrapped (u, v) space and subdivides along the
 * parametric torus surface so the rendered tube never cuts through the torus body.
 */
export function sampleTorusSurfaceTracePath(
  torusData: TonnetzTorusData,
  chords: Array<{ rootPc: number; quality: 'maj' | 'min' | 'dim' | 'aug'; pitchClasses?: number[] }>,
  opts: { surfaceOffset?: number; samplesPerSegment?: number } = {}
): TorusTracePathResult {
  const surfaceOffset = opts.surfaceOffset ?? 0.14;
  const samplesPerSegment = Math.max(4, opts.samplesPerSegment ?? 18);
  const { majorSegs, minorSegs, majorRadius, tubeRadius, triangles } = torusData;
  const rOut = tubeRadius + surfaceOffset;

  const chosenUvs: [number, number][] = [];
  const anchorPoints: [number, number, number][] = [];

  for (const ch of chords) {
    const targetPc = mod12(ch.rootPc);
    let matches = triangles.filter((t) => t.rootPc === targetPc && t.quality === ch.quality);
    if (!matches.length && ch.pitchClasses && ch.pitchClasses.length >= 3) {
      matches = triangles.filter((t) => triangleMatchesPitchClasses(t.pcs, ch.pitchClasses!));
    }
    if (!matches.length) continue;

    let bestUv: [number, number] | null = null;
    if (chosenUvs.length === 0) {
      // Choose a pleasant front-top starting triangle facing the default camera
      let bestScore = -Infinity;
      for (const cand of matches) {
        const uv = parseTorusTriangleUv(cand.id);
        if (!uv) continue;
        const pt = evaluateTorusSurfacePoint(uv[0], uv[1], majorSegs, minorSegs, majorRadius, rOut);
        const score = pt[1] * 1.1 + pt[2] * 0.9;
        if (score > bestScore) {
          bestScore = score;
          bestUv = uv;
        }
      }
    } else {
      const prev = chosenUvs[chosenUvs.length - 1];
      let bestDist = Infinity;
      for (const cand of matches) {
        const uv = parseTorusTriangleUv(cand.id);
        if (!uv) continue;
        const du = shortestPeriodicDelta(prev[0], uv[0], majorSegs);
        const dv = shortestPeriodicDelta(prev[1], uv[1], minorSegs);
        const d = Math.hypot(du, dv);
        if (d < bestDist) {
          bestDist = d;
          bestUv = uv;
        }
      }
    }

    if (!bestUv) continue;
    chosenUvs.push(bestUv);
    anchorPoints.push(evaluateTorusSurfacePoint(bestUv[0], bestUv[1], majorSegs, minorSegs, majorRadius, rOut));
  }

  const curvePoints: [number, number, number][] = [];
  if (chosenUvs.length >= 2) {
    for (let i = 0; i < chosenUvs.length - 1; i++) {
      const [u0, v0] = chosenUvs[i];
      const [u1, v1] = chosenUvs[i + 1];
      const du = shortestPeriodicDelta(u0, u1, majorSegs);
      const dv = shortestPeriodicDelta(v0, v1, minorSegs);
      const startStep = i === 0 ? 0 : 1;
      for (let s = startStep; s <= samplesPerSegment; s++) {
        const t = s / samplesPerSegment;
        const u = u0 + du * t;
        const v = v0 + dv * t;
        curvePoints.push(evaluateTorusSurfacePoint(u, v, majorSegs, minorSegs, majorRadius, rOut));
      }
    }
  } else if (anchorPoints.length === 1) {
    curvePoints.push(anchorPoints[0]);
  }

  return { curvePoints, anchorPoints };
}

/* ============================================================================
   4. ELAINE CHEW'S SPIRAL ARRAY MODEL + GENERALIZED 12-PARTITION & DUAL SPIRAL
   ============================================================================ */

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface SpiralArrayParams {
  r: number; // Cylinder radius
  h: number; // Vertical height gain per step (Chew calibrated: h / r = sqrt(2/15))
  w: [number, number, number]; // Major / Up triad weights [w1, w2, w3]
  u: [number, number, number]; // Minor / Down triad weights [u1, u2, u3]
  omega: [number, number, number]; // Major key weights [ω1, ω2, ω3]
  nu: [number, number, number]; // Minor key weights [ν1, ν2, ν3]
  alpha: number; // Dominant V vs v weight in minor key
  beta: number; // Subdominant iv vs IV weight in minor key
}

/**
 * Calibrated parameters from Chew (2000, 2002):
 * - h / r slightly above sqrt(2/15) ≈ 0.36515 so ||P5|| < ||M3|| holds strictly
 * - w = u = ω = ν = [0.536, 0.274, 0.19] (Chew convex weights: P(k) closest to T_M(k))
 * - α = 1.0 (harmonic dominant V), β = 0.75 (subdominant iv/IV blend)
 */
export const SPIRAL_DEFAULTS: SpiralArrayParams = {
  r: 1.45,
  h: 0.54,
  w: [0.536, 0.274, 0.19],
  u: [0.536, 0.274, 0.19],
  omega: [0.536, 0.274, 0.19],
  nu: [0.536, 0.274, 0.19],
  alpha: 1.0,
  beta: 0.75,
};

/**
 * Canonical fifth index closest to 0 for each pitch class 0..11 (fewest sharps/flats).
 */
export const PC_TO_CANONICAL_K: readonly number[] = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];

/**
 * Exact enharmonic spelling along the line of fifths (k = 0 -> C, +1 -> G, -1 -> F, -2 -> Bb, +10 -> A#).
 */
export function fifthIndexToNoteName(k: number): string {
  const letters = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  const shifted = k + 1; // F=0, C=1, G=2, D=3, A=4, E=5, B=6
  const letterIdx = ((shifted % 7) + 7) % 7;
  const accidentalStep = Math.floor(shifted / 7);
  const letter = letters[letterIdx];
  if (accidentalStep === 0) return letter;
  if (accidentalStep === 1) return `${letter}#`;
  if (accidentalStep === 2) return `${letter}x`;
  if (accidentalStep === -1) return `${letter}b`;
  if (accidentalStep === -2) return `${letter}bb`;
  return accidentalStep > 0 ? `${letter}${'#'.repeat(accidentalStep)}` : `${letter}${'b'.repeat(-accidentalStep)}`;
}

export function fifthIndexToPc(k: number): number {
  return mod12(k * 7);
}

/**
 * Maps a written note name (e.g. "Bb", "A#", "F#", "Gb", "C") to its canonical fifth index k.
 */
export function noteNameToFifthIndex(name: string): number {
  const clean = name.trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const m = /^([A-Ga-g])(bb|b|##|x|#)?/.exec(clean);
  if (!m) return 0;
  const baseMap: Record<string, number> = { F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5 };
  let k = baseMap[m[1].toUpperCase()] ?? 0;
  const acc = m[2] || '';
  if (acc === '#') k += 7;
  else if (acc === '##' || acc === 'x') k += 14;
  else if (acc === 'b') k -= 7;
  else if (acc === 'bb') k -= 14;
  return k;
}

function addWeighted(points: Array<{ p: Vec3Tuple; weight: number }>): Vec3Tuple {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const item of points) {
    x += item.p.x * item.weight;
    y += item.p.y * item.weight;
    z += item.p.z * item.weight;
  }
  return { x, y, z };
}

/** Pitch class helix P(k) = [r·sin(k·π/2), k·h, r·cos(k·π/2)] (Y-up for Three.js). */
export function spiralPitchPoint(
  k: number,
  params: SpiralArrayParams = SPIRAL_DEFAULTS,
  turnsPerRev = 4
): Vec3Tuple {
  const angle = (k * Math.PI * 2) / turnsPerRev;
  return {
    x: params.r * Math.sin(angle),
    y: k * params.h,
    z: params.r * Math.cos(angle),
  };
}

/** Major triad helix C_M(k) = w1·P(k) + w2·P(k+1) + w3·P(k+4). */
export function spiralMajorChordPoint(k: number, params: SpiralArrayParams = SPIRAL_DEFAULTS): Vec3Tuple {
  return addWeighted([
    { p: spiralPitchPoint(k, params), weight: params.w[0] },
    { p: spiralPitchPoint(k + 1, params), weight: params.w[1] },
    { p: spiralPitchPoint(k + 4, params), weight: params.w[2] },
  ]);
}

/** Minor triad helix C_m(k) = u1·P(k) + u2·P(k+1) + u3·P(k-3). */
export function spiralMinorChordPoint(k: number, params: SpiralArrayParams = SPIRAL_DEFAULTS): Vec3Tuple {
  return addWeighted([
    { p: spiralPitchPoint(k, params), weight: params.u[0] },
    { p: spiralPitchPoint(k + 1, params), weight: params.u[1] },
    { p: spiralPitchPoint(k - 3, params), weight: params.u[2] },
  ]);
}

/** Major key helix T_M(k) = ω1·C_M(k) + ω2·C_M(k+1) + ω3·C_M(k-1). */
export function spiralMajorKeyPoint(k: number, params: SpiralArrayParams = SPIRAL_DEFAULTS): Vec3Tuple {
  return addWeighted([
    { p: spiralMajorChordPoint(k, params), weight: params.omega[0] },
    { p: spiralMajorChordPoint(k + 1, params), weight: params.omega[1] },
    { p: spiralMajorChordPoint(k - 1, params), weight: params.omega[2] },
  ]);
}

/** Minor key helix T_m(k) = ν1·C_m(k) + ν2·(α·C_M(k+1) + (1-α)·C_m(k+1)) + ν3·(β·C_m(k-1) + (1-β)·C_M(k-1)). */
export function spiralMinorKeyPoint(k: number, params: SpiralArrayParams = SPIRAL_DEFAULTS): Vec3Tuple {
  const dom = addWeighted([
    { p: spiralMajorChordPoint(k + 1, params), weight: params.alpha },
    { p: spiralMinorChordPoint(k + 1, params), weight: 1 - params.alpha },
  ]);
  const sub = addWeighted([
    { p: spiralMinorChordPoint(k - 1, params), weight: params.beta },
    { p: spiralMajorChordPoint(k - 1, params), weight: 1 - params.beta },
  ]);
  return addWeighted([
    { p: spiralMinorChordPoint(k, params), weight: params.nu[0] },
    { p: dom, weight: params.nu[1] },
    { p: sub, weight: params.nu[2] },
  ]);
}

/**
 * Computes Center of Effect (ce) for a weighted set of pitch-class spiral indices.
 */
export function computeCenterOfEffect(
  entries: Array<{ k: number; weight?: number }>,
  params: SpiralArrayParams = SPIRAL_DEFAULTS,
  turnsPerRev = 4
): Vec3Tuple {
  if (!entries.length) return { x: 0, y: 0, z: 0 };
  let totalW = 0;
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const e of entries) {
    const w = e.weight ?? 1;
    const p = spiralPitchPoint(e.k, params, turnsPerRev);
    sx += p.x * w;
    sy += p.y * w;
    sz += p.z * w;
    totalW += w;
  }
  if (totalW <= 0) return { x: 0, y: 0, z: 0 };
  return { x: sx / totalW, y: sy / totalW, z: sz / totalW };
}

export function dist3(a: Vec3Tuple, b: Vec3Tuple): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/**
 * Chew & Chen (2003) real-time Pitch Spelling using the Spiral Array:
 * evaluates the triplet I = {index0 - 12, index0, index0 + 12} and picks the
 * enharmonic spelling whose spiral coordinate P(k) is closest to the current CE.
 */
export function spellPitchFromCE(
  pc: number,
  ce: Vec3Tuple,
  params: SpiralArrayParams = SPIRAL_DEFAULTS
): { k: number; name: string; distance: number } {
  const index0 = PC_TO_CANONICAL_K[mod12(pc)];
  const candidates = [index0 - 12, index0, index0 + 12];
  let bestK = index0;
  let bestDist = Infinity;
  for (const candK of candidates) {
    const d = dist3(spiralPitchPoint(candK, params), ce);
    if (d < bestDist) {
      bestDist = d;
      bestK = candK;
    }
  }
  return { k: bestK, name: fifthIndexToNoteName(bestK), distance: bestDist };
}

export interface SpiralKeyCandidate {
  k: number;
  mode: 'major' | 'minor';
  label: string;
  point: Vec3Tuple;
  distance: number;
}

/**
 * Center of Effect Generator (CEG) key-finding algorithm:
 * ranks Major and Minor key representations in the Spiral Array by Euclidean distance to `ce`.
 */
export function findNearestKeysInSpiral(
  ce: Vec3Tuple,
  params: SpiralArrayParams = SPIRAL_DEFAULTS,
  kMin = -6,
  kMax = 6
): SpiralKeyCandidate[] {
  const list: SpiralKeyCandidate[] = [];
  for (let k = kMin; k <= kMax; k++) {
    const name = fifthIndexToNoteName(k);
    const majPt = spiralMajorKeyPoint(k, params);
    list.push({
      k,
      mode: 'major',
      label: `${name} Mayor`,
      point: majPt,
      distance: dist3(ce, majPt),
    });
    const minPt = spiralMinorKeyPoint(k, params);
    list.push({
      k,
      mode: 'minor',
      label: `${name} menor`,
      point: minPt,
      distance: dist3(ce, minPt),
    });
  }
  return list.sort((a, b) => a.distance - b.distance);
}

/**
 * Returns the 3 pitch-class fifth indices for a triad in the classic [3,4,5] Spiral Array:
 * Major: [k, k+1 (5th), k+4 (M3)]
 * Minor: [k, k+1 (5th), k-3 (m3)]
 * Dim:   [k, k-6 (b5), k-3 (m3)]
 * Aug:   [k, k+8 (#5), k+4 (M3)]
 */
export function chordToSpiralPitchIndices(chord: ParsedChord): number[] {
  const k = chord.fifthIndex;
  if (chord.quality === 'maj') return [k, k + 1, k + 4];
  if (chord.quality === 'min') return [k, k + 1, k - 3];
  if (chord.quality === 'dim') return [k, k - 3, k - 6];
  return [k, k + 4, k + 8];
}

/* ============================================================================
   GENERALIZED 12-PARTITION SPIRAL ARRAY + DUAL GRAPH + CHEW KEY-REGION GEOMETRY
   ============================================================================ */

export interface PartitionSpiralSpec {
  partition: TonnetzPartition;
  helixStep: number; // Pitch-class step along outer helix P(k) -> P(k+1)
  upOffset: number; // Up-triangle third vertex offset: [k, k+1, k+upOffset]
  downOffset: number; // Down-triangle third vertex offset: [k, k+1, k+downOffset], always === 1 - upOffset
  turnsPerRev: number; // Steps per full 360° cylinder turn (4 for classic Chew)
  originPc: number;
  isClassicChew: boolean;
  axisLabel: string;
}

/**
 * Maps every one of the 12 Tonnetz partitions [a, b, c] to an exact cylindrical Spiral Array
 * rolling where Up-triangle [k, k+1, k+upOffset] and Down-triangle [k, k+1, k+downOffset]
 * realize the EXACT interval partition [a, b, c] and satisfy downOffset === 1 - upOffset
 * (guaranteeing exact degree-3 hexagonal Dual adjacency along the spiral).
 */
export function getPartitionSpiralMapping(partition: TonnetzPartition): PartitionSpiralSpec {
  const key = `${partition[0]},${partition[1]},${partition[2]}`;
  switch (key) {
    case '3,4,5':
      return {
        partition,
        helixStep: 7,
        upOffset: 4,
        downOffset: -3,
        turnsPerRev: 4,
        originPc: 0,
        isClassicChew: true,
        axisLabel: '5.ª J (+7 st)',
      };
    case '1,1,10':
      return { partition, helixStep: 1, upOffset: 2, downOffset: -1, turnsPerRev: 4, originPc: 0, isClassicChew: false, axisLabel: '2.ª m (+1 st)' };
    case '1,2,9':
      return { partition, helixStep: 1, upOffset: 3, downOffset: -2, turnsPerRev: 3, originPc: 0, isClassicChew: false, axisLabel: '2.ª m (+1 st)' };
    case '1,3,8':
      return { partition, helixStep: 1, upOffset: 4, downOffset: -3, turnsPerRev: 4, originPc: 0, isClassicChew: false, axisLabel: '2.ª m (+1 st)' };
    case '1,4,7':
      return { partition, helixStep: 1, upOffset: 5, downOffset: -4, turnsPerRev: 5, originPc: 0, isClassicChew: false, axisLabel: '2.ª m (+1 st)' };
    case '1,5,6':
      return { partition, helixStep: 5, upOffset: 6, downOffset: -5, turnsPerRev: 6, originPc: 0, isClassicChew: false, axisLabel: '4.ª J (+5 st)' };
    case '2,2,8':
      return { partition, helixStep: 2, upOffset: 2, downOffset: -1, turnsPerRev: 4, originPc: 0, isClassicChew: false, axisLabel: '2.ª M (+2 st)' };
    case '2,3,7':
      return { partition, helixStep: 5, upOffset: 3, downOffset: -2, turnsPerRev: 3, originPc: 0, isClassicChew: false, axisLabel: '4.ª J (+5 st)' };
    case '2,4,6':
      return { partition, helixStep: 2, upOffset: 3, downOffset: -2, turnsPerRev: 3, originPc: 0, isClassicChew: false, axisLabel: '2.ª M (+2 st)' };
    case '2,5,5':
      return { partition, helixStep: 5, upOffset: 2, downOffset: -1, turnsPerRev: 4, originPc: 0, isClassicChew: false, axisLabel: '4.ª J (+5 st)' };
    case '3,3,6':
      return { partition, helixStep: 3, upOffset: 2, downOffset: -1, turnsPerRev: 4, originPc: 0, isClassicChew: false, axisLabel: '3.ª m (+3 st)' };
    case '4,4,4':
      return { partition, helixStep: 4, upOffset: 2, downOffset: -1, turnsPerRev: 4, originPc: 5, isClassicChew: false, axisLabel: '3.ª M (+4 st)' };
    default:
      return {
        partition: [3, 4, 5],
        helixStep: 7,
        upOffset: 4,
        downOffset: -3,
        turnsPerRev: 4,
        originPc: 0,
        isClassicChew: true,
        axisLabel: '5.ª J (+7 st)',
      };
  }
}

export interface SpiralPitchNode {
  k: number;
  pc: number;
  name: string;
  point: Vec3Tuple;
}

export interface SpiralChordNode {
  id: string;
  k: number;
  orientation: 'up' | 'down';
  kIndices: [number, number, number];
  pcs: [number, number, number];
  rootPc: number;
  quality: TriadQuality | 'cluster';
  label: string;
  point: Vec3Tuple;
}

export interface SpiralDualEdge {
  upId: string;
  dnId: string;
  from: Vec3Tuple;
  to: Vec3Tuple;
  op: 'P' | 'L' | 'R';
}

export interface GeneralizedSpiralData {
  spec: PartitionSpiralSpec;
  kMin: number;
  kMax: number;
  pitchNodes: SpiralPitchNode[];
  upChords: SpiralChordNode[];
  downChords: SpiralChordNode[];
  dualEdges: SpiralDualEdge[];
}

export function spiralGeneralizedChordPoint(
  k: number,
  orientation: 'up' | 'down',
  spec: PartitionSpiralSpec,
  params: SpiralArrayParams
): Vec3Tuple {
  const weights = orientation === 'up' ? params.w : params.u;
  const thirdOffset = orientation === 'up' ? spec.upOffset : spec.downOffset;
  return addWeighted([
    { p: spiralPitchPoint(k, params, spec.turnsPerRev), weight: weights[0] },
    { p: spiralPitchPoint(k + 1, params, spec.turnsPerRev), weight: weights[1] },
    { p: spiralPitchPoint(k + thirdOffset, params, spec.turnsPerRev), weight: weights[2] },
  ]);
}

/**
 * Builds complete 3D nodes, Up/Down chord centroids, and 3D Dual adjacency edges
 * for ANY of the 12 Tonnetz partitions rolled onto the Spiral Array cylinder.
 */
export function buildGeneralizedSpiralData(
  partition: TonnetzPartition,
  params: SpiralArrayParams = SPIRAL_DEFAULTS,
  kRange = 6
): GeneralizedSpiralData {
  const spec = getPartitionSpiralMapping(partition);
  const kMin = -kRange;
  const kMax = kRange;

  const pitchNodes: SpiralPitchNode[] = [];
  const pitchByK = new Map<number, SpiralPitchNode>();
  for (let k = kMin; k <= kMax; k++) {
    const pc = mod12(spec.originPc + k * spec.helixStep);
    const name = spec.isClassicChew ? fifthIndexToNoteName(k) : pcToName(pc, false);
    const node: SpiralPitchNode = {
      k,
      pc,
      name,
      point: spiralPitchPoint(k, params, spec.turnsPerRev),
    };
    pitchNodes.push(node);
    pitchByK.set(k, node);
  }

  const upChords: SpiralChordNode[] = [];
  const downChords: SpiralChordNode[] = [];
  const upMap = new Map<number, SpiralChordNode>();
  const dnMap = new Map<number, SpiralChordNode>();

  for (let k = kMin; k <= kMax; k++) {
    // Up chord [k, k+1, k+upOffset]
    const kU1 = k + 1;
    const kU2 = k + spec.upOffset;
    if (kU1 <= kMax && kU2 <= kMax && kU2 >= kMin) {
      const n0 = pitchByK.get(k)!;
      const n1 = pitchByK.get(kU1)!;
      const n2 = pitchByK.get(kU2)!;
      const pcs: [number, number, number] = [n0.pc, n1.pc, n2.pc];
      const det = detectChordFromPitchClasses(pcs, false);
      const label = spec.isClassicChew ? fifthIndexToNoteName(k) : det.label;
      const ch: SpiralChordNode = {
        id: `up:${k}`,
        k,
        orientation: 'up',
        kIndices: [k, kU1, kU2],
        pcs,
        rootPc: spec.isClassicChew ? n0.pc : det.rootPc,
        quality: spec.isClassicChew ? 'maj' : det.quality,
        label,
        point: spiralGeneralizedChordPoint(k, 'up', spec, params),
      };
      upChords.push(ch);
      upMap.set(k, ch);
    }

    // Down chord [k, k+1, k+downOffset]
    const kD1 = k + 1;
    const kD2 = k + spec.downOffset;
    if (kD1 <= kMax && kD2 >= kMin && kD2 <= kMax) {
      const n0 = pitchByK.get(k)!;
      const n1 = pitchByK.get(kD1)!;
      const n2 = pitchByK.get(kD2)!;
      const pcs: [number, number, number] = [n0.pc, n1.pc, n2.pc];
      const det = detectChordFromPitchClasses(pcs, false);
      const label = spec.isClassicChew ? `${fifthIndexToNoteName(k)}m` : det.label;
      const ch: SpiralChordNode = {
        id: `dn:${k}`,
        k,
        orientation: 'down',
        kIndices: [k, kD1, kD2],
        pcs,
        rootPc: spec.isClassicChew ? n0.pc : det.rootPc,
        quality: spec.isClassicChew ? 'min' : det.quality,
        label,
        point: spiralGeneralizedChordPoint(k, 'down', spec, params),
      };
      downChords.push(ch);
      dnMap.set(k, ch);
    }
  }

  // Exact Dual edges: U(k) = {k, k+1, k+upOffset} shares 2 vertices with:
  //   D(k) [shares {k, k+1} -> P]
  //   D(k + upOffset) [shares {k+1, k+upOffset} -> L]
  //   D(k + upOffset - 1) [shares {k, k+upOffset} -> R, distinct whenever upOffset >= 3]
  const dualEdges: SpiralDualEdge[] = [];
  for (const up of upChords) {
    const links: Array<{ dnK: number; op: 'P' | 'L' | 'R' }> = [
      { dnK: up.k, op: 'P' },
      { dnK: up.k + spec.upOffset, op: 'L' },
    ];
    if (spec.upOffset >= 3) {
      links.push({ dnK: up.k + spec.upOffset - 1, op: 'R' });
    }
    for (const link of links) {
      const dn = dnMap.get(link.dnK);
      if (dn) {
        dualEdges.push({
          upId: up.id,
          dnId: dn.id,
          from: up.point,
          to: dn.point,
          op: link.op,
        });
      }
    }
  }

  return {
    spec,
    kMin,
    kMax,
    pitchNodes,
    upChords,
    downChords,
    dualEdges,
  };
}

export interface ChewKeyRegionGeometry {
  keyK: number;
  mode: 'major' | 'minor';
  keyPoint: Vec3Tuple;
  innerKeyTriangle: [Vec3Tuple, Vec3Tuple, Vec3Tuple];
  chordTriangles: Array<{
    roman: string;
    vertices: [Vec3Tuple, Vec3Tuple, Vec3Tuple];
    centroid: Vec3Tuple;
    quality: 'maj' | 'min';
  }>;
}

/**
 * Constructs Elaine Chew's nested Key Region geometry (Figs. 2 & 3):
 * - Major key T_M(k): I, V, IV outer triangles + inner Key Triangle [C_M(k), C_M(k+1), C_M(k-1)] enclosing T_M(k).
 * - Minor key T_m(k): i, V/v, iv/IV outer triangles + inner Key Triangle [C_m(k), dom(k+1), sub(k-1)] enclosing T_m(k).
 */
export function buildChewKeyRegionGeometry(
  keyK: number,
  mode: 'major' | 'minor',
  params: SpiralArrayParams = SPIRAL_DEFAULTS
): ChewKeyRegionGeometry {
  const P = (idx: number) => spiralPitchPoint(idx, params, 4);

  if (mode === 'major') {
    const cI = spiralMajorChordPoint(keyK, params);
    const cV = spiralMajorChordPoint(keyK + 1, params);
    const cIV = spiralMajorChordPoint(keyK - 1, params);
    return {
      keyK,
      mode: 'major',
      keyPoint: spiralMajorKeyPoint(keyK, params),
      innerKeyTriangle: [cI, cV, cIV],
      chordTriangles: [
        { roman: 'I', vertices: [P(keyK), P(keyK + 1), P(keyK + 4)], centroid: cI, quality: 'maj' },
        { roman: 'V', vertices: [P(keyK + 1), P(keyK + 2), P(keyK + 5)], centroid: cV, quality: 'maj' },
        { roman: 'IV', vertices: [P(keyK - 1), P(keyK), P(keyK + 3)], centroid: cIV, quality: 'maj' },
      ],
    };
  }

  const cI = spiralMinorChordPoint(keyK, params);
  const cV = spiralMajorChordPoint(keyK + 1, params);
  const cv = spiralMinorChordPoint(keyK + 1, params);
  const civ = spiralMinorChordPoint(keyK - 1, params);
  const cIV = spiralMajorChordPoint(keyK - 1, params);
  const domBlend = addWeighted([
    { p: cV, weight: params.alpha },
    { p: cv, weight: 1 - params.alpha },
  ]);
  const subBlend = addWeighted([
    { p: civ, weight: params.beta },
    { p: cIV, weight: 1 - params.beta },
  ]);

  return {
    keyK,
    mode: 'minor',
    keyPoint: spiralMinorKeyPoint(keyK, params),
    innerKeyTriangle: [cI, domBlend, subBlend],
    chordTriangles: [
      { roman: 'i', vertices: [P(keyK), P(keyK + 1), P(keyK - 3)], centroid: cI, quality: 'min' },
      { roman: 'V', vertices: [P(keyK + 1), P(keyK + 2), P(keyK + 5)], centroid: cV, quality: 'maj' },
      { roman: 'iv', vertices: [P(keyK - 1), P(keyK), P(keyK - 4)], centroid: civ, quality: 'min' },
    ],
  };
}

/* ============================================================================
   5. CHORD PROGRESSION PARSER, PRESETS & SMOOTH VOICE-LEADING FOR STAFF
   ============================================================================ */

const LEGAL_CHORD_SUFFIX_RE =
  /^(?:maj|min|dim|aug|sus|add|alt|dom|no|m|M|Δ|°|ø|o|\+|-|#|b|11|13|[245679]|\((?:(?:b|#|\+|-)?(?:5|9|11|13)|5\+|add9|maj7|sus[24]?)(?:\s*,\s*(?:b|#|\+|-)?(?:5|9|11|13))*\))+$/i;

export function parseChordToken(rawToken: string): ParsedChord | null {
  let token = rawToken
    .trim()
    .replace(/^[[{«"']+|[}\]]»"',.;:!?]+$/g, '')
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/∆/g, 'Δ');
  if (token.startsWith('(') && token.endsWith(')')) {
    token = token.slice(1, -1).trim();
  }
  if (!token) return null;

  // Strip slash bass note (e.g. A/C#, Dm7/G, Bb/D) while validating bass note
  const slashIdx = token.indexOf('/');
  if (slashIdx > 0) {
    const bass = token.slice(slashIdx + 1);
    if (!/^[A-Ga-g](#|b)?$/.test(bass)) return null;
    token = token.slice(0, slashIdx);
  }

  const m = /^([A-G])(#|b)?(.*)$/.exec(token);
  if (!m) return null;

  const letter = m[1];
  const acc = m[2] || '';
  const suffix = (m[3] || '').trim();

  // Reject prose tokens that happen to begin with A-G (e.g. "Blues", "En", "Cada", "Pos")
  if (suffix && !LEGAL_CHORD_SUFFIX_RE.test(suffix)) {
    return null;
  }

  const rootName = `${letter}${acc}`;
  const fifthIndex = noteNameToFifthIndex(rootName);
  const rootPc = fifthIndexToPc(fifthIndex);

  let quality: TriadQuality = 'maj';
  let hasMinor7th = false;
  let hasMajor7th = false;
  let isDim7 = false;
  let isPower5 = false;

  const sLow = suffix.toLowerCase();
  const hasAugAlt =
    sLow.startsWith('aug') ||
    sLow.startsWith('+') ||
    sLow.includes('(5+)') ||
    sLow.includes('(#5)') ||
    sLow.includes('+5') ||
    sLow.includes('#5');
  const hasHalfDim =
    sLow.includes('ø') ||
    sLow.includes('m7b5') ||
    sLow.includes('m7(b5)') ||
    sLow.includes('m7-5') ||
    sLow.includes('-7b5') ||
    sLow.includes('-7(b5)');
  const hasMajor7Marker =
    sLow.includes('maj7') ||
    sLow.includes('maj9') ||
    sLow.includes('maj11') ||
    sLow.includes('maj13') ||
    suffix.includes('Δ') ||
    /^M(?:7|9|11|13)/.test(suffix);
  const hasDominantOrMinor7Ext = /(?:7|9|11|13|alt)/.test(sLow) && !sLow.startsWith('add');

  if (suffix === '5') {
    quality = 'maj';
    isPower5 = true;
  } else if (hasHalfDim) {
    quality = 'dim';
    hasMinor7th = true;
  } else if (sLow.startsWith('dim') || sLow.startsWith('°') || sLow.startsWith('o')) {
    quality = 'dim';
    if (sLow.includes('7')) {
      isDim7 = true;
    }
  } else if (sLow.startsWith('m') && !sLow.startsWith('maj')) {
    quality = 'min';
    if (hasMajor7Marker) hasMajor7th = true;
    else if (hasDominantOrMinor7Ext) hasMinor7th = true;
  } else if (sLow.startsWith('-')) {
    quality = 'min';
    if (hasMajor7Marker) hasMajor7th = true;
    else if (hasDominantOrMinor7Ext) hasMinor7th = true;
  } else if (hasAugAlt) {
    quality = 'aug';
    if (hasMajor7Marker) hasMajor7th = true;
    else if (hasDominantOrMinor7Ext) hasMinor7th = true;
  } else {
    quality = 'maj';
    if (hasMajor7Marker) hasMajor7th = true;
    else if (hasDominantOrMinor7Ext) hasMinor7th = true;
  }

  const baseIntervals = isPower5
    ? [0, 7]
    : quality === 'maj'
    ? [0, 4, 7]
    : quality === 'min'
    ? [0, 3, 7]
    : quality === 'dim'
    ? [0, 3, 6]
    : [0, 4, 8];
  const pitchClasses = baseIntervals.map((iv) => mod12(rootPc + iv));
  if (isDim7) pitchClasses.push(mod12(rootPc + 9));
  else if (hasMinor7th) pitchClasses.push(mod12(rootPc + 10));
  else if (hasMajor7th) pitchClasses.push(mod12(rootPc + 11));

  const canonicalSym = isPower5
    ? `${rootName}5`
    : quality === 'maj'
    ? `${rootName}${hasMajor7th ? 'maj7' : hasMinor7th ? '7' : ''}`
    : quality === 'min'
    ? `${rootName}m${hasMajor7th ? 'maj7' : hasMinor7th ? '7' : ''}`
    : quality === 'dim'
    ? `${rootName}${isDim7 ? '°7' : hasMinor7th ? 'ø7' : '°'}`
    : `${rootName}+${hasMajor7th ? 'maj7' : hasMinor7th ? '7' : ''}`;

  return {
    symbol: canonicalSym,
    rootPc,
    rootName,
    quality,
    hasMinor7th,
    hasMajor7th,
    pitchClasses,
    fifthIndex,
  };
}

export function parseProgressionString(input: string): ParsedChord[] {
  // Remove non-chord prose inside parentheses (keep musical alteration parens like (b5), (b9), (5+), (#11))
  const cleaned = input
    .replace(/\((?![#b+-]?(?:5|9|11|13|add|sus|maj)\b)[^)]*\)/gi, ' ')
    .replace(/[|,;→⇒⇒–—·•/]+/g, (sep) => (sep === '/' ? '/' : ' '))
    .replace(/\s-\s/g, ' ');

  const tokens = cleaned
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const out: ParsedChord[] = [];
  for (const t of tokens) {
    const parsed = parseChordToken(t);
    if (parsed) out.push(parsed);
  }
  return out;
}

export interface HarmonicProgressionPreset {
  id: string;
  name: string;
  category: 'quintas' | 'tonnetz' | 'spiral';
  chordsText: string;
  descriptionEs: string;
}

export const HARMONIC_PROGRESSIONS: HarmonicProgressionPreset[] = [
  {
    id: 'authentic-iv-v-i',
    name: 'Cadencia Auténtica (IV – V – I)',
    category: 'quintas',
    chordsText: 'F G C',
    descriptionEs: 'Resolución tonal clásica rodeando la tónica a derecha e izquierda en el círculo.',
  },
  {
    id: 'jazz-ii-v-i',
    name: 'Cadencia Jazz (ii – V – I)',
    category: 'quintas',
    chordsText: 'Dm G C',
    descriptionEs: 'Descenso consecutivo por quintas justas (Re → Sol → Do).',
  },
  {
    id: 'diatonic-circle',
    name: 'Círculo Diatónico Completo',
    category: 'quintas',
    chordsText: 'C F Bdim Em Am Dm G C',
    descriptionEs: 'Secuencia completa por cuartas ascendentes / quintas descendentes dentro de Do Mayor.',
  },
  {
    id: 'pop-axis',
    name: 'Progresión Pop (I – vi – IV – V)',
    category: 'quintas',
    chordsText: 'C Am F G',
    descriptionEs: 'Movimiento compacto sobre la ventana diatónica del Círculo de Quintas.',
  },
  {
    id: 'cohn-hexatonic',
    name: 'Ciclo Hexatónico de Cohn (PLPLPL)',
    category: 'tonnetz',
    chordsText: 'C Cm Ab Abm E Em C',
    descriptionEs: 'Cinturón simétrico de terceras mayores en el Toroide alternando operaciones P y L.',
  },
  {
    id: 'neo-riemannian-chain',
    name: 'Cadena Neo-Riemanniana (Terceras & PLR)',
    category: 'tonnetz',
    chordsText: 'A Dbm Bbm F Ab Cm Em Ebm',
    descriptionEs: 'Recorrido parsimonioso de voces cruzando regiones lejanas con movimiento mínimo.',
  },
  {
    id: 'romantic-chromatic',
    name: 'Cadencia Romántica (G – Bbm – Bb – Dm – D – Am)',
    category: 'tonnetz',
    chordsText: 'G Bbm Bb Dm D Am',
    descriptionEs: 'Cambios cromáticos por terceras y transformaciones paralelas de conducción suave.',
  },
  {
    id: 'fifths-modulation',
    name: 'Modulación por Quintas (Barroco)',
    category: 'spiral',
    chordsText: 'C G D A E B F# Db Ab Eb Bb F C',
    descriptionEs: 'Ascenso continuo por la hélice del Spiral Array recorriendo las 12 tonalidades.',
  },
  {
    id: 'minor-cadence-spiral',
    name: 'Cadencia Menor Armónica (Am – Dm – E – Am)',
    category: 'spiral',
    chordsText: 'Am Dm E Am',
    descriptionEs: 'Centra el Centro de Efecto (CE) directamente junto a T_m(La menor) en el Spiral Array.',
  },
  {
    id: 'coltrane-giant',
    name: 'Eje Simétrico de Terceras (C – Ab – E – C)',
    category: 'spiral',
    chordsText: 'C Ab E C',
    descriptionEs: 'División simétrica de la octava en 3 terceras mayores, visible como triángulos opuestos.',
  },
];

export interface VoicedStaffChord {
  chord: ParsedChord;
  midis: number[]; // Sorted ascending, 3 or 4 voices in treble range C4..A5
  heldMidis: number[]; // Voices kept identical from previous chord
  movingPairs: Array<{ fromMidi: number; toMidi: number }>; // Moving voice connections from previous chord
  plrLabel: string; // Neo-Riemannian transition from previous chord
}

/**
 * Generates smooth parsimonious close-position treble-clef voicings for a chord sequence,
 * identifying held voices (dark) vs moving voices (rose/crimson) and Neo-Riemannian PLR transitions.
 */
export function computeSmoothVoiceLeading(
  chords: ParsedChord[],
  addMinor7th = false
): VoicedStaffChord[] {
  const result: VoicedStaffChord[] = [];
  let prevMidis: number[] | null = null;
  let prevChord: ParsedChord | null = null;

  for (const ch of chords) {
    const pcs = [...ch.pitchClasses];
    if (addMinor7th && !ch.hasMinor7th && !ch.hasMajor7th) {
      const m7 = mod12(ch.rootPc + 10);
      if (!pcs.includes(m7)) pcs.push(m7);
    }

    let chosenMidis: number[];

    if (!prevMidis) {
      // Initial voicing centered nicely in treble clef (MIDI 60..76)
      chosenMidis = pcs.map((pc) => {
        let m = 60 + pc;
        if (m > 74) m -= 12;
        if (m < 58) m += 12;
        return m;
      }).sort((a, b) => a - b);
    } else {
      // Pick closest octave placement for each pitch class to minimize total voice movement
      const targetCenter = prevMidis.reduce((s, x) => s + x, 0) / prevMidis.length;
      const candidatesForPc = (pc: number): number[] => {
        const cands: number[] = [];
        for (let oct = 48; oct <= 72; oct += 12) {
          const m = oct + pc;
          if (m >= 57 && m <= 81) cands.push(m);
        }
        return cands.length ? cands : [60 + pc];
      };

      const used = new Set<number>();
      chosenMidis = pcs.map((pc) => {
        const cands = candidatesForPc(pc);
        // Prefer exact held note from prevMidis!
        const exact = cands.find((c) => prevMidis!.includes(c) && !used.has(c));
        if (exact !== undefined) {
          used.add(exact);
          return exact;
        }
        // Otherwise pick candidate nearest to any prevMidi (weighted toward comfortable treble register ~67)
        let best = cands[0];
        let bestScore = Infinity;
        for (const c of cands) {
          if (used.has(c)) continue;
          const minVoiceDist = Math.min(...prevMidis!.map((pm) => Math.abs(pm - c)));
          const regPenalty = Math.abs(c - Math.max(63, Math.min(71, targetCenter))) * 0.22;
          const score = minVoiceDist + regPenalty;
          if (score < bestScore) {
            bestScore = score;
            best = c;
          }
        }
        used.add(best);
        return best;
      }).sort((a, b) => a - b);
    }

    const heldMidis: number[] = [];
    const movingPairs: Array<{ fromMidi: number; toMidi: number }> = [];

    if (prevMidis) {
      const prevUnmatched = [...prevMidis];
      const curUnmatched: number[] = [];
      for (const m of chosenMidis) {
        const idx = prevUnmatched.indexOf(m);
        if (idx >= 0) {
          heldMidis.push(m);
          prevUnmatched.splice(idx, 1);
        } else {
          curUnmatched.push(m);
        }
      }
      // Pair remaining moving voices in ascending order
      const pairCount = Math.min(prevUnmatched.length, curUnmatched.length);
      for (let i = 0; i < pairCount; i++) {
        movingPairs.push({ fromMidi: prevUnmatched[i], toMidi: curUnmatched[i] });
      }
    }

    let plrLabel = '';
    if (
      prevChord &&
      (prevChord.quality === 'maj' || prevChord.quality === 'min') &&
      (ch.quality === 'maj' || ch.quality === 'min')
    ) {
      plrLabel = findShortestPLRPath(
        { rootPc: prevChord.rootPc, quality: prevChord.quality },
        { rootPc: ch.rootPc, quality: ch.quality }
      );
    }

    result.push({
      chord: ch,
      midis: chosenMidis,
      heldMidis,
      movingPairs,
      plrLabel,
    });

    prevMidis = chosenMidis;
    prevChord = ch;
  }

  return result;
}
