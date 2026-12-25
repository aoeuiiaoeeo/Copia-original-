import {
  CHORD_LIBRARY_CATALOG,
  CHORD_ORBITS_40,
  CHORD_PROGRESSIONS,
  COCHRANE_BOOK_GROUPS,
  CRESPO_FLAT_ITEMS,
  JORGE_FERNANDEZ_SCALES,
  LATARSKI_SCALES,
  LATARSKI_SCALE_PATTERNS,
  TRACKS_PROG,
  parseCochraneDegrees,
} from '../engine/workbookEngine';
import {
  ALL_LEAVITT_STUDIES_FLAT,
  ALL_LINEAR_FIGURES_FLAT,
  ALL_LINEAR_STANDARDS,
  ALL_STUMP_FIGURES_FLAT,
  ALL_THEORY_SCALES_FLAT,
  EXTENDED_STUMP_SCALES,
  LEAVITT_SCALE_SYSTEMS,
} from '../data/fretboardExtendedSources';
import { transposeChordText } from '../data/joeStumpTypes';
import {
  HARMONIC_PROGRESSIONS,
  ParsedChord,
  mod12,
  parseProgressionString,
  pcToName,
} from './harmonicGeometry';

export type LibraryBookId =
  | 'part1_crespo'
  | 'part2_latarski'
  | 'part3_chords'
  | 'part7_patterns'
  | 'part8_cochrane'
  | 'part9_orbits'
  | 'part10_stump'
  | 'part11_theory'
  | 'part12_linear'
  | 'part13_leavitt'
  | 'part15_geometry';

export interface LibraryBookMeta {
  id: LibraryBookId;
  shortLabel: string;
  fullLabel: string;
  partLabel: string;
  count: number;
}

export interface LibraryScaleItem {
  id: string;
  bookId: LibraryBookId;
  bookLabel: string;
  group: string;
  name: string;
  formula: string;
  semitones: number[]; // Unique sorted intervals relative to root (0..11), starting with 0
  degrees?: string[];
  chordContext?: string;
}

export interface LibraryProgressionItem {
  id: string;
  bookId: LibraryBookId;
  bookLabel: string;
  group: string;
  name: string;
  rawChordsText: string; // Written in origKeyPc
  origKeyPc: number;
  description?: string;
  romanPreview?: string;
}

export interface ResolvedLibraryScale {
  item: LibraryScaleItem;
  rootPc: number;
  rootName: string;
  pcs: number[]; // Pitch classes 0..11 starting with rootPc
  midis: number[]; // Ascending playable MIDI notes (root..root+12)
  noteNames: string[];
  label: string;
  shortLabel: string;
  formula: string;
}

export interface ResolvedLibraryProgression {
  item: LibraryProgressionItem;
  keyPc: number;
  chordsText: string; // Transposed clean space-separated chord symbols
  chords: ParsedChord[];
  displayPreview: string;
}

const BOOK_DEFS: Record<LibraryBookId, { partLabel: string; shortLabel: string; fullLabel: string }> = {
  part1_crespo: {
    partLabel: 'Parte I',
    shortLabel: 'I · Néstor Crespo',
    fullLabel: 'Parte I · Néstor Crespo (Escalas y Arpegios)',
  },
  part2_latarski: {
    partLabel: 'Parte II',
    shortLabel: 'II · Don Latarski (Arpeggios)',
    fullLabel: 'Parte II · Don Latarski (Arpeggios for Guitar)',
  },
  part3_chords: {
    partLabel: 'Parte III',
    shortLabel: 'III · Biblioteca de Acordes',
    fullLabel: 'Parte III · Biblioteca de Acordes',
  },
  part7_patterns: {
    partLabel: 'Parte VII',
    shortLabel: 'VII · Scale Patterns',
    fullLabel: 'Parte VII · Scale Patterns (Latarski & J. Fernández)',
  },
  part8_cochrane: {
    partLabel: 'Parte VIII',
    shortLabel: 'VIII · Enciclopedia Cochrane',
    fullLabel: 'Parte VIII · Enciclopedia Cochrane (2.ª Ed.)',
  },
  part9_orbits: {
    partLabel: 'Parte IX',
    shortLabel: 'IX · Órbitas de Acordes',
    fullLabel: 'Parte IX · Embellecimientos & Órbitas (Latarski)',
  },
  part10_stump: {
    partLabel: 'Parte X',
    shortLabel: 'X · Joe Stump',
    fullLabel: 'Parte X · Joe Stump (Metal Chop Shop & Sweep Picking)',
  },
  part11_theory: {
    partLabel: 'Parte XI',
    shortLabel: 'XI · Teoría Integral',
    fullLabel: 'Parte XI · Teoría Musical Integral (Latarski & Kolb)',
  },
  part12_linear: {
    partLabel: 'Parte XII',
    shortLabel: 'XII · Armonía Lineal (Ligon)',
    fullLabel: 'Parte XII · Armonía Lineal (Bert Ligon)',
  },
  part13_leavitt: {
    partLabel: 'Parte XIII',
    shortLabel: 'XIII · Modern Method (Leavitt)',
    fullLabel: 'Parte XIII · A Modern Method for Guitar (W. Leavitt)',
  },
  part15_geometry: {
    partLabel: 'Parte XV',
    shortLabel: 'XV · Geometría Armónica',
    fullLabel: 'Parte XV · Geometría Armónica (Neo-Riemanniano & Chew)',
  },
};

function normalizeSemitones(raw: number[]): number[] {
  const unique = Array.from(new Set(raw.map((s) => mod12(s)))).sort((a, b) => a - b);
  if (!unique.includes(0)) unique.unshift(0);
  else if (unique[0] !== 0) {
    const rest = unique.filter((x) => x !== 0);
    return [0, ...rest];
  }
  return unique;
}

const DEFAULT_DEGREE_MAP: Record<number, string> = {
  0: '1',
  1: '♭2',
  2: '2',
  3: '♭3',
  4: '3',
  5: '4',
  6: '♯4',
  7: '5',
  8: '♭6',
  9: '6',
  10: '♭7',
  11: '7',
};

function formatFormulaFromDegrees(degrees: string[], semis: number[]): string {
  if (degrees.length > 0) return degrees.join(' – ');
  return semis.map((s) => DEFAULT_DEGREE_MAP[s] ?? String(s)).join(' – ');
}

function stripDiacriticsLower(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function buildAllLibraryScales(): LibraryScaleItem[] {
  const items: LibraryScaleItem[] = [];

  // 1. Parte I — Néstor Crespo (34 items)
  CRESPO_FLAT_ITEMS.forEach((it, idx) => {
    const semis = normalizeSemitones(it.tones.map((t) => t.semi));
    const degs = it.tones.map((t) => t.deg);
    items.push({
      id: `p1-crespo-${idx}`,
      bookId: 'part1_crespo',
      bookLabel: BOOK_DEFS.part1_crespo.shortLabel,
      group: `Lección ${it.lessonNum} · ${it.lessonTitle}`,
      name: it.name,
      formula: formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: it.chord,
    });
  });

  // 2. Parte II — Don Latarski (14 scales)
  Object.entries(LATARSKI_SCALES).forEach(([scaleName, pairs], idx) => {
    const semis = normalizeSemitones(pairs.map(([s]) => s));
    const degs = pairs.map(([, d]) => d);
    items.push({
      id: `p2-latarski-${idx}`,
      bookId: 'part2_latarski',
      bookLabel: BOOK_DEFS.part2_latarski.shortLabel,
      group: 'Escalas de Arpeggios for Guitar',
      name: scaleName,
      formula: formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
    });
  });

  // 3. Parte VII — Scale Patterns (29 Latarski + 3 Jorge Fernández)
  LATARSKI_SCALE_PATTERNS.forEach((sp) => {
    const semis = normalizeSemitones(sp.tones.map(([s]) => s));
    const degs = sp.tones.map(([, d]) => d);
    items.push({
      id: `p7-latarski-${sp.id}`,
      bookId: 'part7_patterns',
      bookLabel: BOOK_DEFS.part7_patterns.shortLabel,
      group: `${sp.family} (p. ${sp.page})`,
      name: sp.name,
      formula: sp.formula || formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: sp.primaryChords,
    });
  });

  JORGE_FERNANDEZ_SCALES.forEach((jf) => {
    const semis = normalizeSemitones(jf.tones.map(([s]) => s));
    const degs = jf.tones.map(([, d]) => d);
    items.push({
      id: `p7-jf-${jf.id}`,
      bookId: 'part7_patterns',
      bookLabel: BOOK_DEFS.part7_patterns.shortLabel,
      group: 'Jorge Fernández · Escalas Simétricas',
      name: jf.name,
      formula: jf.formula || formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: jf.usage,
    });
  });

  // 4. Parte VIII — Enciclopedia Cochrane (216 groups, all modes parsed from degree strings)
  COCHRANE_BOOK_GROUPS.forEach((grp) => {
    const chLabel = String(grp.ch || 'Otros capítulos').trim();
    grp.modes.forEach((modeEntry, mIdx) => {
      const rawEntry = modeEntry as unknown;
      let modeName = `Modo ${mIdx + 1}`;
      let degStr = '1 3 5';
      let note = '';
      if (Array.isArray(rawEntry)) {
        modeName = String(rawEntry[0] || modeName);
        degStr = String(rawEntry[1] || degStr);
        note = String(rawEntry[2] || '');
      } else if (rawEntry && typeof rawEntry === 'object') {
        const obj = rawEntry as { name?: string; degStr?: string; note?: string };
        modeName = String(obj.name || modeName);
        degStr = String(obj.degStr || degStr);
        note = String(obj.note || '');
      }
      const parsedTokens = parseCochraneDegrees(degStr);
      if (!parsedTokens || parsedTokens.length < 3) return;
      const semis = normalizeSemitones(
        parsedTokens.map((tok) => (typeof tok === 'number' ? tok : tok.semi))
      );
      const cleanDegs = parsedTokens.map((tok) =>
        typeof tok === 'number' ? DEFAULT_DEGREE_MAP[mod12(tok)] ?? String(tok) : tok.deg
      );
      items.push({
        id: `p8-coch-${grp.id}-m${mIdx}`,
        bookId: 'part8_cochrane',
        bookLabel: BOOK_DEFS.part8_cochrane.shortLabel,
        group: `${chLabel} :: ${grp.name}`,
        name: `${modeName} (${grp.name})`,
        formula: cleanDegs.length ? cleanDegs.join(' – ') : formatFormulaFromDegrees([], semis),
        semitones: semis,
        degrees: cleanDegs,
        chordContext: note || undefined,
      });
    });
  });

  // 5. Parte IX — Don Latarski Chord Orbits (40 chord-scale/arpeggio orbits)
  CHORD_ORBITS_40.forEach((orb, idx) => {
    const semis = normalizeSemitones(orb.tones.map(([s]) => s));
    const degs = orb.tones.map(([, d]) => d);
    items.push({
      id: `p9-orbit-${idx}`,
      bookId: 'part9_orbits',
      bookLabel: BOOK_DEFS.part9_orbits.shortLabel,
      group: `${orb.family} (p. ${orb.page})`,
      name: `${orb.name} (${orb.sym})`,
      formula: orb.formula || formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: orb.comment,
    });
  });

  // 6. Parte X — Joe Stump (34 scales & sweep arpeggios)
  EXTENDED_STUMP_SCALES.forEach((st) => {
    const semis = normalizeSemitones(st.tones.map(([s]) => s));
    const degs = st.tones.map(([, d]) => d);
    items.push({
      id: `p10-stump-${st.id}`,
      bookId: 'part10_stump',
      bookLabel: BOOK_DEFS.part10_stump.shortLabel,
      group: st.family,
      name: st.nameEs,
      formula: formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: st.isScale ? 'Escala' : 'Arpegio Sweep',
    });
  });

  // 7. Parte XI — Teoría Musical Integral (50 scales)
  ALL_THEORY_SCALES_FLAT.forEach((th) => {
    const semis = normalizeSemitones(th.tones.map(([s]) => s));
    const degs = th.tones.map(([, d]) => d);
    items.push({
      id: `p11-theory-${th.id}`,
      bookId: 'part11_theory',
      bookLabel: BOOK_DEFS.part11_theory.shortLabel,
      group: `Unidad ${th.unitNum} · ${th.categoryLabel}`,
      name: th.name,
      formula: formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
    });
  });

  // 8. Parte XIII — William Leavitt (15 scale systems Vol. 1–3)
  LEAVITT_SCALE_SYSTEMS.forEach((lv) => {
    const semis = normalizeSemitones(lv.tones.map(([s]) => s));
    const degs = lv.tones.map(([, d]) => d);
    items.push({
      id: `p13-leavitt-${lv.id}`,
      bookId: 'part13_leavitt',
      bookLabel: BOOK_DEFS.part13_leavitt.shortLabel,
      group: `Vol. ${lv.volume} · ${lv.groupLabel}`,
      name: lv.name,
      formula: formatFormulaFromDegrees(degs, semis),
      semitones: semis,
      degrees: degs,
      chordContext: lv.subtitle,
    });
  });

  return items;
}

function buildChordProgressionTextFromCatalog(
  steps: { semi: number; typeId: string; roman: string }[]
): string {
  const byId = new Map(CHORD_LIBRARY_CATALOG.map((c) => [c.id, c]));
  return steps
    .map((st) => {
      const root = pcToName(mod12(st.semi), false);
      const cat = byId.get(st.typeId);
      const rawSym = cat?.sym ?? '';
      // Map workbook chord symbols to clean canonical parseChordToken suffixes
      const suffix =
        rawSym === 'maj' || rawSym === 'M'
          ? ''
          : rawSym
              .replace(/^Δ/, 'maj7')
              .replace(/mΔ/, 'mmaj7');
      return `${root}${suffix}`;
    })
    .join(' ');
}

function buildAllLibraryProgressions(): LibraryProgressionItem[] {
  const items: LibraryProgressionItem[] = [];

  // 1. Parte I — Néstor Crespo Backing Track Progressions (unique harmonic templates in C / original key)
  const seenCrespoSeq = new Set<string>();
  TRACKS_PROG.forEach(([trackNum, rawText]) => {
    if (trackNum === '55') {
      // Standard 12-bar Blues in F (origKeyPc = 5)
      items.push({
        id: 'p1-track-55',
        bookId: 'part1_crespo',
        bookLabel: BOOK_DEFS.part1_crespo.shortLabel,
        group: 'Pistas de Acompañamiento',
        name: 'Track 55 · Blues de 12 compases',
        rawChordsText: 'F7 Bb7 F7 F7 Bb7 Bb7 F7 D7 Gm7 C7 F7 C7',
        origKeyPc: 5,
        description: 'Forma clásica de blues de 12 compases del cuaderno de Néstor Crespo.',
      });
      return;
    }

    const parsed = parseProgressionString(rawText);
    if (parsed.length < 2) return;

    // Crespo pairs odd tracks in C (pc=0) with even tracks transposed to G (pc=7)
    const num = parseInt(trackNum, 10);
    const isEvenDuplicatePair = num >= 27 && num <= 54 && num % 2 === 0 && num !== 36 && num !== 52;
    if (isEvenDuplicatePair) return;

    const origKeyPc = num === 51 ? 0 : 0; // All odd tracks 27..53 are rooted in C (51 is cycle E7-A7-D7-G7 in C)
    const dedupKey = parsed.map((c) => c.symbol).join('|');
    if (seenCrespoSeq.has(dedupKey)) return;
    seenCrespoSeq.add(dedupKey);

    items.push({
      id: `p1-track-${trackNum}`,
      bookId: 'part1_crespo',
      bookLabel: BOOK_DEFS.part1_crespo.shortLabel,
      group: 'Pistas de Acompañamiento',
      name: `Track ${trackNum} · ${rawText}`,
      rawChordsText: rawText,
      origKeyPc,
      description: `Progresión de acompañamiento real (Pista ${trackNum}) de Néstor Crespo.`,
    });
  });

  // 2. Parte III — Biblioteca de Acordes (6 real progressions)
  CHORD_PROGRESSIONS.filter((p) => p.id !== 'custom' && p.steps.length >= 2).forEach((prog) => {
    const chordsText = buildChordProgressionTextFromCatalog(prog.steps);
    const parsed = parseProgressionString(chordsText);
    if (parsed.length < 2) return;
    items.push({
      id: `p3-chord-${prog.id}`,
      bookId: 'part3_chords',
      bookLabel: BOOK_DEFS.part3_chords.shortLabel,
      group: 'Progresiones Fundamentales',
      name: prog.name,
      rawChordsText: chordsText,
      origKeyPc: 0,
      romanPreview: prog.steps.map((s) => s.roman).join(' – '),
    });
  });

  // 3. Parte X — Joe Stump (Real progressions from Metal Chop Shop & Sweep Picking figures)
  const seenStump = new Set<string>();
  ALL_STUMP_FIGURES_FLAT.forEach((entry) => {
    const fig = entry.figure;
    const raw = (fig.chordProg || '').trim();
    if (!raw) return;
    const parsed = parseProgressionString(raw);
    if (parsed.length < 2) return;
    const origKeyPc = mod12(fig.origKeyPc ?? 0);
    const key = `${origKeyPc}:${parsed.map((c) => c.symbol).join('|')}`;
    if (seenStump.has(key)) return;
    seenStump.add(key);

    items.push({
      id: `p10-stump-${entry.id}`,
      bookId: 'part10_stump',
      bookLabel: BOOK_DEFS.part10_stump.shortLabel,
      group: entry.groupLabel,
      name: `${fig.fig} · ${fig.title}`,
      rawChordsText: parsed.map((c) => c.symbol).join(' '),
      origKeyPc,
      description: fig.description,
    });
  });

  // 4. Parte XI — Teoría Musical Integral (Real Unit 6, 7 & 8 harmony & blues progressions)
  const theoryProgs: Array<{
    id: string;
    group: string;
    name: string;
    chordsText: string;
    roman: string;
    desc: string;
  }> = [
    {
      id: 'p11-u6-maj',
      group: 'Unidad 6 · Cadencias y Escala Mayor',
      name: 'Cadencia Mayor Fundamental (I – IV – V – I)',
      chordsText: 'C F G C',
      roman: 'I – IV – V – I',
      desc: 'Progresión diatónica base de entrenamiento auditivo en modo mayor.',
    },
    {
      id: 'p11-u6-min',
      group: 'Unidad 6 · Cadencias Menores',
      name: 'Cadencia Menor Natural (i – iv – v – i)',
      chordsText: 'Cm Fm Gm Cm',
      roman: 'i – iv – v – i',
      desc: 'Progresión tonal en modo menor natural (eólico).',
    },
    {
      id: 'p11-u6-maj-rel',
      group: 'Unidad 6 · Cadencias y Escala Mayor',
      name: 'Círculo con Relativa Menor (I – vi – V – I)',
      chordsText: 'C Am G C',
      roman: 'I – vi – V – I',
      desc: 'Enlace diatónico entre tónica, relativa menor y dominante.',
    },
    {
      id: 'p11-u6-min-bvi',
      group: 'Unidad 6 · Cadencias Menores',
      name: 'Cadencia Menor con ♭VI (i – ♭VI – v – i)',
      chordsText: 'Cm Ab Gm Cm',
      roman: 'i – ♭VI – v – i',
      desc: 'Movimiento característico del modo menor hacia la submediante mayor.',
    },
    {
      id: 'p11-u7-50s',
      group: 'Unidad 7 · Progresiones e Intercambio Modal',
      name: 'Progresión Clásica (I – vi – IV – V)',
      chordsText: 'C Am F G',
      roman: 'I – vi – IV – V',
      desc: 'Progresión diatónica de cuatro compases en modo mayor.',
    },
    {
      id: 'p11-u7-turnaround',
      group: 'Unidad 7 · Progresiones e Intercambio Modal',
      name: 'Cadencia Pre-Dominante (I – IV – ii – V)',
      chordsText: 'C F Dm G',
      roman: 'I – IV – ii – V',
      desc: 'Sustitución de subdominante por super-tónica rumbo a la dominante.',
    },
    {
      id: 'p11-u7-mixo',
      group: 'Unidad 7 · Progresiones e Intercambio Modal',
      name: 'Intercambio Mixolidio (I – ♭VII – IV – I)',
      chordsText: 'C Bb F C',
      roman: 'I – ♭VII – IV – I',
      desc: 'Préstamo modal del séptimo grado bemol propio del rock y modal.',
    },
    {
      id: 'p11-u7-plagal-min',
      group: 'Unidad 7 · Progresiones e Intercambio Modal',
      name: 'Cadencia Plagal Menor (I – IV – iv – I)',
      chordsText: 'C F Fm C',
      roman: 'I – IV – iv – I',
      desc: 'Intercambio modal desde la tonalidad menor paralela (subdominante menor).',
    },
    {
      id: 'p11-u7-aeolian-cad',
      group: 'Unidad 7 · Progresiones e Intercambio Modal',
      name: 'Cadencia Épica Eólica (I – ♭VI – ♭VII – I)',
      chordsText: 'C Ab Bb C',
      roman: 'I – ♭VI – ♭VII – I',
      desc: 'Préstamo de ♭VI y ♭VII desde el modo menor paralelo hacia la tónica mayor.',
    },
    {
      id: 'p11-u8-blues12',
      group: 'Unidad 8 · Formas de Blues',
      name: 'Blues Mayor de 12 Compases',
      chordsText: 'C7 F7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7',
      roman: 'I7 – IV7 – I7 – V7 – IV7 – I7',
      desc: 'Estructura completa de blues de 12 compases con dominantes.',
    },
    {
      id: 'p11-u8-blues-min',
      group: 'Unidad 8 · Formas de Blues',
      name: 'Blues Menor (i7 – iv7 – i7 – ♭VI7 – V7 – i7)',
      chordsText: 'Cm7 Fm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 Ab7 G7 Cm7 G7',
      roman: 'i7 – iv7 – i7 – ♭VI7 – V7 – i7',
      desc: 'Progresión de blues menor con turnaround ♭VI7 – V7.',
    },
  ];
  theoryProgs.forEach((tp) => {
    items.push({
      id: tp.id,
      bookId: 'part11_theory',
      bookLabel: BOOK_DEFS.part11_theory.shortLabel,
      group: tp.group,
      name: tp.name,
      rawChordsText: tp.chordsText,
      origKeyPc: 0,
      romanPreview: tp.roman,
      description: tp.desc,
    });
  });

  // 5. Parte XII — Armonía Lineal (Bert Ligon): ALL 6 Jazz Standards + Multi-Chord Figures
  ALL_LINEAR_STANDARDS.forEach((std) => {
    const allChords: string[] = [];
    std.sections.forEach((sec) => {
      sec.measures.forEach((m) => {
        m.chords.forEach((c) => {
          if (c && c.symbol) allChords.push(c.symbol);
        });
      });
    });
    const parsedAll = parseProgressionString(allChords.join(' '));
    if (parsedAll.length >= 2) {
      items.push({
        id: `p12-std-${std.id}`,
        bookId: 'part12_linear',
        bookLabel: BOOK_DEFS.part12_linear.shortLabel,
        group: '6 Estándares de Jazz (Bert Ligon)',
        name: `${std.title} (${std.formSummary})`,
        rawChordsText: parsedAll.map((c) => c.symbol).join(' '),
        origKeyPc: mod12(std.origKeyPc),
        description: std.studyTip,
      });
    }
  });

  const seenLigonFig = new Set<string>();
  ALL_LINEAR_FIGURES_FLAT.forEach((entry) => {
    const fig = entry.figure;
    const raw = (fig.chordProg || '').trim();
    if (!raw) return;
    const parsed = parseProgressionString(raw);
    if (parsed.length < 2) return;
    const origKeyPc = mod12(fig.origKeyPc ?? 0);
    const dedup = `${origKeyPc}:${parsed.map((c) => c.symbol).join('|')}`;
    if (seenLigonFig.has(dedup)) return;
    seenLigonFig.add(dedup);

    items.push({
      id: `p12-fig-${entry.id}`,
      bookId: 'part12_linear',
      bookLabel: BOOK_DEFS.part12_linear.shortLabel,
      group: entry.groupLabel,
      name: `${fig.fig} · ${fig.title}`,
      rawChordsText: parsed.map((c) => c.symbol).join(' '),
      origKeyPc,
      description: fig.description,
    });
  });

  // 6. Parte XIII — A Modern Method for Guitar (William Leavitt Vol. 1–3)
  const seenLeavitt = new Set<string>();
  ALL_LEAVITT_STUDIES_FLAT.forEach((entry) => {
    const fig = entry.figure;
    const raw = (fig.chordProg || '').trim();
    if (!raw) return;
    const parsed = parseProgressionString(raw);
    if (parsed.length < 2) return;
    const distinctSyms = new Set(parsed.map((c) => c.symbol));
    if (distinctSyms.size < 2 && parsed.length < 3) return;
    const origKeyPc = mod12(fig.origKeyPc ?? 0);
    const dedup = `${origKeyPc}:${parsed.map((c) => c.symbol).join('|')}`;
    if (seenLeavitt.has(dedup)) return;
    seenLeavitt.add(dedup);

    items.push({
      id: `p13-leavitt-${entry.id}`,
      bookId: 'part13_leavitt',
      bookLabel: BOOK_DEFS.part13_leavitt.shortLabel,
      group: entry.groupLabel,
      name: `${fig.fig} · ${fig.title}`,
      rawChordsText: parsed.map((c) => c.symbol).join(' '),
      origKeyPc,
      description: fig.description,
    });
  });

  // 7. Parte XV — Geometría Armónica (Neo-Riemannian, Cohn, Chew, Baroque cycles)
  HARMONIC_PROGRESSIONS.forEach((hp) => {
    const parsed = parseProgressionString(hp.chordsText);
    if (parsed.length < 2) return;
    // Reference key: Am cadence -> 9, G romantic -> 7, A chain -> 9, others -> 0
    const origKeyPc =
      hp.id === 'minor-cadence-spiral'
        ? 9
        : hp.id === 'romantic-chromatic'
        ? 7
        : hp.id === 'neo-riemannian-chain'
        ? 9
        : 0;
    items.push({
      id: `p15-geo-${hp.id}`,
      bookId: 'part15_geometry',
      bookLabel: BOOK_DEFS.part15_geometry.shortLabel,
      group: 'Geometría Armónica & Neo-Riemanniana',
      name: hp.name,
      rawChordsText: hp.chordsText,
      origKeyPc,
      description: hp.descriptionEs,
    });
  });

  return items;
}

export const LIBRARY_SCALES: LibraryScaleItem[] = buildAllLibraryScales();
export const LIBRARY_PROGRESSIONS: LibraryProgressionItem[] = buildAllLibraryProgressions();

export function getScaleBooksMeta(): LibraryBookMeta[] {
  const counts = new Map<LibraryBookId, number>();
  for (const s of LIBRARY_SCALES) {
    counts.set(s.bookId, (counts.get(s.bookId) ?? 0) + 1);
  }
  return (Object.keys(BOOK_DEFS) as LibraryBookId[])
    .filter((id) => (counts.get(id) ?? 0) > 0)
    .map((id) => ({
      id,
      ...BOOK_DEFS[id],
      count: counts.get(id) ?? 0,
    }));
}

export function getProgressionBooksMeta(): LibraryBookMeta[] {
  const counts = new Map<LibraryBookId, number>();
  for (const p of LIBRARY_PROGRESSIONS) {
    counts.set(p.bookId, (counts.get(p.bookId) ?? 0) + 1);
  }
  return (Object.keys(BOOK_DEFS) as LibraryBookId[])
    .filter((id) => (counts.get(id) ?? 0) > 0)
    .map((id) => ({
      id,
      ...BOOK_DEFS[id],
      count: counts.get(id) ?? 0,
    }));
}

export function getCochraneScaleChapters(): Array<{ id: string; label: string; count: number }> {
  const map = new Map<string, number>();
  for (const s of LIBRARY_SCALES) {
    if (s.bookId !== 'part8_cochrane') continue;
    const chLabel = s.group.split(' :: ')[0] || s.group;
    map.set(chLabel, (map.get(chLabel) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([label, count]) => ({
    id: label,
    label: `${label} (${count})`,
    count,
  }));
}

export function filterLibraryScales(
  bookId: LibraryBookId | 'all',
  query: string,
  cochraneChapter?: string
): LibraryScaleItem[] {
  const q = stripDiacriticsLower(query.trim());
  return LIBRARY_SCALES.filter((s) => {
    if (bookId !== 'all' && s.bookId !== bookId) return false;
    if (bookId === 'part8_cochrane' && cochraneChapter && cochraneChapter !== 'all') {
      const chPart = s.group.split(' :: ')[0] || s.group;
      if (chPart !== cochraneChapter) return false;
    }
    if (!q) return true;
    const hay = stripDiacriticsLower(`${s.name} ${s.group} ${s.formula} ${s.bookLabel} ${s.chordContext || ''}`);
    return hay.includes(q);
  });
}

export function filterLibraryProgressions(
  bookId: LibraryBookId | 'all',
  query: string
): LibraryProgressionItem[] {
  const q = stripDiacriticsLower(query.trim());
  return LIBRARY_PROGRESSIONS.filter((p) => {
    if (bookId !== 'all' && p.bookId !== bookId) return false;
    if (!q) return true;
    const hay = stripDiacriticsLower(
      `${p.name} ${p.group} ${p.rawChordsText} ${p.bookLabel} ${p.romanPreview || ''} ${p.description || ''}`
    );
    return hay.includes(q);
  });
}

export function resolveLibraryScaleForKey(
  item: LibraryScaleItem,
  keyPc: number,
  preferFlats = false
): ResolvedLibraryScale {
  const rootPc = mod12(keyPc);
  const rootName = pcToName(rootPc, preferFlats);
  const pcs = item.semitones.map((semi) => mod12(rootPc + semi));
  const noteNames = pcs.map((pc) => pcToName(pc, preferFlats));
  const baseMidi = 60 + rootPc;
  const midis = [...item.semitones.map((s) => baseMidi + s), baseMidi + 12];
  return {
    item,
    rootPc,
    rootName,
    pcs,
    midis,
    noteNames,
    label: `${rootName} ${item.name} (${item.bookLabel})`,
    shortLabel: `${rootName} ${item.name}`,
    formula: item.formula,
  };
}

export function resolveLibraryProgressionForKey(
  item: LibraryProgressionItem,
  keyPc: number,
  preferFlats = false
): ResolvedLibraryProgression {
  const targetPc = mod12(keyPc);
  const delta = mod12(targetPc - mod12(item.origKeyPc));
  const transposedRaw =
    delta === 0 ? item.rawChordsText : transposeChordText(item.rawChordsText, delta, preferFlats);
  const chords = parseProgressionString(transposedRaw);
  const chordsText = chords.map((c) => c.symbol).join(' ');
  const previewChords = chords.slice(0, 8).map((c) => c.symbol);
  const displayPreview =
    chords.length > 8
      ? `${previewChords.join(' → ')} … (${chords.length} acordes)`
      : previewChords.join(' → ');

  return {
    item,
    keyPc: targetPc,
    chordsText,
    chords,
    displayPreview,
  };
}

export function getLibraryScaleById(id: string | null): LibraryScaleItem | null {
  if (!id) return null;
  return LIBRARY_SCALES.find((s) => s.id === id) ?? null;
}

export function getLibraryProgressionById(id: string | null): LibraryProgressionItem | null {
  if (!id) return null;
  return LIBRARY_PROGRESSIONS.find((p) => p.id === id) ?? null;
}
