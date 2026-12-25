import {
  CHORD_LIBRARY_CATALOG,
  ChordCatalogItem,
  LATARSKI_CHORDS,
  LATARSKI_KEYS,
  LATARSKI_SCALE_PATTERNS,
  ScalePatternItem,
  ToneInfo,
  buildTransposedTones,
} from '../engine/workbookEngine';

export interface ResolvedChordScaleLink {
  rawSymbol: string;
  displaySymbol: string;
  rootPc: number;
  rootSym: string;
  preferFlats: boolean;
  /** Matched item in CHORD_LIBRARY_CATALOG (Parte III Biblioteca de Acordes & Parte IV) */
  chordItem: ChordCatalogItem | null;
  /** Matched index in LATARSKI_CHORDS (Parte II Arpeggios) */
  latarskiChordPage: number | null;
  /** Matched scale in LATARSKI_SCALE_PATTERNS (Parte VII Scale Patterns & Parte IV) */
  scaleItem: ScalePatternItem | null;
  scaleIdx: number;
  /** Optional secondary/alternative scale suggestion (e.g., Dim H/W for 7b9) */
  altScaleItem: ScalePatternItem | null;
  altScaleIdx: number;
  /** Context note explaining why this scale fits the chord in linear harmony */
  scaleRationale: string;
  /** Real transposed notes of the chord */
  chordTones: ToneInfo[];
  /** Real transposed notes of the associated scale */
  scaleTones: ToneInfo[];
  /** Whether this is a pure modal reference (e.g. "G Dorian") rather than a chord symbol */
  isModalRef: boolean;
}

const NOTE_TO_PC: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function formatRoot(pc: number, preferFlats: boolean): string {
  const norm = ((pc % 12) + 12) % 12;
  return preferFlats ? FLAT_NAMES[norm] : SHARP_NAMES[norm];
}

function findScale(id: string): { item: ScalePatternItem | null; idx: number } {
  const idx = LATARSKI_SCALE_PATTERNS.findIndex((s) => s.id === id);
  return { item: idx >= 0 ? LATARSKI_SCALE_PATTERNS[idx] : null, idx };
}

function findChord(id: string): ChordCatalogItem | null {
  return CHORD_LIBRARY_CATALOG.find((c) => c.id === id) || null;
}

function findLatarskiPage(chordId: string): number | null {
  const map: Record<string, number> = {
    maj: 10,
    '6': 11,
    maj7: 12,
    '6/9': 13,
    maj7b5: 14,
    'maj7#5': 15,
    add9: 16,
    maj9: 17,
    min: 18,
    m6: 19,
    'm6/9': 20,
    m7: 21,
    mmaj7: 22,
    m7b5: 23,
    madd9: 24,
    m9: 25,
    m11: 26,
    '7': 27,
    '7#11': 28,
    '7b9': 29,
    '7#9': 30,
    '7b9b5': 31,
    '7#5#9': 32,
    '7#5b9': 33,
    '9': 35,
    '9b5': 36,
    '9#5': 37,
    '13': 38,
    '13b5': 39,
    '13b9': 40,
    '13#9': 41,
    '7sus4': 42,
    '9sus4': 43,
    aug: 44,
    '7#5': 45,
    dim7: 46,
  };
  const page = map[chordId];
  if (!page) return null;
  return LATARSKI_CHORDS.some((c) => c.page === page) ? page : null;
}

interface QualityResolution {
  chordId: string;
  scaleId: string;
  altScaleId?: string;
  rationale: string;
}

function resolveQuality(rawSuffix: string, contextHint?: string): QualityResolution {
  const s = rawSuffix.replace(/\s+/g, '').replace(/[()]/g, '');
  const ctx = (contextHint || '').toLowerCase();

  // Half-diminished (Bert Ligon uses ø7)
  if (s === 'ø7' || s === 'ø' || s === 'm7b5' || s === 'min7b5' || s === '-7b5') {
    return {
      chordId: 'm7b5',
      scaleId: 'sp-7', // Locrian (#7)
      altScaleId: 'sp-20', // Melodic Minor #6 (Locrian #2)
      rationale: 'Acorde iiø7 en tonalidad menor: Locrio natural (o Locrio #2 en jazz moderno).',
    };
  }

  // Diminished 7th
  if (s === '°7' || s === 'o7' || s === 'dim7') {
    return {
      chordId: 'dim7',
      scaleId: 'sp-26', // Diminished W/H
      altScaleId: 'sp-14', // Harmonic Minor #7
      rationale: 'Acorde disminuido de paso o vii°7: escala Disminuida Tono–Semitono (W/H).',
    };
  }
  if (s === '°' || s === 'dim') {
    return {
      chordId: 'dim',
      scaleId: 'sp-26',
      rationale: 'Tríada disminuida: escala Disminuida Tono–Semitono (W/H).',
    };
  }

  // Augmented Major 7 (III+maj7 in harmonic minor)
  if (s === '+maj7' || s === 'maj7#5' || s === 'Maj7#5') {
    return {
      chordId: 'maj7#5',
      scaleId: 'sp-10', // Harmonic Minor #3
      altScaleId: 'sp-17', // Melodic Minor #3 (Lydian Augmented)
      rationale: 'Grado III+(maj7) de menor armónica: 3.º modo de Menor Armónica (Jónico #5).',
    };
  }

  // Minor Major 7
  if (s === 'mmaj7' || s === 'mMaj7' || s === 'minmaj7') {
    return {
      chordId: 'mmaj7',
      scaleId: 'sp-8', // Harmonic Minor #1
      altScaleId: 'sp-15', // Melodic Minor #1
      rationale: 'Tónica menor con 7.ª mayor (i maj7): Menor Armónica o Menor Melódica.',
    };
  }

  // Major 7th & extensions
  if (s === 'maj7' || s === 'Maj7' || s === 'Δ7' || s === 'Δ') {
    return {
      chordId: 'maj7',
      scaleId: ctx.includes('iv') || ctx.includes('lydian') ? 'sp-4' : 'sp-1',
      altScaleId: 'sp-4', // Lydian
      rationale: 'Acorde de tónica I(maj7) o subdominante IV(maj7): Jónica (o Lidia para evitar la 4.ª justa).',
    };
  }
  if (s === 'maj9' || s === 'Maj9') {
    return {
      chordId: 'maj9',
      scaleId: 'sp-1',
      altScaleId: 'sp-4',
      rationale: 'Acorde mayor con 9.ª: escala Mayor / Jónica (o Lidia).',
    };
  }
  if (s === '6') {
    return {
      chordId: '6',
      scaleId: 'sp-1',
      altScaleId: 'sp-22', // Major Pentatonic
      rationale: 'Tónica mayor con 6.ª: escala Mayor / Jónica.',
    };
  }

  // Minor 7th / 9th / 11th / triad
  if (s === 'm7' || s === 'min7' || s === '-7') {
    const isPhrygian = ctx.includes('iii');
    const isAeolian = ctx.includes('vi');
    return {
      chordId: 'm7',
      scaleId: isPhrygian ? 'sp-3' : isAeolian ? 'sp-6' : 'sp-2', // Dorian default for ii7
      altScaleId: 'sp-6',
      rationale: isPhrygian
        ? 'Grado iii7 en modo mayor: escala Frigia.'
        : isAeolian
        ? 'Grado vi7 relativo menor: escala Eólica (o Dórica).'
        : 'Acorde ii7 en progresión ii–V–I: escala Dórica (6.ª mayor, sin notas a evitar).',
    };
  }
  if (s === 'm9' || s === 'min9') {
    return {
      chordId: 'm9',
      scaleId: 'sp-2',
      rationale: 'Acorde menor con 9.ª (ii9): escala Dórica.',
    };
  }
  if (s === 'm6' || s === 'min6') {
    return {
      chordId: 'm6',
      scaleId: 'sp-15', // Melodic Minor
      altScaleId: 'sp-2', // Dorian
      rationale: 'Tónica menor con 6.ª mayor: Menor Melódica o Dórica.',
    };
  }
  if (s === 'm' || s === 'min') {
    return {
      chordId: 'min',
      scaleId: ctx.includes('minor') || ctx.includes('harm') ? 'sp-8' : 'sp-2',
      altScaleId: 'sp-6',
      rationale: 'Acorde menor de tónica: Menor Armónica / Eólica o Dórica según cadencia.',
    };
  }

  // Altered / b9 / #9 / #11 / sus / plain Dominants
  if (s === '7b9' || s === '7(b9)') {
    return {
      chordId: '7b9',
      scaleId: 'sp-12', // Harmonic Minor #5 (Phrygian Dominant / Mixolydian b9 b13)
      altScaleId: 'sp-27', // Dim H/W
      rationale: 'Dominante V7(b9) hacia menor o préstamo modal: 5.º modo de Menor Armónica (o Disminuida S–T).',
    };
  }
  if (s === '7#9' || s === '7(#9)') {
    return {
      chordId: '7#9',
      scaleId: 'sp-21', // Altered (Melodic Minor #7)
      altScaleId: 'sp-27', // Dim H/W
      rationale: 'Dominante alterado 7(#9): Escala Alterada (7.º modo Menor Melódica) o Disminuida S–T.',
    };
  }
  if (s === '7alt' || s === 'alt') {
    return {
      chordId: '7#5#9',
      scaleId: 'sp-21',
      altScaleId: 'sp-28',
      rationale: 'Dominante alterado: Escala Alterada / Super Locria (7.º modo Menor Melódica).',
    };
  }
  if (s === '7#11' || s === '9#11') {
    return {
      chordId: s === '9#11' ? '9#11' : '7#11',
      scaleId: 'sp-18', // Melodic Minor #4 (Lydian Dominant)
      rationale: 'Dominante sin resolución diatónica (bVII7, II7, tritone sub): Lidia Dominante (4.º modo M. Melódica).',
    };
  }
  if (s === '7#5' || s === '9#5') {
    return {
      chordId: s === '9#5' ? '9#5' : '7#5',
      scaleId: 'sp-28', // Whole Tone
      altScaleId: 'sp-21',
      rationale: 'Dominante aumentado (#5): Escala de Tonos Enteros (o Alterada).',
    };
  }
  if (s === '7sus4' || s === '7sus' || s === 'sus4') {
    return {
      chordId: '7sus4',
      scaleId: 'sp-5', // Mixolydian
      altScaleId: 'sp-2',
      rationale: 'Dominante suspendido (ii sobre bajo V, ej. Dm7/G): Mixolidia (misma colección que ii Dórico).',
    };
  }
  if (s === '9sus4' || s === '9sus') {
    return {
      chordId: '9sus4',
      scaleId: 'sp-5',
      rationale: 'Dominante 9sus4 (ii7 sobre V): escala Mixolidia.',
    };
  }
  if (s === '9') {
    return {
      chordId: '9',
      scaleId: ctx.includes('lydian') || ctx.includes('bvii') ? 'sp-18' : 'sp-5',
      altScaleId: 'sp-18',
      rationale: 'Dominante 9.ª: escala Mixolidia (o Lidia Dominante si funciona como bVII9 / sustituto).',
    };
  }
  if (s === '13') {
    return {
      chordId: '13',
      scaleId: 'sp-5',
      rationale: 'Dominante 13.ª: escala Mixolidia.',
    };
  }
  if (s === '7') {
    const isSecondaryMinor = ctx.includes('v7/ii') || ctx.includes('v7/vi') || ctx.includes('v7/iii') || ctx.includes('minor');
    return {
      chordId: '7',
      scaleId: isSecondaryMinor ? 'sp-12' : 'sp-5',
      altScaleId: isSecondaryMinor ? 'sp-27' : 'sp-12',
      rationale: isSecondaryMinor
        ? 'Dominante hacia acorde menor (con b9/b13 del modo menor armónico): Mixolidia b9 b13 (5.º modo Menor Armónica).'
        : 'Dominante V7 diatónico: escala Mixolidia (o Mixolidia b9 b13 al tomar préstamos del menor paralelo).',
    };
  }

  // Plain major triad
  return {
    chordId: 'maj',
    scaleId: 'sp-1',
    altScaleId: 'sp-22',
    rationale: 'Acorde mayor de tónica: escala Mayor / Jónica.',
  };
}

/**
 * Parses a chord or modal symbol (e.g. "Dm7", "Dø7", "G7b9", "Abm7/Db", "G Dorian")
 * with optional semitone transposition `semiShift`, and resolves both its exact
 * `CHORD_LIBRARY_CATALOG` entry (Parte III/IV) and its `LATARSKI_SCALE_PATTERNS` entry (Parte VII/IV).
 */
export function resolveChordAndScaleLink(
  rawSymbol: string,
  semiShift = 0,
  preferFlatsOverride?: boolean,
  contextHint?: string
): ResolvedChordScaleLink | null {
  const trimmed = rawSymbol.trim();
  if (!trimmed) return null;

  // Handle modal reference like "G Dorian", "A Dorian", "G Mixolydian"
  const modalMatch = trimmed.match(/^([A-G][#b]?)\s+(dorian|dórico|mixolydian|mixolidio|ionian|jónico|lydian|lidio|phrygian|frigio|aeolian|eólico|locrian|locrio)$/i);
  if (modalMatch) {
    const basePc = NOTE_TO_PC[modalMatch[1]];
    if (basePc === undefined) return null;
    const rootPc = ((basePc + semiShift) % 12 + 12) % 12;
    const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
    const preferFlats = preferFlatsOverride ?? keyObj.preferFlats;
    const rootSym = formatRoot(rootPc, preferFlats);
    const modeLower = modalMatch[2].toLowerCase();

    let scaleId = 'sp-2';
    let chordId = 'm7';
    let modeDisplay = 'Dórico';
    if (modeLower.startsWith('mixo')) {
      scaleId = 'sp-5';
      chordId = '7';
      modeDisplay = 'Mixolidio';
    } else if (modeLower.startsWith('ion') || modeLower.startsWith('jón')) {
      scaleId = 'sp-1';
      chordId = 'maj7';
      modeDisplay = 'Jónico';
    } else if (modeLower.startsWith('lyd') || modeLower.startsWith('lid')) {
      scaleId = 'sp-4';
      chordId = 'maj7#11';
      modeDisplay = 'Lidio';
    } else if (modeLower.startsWith('phr') || modeLower.startsWith('fri')) {
      scaleId = 'sp-3';
      chordId = 'm7';
      modeDisplay = 'Frigio';
    } else if (modeLower.startsWith('aeo') || modeLower.startsWith('eól')) {
      scaleId = 'sp-6';
      chordId = 'm7';
      modeDisplay = 'Eólico';
    } else if (modeLower.startsWith('loc')) {
      scaleId = 'sp-7';
      chordId = 'm7b5';
      modeDisplay = 'Locrio';
    }

    const chordItem = findChord(chordId);
    const { item: scaleItem, idx: scaleIdx } = findScale(scaleId);
    return {
      rawSymbol: trimmed,
      displaySymbol: `${rootSym} ${modeDisplay}`,
      rootPc,
      rootSym,
      preferFlats,
      chordItem,
      latarskiChordPage: findLatarskiPage(chordId),
      scaleItem,
      scaleIdx,
      altScaleItem: null,
      altScaleIdx: -1,
      scaleRationale: `Centro modal ${rootSym} ${modeDisplay}: los outlines bebop implican movimiento ii–V interno sobre el pedal modal.`,
      chordTones: chordItem ? buildTransposedTones(chordItem.tones, rootPc, preferFlats) : [],
      scaleTones: scaleItem ? buildTransposedTones(scaleItem.tones, rootPc, preferFlats) : [],
      isModalRef: true,
    };
  }

  // Handle slash dominant suspension like "Abm7/Db" or "Dm7/G" or "F/G"
  const slashMatch = trimmed.match(/^([A-G][#b]?)([^/\s]*)\/([A-G][#b]?)$/);
  if (slashMatch) {
    const upperPc = NOTE_TO_PC[slashMatch[1]];
    const bassPc = NOTE_TO_PC[slashMatch[3]];
    if (upperPc !== undefined && bassPc !== undefined) {
      const shiftedUpperPc = ((upperPc + semiShift) % 12 + 12) % 12;
      const shiftedBassPc = ((bassPc + semiShift) % 12 + 12) % 12;
      const keyObj = LATARSKI_KEYS.find((k) => k.pc === shiftedBassPc) || LATARSKI_KEYS[0];
      const preferFlats = preferFlatsOverride ?? keyObj.preferFlats;
      const upperSym = formatRoot(shiftedUpperPc, preferFlats);
      const bassSym = formatRoot(shiftedBassPc, preferFlats);
      const chordItem = findChord('9sus4') || findChord('7sus4');
      const { item: scaleItem, idx: scaleIdx } = findScale('sp-5'); // Mixolydian on bass root
      const { item: altScaleItem, idx: altScaleIdx } = findScale('sp-2');
      return {
        rawSymbol: trimmed,
        displaySymbol: `${upperSym}${slashMatch[2]}/${bassSym}`,
        rootPc: shiftedBassPc,
        rootSym: bassSym,
        preferFlats,
        chordItem,
        latarskiChordPage: findLatarskiPage('9sus4'),
        scaleItem,
        scaleIdx,
        altScaleItem,
        altScaleIdx,
        scaleRationale: `Sonoridad de dominante suspendido (${bassSym}9sus4 = acorde ii sobre bajo V): escala ${bassSym} Mixolidia (equivale a ${upperSym} Dórica).`,
        chordTones: chordItem ? buildTransposedTones(chordItem.tones, shiftedBassPc, preferFlats) : [],
        scaleTones: scaleItem ? buildTransposedTones(scaleItem.tones, shiftedBassPc, preferFlats) : [],
        isModalRef: false,
      };
    }
  }

  // Standard chord symbol: Root + quality
  const chordMatch = trimmed.match(/^([A-G][#b]?)(.*)$/);
  if (!chordMatch) return null;
  const basePc = NOTE_TO_PC[chordMatch[1]];
  if (basePc === undefined) return null;

  const rootPc = ((basePc + semiShift) % 12 + 12) % 12;
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
  const preferFlats =
    preferFlatsOverride ??
    (semiShift === 0
      ? chordMatch[1].includes('b') || chordMatch[1] === 'F'
      : keyObj.preferFlats);
  const rootSym = formatRoot(rootPc, preferFlats);
  const rawSuffix = chordMatch[2] || '';

  const qRes = resolveQuality(rawSuffix, contextHint);
  const chordItem = findChord(qRes.chordId);
  const { item: scaleItem, idx: scaleIdx } = findScale(qRes.scaleId);
  const altRes = qRes.altScaleId ? findScale(qRes.altScaleId) : { item: null, idx: -1 };

  return {
    rawSymbol: trimmed,
    displaySymbol: `${rootSym}${rawSuffix}`,
    rootPc,
    rootSym,
    preferFlats,
    chordItem,
    latarskiChordPage: findLatarskiPage(qRes.chordId),
    scaleItem,
    scaleIdx,
    altScaleItem: altRes.item,
    altScaleIdx: altRes.idx,
    scaleRationale: qRes.rationale,
    chordTones: chordItem ? buildTransposedTones(chordItem.tones, rootPc, preferFlats) : [],
    scaleTones: scaleItem ? buildTransposedTones(scaleItem.tones, rootPc, preferFlats) : [],
    isModalRef: false,
  };
}
