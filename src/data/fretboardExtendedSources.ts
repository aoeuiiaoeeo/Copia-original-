import {
  FretNote,
  LATARSKI_KEYS,
  ToneInfo,
  buildTransposedTones,
  getEngineSnapshot,
} from '../engine/workbookEngine';
import {
  STUMP_SCALES,
  StumpFigure,
  StumpScaleDef,
  StumpScaleId,
  transposeChordText,
} from './joeStumpTypes';
import { JOE_STUMP_BOOK1_CHAPTERS } from './joeStumpChopShopData';
import { JOE_STUMP_BOOK2_CHAPTERS } from './joeStumpSweepData';
import {
  CHORD_FORMULAS_MASTER,
  THEORY_UNITS_A,
} from './theoryEducationUnitsA';
import { THEORY_UNITS_B } from './theoryEducationUnitsB';
import { ChordFormulaEntry, TheoryScaleItem } from './theoryEducationTypes';
import {
  LINEAR_HARMONY_MODULES,
  STANDARD_PROGRESSIONS_6,
  StandardProgressionDef,
} from './linearHarmonyData';
import { resolveChordAndScaleLink } from './linearHarmonyCrossLinks';
import {
  LEAVITT_FIVE_FINGERING_TYPES,
  MODERN_METHOD_VOL1_SECTION1_CHAPTERS,
} from './modernMethodVol1DataA';
import { MODERN_METHOD_VOL1_SECTION2_CHAPTERS } from './modernMethodVol1DataB';
import { MODERN_METHOD_VOL2_SECTION1_CHAPTERS } from './modernMethodVol2DataA';
import { MODERN_METHOD_VOL2_SECTION2_CHAPTERS } from './modernMethodVol2DataB';
import { MODERN_METHOD_VOL3_SECTION1_CHAPTERS } from './modernMethodVol3DataA';
import { MODERN_METHOD_VOL3_SECTION2_CHAPTERS } from './modernMethodVol3DataB';
import { LeavittChordDiagram, ModernMethodChapter } from './modernMethodTypes';

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const STD_GUITAR_OPEN_MIDI_TOP_DOWN = [64, 59, 55, 50, 45, 40]; // 0 = high e4 .. 5 = low E2

const INTERVAL_DEG_BY_SEMI: Record<number, string> = {
  0: '1',
  1: 'b2',
  2: '2',
  3: 'b3',
  4: '3',
  5: '4',
  6: 'b5',
  7: '5',
  8: 'b6',
  9: '6',
  10: 'b7',
  11: '7',
};

function pcToNoteName(pc: number, preferFlats: boolean): string {
  const n = ((pc % 12) + 12) % 12;
  return preferFlats ? FLAT_NOTES[n] : SHARP_NOTES[n];
}

// ============================================================================
// PART X: JOE STUMP — SHRED SCALES, SWEEP ARPEGGIOS & 162 FIGURES
// ============================================================================

export interface ExtendedStumpScaleEntry extends StumpScaleDef {
  family: string;
}

const STUMP_SCALE_ORDER: { id: StumpScaleId; family: string }[] = [
  // Neoclassical & Minor Shred
  { id: 'harm_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'phryg_dom', family: 'Escalas Neoclásicas y Menores' },
  { id: 'minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'hung_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'mixed_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'double_harm_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'melodic_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'hex_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'blues_minor', family: 'Escalas Neoclásicas y Menores' },
  { id: 'min_pent', family: 'Escalas Neoclásicas y Menores' },
  // Modes & Jazz/Fusion Shred
  { id: 'major', family: 'Modos y Escalas Simétricas' },
  { id: 'dorian', family: 'Modos y Escalas Simétricas' },
  { id: 'phrygian', family: 'Modos y Escalas Simétricas' },
  { id: 'lydian', family: 'Modos y Escalas Simétricas' },
  { id: 'mixolydian', family: 'Modos y Escalas Simétricas' },
  { id: 'locrian', family: 'Modos y Escalas Simétricas' },
  { id: 'lydian_dom', family: 'Modos y Escalas Simétricas' },
  { id: 'lydian_aug', family: 'Modos y Escalas Simétricas' },
  { id: 'altered', family: 'Modos y Escalas Simétricas' },
  { id: 'locrian_nat2', family: 'Modos y Escalas Simétricas' },
  { id: 'dim_wh', family: 'Modos y Escalas Simétricas' },
  { id: 'dim_hw', family: 'Modos y Escalas Simétricas' },
  { id: 'whole_tone', family: 'Modos y Escalas Simétricas' },
  { id: 'augmented', family: 'Modos y Escalas Simétricas' },
  { id: 'chromatic', family: 'Modos y Escalas Simétricas' },
  { id: 'maj_pent', family: 'Modos y Escalas Simétricas' },
  // Sweep Picking Arpeggios
  { id: 'minor_triad', family: 'Arpegios Sweep Picking' },
  { id: 'major_triad', family: 'Arpegios Sweep Picking' },
  { id: 'dim_triad', family: 'Arpegios Sweep Picking' },
  { id: 'aug_triad', family: 'Arpegios Sweep Picking' },
  { id: 'dim7', family: 'Arpegios Sweep Picking' },
  { id: 'min7', family: 'Arpegios Sweep Picking' },
  { id: 'dom7', family: 'Arpegios Sweep Picking' },
  { id: 'm7b5', family: 'Arpegios Sweep Picking' },
];

export const EXTENDED_STUMP_SCALES: ExtendedStumpScaleEntry[] = STUMP_SCALE_ORDER.filter(
  (entry) => Boolean(STUMP_SCALES[entry.id])
).map((entry) => ({
  ...STUMP_SCALES[entry.id],
  family: entry.family,
}));

export interface FlattenedFigureEntry {
  id: string;
  groupLabel: string;
  label: string;
  sourceMeta: string;
  figure: StumpFigure;
}

export const ALL_STUMP_FIGURES_FLAT: FlattenedFigureEntry[] = [
  ...JOE_STUMP_BOOK1_CHAPTERS,
  ...JOE_STUMP_BOOK2_CHAPTERS,
].flatMap((ch) =>
  ch.figures.map((fig) => ({
    id: fig.id,
    groupLabel: `Libro ${ch.book} · Cap. ${ch.chapterNum}: ${ch.title}`,
    label: `${fig.fig} · ${fig.title}`,
    sourceMeta: `Parte X · Libro ${ch.book} (${ch.shortLabel}) · ${fig.page} · ${fig.bpm} BPM`,
    figure: fig,
  }))
);

// ============================================================================
// PART XI: TEORÍA MUSICAL INTEGRAL (LATARSKI + TOM KOLB)
// ============================================================================

export interface ExtendedTheoryScaleEntry extends TheoryScaleItem {
  unitNum: number;
  unitTitle: string;
  categoryLabel: string;
}

const THEORY_CAT_LABELS: Record<TheoryScaleItem['category'], string> = {
  major_mode: 'Modos de la Escala Mayor',
  melodic_minor_mode: 'Modos de la Menor Melódica',
  harmonic_minor_mode: 'Modos de la Menor Armónica',
  symmetric: 'Escalas Simétricas',
  pentatonic_blues: 'Pentatónicas y Blues',
  bebop: 'Escalas Bebop (8 Notas)',
  synthetic: 'Escalas Sintéticas y Exóticas',
  arpeggio: 'Arpegios Teóricos',
};

export const ALL_THEORY_SCALES_FLAT: ExtendedTheoryScaleEntry[] = [
  ...THEORY_UNITS_A,
  ...THEORY_UNITS_B,
].flatMap((u) =>
  (u.scales || []).map((sc) => ({
    ...sc,
    unitNum: u.unitNum,
    unitTitle: u.shortLabel,
    categoryLabel: THEORY_CAT_LABELS[sc.category] || 'Teoría Integral',
  }))
);

export const ALL_THEORY_CHORD_FORMULAS: ChordFormulaEntry[] = CHORD_FORMULAS_MASTER;

// ============================================================================
// PART XII: ARMONÍA LINEAL (BERT LIGON)
// ============================================================================

export const ALL_LINEAR_STANDARDS: StandardProgressionDef[] = STANDARD_PROGRESSIONS_6;

export const ALL_LINEAR_FIGURES_FLAT: FlattenedFigureEntry[] = LINEAR_HARMONY_MODULES.flatMap(
  (mod) =>
    (mod.figures || []).map((fig) => ({
      id: fig.id,
      groupLabel: mod.shortLabel,
      label: `${fig.fig} · ${fig.title}`,
      sourceMeta: `Parte XII · ${mod.shortLabel} · ${fig.page} · ${fig.bpm} BPM`,
      figure: fig,
    }))
);

export interface ResolvedLinearSectionChord {
  rawSymbol: string;
  displaySymbol: string;
  chordPc: number;
  typeId: string;
  roman: string;
  scaleName: string;
  scaleRationale: string;
  scaleTones: ToneInfo[];
  chordTones: ToneInfo[];
}

export function resolveLinearProgressionSection(
  prog: StandardProgressionDef,
  sectionIdx: number,
  targetKeyPc: number,
  preferFlats: boolean
): {
  sectionLabel: string;
  chords: ResolvedLinearSectionChord[];
} {
  const sec = prog.sections[sectionIdx] || prog.sections[0];
  const semiShift = ((targetKeyPc - prog.origKeyPc) % 12 + 12) % 12;
  const chords: ResolvedLinearSectionChord[] = [];

  sec.measures.forEach((m) => {
    m.chords.forEach((c) => {
      const resolved = resolveChordAndScaleLink(c.symbol, semiShift, preferFlats, c.hint);
      if (resolved) {
        chords.push({
          rawSymbol: c.symbol,
          displaySymbol: resolved.displaySymbol,
          chordPc: resolved.rootPc,
          typeId: resolved.chordItem?.id || '7',
          roman: `c.${m.bar}`,
          scaleName: resolved.scaleItem?.name || 'Dórica / Mixolidia',
          scaleRationale: resolved.scaleRationale,
          scaleTones: resolved.scaleTones,
          chordTones: resolved.chordTones,
        });
      }
    });
  });

  // Deduplicate consecutive identical chords to keep visual progression clean (max 8 shapes per view)
  const deduped: ResolvedLinearSectionChord[] = [];
  for (const ch of chords) {
    const prev = deduped[deduped.length - 1];
    if (!prev || prev.displaySymbol !== ch.displaySymbol) {
      deduped.push(ch);
    }
  }

  return {
    sectionLabel: sec.label,
    chords: deduped.slice(0, 8),
  };
}

// ============================================================================
// PART XIII: A MODERN METHOD FOR GUITAR — WILLIAM G. LEAVITT (VOL. 1, 2 Y 3)
// ============================================================================

export const ALL_LEAVITT_CHAPTERS: ModernMethodChapter[] = [
  ...MODERN_METHOD_VOL1_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL1_SECTION2_CHAPTERS,
  ...MODERN_METHOD_VOL2_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL2_SECTION2_CHAPTERS,
  ...MODERN_METHOD_VOL3_SECTION1_CHAPTERS,
  ...MODERN_METHOD_VOL3_SECTION2_CHAPTERS,
];

export interface LeavittScaleSystemItem {
  id: string;
  volume: 1 | 2 | 3;
  groupLabel: string;
  name: string;
  subtitle: string;
  tones: [number, string][];
  stretchInfo: string;
  fingeringTypeId?: 'type1' | 'type1a' | 'type2' | 'type3' | 'type4';
}

export const LEAVITT_SCALE_SYSTEMS: LeavittScaleSystemItem[] = [
  ...LEAVITT_FIVE_FINGERING_TYPES.map((ft) => ({
    id: `leavitt-${ft.id}`,
    volume: 1 as const,
    groupLabel: 'Vol. 1–2 · 5 Tipos de Digitación Mayor (Berklee)',
    name: `Mayor — ${ft.code}: ${ft.rootStringDesc}`,
    subtitle: `Vol. 1 · ${ft.name}`,
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ] as [number, string][],
    stretchInfo: `${ft.stretchRule} · Raíz: ${ft.rootStringDesc}`,
    fingeringTypeId: ft.id,
  })),
  {
    id: 'leavitt-vol2-mel-minor',
    volume: 2,
    groupLabel: 'Vol. 2 · Escalas Menores y Simétricas',
    name: 'Menor Melódica Real (Berklee · Asc./Desc. Idéntica)',
    subtitle: 'Vol. 2 · Menor Melódica Real en 5 Posiciones (p. 78–91)',
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
    stretchInfo:
      'En el sistema Berklee de Leavitt la Menor Melódica Real mantiene 6.ª y 7.ª mayores tanto subiendo como bajando (clave para acordes m6, m(maj7) y dominantes alterados).',
  },
  {
    id: 'leavitt-vol2-whole-tone',
    volume: 2,
    groupLabel: 'Vol. 2 · Escalas Menores y Simétricas',
    name: 'Escala de Tonos Enteros (Whole Tone)',
    subtitle: 'Vol. 2 · Escala Hexáfona Simétrica para 7#5 / 7b5',
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#4'],
      [8, '#5'],
      [10, 'b7'],
    ],
    stretchInfo:
      'Simétrica por tonos enteros (2 posibles transposiciónes únicas); patrón móvil cada 2 trastes para dominantes con 5.ª alterada.',
  },
  {
    id: 'leavitt-vol2-chromatic',
    volume: 2,
    groupLabel: 'Vol. 2 · Escalas Menores y Simétricas',
    name: 'Escala Cromática en Posición (4 Dedos + Estiramientos)',
    subtitle: 'Vol. 2 · Lectura Cromática e Independencia (12 Semitonos)',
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
    stretchInfo: 'Mantiene la mano fija en bloque de 4 trastes desplazando únicamente dedo 1 o dedo 4 en los cruces.',
  },
  {
    id: 'leavitt-vol3-maj-12',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Escala Mayor — 12 Digitaciones / 12 Posiciones (Vol. 3)',
    subtitle: 'Vol. 3 · Sistema Integral de 12 Digitaciones Móviles (p. 16)',
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
    stretchInfo:
      'Expande los 5 Tipos de Digitación (1, 1A, 2, 3, 4) a las 12 digitaciones completas cubriendo todos los trastes del mástil sin huecos.',
  },
  {
    id: 'leavitt-vol3-harm-minor',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Menor Armónica — 9 Posiciones en la Misma Tonalidad (Vol. 3)',
    subtitle: 'Vol. 3 · Menor Armónica, Acordes Diatónicos de 7.ª y Dominante V7(b9)',
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [11, '7'],
    ],
    stretchInfo:
      'Estudiada en 9 posiciones conectadas (pp. 29–31, 52–53, 70–71, 94–95, 110–111, 128–129, 142–147) y aplicada a V7(b9, b13).',
  },
  {
    id: 'leavitt-vol3-nat-minor',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Menor Natural (Eólica Relativa · Vol. 3)',
    subtitle: 'Vol. 3 · Relación Relativa Natural / Armónica y Modos (pp. 28–29)',
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [7, '5'],
      [8, 'b6'],
      [10, 'b7'],
    ],
    stretchInfo:
      'Base diatónica menor (b3, b6, b7) utilizada junto a la Armónica y Melódica Real en los estudios de improvisación del Vol. 3.',
  },
  {
    id: 'leavitt-vol3-dim-wh',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Escala Disminuida Tono–Semitono (Acorde dim7 · Vol. 3)',
    subtitle: 'Vol. 3 · Escalas Disminuidas en 3 Centros Simétricos (pp. 42–44)',
    tones: [
      [0, '1'],
      [2, '2'],
      [3, 'b3'],
      [5, '4'],
      [6, 'b5'],
      [8, 'b6'],
      [9, 'bb7'],
      [11, '7'],
    ],
    stretchInfo:
      'Patrón octatónico T–S simétrico cada 3 trastes; conecta directamente los 4 tonos del arpegio disminuido 7.',
  },
  {
    id: 'leavitt-vol3-dim-hw',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Escala Disminuida Semitono–Tono (Dominante 7b9/#9/#11/13 · Vol. 3)',
    subtitle: 'Vol. 3 · Tabla Maestra Escala-Acorde (pp. 122–123, 148–156)',
    tones: [
      [0, '1'],
      [1, 'b2'],
      [3, '#9'],
      [4, '3'],
      [6, '#11'],
      [7, '5'],
      [9, '13'],
      [10, 'b7'],
    ],
    stretchInfo:
      'Recomendada por Leavitt en la Tabla Escala-Acorde del Vol. 3 sobre acordes dominantes con b9, #9, #11 y 13 natural.',
  },
  {
    id: 'leavitt-vol3-lyd-dom',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Lidia Dominante / Mixolidia #11 (Menor Melódica desde IV · Vol. 3)',
    subtitle: 'Vol. 3 · Tabla Escala-Acorde para Dominantes 7(#11) y IV7',
    tones: [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [6, '#11'],
      [7, '5'],
      [9, '6'],
      [10, 'b7'],
    ],
    stretchInfo:
      'En la Tabla de Improvisación del Vol. 3 (pp. 122–123): sobre dominantes con #11/b5 sin b9, tocar Menor Melódica Real una 5.ª arriba (IV grado).',
  },
  {
    id: 'leavitt-vol3-altered',
    volume: 3,
    groupLabel: 'Vol. 3 · Sistema Completo de 12 Posiciones y Armonía Avanzada',
    name: 'Dominante Alterada / Superlocria (Menor Melódica desde b2 · Vol. 3)',
    subtitle: 'Vol. 3 · Tabla Escala-Acorde para 7(alt 5 & 9)',
    tones: [
      [0, '1'],
      [1, 'b9'],
      [3, '#9'],
      [4, '3'],
      [6, 'b5'],
      [8, '#5'],
      [10, 'b7'],
    ],
    stretchInfo:
      'Regla de Leavitt (p. 123): sobre 7(alt 5 & 9), aplicar la escala Menor Melódica Real construida desde la b9 del acorde.',
  },
];

export interface LeavittChordEntry {
  id: string;
  volume: 1 | 2 | 3;
  chapterLabel: string;
  diagram: LeavittChordDiagram;
}

export const ALL_LEAVITT_CHORDS_FLAT: LeavittChordEntry[] = ALL_LEAVITT_CHAPTERS.flatMap((ch) =>
  (ch.chordDiagrams || []).map((diag) => ({
    id: `${ch.id}__${diag.id}`,
    volume: ch.volume,
    chapterLabel: `Vol. ${ch.volume} · ${ch.shortLabel}`,
    diagram: diag,
  }))
);

export interface LeavittStudyEntry extends FlattenedFigureEntry {
  volume: 1 | 2 | 3;
}

export const ALL_LEAVITT_STUDIES_FLAT: LeavittStudyEntry[] = ALL_LEAVITT_CHAPTERS.flatMap((ch) =>
  ch.figures.map((fig) => ({
    id: fig.id,
    volume: ch.volume,
    groupLabel: `Vol. ${ch.volume} · ${ch.shortLabel}`,
    label: `${fig.fig} · ${fig.title}`,
    sourceMeta: `Parte XIII · Vol. ${ch.volume} (${ch.shortLabel}) · ${fig.page} · ${fig.bpm} BPM`,
    figure: fig,
  }))
);

// ============================================================================
// EXACT FRETBOARD CONVERTERS (TAB FIGURES, LEAVITT FINGERINGS & CHORD DIAGRAMS)
// ============================================================================

/**
 * Converts a Leavitt Fingering Type (1, 1A, 2, 3, 4) into exact transposed FretNote[]
 * for any of the 12 keys on a 6-string standard guitar.
 */
export function buildLeavittFingeringExactNotes(
  fingeringTypeId: 'type1' | 'type1a' | 'type2' | 'type3' | 'type4',
  targetKeyPc: number,
  preferFlats: boolean
): {
  exactNotes: FretNote[];
  win: [number, number];
  positionFret: number;
  tones: ToneInfo[];
} | null {
  const spec = LEAVITT_FIVE_FINGERING_TYPES.find((f) => f.id === fingeringTypeId);
  if (!spec) return null;

  const snap = getEngineSnapshot();
  const isStdGuitar =
    snap.currentInstrument === 'guitar' &&
    snap.STRING_NAMES.length === 6 &&
    snap.STRING_OPEN_MIDI[0] === 40 &&
    snap.STRING_OPEN_MIDI[5] === 64;

  const tones = buildTransposedTones(
    [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ],
    targetKeyPc,
    preferFlats
  );
  if (!isStdGuitar) return null;

  // Base spec is in Position II (fret 2) for spec.pos2KeyPc
  let delta = ((targetKeyPc - spec.pos2KeyPc) % 12 + 12) % 12;
  // Keep pattern comfortably playable on fretboard (shift down an octave if minFret >= 13 and fits)
  const rawMinFret = Math.min(...spec.tabNotes.map(([, f]) => f));
  const rawMaxFret = Math.max(...spec.tabNotes.map(([, f]) => f));
  if (rawMaxFret + delta > 21 && rawMinFret + delta - 12 >= 0) {
    delta -= 12;
  } else if (rawMinFret + delta < 0) {
    delta += 12;
  }

  const seen = new Set<string>();
  const exactNotes: FretNote[] = [];

  for (const [topDownStr, baseFret] of spec.tabNotes) {
    const fret = baseFret + delta;
    if (fret < 0 || fret > 22) continue;
    const key = `${topDownStr}:${fret}`;
    if (seen.has(key)) continue;
    seen.add(key);

    // fixedFretboardEngine uses 0 = low E .. 5 = high e
    const fbString = 5 - topDownStr;
    const midi = STD_GUITAR_OPEN_MIDI_TOP_DOWN[topDownStr] + fret;
    const pc = ((midi % 12) + 12) % 12;
    const semi = ((pc - targetKeyPc) % 12 + 12) % 12;
    const matchedTone = tones.find((t) => t.semi === semi);
    exactNotes.push({
      string: fbString,
      fret,
      midi,
      pc,
      deg: matchedTone?.deg || INTERVAL_DEG_BY_SEMI[semi] || '1',
      note: matchedTone?.note || pcToNoteName(pc, preferFlats),
      isRoot: semi === 0,
    });
  }

  const minF = exactNotes.length ? Math.min(...exactNotes.map((n) => n.fret)) : 1;
  const maxF = exactNotes.length ? Math.max(...exactNotes.map((n) => n.fret)) : 5;
  const positionFret = Math.max(1, 2 + delta);

  return {
    exactNotes,
    win: [minF, maxF],
    positionFret,
    tones,
  };
}

const PC_FROM_NAME: Record<string, number> = {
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

function parseLeavittDiagramRootPc(diag: LeavittChordDiagram, lowToHighOpen: number[]): number {
  const isAssumedRoot =
    !diag.rootStrings ||
    diag.rootStrings.length === 0 ||
    /assumed\s*root|\ba\.r\./i.test(diag.name);

  if (!isAssumedRoot && diag.rootStrings.length > 0) {
    const rStr = diag.rootStrings[0];
    const rFret = diag.frets[rStr];
    if (rFret >= 0) {
      return (lowToHighOpen[rStr] + rFret) % 12;
    }
  }

  // Extract explicit chord root letter from name (e.g. "G9 (Assumed Root 1)", "1. F major", "Bb6/9")
  const m = diag.name
    .trim()
    .match(/^(?:\d+\.\s*)?([A-G](?:#|b)?)(?=\s|$|m|M|7|9|11|13|6|°|\+|sus|dim|aug|\/|\(|→)/);
  if (m && PC_FROM_NAME[m[1]] !== undefined) {
    return PC_FROM_NAME[m[1]];
  }

  if (diag.rootStrings && diag.rootStrings.length > 0) {
    const rStr = diag.rootStrings[0];
    const rFret = diag.frets[rStr];
    if (rFret >= 0) {
      return (lowToHighOpen[rStr] + rFret) % 12;
    }
  }

  const firstActive = diag.frets.findIndex((f) => f >= 0);
  if (firstActive >= 0) {
    return (lowToHighOpen[firstActive] + diag.frets[firstActive]) % 12;
  }
  return 0;
}

export function resolveChordIntervalDegree(
  semi: number,
  chordName: string,
  presentSemis: Set<number>
): string {
  const q = chordName.toLowerCase();
  const isDim = q.includes('°') || q.includes('dim');
  const isAug =
    q.includes('aug') ||
    q.includes('+5') ||
    q.includes('#5') ||
    /\+(?!9|11)/.test(q);
  const hasMaj3 = presentSemis.has(4);
  const hasPerf5 = presentSemis.has(7);
  const hasSeventh = presentSemis.has(10) || presentSemis.has(11);

  switch (semi) {
    case 0:
      return '1';
    case 1:
      return hasSeventh || q.includes('b9') || q.includes('9') ? 'b9' : 'b2';
    case 2:
      return hasSeventh || q.includes('9') || q.includes('13') || q.includes('6/9') ? '9' : '2';
    case 3:
      return hasMaj3 || q.includes('#9') || q.includes('+9') ? '#9' : 'b3';
    case 4:
      return '3';
    case 5:
      return q.includes('11') ? '11' : '4';
    case 6:
      return (q.includes('#11') || q.includes('+11')) && hasPerf5 ? '#11' : 'b5';
    case 7:
      return '5';
    case 8:
      return isAug || (!hasPerf5 && !q.includes('b13')) ? '#5' : 'b13';
    case 9:
      if (isDim && presentSemis.has(3) && presentSemis.has(6)) return 'bb7';
      if (q.includes('13')) return '13';
      return '6';
    case 10:
      return 'b7';
    case 11:
      return '7';
    default:
      return INTERVAL_DEG_BY_SEMI[semi] || '1';
  }
}

function detectLeavittBarre(
  frets: number[],
  fingers: string[],
  delta: number
): { barreFret: number | null; barreStrings: number[] } {
  const byKey = new Map<string, { fret: number; strings: number[] }>();
  for (let s = 0; s < 6; s++) {
    const rawF = frets[s];
    const finger = (fingers[s] || '').replace(/[()]/g, '').trim();
    if (rawF <= 0 || !/^[1-4]$/.test(finger)) continue;
    const fret = rawF + delta;
    if (fret <= 0) continue;
    const key = `${finger}:${fret}`;
    const entry = byKey.get(key) || { fret, strings: [] };
    entry.strings.push(s);
    byKey.set(key, entry);
  }

  let best: { fret: number; strings: number[] } | null = null;
  for (const cand of byKey.values()) {
    if (cand.strings.length < 2) continue;
    const minS = Math.min(...cand.strings);
    const maxS = Math.max(...cand.strings);
    // Verify no open string or lower fret sits between minS and maxS
    let validSpan = true;
    for (let s = minS; s <= maxS; s++) {
      const f = frets[s] >= 0 ? frets[s] + delta : -1;
      if (f >= 0 && f < cand.fret) {
        validSpan = false;
        break;
      }
    }
    if (!validSpan) continue;
    if (!best || cand.fret < best.fret || (cand.fret === best.fret && cand.strings.length > best.strings.length)) {
      best = cand;
    }
  }

  return best ? { barreFret: best.fret, barreStrings: best.strings } : { barreFret: null, barreStrings: [] };
}

/**
 * Converts a LeavittChordDiagram (frets[0]=6th string .. frets[5]=1st string)
 * into exact FretNote[], mutedStrings, ToneInfo[], barre info, and playable MIDIs,
 * optionally transposing movable forms to the selected keyPc.
 */
export function buildLeavittChordDiagramNotes(
  diag: LeavittChordDiagram,
  targetKeyPc: number,
  preferFlats: boolean,
  transposeMovable = true
): {
  exactNotes: FretNote[];
  mutedStrings: number[];
  tones: ToneInfo[];
  win: [number, number];
  isTransposed: boolean;
  displayRootPc: number;
  delta: number;
  barreFret: number | null;
  barreStrings: number[];
} {
  const lowToHighOpen = [40, 45, 50, 55, 59, 64];
  const origRootPc = parseLeavittDiagramRootPc(diag, lowToHighOpen);

  let delta = 0;
  let isTransposed = false;
  let effectiveRootPc = origRootPc;

  if (diag.movable && transposeMovable) {
    delta = ((targetKeyPc - origRootPc) % 12 + 12) % 12;
    const activeFrets = diag.frets.filter((f) => f >= 0);
    const minOrig = activeFrets.length ? Math.min(...activeFrets) : 1;
    const maxOrig = activeFrets.length ? Math.max(...activeFrets) : 4;
    if (maxOrig + delta > 20 && minOrig + delta - 12 >= 1) {
      delta -= 12;
    }
    if (minOrig + delta < 1) {
      delta += 12;
    }
    if (maxOrig + delta > 22) {
      delta = Math.max(0, delta - 12);
    }
    isTransposed = delta !== 0;
    effectiveRootPc = targetKeyPc;
  }

  // First pass: collect present pitch-class intervals so spelling (e.g. #9 vs b3, bb7 vs 6) is exact
  const presentSemis = new Set<number>();
  for (let s = 0; s < 6; s++) {
    const rawFret = diag.frets[s];
    if (rawFret < 0) continue;
    const fret = rawFret + delta;
    if (fret < 0 || fret > 22) continue;
    const pc = ((lowToHighOpen[s] + fret) % 12 + 12) % 12;
    const semi = ((pc - effectiveRootPc) % 12 + 12) % 12;
    presentSemis.add(semi);
  }

  // Pick natural flat/sharp spelling when not transposed (e.g. Bb, F, Dm use flats; E, A, D, G, B use sharps)
  const rootKeyMeta = LATARSKI_KEYS.find((k) => k.pc === effectiveRootPc);
  const effectivePreferFlats = transposeMovable
    ? preferFlats
    : diag.name.includes('b')
    ? true
    : diag.name.includes('#')
    ? false
    : rootKeyMeta
    ? rootKeyMeta.preferFlats
    : preferFlats;

  const exactNotes: FretNote[] = [];
  const mutedStrings: number[] = [];
  const uniqueSemis = new Map<number, ToneInfo>();

  for (let s = 0; s < 6; s++) {
    const rawFret = diag.frets[s];
    if (rawFret < 0) {
      mutedStrings.push(s);
      continue;
    }
    const fret = rawFret + delta;
    if (fret < 0 || fret > 22) continue;
    const midi = lowToHighOpen[s] + fret;
    const pc = ((midi % 12) + 12) % 12;
    const semi = ((pc - effectiveRootPc) % 12 + 12) % 12;
    const deg = resolveChordIntervalDegree(semi, diag.name, presentSemis);
    const note = pcToNoteName(pc, effectivePreferFlats);
    exactNotes.push({
      string: s,
      fret,
      midi,
      pc,
      deg,
      note,
      isRoot: semi === 0,
    });
    if (!uniqueSemis.has(semi)) {
      uniqueSemis.set(semi, { semi, deg, pc, note });
    }
  }

  const tones = Array.from(uniqueSemis.values()).sort((a, b) => a.semi - b.semi);
  const activeFrets = exactNotes.map((n) => n.fret);
  const minF = activeFrets.length ? Math.min(...activeFrets) : 0;
  const maxF = activeFrets.length ? Math.max(...activeFrets) : 4;
  const { barreFret, barreStrings } = detectLeavittBarre(diag.frets, diag.fingers, delta);

  return {
    exactNotes,
    mutedStrings,
    tones,
    win: [minF, maxF],
    isTransposed,
    displayRootPc: effectiveRootPc,
    delta,
    barreFret,
    barreStrings,
  };
}

/**
 * Extracts exact transposed FretNote[] and ordered playable MIDI notes from any StumpFigure
 * (used by Joe Stump Part X, Bert Ligon Part XII, and William Leavitt Part XIII).
 */
export function buildFigureFretboardProjection(
  fig: StumpFigure,
  targetKeyPc: number,
  preferFlats: boolean
): {
  exactNotes: FretNote[];
  tones: ToneInfo[];
  win: [number, number];
  sequenceMidis: number[];
  transposedTitle: string;
  transposedChordProg: string;
  scaleLabel: string;
} {
  const scaleDef = STUMP_SCALES[fig.scaleId] || STUMP_SCALES.major;
  const tones = buildTransposedTones(scaleDef.tones, targetKeyPc, preferFlats);

  let delta = ((targetKeyPc - fig.origKeyPc) % 12 + 12) % 12;

  // Gather raw frets to choose the cleanest octave shift inside 0..22
  const rawFrets: number[] = [];
  for (const step of fig.tab) {
    if (step.rest) continue;
    const pairs = Array.isArray(step.n[0])
      ? (step.n as [number, number][])
      : [step.n as [number, number]];
    for (const [, f] of pairs) {
      if (Number.isFinite(f)) rawFrets.push(f);
    }
  }

  if (rawFrets.length > 0) {
    const minRaw = Math.min(...rawFrets);
    const maxRaw = Math.max(...rawFrets);
    if (maxRaw + delta > 22 && minRaw + delta - 12 >= 0) {
      delta -= 12;
    } else if (minRaw + delta > 12 && minRaw + delta - 12 >= 0) {
      delta -= 12;
    }
    if (minRaw + delta < 0) {
      delta += 12;
    }
  }

  const seen = new Set<string>();
  const exactNotes: FretNote[] = [];
  const sequenceMidis: number[] = [];
  const toneMap = new Map<number, ToneInfo>();
  tones.forEach((t) => toneMap.set(t.semi, t));

  for (const step of fig.tab) {
    if (step.rest) continue;
    const pairs = Array.isArray(step.n[0])
      ? (step.n as [number, number][])
      : [step.n as [number, number]];
    for (const [topDownStr, rawFret] of pairs) {
      if (topDownStr < 0 || topDownStr > 5) continue;
      const fret = rawFret + delta;
      if (fret < 0 || fret > 22) continue;
      const midi = STD_GUITAR_OPEN_MIDI_TOP_DOWN[topDownStr] + fret;
      sequenceMidis.push(midi);

      const k = `${topDownStr}:${fret}`;
      if (seen.has(k)) continue;
      seen.add(k);

      const fbString = 5 - topDownStr;
      const pc = ((midi % 12) + 12) % 12;
      const semi = ((pc - targetKeyPc) % 12 + 12) % 12;
      const matched = toneMap.get(semi);
      exactNotes.push({
        string: fbString,
        fret,
        midi,
        pc,
        deg: matched?.deg || INTERVAL_DEG_BY_SEMI[semi] || '1',
        note: matched?.note || pcToNoteName(pc, preferFlats),
        isRoot: semi === 0,
      });
    }
  }

  const frets = exactNotes.map((n) => n.fret);
  const win: [number, number] = frets.length ? [Math.min(...frets), Math.max(...frets)] : [0, 5];

  const keyShift = ((targetKeyPc - fig.origKeyPc) % 12 + 12) % 12;
  const transposedChordProg = fig.chordProg
    ? transposeChordText(fig.chordProg, keyShift, preferFlats)
    : '';

  return {
    exactNotes,
    tones,
    win,
    sequenceMidis: sequenceMidis.slice(0, 48),
    transposedTitle: fig.title,
    transposedChordProg,
    scaleLabel: scaleDef.nameEs,
  };
}
