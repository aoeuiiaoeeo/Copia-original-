import { StumpFigure } from './joeStumpTypes';
import { LINEAR_HARMONY_EXTRA_FIGURES } from './linearHarmonyExpansion';

export interface LinearConceptBlock {
  title: string;
  pages?: string;
  body: string[];
  bullets?: string[];
  /** Clickable chords mentioned in this block (cross-linked to Biblioteca de Acordes + Scale Patterns) */
  chords?: { symbol: string; hint?: string }[];
  table?: {
    headers: string[];
    rows: string[][];
    /** Optional column index whose cells should render as clickable chord cross-links */
    chordColIdx?: number;
  };
  callout?: {
    label: string;
    text: string;
  };
}

export interface EmbellishingDeviceItem {
  num: number;
  name: string;
  englishName: string;
  page: string;
  summary: string;
  musicalExample: string;
  chords: string[];
}

export interface StandardProgressionDef {
  id: string;
  num: string;
  title: string;
  referenceTune: string;
  pages: string;
  origKeyPc: number;
  origKeyLabel: string;
  formSummary: string;
  studyTip: string;
  sections: {
    label: string;
    measures: { bar: number; chords: { symbol: string; hint?: string }[] }[];
  }[];
}

export interface OutlineQuizItem {
  id: string;
  exNum: string;
  artist: string;
  chords: string[];
  origKeyPc: number;
  correctOutline: 1 | 2 | 3;
  deviceOptions: string[];
  correctDeviceIdx: number;
  officialAnswer: string;
  /** Playable guitar TAB preview of the excerpt (0 = high e, 5 = low E) */
  figure: StumpFigure;
}

export interface ArtistIndexEntry {
  artist: string;
  pages: string;
  highlight: string;
}

export interface LinearHarmonyModule {
  id: string;
  chapterNum: string;
  shortLabel: string;
  phase: 'foundations' | 'outlines' | 'practice' | 'repertoire';
  title: string;
  subtitle: string;
  pages: string;
  intro: string;
  keyTakeaways: string[];
  /** Chords featured across this chapter for instant Biblioteca / Scale lookup */
  featuredChords: { symbol: string; hint?: string }[];
  concepts: LinearConceptBlock[];
  figures?: StumpFigure[];
  hasOutlineLab?: boolean;
  hasDevicesCatalog?: boolean;
  hasStandardProgressions?: boolean;
  hasIdentifyingQuiz?: boolean;
  hasArtistIndex?: boolean;
}

export const EMBELLISHING_DEVICES_16: EmbellishingDeviceItem[] = [
  {
    num: 1,
    name: 'Forma Simple (Desplazamiento Rítmico)',
    englishName: 'Simple',
    page: 'p. 11',
    summary:
      'Los esquemas aparecen a menudo sin notas añadidas ni ornamentación: el interés nace únicamente de la colocación rítmica, síncopas y articulación swing.',
    musicalExample: 'Outline #1 (3–2–1–7 → 3–2–1–7 → 3) con anticipación de corchea antes de la barra de compás.',
    chords: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    num: 2,
    name: 'Notas de Paso (Diatónicas y Cromáticas)',
    englishName: 'Passing Tones',
    page: 'p. 11',
    summary:
      'Conectan grados del acorde o pasos de escala por grado conjunto. Los sostenidos (#) tienden a subir y los bemoles (b) tienden a bajar. Regla de oro en Outline #2: casi nunca se coloca nota de paso entre la 5.ª y la 7.ª del acorde ii7, porque esa nota es la 3.ª del V7 ("el remate del chiste", que no se adelanta).',
    musicalExample: 'Dm7: D–(E)–F–(G)–A–C → G7: B (guardando el B como resolución del V7).',
    chords: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    num: 3,
    name: 'Notas Vecinas / Bordaduras (UNT y LNT)',
    englishName: 'Neighbor Tones',
    page: 'pp. 11–12',
    summary:
      'Práctica común desde Mozart hasta Charlie Parker: vecina superior diatónica a la tonalidad (UNT) y vecina inferior cromática a un semitono (LNT). En F mayor sobre tríada C (C–E–G): UNT = D, F, A; LNT = B, D#, F#. En F menor: UNT = Db, F, Ab; LNT = B, D#, F#.',
    musicalExample: 'Tríada de C en F mayor: C–D–B–C · E–F–D#–E · G–A–F#–G.',
    chords: ['C', 'F', 'Fm'],
  },
  {
    num: 4,
    name: 'Notas Arpegiadas',
    englishName: 'Arpeggiated Tones',
    page: 'p. 12',
    summary:
      'Saltos hacia otras notas del acorde para dar mayor angularidad. El recurso más frecuente consiste en insertar la 5.ª del acorde ii en una octava inferior como pivote antes de completar el esquema.',
    musicalExample: 'Dm7 → G7: F–(A grave)–E–(A grave)–D–(A grave)–C → B.',
    chords: ['Dm7', 'G7'],
  },
  {
    num: 5,
    name: 'Extensiones (9.ª y 11.ª)',
    englishName: 'Extensions',
    page: 'p. 13',
    summary:
      'En Outline #2 el arpegio ascendente del acorde ii7 suele extenderse hasta la 9.ª (y a veces la 11.ª) antes de resolver a la 3.ª del V7. Bill Evans y Clifford Brown aplican la misma idea comenzando desde la 3.ª del acorde ii7 (3–5–7–9).',
    musicalExample: 'Dm7: D–F–A–C–E (9.ª) → G7: B, o empezando en F: F–A–C–E → D–B.',
    chords: ['Dm9', 'G7', 'Cmaj7'],
  },
  {
    num: 6,
    name: 'Aproximaciones Cromáticas',
    englishName: 'Chromatic Approaches',
    page: 'pp. 13–14',
    summary:
      'Una nota diatónica seguida de una cromática (o viceversa) que aterriza sobre una nota guía en tiempo fuerte: a la 3.ª del ii7 desde arriba (G–Gb–F), desde abajo (D#–E–F) o desde ambos lados; a la 3.ª del V7 (A–A#–B); o a la 3.ª del I (D–D#–E).',
    musicalExample: 'Dm7: G–Gb–F / D#–E–F · G7: A–A#–B · Cmaj7: D–D#–E.',
    chords: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    num: 7,
    name: 'Desplazamiento de Octava',
    englishName: 'Octave Displacement',
    page: 'pp. 14–15',
    summary:
      'Traslada una o más notas a otra octava, creando saltos dramáticos casi siempre DESPUÉS de la nota guía (de tiempo fuerte a débil, nunca sobre la barra). Los 3 casos clásicos: 1) 3.ª arriba hacia 9.ª/b9 (salto de 7.ª o relleno 3–5–7–9); 2) 3.ª abajo hacia 5.ª (salto de 6.ª: 3↘5↗7↗9); 3) 3.ª arriba hacia tónica (salto de 6.ª que concluye la frase).',
    musicalExample: 'G7: B4↘D4↗F4↗A4 → G4 (Cmaj7) o Cmaj7: E4↗C5.',
    chords: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    num: 8,
    name: 'Notas de Envolvente / Cercado',
    englishName: 'Encircling Tones',
    page: 'p. 15',
    summary:
      'Rodea la nota objetivo utilizando tanto su nota vecina superior como su inferior (diatónicas o cromáticas) antes de resolver exactamente sobre el tiempo fuerte.',
    musicalExample: 'Cercando la 3.ª de Dm7 (F): G–E–F o G–Gb–E–F.',
    chords: ['Dm7', 'G7'],
  },
  {
    num: 9,
    name: 'C.E.S.H. (Elaboración Cromática de Armonía Estática)',
    englishName: 'C.E.S.H.',
    page: 'p. 15',
    summary:
      'Acrónimo de Jerry Coker: línea cromática descendente desde la fundamental del ii7 hasta la 3.ª del V7 (D–C#–C–B en Do mayor). Al intercalar notas del acorde entre la voz cromática se genera melodía compuesta (como en las suites de Bach y en Charlie Parker).',
    musicalExample: 'Dm7 → G7: D – C# – C → B (en Bm7 → E7: B–A#–A→G#).',
    chords: ['Dm7', 'G7', 'Bm7', 'E7'],
  },
  {
    num: 10,
    name: 'Anticipación',
    englishName: 'Anticipation',
    page: 'p. 15',
    summary:
      'Llegar a la nota objetivo del siguiente acorde antes de la barra de compás (ej. en el "y" del tiempo 4), generando una breve tensión que se resuelve cuando el bajo y la armonía alcanzan a la melodía.',
    musicalExample: 'Tocar B (3.ª de G7) en la última corchea de Dm7.',
    chords: ['Dm7', 'G7'],
  },
  {
    num: 11,
    name: 'Resolución Retardada (Suspensión)',
    englishName: 'Delayed Resolution',
    page: 'p. 15',
    summary:
      'Suspender notas del acorde previo dentro del nuevo compás, retrasando la llegada a la 3.ª del acorde destino. Crea tensión lineal intensa sin perder claridad si resuelve antes del siguiente cambio.',
    musicalExample: 'Mantener el arpegio 3–5–7–9 de V7 sobre los primeros tiempos del I antes de resolver a su 3.ª.',
    chords: ['G7', 'Cmaj7'],
  },
  {
    num: 12,
    name: 'Diente de Sierra (Zigzag)',
    englishName: 'Sawtooth',
    page: 'p. 16',
    summary:
      'Movimiento alternado arriba-abajo como dientes de sierra usando una nota pivote del acorde (por ejemplo G–D–F–D–E sobre G7 → Cmaj7).',
    musicalExample: 'G7 → Cmaj7: G–D–F–D → E.',
    chords: ['G7', 'Cmaj7'],
  },
  {
    num: 13,
    name: 'Iteración (Notas Repetidas)',
    englishName: 'Iteration',
    page: 'p. 16',
    summary:
      'Repetición rítmica de notas del esquema para convertir negras en flujo constante de corcheas (recurso clásico desde el Concierto de Brandeburgo en Re de Bach hasta el bebop).',
    musicalExample: 'Dm7 → G7: F–E–E–D–D–C–C → B.',
    chords: ['Dm7', 'G7'],
  },
  {
    num: 14,
    name: 'Recursos Rítmicos',
    englishName: 'Rhythmic Devices',
    page: 'p. 16',
    summary:
      'Desplazamiento métrico, aumentación, disminución (ritmo armónico en blancas o negras), tresillos, síncopas y combinaciones complejas de subdivisión aplicadas sobre el mismo esqueleto de notas guía.',
    musicalExample: 'Outline #1 en tresillos de corchea o en semicorcheas (ritmo armónico comprimido).',
    chords: ['Gm7', 'C7', 'Fmaj7'],
  },
  {
    num: 15,
    name: 'Adición de Notas y Combinación de Outlines',
    englishName: 'Adding Notes & Combining Outlines',
    page: 'p. 16',
    summary:
      'Añadir anacrusas (pick-up notes) diatónicas, cromáticas o arpegiadas antes/dentro/después del esquema; o encadenar dos o más Outlines en una sola frase (ej. Outline #2 en ii7 seguido de Outline #1 en V7).',
    musicalExample: 'Pick-up cromático → Outline #2 sobre Dm7 → Outline #1 descendente sobre G7 → Cmaj7.',
    chords: ['Dm7', 'G7', 'Cmaj7'],
  },
  {
    num: 16,
    name: 'Acordes/Notas Prestados y Cambio de Dirección',
    englishName: 'Borrowed Chords/Notes & Change of Direction',
    page: 'pp. 16–17',
    summary:
      'Tomar préstamos del menor paralelo (iiø7 por ii7; b9=Ab, #9=Bb, b13=Eb sobre G7 en Do mayor) para mayor tracción descendente hacia la tónica. En Cambio de Dirección, Outline #2 invierte su arpegio a descendente (7–5–3–1) y Outline #3 lo invierte a ascendente (1–3–5) manteniendo la resolución 7→3 en la octava correspondiente.',
    musicalExample: 'Dø7 → G7b9 (con Ab, Bb, Eb) → Cmaj7 · Outline #2 invertido: C–A–F–D → B.',
    chords: ['Dø7', 'G7b9', 'Cmaj7'],
  },
];

export const STANDARD_PROGRESSIONS_6: StandardProgressionDef[] = [
  {
    id: 'prog-1-blues-bb',
    num: 'I',
    title: 'Blues in B Flat',
    referenceTune: 'Jazz Blues estándar de 12 compases (Ej. 11.1–11.3)',
    pages: 'pp. 102–103',
    origKeyPc: 10,
    origKeyLabel: 'Bb',
    formSummary: '12 compases · ii–V al IV en c.4 (Fm7–Bb7), iiø7–V7 al ii en c.8 (Dø7–G7) y turnaround c.9–12.',
    studyTip:
      'Toca varios coros aplicando exclusivamente Outline #1 en cada cambio; luego cambia a Outline #2 y después a Outline #3 antes de combinarlos libremente.',
    sections: [
      {
        label: 'Compases 1–4 (I7 → IV7 → I7 → ii–V/IV)',
        measures: [
          { bar: 1, chords: [{ symbol: 'Bb7' }] },
          { bar: 2, chords: [{ symbol: 'Eb7' }] },
          { bar: 3, chords: [{ symbol: 'Bb7' }] },
          { bar: 4, chords: [{ symbol: 'Fm7' }, { symbol: 'Bb7' }] },
        ],
      },
      {
        label: 'Compases 5–8 (IV7 → I7 → iiø7–V7/ii)',
        measures: [
          { bar: 5, chords: [{ symbol: 'Eb7' }] },
          { bar: 6, chords: [{ symbol: 'Eb7' }] },
          { bar: 7, chords: [{ symbol: 'Bb7' }] },
          { bar: 8, chords: [{ symbol: 'Dø7' }, { symbol: 'G7', hint: 'minor' }] },
        ],
      },
      {
        label: 'Compases 9–12 (ii7 → V7 → Turnaround I–VI–ii–V)',
        measures: [
          { bar: 9, chords: [{ symbol: 'Cm7' }] },
          { bar: 10, chords: [{ symbol: 'F7' }] },
          { bar: 11, chords: [{ symbol: 'Bb7' }, { symbol: 'G7', hint: 'minor' }] },
          { bar: 12, chords: [{ symbol: 'Cm7' }, { symbol: 'F7' }] },
        ],
      },
    ],
  },
  {
    id: 'prog-2-rhythm-changes',
    num: 'II',
    title: '“Rhythm Changes”',
    referenceTune: 'I Got Rhythm · Forma AABA de 32 compases (Ej. 12.1–12.6)',
    pages: 'pp. 103–107',
    origKeyPc: 10,
    origKeyLabel: 'Bb',
    formSummary: 'Ritmo armónico en blancas en la sección A (turnarounds I–VI–ii–V y iii–VI–ii–V) + puente de dominantes por ciclo de 5.ªs (D7–G7–C7–F7).',
    studyTip:
      'En la sección A usa ritmo armónico disminuido (corcheas: dos tiempos por acorde). En el puente (2 compases por dominante) convierte cada dominante en su ii–V implícito (Am7–D7 | Dm7–G7 | Gm7–C7 | Cm7–F7).',
    sections: [
      {
        label: 'Sección A (c. 1–8 · Ritmo armónico de blancas)',
        measures: [
          { bar: 1, chords: [{ symbol: 'Bb' }, { symbol: 'G7', hint: 'minor' }] },
          { bar: 2, chords: [{ symbol: 'Cm7' }, { symbol: 'F7' }] },
          { bar: 3, chords: [{ symbol: 'Dm7' }, { symbol: 'G7', hint: 'minor' }] },
          { bar: 4, chords: [{ symbol: 'Cm7' }, { symbol: 'F7' }] },
          { bar: 5, chords: [{ symbol: 'Fm7' }, { symbol: 'Bb7' }] },
          { bar: 6, chords: [{ symbol: 'Ebmaj7' }, { symbol: 'Ab9', hint: 'lydian' }] },
          { bar: 7, chords: [{ symbol: 'Dm7' }, { symbol: 'G7b9' }] },
          { bar: 8, chords: [{ symbol: 'Cm7' }, { symbol: 'F7b9' }] },
        ],
      },
      {
        label: 'Puente / Sección B (c. 17–24 · Ciclo de Dominantes)',
        measures: [
          { bar: 17, chords: [{ symbol: 'D7' }] },
          { bar: 18, chords: [{ symbol: 'D7' }] },
          { bar: 19, chords: [{ symbol: 'G7' }] },
          { bar: 20, chords: [{ symbol: 'G7' }] },
          { bar: 21, chords: [{ symbol: 'C7' }] },
          { bar: 22, chords: [{ symbol: 'C7' }] },
          { bar: 23, chords: [{ symbol: 'F7' }] },
          { bar: 24, chords: [{ symbol: 'F7' }] },
        ],
      },
    ],
  },
  {
    id: 'prog-3-all-the-things',
    num: 'III',
    title: 'Are You All the Outlines?',
    referenceTune: 'Basado en “All the Things You Are” · 36 compases (Ej. 13.1–13.3)',
    pages: 'pp. 108–112',
    origKeyPc: 8,
    origKeyLabel: 'Ab',
    formSummary: 'Recorre 5 centros tonales (Ab → C → Eb → G → E → Ab) mediante encadenamientos de cuartas y cadencias ii–V–I.',
    studyTip:
      'Observa las alteraciones necesarias en cada modulación (ej. G7 → Cmaj7 cancela bemoles; D7 → Gmaj7 introduce F#; F#m7–B7–Emaj7 pasa a 4 sostenidos) y enlaza la 7.ª de cada acorde a la 3.ª del siguiente.',
    sections: [
      {
        label: 'A1 (Ab Mayor → C Mayor · c. 1–8)',
        measures: [
          { bar: 1, chords: [{ symbol: 'Fm7', hint: 'vi' }] },
          { bar: 2, chords: [{ symbol: 'Bbm7' }] },
          { bar: 3, chords: [{ symbol: 'Eb7' }] },
          { bar: 4, chords: [{ symbol: 'Abmaj7' }] },
          { bar: 5, chords: [{ symbol: 'Dbmaj7', hint: 'iv' }] },
          { bar: 6, chords: [{ symbol: 'G7' }] },
          { bar: 7, chords: [{ symbol: 'Cmaj7' }] },
          { bar: 8, chords: [{ symbol: 'Cmaj7' }] },
        ],
      },
      {
        label: 'A2 (Eb Mayor → G Mayor · c. 9–16)',
        measures: [
          { bar: 9, chords: [{ symbol: 'Cm7', hint: 'vi' }] },
          { bar: 10, chords: [{ symbol: 'Fm7' }] },
          { bar: 11, chords: [{ symbol: 'Bb7' }] },
          { bar: 12, chords: [{ symbol: 'Ebmaj7' }] },
          { bar: 13, chords: [{ symbol: 'Abmaj7', hint: 'iv' }] },
          { bar: 14, chords: [{ symbol: 'D7' }] },
          { bar: 15, chords: [{ symbol: 'Gmaj7' }] },
          { bar: 16, chords: [{ symbol: 'Gmaj7' }] },
        ],
      },
      {
        label: 'Puente B (G Mayor → E Mayor → V7/vi · c. 17–24)',
        measures: [
          { bar: 17, chords: [{ symbol: 'Am7' }] },
          { bar: 18, chords: [{ symbol: 'D7' }] },
          { bar: 19, chords: [{ symbol: 'Gmaj7' }] },
          { bar: 20, chords: [{ symbol: 'Gmaj7' }] },
          { bar: 21, chords: [{ symbol: 'F#m7' }] },
          { bar: 22, chords: [{ symbol: 'B7' }] },
          { bar: 23, chords: [{ symbol: 'Emaj7' }] },
          { bar: 24, chords: [{ symbol: 'C7', hint: 'minor' }] },
        ],
      },
      {
        label: 'A3 Final (Ab Mayor + B°7 de paso + Turnaround · c. 25–36)',
        measures: [
          { bar: 25, chords: [{ symbol: 'Fm7' }] },
          { bar: 26, chords: [{ symbol: 'Bbm7' }] },
          { bar: 27, chords: [{ symbol: 'Eb7' }] },
          { bar: 28, chords: [{ symbol: 'Abmaj7' }] },
          { bar: 29, chords: [{ symbol: 'Dbmaj7' }] },
          { bar: 30, chords: [{ symbol: 'Gb7', hint: 'lydian' }] },
          { bar: 31, chords: [{ symbol: 'Cm7' }] },
          { bar: 32, chords: [{ symbol: 'B°7' }] },
          { bar: 33, chords: [{ symbol: 'Bbm7' }] },
          { bar: 34, chords: [{ symbol: 'Eb7' }] },
          { bar: 35, chords: [{ symbol: 'Abmaj7' }] },
          { bar: 36, chords: [{ symbol: 'Gø7' }, { symbol: 'C7', hint: 'minor' }] },
        ],
      },
    ],
  },
  {
    id: 'prog-4-starlight',
    num: 'IV',
    title: 'Outlines by Starlight',
    referenceTune: 'Basado en “Stella by Starlight” · 32 compases en Bb (Ej. 14.1–14.3)',
    pages: 'pp. 113–117',
    origKeyPc: 10,
    origKeyLabel: 'Bb',
    formSummary: 'Combinación constante de iiø7–V7 menores (Eø7–A7, Aø7–D7, Dø7–G7, Cø7–F7) y ii–V mayores hacia Bb, Eb, Dm y F.',
    studyTip:
      'Presta especial atención a los acordes semidisminuidos (ø7): su 5.ª bemol y la b9 del dominante siguiente son los imanes que hacen oír la armonía sin acompañamiento.',
    sections: [
      {
        label: 'Sección A (c. 1–8)',
        measures: [
          { bar: 1, chords: [{ symbol: 'Eø7' }] },
          { bar: 2, chords: [{ symbol: 'A7', hint: 'minor' }] },
          { bar: 3, chords: [{ symbol: 'Cm7' }] },
          { bar: 4, chords: [{ symbol: 'F7' }] },
          { bar: 5, chords: [{ symbol: 'Fm7' }] },
          { bar: 6, chords: [{ symbol: 'Bb7' }] },
          { bar: 7, chords: [{ symbol: 'Ebmaj7' }] },
          { bar: 8, chords: [{ symbol: 'Ab7', hint: 'lydian' }] },
        ],
      },
      {
        label: 'Sección B (c. 9–16)',
        measures: [
          { bar: 9, chords: [{ symbol: 'Bbmaj7' }] },
          { bar: 10, chords: [{ symbol: 'Eø7' }, { symbol: 'A7', hint: 'minor' }] },
          { bar: 11, chords: [{ symbol: 'Dm7' }] },
          { bar: 12, chords: [{ symbol: 'Bbm7' }, { symbol: 'Eb7' }] },
          { bar: 13, chords: [{ symbol: 'Fmaj7' }] },
          { bar: 14, chords: [{ symbol: 'Eø7' }, { symbol: 'A7', hint: 'minor' }] },
          { bar: 15, chords: [{ symbol: 'Aø7' }] },
          { bar: 16, chords: [{ symbol: 'D7', hint: 'minor' }] },
        ],
      },
      {
        label: 'Sección C (c. 17–24)',
        measures: [
          { bar: 17, chords: [{ symbol: 'G7' }] },
          { bar: 18, chords: [{ symbol: 'G7' }] },
          { bar: 19, chords: [{ symbol: 'Cm7' }] },
          { bar: 20, chords: [{ symbol: 'Cm7' }] },
          { bar: 21, chords: [{ symbol: 'Ab7', hint: 'lydian' }] },
          { bar: 22, chords: [{ symbol: 'Ab7', hint: 'lydian' }] },
          { bar: 23, chords: [{ symbol: 'Bbmaj7' }] },
          { bar: 24, chords: [{ symbol: 'Bbmaj7' }] },
        ],
      },
      {
        label: 'Sección D Final (Cadena de iiø7–V7 · c. 25–32)',
        measures: [
          { bar: 25, chords: [{ symbol: 'Eø7' }] },
          { bar: 26, chords: [{ symbol: 'A7', hint: 'minor' }] },
          { bar: 27, chords: [{ symbol: 'Dø7' }] },
          { bar: 28, chords: [{ symbol: 'G7', hint: 'minor' }] },
          { bar: 29, chords: [{ symbol: 'Cø7' }] },
          { bar: 30, chords: [{ symbol: 'F7', hint: 'minor' }] },
          { bar: 31, chords: [{ symbol: 'Bbmaj7' }] },
          { bar: 32, chords: [{ symbol: 'Bbmaj7' }] },
        ],
      },
    ],
  },
  {
    id: 'prog-5-bird-blues',
    num: 'V',
    title: 'Blues with ii–V Substitutions',
    referenceTune: '“Bird Blues” / Blues for Alice en Fa · 12 compases (Ej. 15.1–15.3)',
    pages: 'pp. 118–122',
    origKeyPc: 5,
    origKeyLabel: 'F',
    formSummary: 'Cadena descendente de ii–V en c.2–4 (Eø7–A7 → Dm7–G7 → Cm7–F7) y cadena cromática en c.6–8 (Bbm7–Eb7 → Am7–D7 → Abm7–Db7 → Gm7).',
    studyTip:
      'Con ritmo armónico de blancas en casi todos los compases, los tres Outlines se encadenan como una escalera cromática perfecta de 3.ªs y 7.ªs.',
    sections: [
      {
        label: 'Compases 1–4 (Cascada diatónica al IV)',
        measures: [
          { bar: 1, chords: [{ symbol: 'Fmaj7' }] },
          { bar: 2, chords: [{ symbol: 'Eø7' }, { symbol: 'A7', hint: 'minor' }] },
          { bar: 3, chords: [{ symbol: 'Dm7' }, { symbol: 'G7' }] },
          { bar: 4, chords: [{ symbol: 'Cm7' }, { symbol: 'F7' }] },
        ],
      },
      {
        label: 'Compases 5–8 (IV → Cascada cromática al ii7)',
        measures: [
          { bar: 5, chords: [{ symbol: 'Bbmaj7' }] },
          { bar: 6, chords: [{ symbol: 'Bbm7' }, { symbol: 'Eb7' }] },
          { bar: 7, chords: [{ symbol: 'Am7' }, { symbol: 'D7' }] },
          { bar: 8, chords: [{ symbol: 'Abm7' }, { symbol: 'Db7' }] },
        ],
      },
      {
        label: 'Compases 9–12 (ii7 → V7 → Turnaround)',
        measures: [
          { bar: 9, chords: [{ symbol: 'Gm7' }] },
          { bar: 10, chords: [{ symbol: 'C7' }] },
          { bar: 11, chords: [{ symbol: 'Fmaj7' }, { symbol: 'D7', hint: 'minor' }] },
          { bar: 12, chords: [{ symbol: 'Gm7' }, { symbol: 'C7' }] },
        ],
      },
    ],
  },
  {
    id: 'prog-6-giant-steps',
    num: 'VI',
    title: 'Big Strides with Outlines',
    referenceTune: 'Basado en “Giant Steps” (Coltrane Changes) · 16 compases (Ej. 16.1–16.3)',
    pages: 'pp. 123–127',
    origKeyPc: 11,
    origKeyLabel: 'B / G / Eb',
    formSummary: 'Tres centros tonales simétricos a distancia de tercera mayor (B, G y Eb) conectados mediante V7–I rápidos y ii–V–I.',
    studyTip:
      'Aunque los centros saltan por terceras mayores, las notas guía 7→3 enlazan cada V7 con su tónica a distancia de semitono, permitiendo líneas fluidas sin saltos erráticos.',
    sections: [
      {
        label: 'Compases 1–8 (Ciclo descendente B → G → Eb → G → Eb → B)',
        measures: [
          { bar: 1, chords: [{ symbol: 'B' }, { symbol: 'D7' }] },
          { bar: 2, chords: [{ symbol: 'G' }, { symbol: 'Bb7' }] },
          { bar: 3, chords: [{ symbol: 'Ebmaj7' }] },
          { bar: 4, chords: [{ symbol: 'Am7' }, { symbol: 'D7' }] },
          { bar: 5, chords: [{ symbol: 'G' }, { symbol: 'Bb7' }] },
          { bar: 6, chords: [{ symbol: 'Eb' }, { symbol: 'F#7' }] },
          { bar: 7, chords: [{ symbol: 'B' }] },
          { bar: 8, chords: [{ symbol: 'Fm7' }, { symbol: 'Bb7' }] },
        ],
      },
      {
        label: 'Compases 9–16 (Ciclo ascendente de ii–V–I: Eb → G → B → Eb)',
        measures: [
          { bar: 9, chords: [{ symbol: 'Ebmaj7' }] },
          { bar: 10, chords: [{ symbol: 'Am7' }, { symbol: 'D7' }] },
          { bar: 11, chords: [{ symbol: 'Gmaj7' }] },
          { bar: 12, chords: [{ symbol: 'C#m7' }, { symbol: 'F#7' }] },
          { bar: 13, chords: [{ symbol: 'Bmaj7' }] },
          { bar: 14, chords: [{ symbol: 'Fm7' }, { symbol: 'Bb7' }] },
          { bar: 15, chords: [{ symbol: 'Ebmaj7' }] },
          { bar: 16, chords: [{ symbol: 'C#m7' }, { symbol: 'F#7' }] },
        ],
      },
    ],
  },
];

export const IDENTIFYING_OUTLINES_QUIZ: OutlineQuizItem[] = [
  {
    id: 'ex-17-1',
    exNum: '17.1',
    artist: 'Cannonball Adderley',
    chords: ['Ebm7', 'Ab7'],
    origKeyPc: 1, // Db major (Ebm7 - Ab7)
    correctOutline: 2,
    deviceOptions: [
      'Dirección invertida (arpegio descendente) con notas de anacrusa (pick-up notes)',
      'Elaboración cromática C.E.S.H. con notas pivote en la 5.ª inferior',
      'Desplazamiento de octava 3–5–7–9 sobre el acorde dominante',
    ],
    correctDeviceIdx: 0,
    officialAnswer: 'Outline No. 2: Dirección invertida con notas de anacrusa (Inverted direction with pick-up notes).',
    figure: {
      id: 'lh-q17-1',
      fig: 'Ej. 17.1',
      title: 'Cannonball Adderley — Identificación de Outline #1',
      page: 'p. 128 · Resp. p. 145',
      tracks: 'Quiz Cap. X',
      bpm: 132,
      subdivision: 'Corcheas swing 4/4',
      origKeyPc: 1,
      scaleId: 'dorian',
      chordProg: 'Ebm7 | Ab7',
      description: 'Escucha y observa el contorno sobre Ebm7 → Ab7: determina el Outline base y el recurso de embellecimiento.',
      tab: [
        { n: [1, 11], d: 0.5, c: 'Ebm7' }, // Bb4
        { n: [1, 9], d: 0.5 }, // Ab4
        { n: [1, 11], d: 0.5 }, // Bb4
        { n: [0, 9], d: 0.5 }, // Db5
        { n: [1, 11], d: 0.5 }, // Bb4
        { n: [1, 7], d: 0.5 }, // Gb4
        { n: [2, 8], d: 0.5 }, // Eb4
        { n: [0, 9], d: 0.5 }, // Db5
        { n: [0, 8], d: 2, c: 'Ab7', bar: '2' }, // C5
      ],
    },
  },
  {
    id: 'ex-17-2',
    exNum: '17.2',
    artist: 'Cannonball Adderley',
    chords: ['Gm7', 'C7', 'Fmaj7'],
    origKeyPc: 5, // F major
    correctOutline: 3,
    deviceOptions: [
      'Arpegio 3–5–7–9 con desplazamiento de octava sobre C7',
      'Notas de paso diatónicas ascendentes sin saltos',
      'Iteración de notas repetidas en tresillos',
    ],
    correctDeviceIdx: 0,
    officialAnswer: 'Outline No. 3: Arpegio 3–5–7–9 con desplazamiento de octava sobre el C7 (3-5-7-9 arpeggio with octave displacement on the C7).',
    figure: {
      id: 'lh-q17-2',
      fig: 'Ej. 17.2',
      title: 'Cannonball Adderley — Identificación de Outline #2',
      page: 'p. 128 · Resp. p. 145',
      tracks: 'Quiz Cap. X',
      bpm: 136,
      subdivision: 'Corcheas swing 4/4',
      origKeyPc: 5,
      scaleId: 'major',
      chordProg: 'Gm7 | C7 | Fmaj7',
      description: 'Analiza el descenso inicial de Gm7 y el salto por octava hacia el arpegio sobre C7.',
      tab: [
        { n: [0, 10], d: 0.5, c: 'Gm7' }, // D5
        { n: [0, 6], d: 0.5 }, // Bb4
        { n: [1, 8], d: 0.5 }, // G4
        { n: [1, 6], d: 0.5 }, // F4
        { n: [1, 5], d: 0.5, c: 'C7', bar: '2' }, // E4
        { n: [3, 5], d: 0.5 }, // G3 (octave displaced!)
        { n: [3, 8], d: 0.5 }, // Bb3
        { n: [2, 7], d: 0.5 }, // D4
        { n: [2, 5], d: 0.5, c: 'Fmaj7', bar: '3' }, // C4
        { n: [0, 8], d: 0.5 }, // C5
        { n: [0, 5], d: 1 }, // A4
      ],
    },
  },
  {
    id: 'ex-17-3',
    exNum: '17.3',
    artist: 'Cannonball Adderley',
    chords: ['Bø7', 'E7', 'Am7'],
    origKeyPc: 9, // A minor
    correctOutline: 1,
    deviceOptions: [
      'Ritmo "stop and go" que retrasa la resolución de E7 hasta el tiempo 3; arpegio 3–5–7–9 en E7 que retrasa Am',
      'Forma simple en negras sin retardos ni arpegios',
      'Diente de sierra (sawtooth) con nota pivote cromática',
    ],
    correctDeviceIdx: 0,
    officialAnswer: 'Outline No. 1: Ritmos "stop and go" que retrasan la resolución de E7 hasta el tiempo 3; el arpegio 3–5–7–9 sobre E7 retrasa la resolución en Am.',
    figure: {
      id: 'lh-q17-3',
      fig: 'Ej. 17.3',
      title: 'Cannonball Adderley — Identificación de Outline #3',
      page: 'p. 128 · Resp. p. 145',
      tracks: 'Quiz Cap. X',
      bpm: 128,
      subdivision: 'Corcheas swing 4/4',
      origKeyPc: 9,
      scaleId: 'harm_minor',
      chordProg: 'Bø7 | E7 | Am7',
      description: 'Progresión iiø7–V7–i en La menor: observa dónde aterriza realmente la 3.ª de E7 (G#) y cómo resuelve en Am7.',
      tab: [
        { n: [1, 3], d: 1, c: 'Bø7' }, // D4
        { n: [1, 1], d: 0.5 }, // C4
        { n: [2, 4], d: 0.5 }, // B3
        { n: [2, 2], d: 1 }, // A3
        { n: [2, 1], d: 0.5, c: 'E7', bar: '2' }, // G#3
        { n: [2, 4], d: 0.5 }, // B3
        { n: [1, 3], d: 0.5 }, // D4
        { n: [1, 6], d: 0.5 }, // F4 (b9)
        { n: [1, 5], d: 0.5, c: 'Am7', bar: '3' }, // E4
        { n: [1, 3], d: 0.5 }, // D4
        { n: [1, 1], d: 1 }, // C4
      ],
    },
  },
  {
    id: 'ex-17-4',
    exNum: '17.4',
    artist: 'Cannonball Adderley',
    chords: ['Gm7', 'C7', 'Fmaj7'],
    origKeyPc: 5, // F major
    correctOutline: 2,
    deviceOptions: [
      'Salto atrás a nota del acorde (diente de sierra), retraso en C7, sensible cromática (D#) hacia E y salto 3.ª→tónica en C7',
      'C.E.S.H. descendente G–F#–F–E en melodía compuesta',
      'Outline puro sin notas cromáticas ni saltos de retorno',
    ],
    correctDeviceIdx: 0,
    officialAnswer: 'Outline No. 2: Salto de vuelta a una nota del acorde creando diente de sierra y retrasando C7; sensible cromática (D#) antes de la nota objetivo (E); salto de 3.ª a tónica en C7.',
    figure: {
      id: 'lh-q17-4',
      fig: 'Ej. 17.4',
      title: 'Cannonball Adderley — Identificación de Outline #4',
      page: 'p. 128 · Resp. p. 145',
      tracks: 'Quiz Cap. X',
      bpm: 134,
      subdivision: 'Corcheas swing 4/4',
      origKeyPc: 5,
      scaleId: 'major',
      chordProg: 'Gm7 | C7 | Fmaj7',
      description: 'Fíjate en la sensible cromática D# que empuja a la 3.ª de C7 (E) y en el salto hacia la tónica C.',
      tab: [
        { n: [3, 5], d: 0.5, c: 'Gm7' }, // G3
        { n: [3, 8], d: 0.5 }, // Bb3
        { n: [2, 7], d: 0.5 }, // D4
        { n: [1, 6], d: 0.5 }, // F4
        { n: [2, 7], d: 0.5, c: 'C7', bar: '2' }, // D4 (sawtooth leap back)
        { n: [2, 8], d: 0.5 }, // D#4 (chromatic leading tone)
        { n: [1, 5], d: 0.5 }, // E4 (target 3rd)
        { n: [0, 8], d: 0.5 }, // C5 (leap 3rd -> root)
        { n: [0, 6], d: 0.5, c: 'Fmaj7', bar: '3' }, // Bb4
        { n: [0, 5], d: 1.5 }, // A4
      ],
    },
  },
  {
    id: 'ex-17-5',
    exNum: '17.5',
    artist: 'Cannonball Adderley',
    chords: ['Cm7', 'F7'],
    origKeyPc: 10, // Bb major
    correctOutline: 3,
    deviceOptions: [
      'Nota arpegiada grave + nota objetivo (A) retrasada por vecinas superior e inferior: cercado doble (C–Bb–A y G–G#–A)',
      'Arpegio ascendente extendido hasta la 11.ª sin cromatismos',
      'Anticipación de blanca en la 7.ª del acorde dominante',
    ],
    correctDeviceIdx: 0,
    officialAnswer: 'Outline No. 3: Nota arpegiada por debajo; la nota objetivo (A) es retrasada por sus vecinas superior e inferior, aproximándose desde arriba (C–Bb–A) y desde abajo (G–G#–A).',
    figure: {
      id: 'lh-q17-5',
      fig: 'Ej. 17.5',
      title: 'Cannonball Adderley — Identificación de Outline #5',
      page: 'p. 128 · Resp. p. 145',
      tracks: 'Quiz Cap. X',
      bpm: 130,
      subdivision: 'Tresillo y corcheas swing 4/4',
      origKeyPc: 10,
      scaleId: 'dorian',
      chordProg: 'Cm7 | F7',
      description: 'Observa el descenso de Cm7 y el doble cercado cromático/diatónico hacia A (3.ª de F7).',
      tab: [
        { n: [2, 12], d: 1, c: 'Cm7' }, // G4
        { n: [2, 8], d: 0.33 }, // Eb4
        { n: [2, 5], d: 0.33 }, // C4
        { n: [3, 8], d: 0.34 }, // Bb3
        { n: [3, 10], d: 0.5, c: 'F7', bar: '2' }, // C4
        { n: [3, 8], d: 0.5 }, // Bb3
        { n: [3, 5], d: 0.5 }, // G3
        { n: [3, 6], d: 0.5 }, // G#3
        { n: [2, 2], d: 1 }, // A3 (target 3rd of F7!)
      ],
    },
  },
];

export const ARTIST_INDEX_29: ArtistIndexEntry[] = [
  { artist: 'Adderley, Cannonball', pages: '21, 36, 37, 44, 51, 53, 56, 57, 68, 72, 78, 79, 128', highlight: 'Blues modal (G Mixolidio), C.E.S.H. y 5 ejercicios de identificación (p. 128).' },
  { artist: 'Alexander, Ashley', pages: '21', highlight: 'Outline #1 en forma simple.' },
  { artist: 'Bach, J. S.', pages: '29, 30', highlight: 'Raíz contrapuntística de Outline #1 y melodía compuesta (C.E.S.H.).' },
  { artist: 'Baker, Chet', pages: '26, 27', highlight: 'Outline #1 en progresiones menores (iiø7–V7b9–i).' },
  { artist: 'Barron, Kenny', pages: '37, 42, 70', highlight: 'Aproximaciones cromáticas y Outline #3 con C.E.S.H.' },
  { artist: 'Brecker, Randy', pages: '41, 78', highlight: 'Outline #1 C.E.S.H. y uso modal en “Passenger” (G Dórico y A Dórico).' },
  { artist: 'Brown, Clifford', pages: '20, 31–35, 37, 38, 42, 47–49, 51, 53, 54, 56–61, 64, 67, 69, 71–74, 76', highlight: 'Máximo referente del libro en Outlines #1, #2 (con notas de paso) y #3.' },
  { artist: 'Byrd, Donald', pages: '35, 36, 40, 43', highlight: 'Notas objetivo sobre tiempos fuertes y cercado C.E.S.H.' },
  { artist: 'Chambers, Paul', pages: '50, 62', highlight: 'Outline #2 y cambio de dirección en líneas de contrabajo.' },
  { artist: 'Coltrane, John', pages: '50, 66', highlight: 'Outline #2 simple y Outline #3 con claridad armónica.' },
  { artist: 'Donaldson, Lou', pages: '134–137', highlight: 'Apéndice II: Solo completo analizado (“Live at Birdland”, Eb mayor).' },
  { artist: 'Evans, Bill', pages: '20, 26, 37, 44, 47, 51, 57, 60, 61, 63, 66, 67, 73', highlight: 'Outline #2 comenzando desde la 3.ª del ii7 y combinaciones fluidas.' },
  { artist: 'Farmer, Art', pages: '40, 52', highlight: 'Outline #1 C.E.S.H. y Outline #2 en menor.' },
  { artist: 'Garland, Red', pages: '45', highlight: 'Combinación de múltiples Outlines sobre ii–V–I.' },
  { artist: 'Gillespie, Dizzy', pages: '33, 42, 54', highlight: 'Arpegios, anacrusas cromáticas y doble arpegio en Outline #2.' },
  { artist: 'Giuffre, Jimmy', pages: '46, 65', highlight: 'Forma pura de Outline #3 sobre C#m7–F#7–Bmaj7.' },
  { artist: 'Gordon, Dexter', pages: '20, 30, 69', highlight: 'Desplazamientos de octava y C.E.S.H. en Outline #3.' },
  { artist: 'Hamilton, Scott', pages: '62', highlight: 'Outline #2 con cambio de dirección.' },
  { artist: 'Harrell, Tom', pages: '18, 19, 22, 23, 27, 28, 31, 35, 36, 38, 39, 41, 43, 44, 50–53, 55–59, 61, 63, 65, 66, 68, 70, 71, 74, 75, 77, 138–143', highlight: 'Artista más citado + Apéndice III: Solo completo en Fa mayor (225 compases).' },
  { artist: 'Heath, Jimmy', pages: '52', highlight: 'Outline #2 en tonalidad menor.' },
  { artist: 'Hubbard, Freddie', pages: '19, 20, 22, 24, 32, 34, 42, 62, 69, 70, 75', highlight: 'Desplazamientos de octava, aproximaciones cromáticas y Outline #3.' },
  { artist: 'Jackson, Milt', pages: '43', highlight: 'Complejidad rítmica y cromática en Outline #1.' },
  { artist: 'Johnson, J. J.', pages: '23', highlight: 'Claridad lineal en Outline #1 simple.' },
  { artist: 'Little, Booker', pages: '22, 34, 39, 40', highlight: 'Aproximaciones cromáticas y C.E.S.H. clásico (Ej. 91: Bm7–E7).' },
  { artist: 'McLean, Jackie', pages: '26, 68', highlight: 'Outline #1 en menor y Outline #3 con C.E.S.H.' },
  { artist: 'Mitchell, Blue', pages: '21, 30, 62, 67', highlight: 'Desplazamiento de octava y Outline #2/#3 melódicos.' },
  { artist: 'Monk, Thelonious', pages: '49', highlight: 'Fuente de Outline #2 (“’Round Midnight”: Ebm7–Ab7, Ej. 124).' },
  { artist: 'Montgomery, Wes', pages: '49, 63', highlight: 'Ornamentación guitarrística sobre “’Round Midnight” (Ej. 125) y fragmentos.' },
  { artist: 'Morgan, Lee', pages: '36, 55, 67, 69, 73, 77', highlight: 'Notas de paso en Outline #2 y fragmentos sobre cambios rápidos.' },
  { artist: 'Navarro, Fats', pages: '24, 47, 55', highlight: 'Líneas bebop puras combinando Outlines #1 y #2.' },
  { artist: 'Parker, Charlie', pages: '18, 19, 22, 24–26, 31, 33, 34, 45–48, 50, 52, 59, 67, 69–72, 76', highlight: 'Pilar del vocabulario lineal: Ej. 1–2 (Gm7–C7–F), Ex. 113 C.E.S.H. y ciclos (Ej. 249).' },
  { artist: 'Rollins, Sonny', pages: '32, 39, 53, 61, 63, 66', highlight: 'Cita inspiradora sobre Dizzy Gillespie "conectando acordes" + ritmo simple con gran impacto.' },
  { artist: 'Stern, Mike', pages: '30', highlight: 'Desplazamiento de octava aplicado a la guitarra jazz moderna.' },
  { artist: 'Stitt, Sonny', pages: '19, 20, 33, 35, 50, 53–55, 68', highlight: 'Sensibles cromáticas y tresillos encadenando Outlines (Ej. 149).' },
  { artist: 'Terry, Clark', pages: '24, 36', highlight: 'Articulación swing y aproximaciones cromáticas en Outline #1.' },
  { artist: 'Zawinul, Josef', pages: '27, 59, 60', highlight: 'Outline #1 en menor y combinaciones modernas de Outline #2.' },
];

const BASE_LINEAR_HARMONY_MODULES: LinearHarmonyModule[] = [
  {
    id: 'sec-lh-ch1',
    chapterNum: 'Cap. I',
    shortLabel: 'Cap. I · Introducción y Teoría Base',
    phase: 'foundations',
    title: 'I. Introducción: Especificidad Armónica, Grados y Ritmo Armónico',
    subtitle: 'Cómo conectar acordes horizontalmente en lugar de “patinar” sobre la base',
    pages: 'págs. 1–4',
    intro:
      'Sonny Rollins destacaba cómo Dizzy Gillespie realmente conectaba los acordes. En los grandes solos de jazz se puede silenciar la sección rítmica y aun así seguir escuchando el tiempo, la forma y la armonía completa dentro de la línea melódica. Este método es descriptivo (extraído de cientos de solos reales desde Bach hasta Brecker), no prescriptivo.',
    keyTakeaways: [
      'Tres enfoques de improvisación: paráfrasis melódica, improvisación con la armonía (foco del libro) y desarrollo motívico.',
      'Sobre la armonía existen 3 niveles: Especificidad Armónica (3.ªs y 7.ªs resolviendo), Generalización Armónica (escala de blues/tríada de tónica) e Ignorar implicaciones (tensión deliberada o armonía impuesta).',
      'En tonalidad menor la armonía funcional se deriva de la escala Menor Armónica (7.º grado ascendido para obtener V7 y vii°7).',
      'Las modulaciones más frecuentes en estándares se mueven a ±1 alteración (ii, iii, IV, V, vi) mediante dominantes secundarios.',
      'La música se concibe y escucha linealmente: anticipaciones y suspensiones cruzan la barra de compás.',
    ],
    featuredChords: [
      { symbol: 'Cmaj7' },
      { symbol: 'Dm7' },
      { symbol: 'Em7', hint: 'iii' },
      { symbol: 'Fmaj7', hint: 'iv' },
      { symbol: 'G7' },
      { symbol: 'Am7', hint: 'vi' },
      { symbol: 'Bø7' },
      { symbol: 'Cmmaj7' },
      { symbol: 'Dø7' },
      { symbol: 'Eb+maj7' },
      { symbol: 'B°7' },
      { symbol: 'A7', hint: 'v7/ii' },
      { symbol: 'D7' },
      { symbol: 'E7', hint: 'v7/vi' },
    ],
    concepts: [
      {
        title: 'Tres Enfoques sobre la Armonía (p. 1–2)',
        pages: 'pp. 1–2',
        body: [
          'Los improvisadores experimentados se mueven fluidamente entre claridad y ambigüedad, pero siempre pueden regresar a la especificidad armónica porque conocen qué notas definen el acorde y cuáles generan tensión.',
        ],
        bullets: [
          'Especificidad Armónica: atención rigurosa a las 3.ªs, la resolución de 7.ªs y las alteraciones pedidas por el cifrado o la modulación.',
          'Generalización Armónica: tratar un ii–V–I completo (ej. Dm7 – G7 – C) con la tríada de C mayor o la escala de Blues de C mayor.',
          'Ignorar las implicaciones: priorizar una secuencia motívica, superponer armonía sustituta o crear tensión deliberada con notas ajenas.',
        ],
        chords: [{ symbol: 'Dm7' }, { symbol: 'G7' }, { symbol: 'C' }],
      },
      {
        title: 'Acordes Diatónicos y Cifrado Romano (Mayor y Menor Armónica · pp. 2–3)',
        pages: 'pp. 2–3',
        body: [
          'Bert Ligon emplea mayúsculas para acordes mayores, minúsculas para menores/disminuidos, “°” para disminuidos y estrictamente “ø” para semidisminuidos (evitando “m7b5” porque sugiere una alteración artificial cuando el acorde surge de forma natural en las escalas Mayor y Menor Armónica).',
        ],
        table: {
          headers: ['Sistema', 'I / i', 'II / ii', 'III / iii', 'IV / iv', 'V', 'VI / vi', 'VII / vii'],
          rows: [
            ['Mayor (Do)', 'I(maj7) · Cmaj7', 'ii7 · Dm7', 'iii7 · Em7', 'IV(maj7) · Fmaj7', 'V7 · G7', 'vi7 · Am7', 'viiø7 · Bø7'],
            ['Menor Armónica (Do)', 'i(maj7) · Cmmaj7', 'iiø7 · Dø7', 'III+(maj7) · Eb+maj7', 'iv7 · Fm7', 'V7 · G7(b9)', 'VI(maj7) · Abmaj7', 'vii°7 · B°7'],
          ],
        },
      },
      {
        title: 'Modulaciones Cercanas y Dominantes Secundarios (p. 3)',
        pages: 'p. 3',
        body: [
          'Desde el Barroco hasta el pop y el jazz, la mayoría de modulaciones raramente superan una alteración arriba o abajo en el círculo de quintas. Para improvisar sobre un dominante secundario es indispensable incluir las alteraciones que señalan la nueva tonalidad.',
        ],
        table: {
          headers: ['Nueva área tonal', 'Dominante Secundario', 'Alteraciones Necesarias', 'Ejemplo en Do'],
          chordColIdx: 3,
          rows: [
            ['ii = Re menor (1 bemol)', 'V7/ii (nunca VI7)', 'Bb y sensible C#', 'A7'],
            ['iii = Mi menor (1 sostenido)', 'V7/iii', 'F# y sensible D#', 'B7'],
            ['IV = Fa mayor (1 bemol)', 'V7/IV', 'Bb (7.ª de C7)', 'C7'],
            ['V = Sol mayor (1 sostenido)', 'V7/V', 'F# (sensible de G)', 'D7'],
            ['vi = La menor (relativo)', 'V7/vi', 'G# (sensible de Am)', 'E7'],
          ],
        },
      },
      {
        title: 'Consonancia, Disonancia y Ritmo Armónico (pp. 3–4)',
        pages: 'pp. 3–4',
        body: [
          'Consonancia y disonancia no significan “agradable o desagradable”, sino estabilidad frente a tendencia de movimiento. Irónicamente, las notas disonantes (como la 7.ª) resultan más atractivas en jazz precisamente por su impulso de resolución.',
          'El ritmo armónico indica cada cuántos tiempos cambia el acorde (redondas = 1 acorde/compás; blancas = 2 tiempos/acorde). En vivo, el pianista, guitarrista o solista suele anticipar el cambio en el “y” del tiempo 4 o retardar la resolución hacia el compás siguiente. No caigas en la trampa de etiquetar cada nota solo verticalmente: estúdiala como línea horizontal.',
        ],
        callout: {
          label: 'Ejercicios sugeridos del Cap. I (p. 4)',
          text: '1) Escribir los acordes diatónicos de las 13 tonalidades mayores (incluyendo F# y Gb) y 13 menores armónicas (D# y Eb). 2) Elaborar la tabla de dominantes secundarios en las 12 tonalidades. 3) Cantar modulaciones desde C hacia ii, iii, IV, V, vi y regresar a C enfatizando las alteraciones clave.',
        },
      },
    ],
    figures: [
      {
        id: 'lh-ch1-gen',
        fig: 'Ej. I.1',
        title: 'Generalización Armónica (Escala Blues de C sobre Dm7–G7–C)',
        page: 'p. 1',
        tracks: 'Cap. I',
        bpm: 120,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | C',
        description:
          'Ejemplo directo de la página 1: en lugar de delinear cada acorde por separado, toda la frase ii–V–I se generaliza con notas de la tríada/blues mayor de C.',
        tab: [
          { n: [1, 5], d: 0.5, c: 'Dm7' }, // E4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 5], d: 1 }, // A4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [2, 8], d: 0.5, c: 'G7', bar: '2' }, // Eb4 / D#4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [1, 8], d: 1 }, // G4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [2, 7], d: 0.5 }, // D4
          { n: [2, 5], d: 1, c: 'C', bar: '3' }, // C4
          { n: [2, 4], d: 0.5 }, // B3
          { n: [2, 5], d: 1.5 }, // C4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch2',
    chapterNum: 'Cap. II',
    shortLabel: 'Cap. II · Armonía Lineal y 3 Outlines',
    phase: 'foundations',
    title: 'II. Armonía Lineal: Los Tres Esquemas Básicos (Outlines #1, #2 y #3)',
    subtitle: 'Reducción de 12 notas a las notas guía (3.ª y 7.ª) y los tres esqueletos melódicos',
    pages: 'págs. 5–10',
    intro:
      'Los acordes son verticales, pero la armonía y la melodía ocurren en el tiempo: improvisar jazz es crear contrapunto frente a la línea del bajo. Al descartar la tónica (que ya toca el bajo) y priorizar las notas guía (3.ª estable → 7.ª inquieta resolviendo por paso a la 3.ª del siguiente acorde), casi todo el vocabulario de los grandes solos converge en tres esqueletos universales.',
    keyTakeaways: [
      'Reducción cromática: 12 notas → 11 (sin tónica del bajo) → 6 diatónicas → 3.ª (define cualidad mayor/menor) y 7.ª (puntero disonante que resuelve descendentemente a la 3.ª siguiente).',
      'Outline #1: línea descendente por grado conjunto desde la 3.ª del ii7 → 7.ª del ii7 → 3.ª del V7 → 7.ª del V7 → 3.ª del I.',
      'Outline #2 (“’Round Midnight”): arpegio ascendente del ii7 (1–3–5–7) que resuelve a la 3.ª del V7 y continúa bajando (o arpegiando 3–5–7–9).',
      'Outline #3: arpegio descendente del ii7 (5–3–1–7) que resuelve a la 3.ª del V7 y rebota subiendo 3–5–7–9 hacia la 5.ª del I.',
      'Los tres Outlines funcionan íntegros en tonalidad menor (iiø7 – V7b9 – i) y con ritmo armónico en blancas (corcheas).',
    ],
    featuredChords: [
      { symbol: 'Dm7' },
      { symbol: 'G7' },
      { symbol: 'Cmaj7' },
      { symbol: 'Dø7' },
      { symbol: 'G7b9' },
      { symbol: 'Cm', hint: 'minor' },
    ],
    hasOutlineLab: true,
    concepts: [
      {
        title: 'Cómo Reducir las 12 Notas Cromáticas a Contrapunto Claro (pp. 5–6)',
        pages: 'pp. 5–6',
        body: [
          'En un ii–V–I en Do mayor (Dm7 – G7 – Cmaj7), el bajo camina desde D hacia G y C. En Dm7 (D–F–A–C): D la cubre el bajo, A (5.ª) no revela la cualidad, C (7.ª) es inquieta y tira hacia B, mientras F (3.ª) revela de inmediato la cualidad menor incluso sonando sola contra el bajo D.',
          'La 7.ª es el “puntero”: la 7.ª de Dm7 (C) resuelve por semitono a la 3.ª de G7 (B), y la 7.ª de G7 (F) resuelve por semitono a la 3.ª de Cmaj7 (E). Ciclo perpetuo: Consonancia (3.ª) → Disonancia (7.ª) → Resolución sobre la barra (nueva 3.ª).',
        ],
        chords: [{ symbol: 'Dm7' }, { symbol: 'G7' }, { symbol: 'Cmaj7' }],
      },
      {
        title: 'Los Tres Esqueletos: Comparativa Estructural (pp. 6–10)',
        pages: 'pp. 6–10',
        body: [
          'Las melodías solo pueden moverse por grados conjuntos o por saltos. Los tres Outlines cubren exactamente esas tres geometrías fundamentales: línea descendente por paso (#1), arpegio ascendente (#2) y arpegio descendente (#3). Conocer los esqueletos no limita la creatividad: todos los cuerpos comparten un esqueleto similar y sin embargo cada solista suena inconfundible.',
        ],
        table: {
          headers: ['Esquema', 'Movimiento sobre ii7 (Dm7)', 'Resolución sobre V7 (G7)', 'Destino en I (Cmaj7)', 'Variaciones clave'],
          rows: [
            ['Outline #1', '3–2–1–7 (F–E–D–C)', '3–2–1–7 (B–A–G–F)', '3.ª (E)', 'Desplazamiento de octava; arpegio 3–5–7–9 en V7 → 5.ª (G)'],
            ['Outline #2 (“’Round Midnight”)', '1–3–5–7 asc. (D–F–A–C)', '3–2–1–7 (B–A–G–F)', '3.ª (E)', 'Octava alta tras 3.ª de V7; arpegio 3–5–7–9 en V7 → 5.ª (G)'],
            ['Outline #3', '5–3–1–7 desc. (A–F–D–C)', '3–5–7–9 asc. (B–D–F–A)', '5.ª (G)', 'Continuar bajando por escala → 3.ª (E); octava desplazada'],
          ],
        },
      },
    ],
    figures: [
      {
        id: 'lh-ch2-o1-maj',
        fig: 'Outline #1 (Mayor)',
        title: 'Outline No. 1 Base y Variación Arpegio 3–5–7–9 en V7',
        page: 'pp. 6–7',
        tracks: 'Cap. II',
        bpm: 112,
        subdivision: 'Negras walking 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | Cmaj7',
        description:
          'Esqueleto base de Outline #1 (3–2–1–7 en Dm7 → 3–2–1–7 en G7 → 3.ª en Cmaj7) seguido de su variación clásica con arpegio ascendente 3–5–7–9 en G7 resolviendo a la 5.ª (G) de Cmaj7.',
        tab: [
          { n: [1, 6], d: 1, c: 'Dm7' }, // F4
          { n: [1, 5], d: 1 }, // E4
          { n: [2, 7], d: 1 }, // D4
          { n: [2, 5], d: 1 }, // C4
          { n: [2, 4], d: 1, c: 'G7', bar: '2' }, // B3
          { n: [2, 2], d: 1 }, // A3
          { n: [3, 5], d: 1 }, // G3
          { n: [3, 3], d: 1 }, // F3
          { n: [3, 2], d: 4, c: 'Cmaj7', bar: '3' }, // E3
          { n: [1, 6], d: 1, c: 'Dm7', bar: '4' }, // F4
          { n: [1, 5], d: 1 }, // E4
          { n: [2, 7], d: 1 }, // D4
          { n: [2, 5], d: 1 }, // C4
          { n: [2, 4], d: 1, c: 'G7', bar: '5' }, // B3
          { n: [2, 7], d: 1 }, // D4
          { n: [1, 6], d: 1 }, // F4
          { n: [0, 5], d: 1 }, // A4
          { n: [0, 3], d: 4, c: 'Cmaj7', bar: '6' }, // G4
        ],
      },
      {
        id: 'lh-ch2-o2-maj',
        fig: 'Outline #2 (“’Round Midnight”)',
        title: 'Outline No. 2 en Mayor y Menor (iiø7–V7b9–i)',
        page: 'pp. 8–9',
        tracks: 'Cap. II',
        bpm: 112,
        subdivision: 'Negras walking 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | Cmaj7 · Dø7 | G7b9 | Cm',
        description:
          'Arpegio ascendente 1–3–5–7 sobre el ii7 resolviendo a la 3.ª de V7 (mayor), seguido de su versión en tonalidad menor usando la 5.ª bemol (Ab) de Dø7 y la b9 (Ab) de G7.',
        tab: [
          { n: [2, 7], d: 1, c: 'Dm7' }, // D4
          { n: [1, 6], d: 1 }, // F4
          { n: [0, 5], d: 1 }, // A4
          { n: [0, 8], d: 1 }, // C5
          { n: [0, 7], d: 1, c: 'G7', bar: '2' }, // B4
          { n: [0, 5], d: 1 }, // A4
          { n: [1, 8], d: 1 }, // G4
          { n: [1, 6], d: 1 }, // F4
          { n: [1, 5], d: 4, c: 'Cmaj7', bar: '3' }, // E4
          { n: [2, 7], d: 1, c: 'Dø7', bar: '4' }, // D4
          { n: [1, 6], d: 1 }, // F4
          { n: [1, 9], d: 1 }, // Ab4
          { n: [0, 8], d: 1 }, // C5
          { n: [0, 7], d: 1, c: 'G7b9', bar: '5' }, // B4
          { n: [1, 9], d: 1 }, // Ab4
          { n: [1, 8], d: 1 }, // G4
          { n: [1, 6], d: 1 }, // F4
          { n: [1, 4], d: 4, c: 'Cm', bar: '6' }, // Eb4
        ],
      },
      {
        id: 'lh-ch2-o3-maj',
        fig: 'Outline #3',
        title: 'Outline No. 3 en Mayor y Menor (Arpegio Descendente → Ascendente)',
        page: 'pp. 9–10',
        tracks: 'Cap. II',
        bpm: 112,
        subdivision: 'Negras walking 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | Cmaj7 · Dø7 | G7b9 | Cm',
        description:
          'Arpegio descendente 5–3–1–7 sobre el ii7 que resuelve a la 3.ª del V7 e invierte dirección en arpegio ascendente 3–5–7–9 (o 3–5–7–b9 en menor) hasta la 5.ª de la tónica.',
        tab: [
          { n: [0, 5], d: 1, c: 'Dm7' }, // A4
          { n: [1, 6], d: 1 }, // F4
          { n: [2, 7], d: 1 }, // D4
          { n: [2, 5], d: 1 }, // C4
          { n: [2, 4], d: 1, c: 'G7', bar: '2' }, // B3
          { n: [2, 7], d: 1 }, // D4
          { n: [1, 6], d: 1 }, // F4
          { n: [0, 5], d: 1 }, // A4
          { n: [0, 3], d: 4, c: 'Cmaj7', bar: '3' }, // G4
          { n: [1, 9], d: 1, c: 'Dø7', bar: '4' }, // Ab4
          { n: [1, 6], d: 1 }, // F4
          { n: [2, 7], d: 1 }, // D4
          { n: [2, 5], d: 1 }, // C4
          { n: [2, 4], d: 1, c: 'G7b9', bar: '5' }, // B3
          { n: [2, 7], d: 1 }, // D4
          { n: [1, 6], d: 1 }, // F4
          { n: [1, 9], d: 1 }, // Ab4
          { n: [1, 8], d: 4, c: 'Cm', bar: '6' }, // G4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch3',
    chapterNum: 'Cap. III',
    shortLabel: 'Cap. III · 16 Recursos de Embellecimiento',
    phase: 'foundations',
    title: 'III. Recursos de Embellecimiento (Embellishing Devices)',
    subtitle: 'Las 16 técnicas con las que los maestros transforman el esqueleto en melodía bebop',
    pages: 'págs. 11–17',
    intro:
      'Antes de estudiar los cientos de transcripciones de los capítulos IV a VIII, Bert Ligon clasifica los 16 dispositivos melódicos, cromáticos y rítmicos que convierten los tres Outlines desnudos en líneas vivas y personales.',
    keyTakeaways: [
      'Notas vecinas estándar (Mozart → Parker): vecina superior diatónica (UNT) + vecina inferior cromática (LNT).',
      'Regla del “remate” en Outline #2: no usar nota de paso entre la 5.ª y 7.ª del ii7 para no revelar antes de tiempo la 3.ª del V7.',
      'C.E.S.H. (Jerry Coker): descenso cromático D–C#–C–B sobre armonía estática ii–V, generando melodía compuesta.',
      'Desplazamiento de octava: ocurre después de la nota guía (tiempo fuerte → débil), nunca cruzando la barra de compás.',
      'Préstamos del menor paralelo (Ab=b9, Bb=#9, Eb=b13 sobre G7) aumentan la tracción resolutiva hacia Cmaj7.',
    ],
    featuredChords: [
      { symbol: 'Dm7' },
      { symbol: 'G7' },
      { symbol: 'Cmaj7' },
      { symbol: 'Dø7' },
      { symbol: 'G7b9' },
      { symbol: 'G7#9' },
      { symbol: 'C' },
      { symbol: 'F' },
    ],
    hasDevicesCatalog: true,
    concepts: [],
    figures: [
      {
        id: 'lh-ch3-devices-demo',
        fig: 'Ej. III.1',
        title: 'Síntesis Práctica: Cercado Cromático + C.E.S.H. + Desplazamiento 3↘5↗7↗9',
        page: 'pp. 13–16',
        tracks: 'Cap. III',
        bpm: 124,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | Cmaj7',
        description:
          'Muestra cómo se combinan aproximación cromática a F, descenso C.E.S.H. (D–C#–C→B) y salto de sexta descendente 3↘5↗7↗9 en G7 (p. 15) resolviendo a E en Cmaj7.',
        tab: [
          { n: [1, 8], d: 0.5, c: 'Dm7' }, // G4
          { n: [1, 7], d: 0.5 }, // Gb4
          { n: [1, 6], d: 0.5 }, // F4 (target 3rd)
          { n: [1, 5], d: 0.5 }, // E4
          { n: [2, 7], d: 0.5 }, // D4 (C.E.S.H. start)
          { n: [2, 6], d: 0.5 }, // C#4
          { n: [2, 5], d: 1 }, // C4
          { n: [2, 4], d: 0.5, c: 'G7', bar: '2' }, // B3 (3rd)
          { n: [4, 5], d: 0.5 }, // D3 (leap down 6th to 5th!)
          { n: [3, 3], d: 0.5 }, // F3 (7th)
          { n: [3, 7], d: 0.5 }, // A3 (9th)
          { n: [3, 5], d: 0.5 }, // G3
          { n: [3, 3], d: 0.5 }, // F3
          { n: [3, 1], d: 0.5 }, // D#3 (LNT)
          { n: [3, 2], d: 2, c: 'Cmaj7', bar: '3' }, // E3
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch4',
    chapterNum: 'Cap. IV',
    shortLabel: 'Cap. IV · Outline No. 1 (Antología)',
    phase: 'outlines',
    title: 'IV. Outline No. 1: Antología de Solos Reales (Ej. 1–123)',
    subtitle: 'Forma simple, tonalidad menor, otras progresiones, desplazamientos, cromatismos y C.E.S.H.',
    pages: 'págs. 18–48',
    intro:
      'Outline No. 1 es el esquema más frecuente de toda la literatura del jazz por su claridad armónica y su línea descendente cantable. El capítulo recorre 10 niveles de elaboración sobre solos reales de Charlie Parker, Tom Harrell, Clifford Brown, Sonny Rollins, Booker Little, Bill Evans, Freddie Hubbard y J. S. Bach.',
    keyTakeaways: [
      'En progresiones de raíz descendente por 3.ª (C → Am), los improvisadores sustituyen mentalmente C por su relativo iii (Em) para aplicar Outline #1.',
      'En movimiento de raíz por grado conjunto (F → G), sustituyen IV (F) por ii (Dm) y conectan hacia G con el mismo esquema.',
      'Sobre iii–V7/ii (ej. Am7/Aø7 – D7 en Fa mayor), Tom Harrell introduce Eb y F# (b9 y 3.ª de D7) para anunciar la modulación a Gm.',
      'En C.E.S.H. (ej. Booker Little sobre Bm7–E7), la sensible cromática A# frena el descenso y rodea la fundamental B (C#–A#–B) antes de bajar a A y G#.',
    ],
    featuredChords: [
      { symbol: 'Gm7' },
      { symbol: 'C7' },
      { symbol: 'Fmaj7' },
      { symbol: 'Aø7' },
      { symbol: 'D7', hint: 'minor' },
      { symbol: 'Gø7' },
      { symbol: 'Fm', hint: 'minor' },
      { symbol: 'Bm7' },
      { symbol: 'E7' },
      { symbol: 'Em7' },
      { symbol: 'A7' },
      { symbol: 'Dmaj7' },
      { symbol: 'Fm7' },
      { symbol: 'Bb7' },
      { symbol: 'Ebmaj7' },
    ],
    concepts: [
      {
        title: 'Subsecciones Completas del Capítulo IV (pp. 18–48)',
        pages: 'pp. 18–48',
        body: [
          'El capítulo organiza 123 ejemplos reales en una progresión pedagógica que va desde el esquema puro hasta la máxima densidad cromática y rítmica:',
        ],
        table: {
          headers: ['Sección del libro', 'Págs.', 'Concepto armónico clave', 'Artistas destacados'],
          rows: [
            ['Outline No. 1 in Simple Form', '18–24', '3.ª de ii → 3.ª de V → arpegio o bajada a 3.ª de I; iii–V7/ii con b9', 'Charlie Parker, Tom Harrell, Freddie Hubbard, Dexter Gordon, Bill Evans'],
            ['In a Minor Progression', '25–27', 'iiø7–V7(b9)–i en 4/4 y 3/4; sensible elevada y b9 obligatoria', 'Charlie Parker, Chet Baker, Jackie McLean, Bill Evans, Tom Harrell, Josef Zawinul'],
            ['Other / Typical Progressions', '28–29', 'Raíz ↓5.ª (ii–V–I), ↓3.ª (C→Am como Em→Am) y por paso (F→G como Dm→G)', 'J. S. Bach, Tom Harrell'],
            ['With Octave Displacements', '30–32', 'Saltos 3→9, 3↘5↗7↗9 y 3→1 después de la nota guía', 'J. S. Bach, Mike Stern, Blue Mitchell, Clifford Brown, Sonny Rollins'],
            ['With Arpeggiated Tones', '33', 'Notas pivote graves y saltos cordales dentro de la línea descendente', 'Charlie Parker, Dizzy Gillespie, Clifford Brown, Sonny Stitt'],
            ['Chromatic & Double Chromatic Approaches', '34–38', 'Aproximaciones simples y dobles hacia 3.ª de ii, V y I', 'Booker Little, Freddie Hubbard, Donald Byrd, Cannonball Adderley, Kenny Barron'],
            ['Outline No. 1 C.E.S.H.', '39–41', 'Movimiento cromático 1–#7–b7→3 del V7 (ej. Bm7–E7: B–A#–A–G#)', 'Booker Little, Donald Byrd, Art Farmer, Randy Brecker, Tom Harrell'],
            ['Chromatic/Rhythm Complexity & Combinations', '42–48', 'Fusión de semicorcheas, tresillos y encadenamiento de 2+ Outlines', 'Dizzy Gillespie, Milt Jackson, Red Garland, Fats Navarro, Bill Evans'],
          ],
        },
      },
    ],
    figures: [
      {
        id: 'lh-ch4-parker-1',
        fig: 'Ex. 1 (p. 18)',
        title: 'Charlie Parker — Outline No. 1 en Forma Simple (Gm7–C7–F)',
        page: 'p. 18',
        tracks: 'Cap. IV',
        bpm: 148,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 5,
        scaleId: 'major',
        chordProg: 'Gm7 | C7 | F',
        description:
          'Ejemplo #1 del libro: baja desde la 3.ª de Gm7 (Bb) hasta la 3.ª de C7 (E), sube el arpegio 3–5–7–9 (E–G–Bb–D) y descansa en la 5.ª y 3.ª de F (C–A).',
        tab: [
          { n: [0, 6], d: 0.5, c: 'Gm7' }, // Bb4
          { n: [0, 5], d: 0.5 }, // A4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 5], d: 0.5, c: 'C7', bar: '2' }, // E4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 6], d: 0.5 }, // Bb4
          { n: [0, 10], d: 0.5 }, // D5
          { n: [0, 8], d: 0.5, c: 'F', bar: '3' }, // C5
          { n: [0, 5], d: 1.5 }, // A4
        ],
      },
      {
        id: 'lh-ch4-harrell-3',
        fig: 'Ex. 3 (p. 18)',
        title: 'Tom Harrell — Outline No. 1 en iii–V7/ii (Aø7–D7 hacia Gm)',
        page: 'p. 18',
        tracks: 'Cap. IV',
        bpm: 138,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 5,
        scaleId: 'harm_minor',
        chordProg: 'Aø7 | D7(b9)',
        description:
          'Sobre la tonalidad de Fa mayor (1 bemol), Harrell usa Bb en Aø7 e introduce Eb (b9) y F# (sensible de Gm) en D7 para anunciar el cambio de área tonal.',
        tab: [
          { n: [1, 1], d: 0.5, c: 'Aø7' }, // C4
          { n: [2, 3], d: 0.5 }, // Bb3
          { n: [2, 2], d: 0.5 }, // A3
          { n: [2, 0], d: 0.5 }, // G3
          { n: [3, 4], d: 0.5, c: 'D7', bar: '2' }, // F#3
          { n: [2, 2], d: 0.5 }, // A3
          { n: [1, 1], d: 0.5 }, // C4
          { n: [1, 4], d: 1.5 }, // Eb4 (b9)
        ],
      },
      {
        id: 'lh-ch4-little-91',
        fig: 'Ex. 91 (p. 39)',
        title: 'Booker Little — Outline No. 1 con C.E.S.H. (Bm7–E7)',
        page: 'p. 39',
        tracks: 'Cap. IV',
        bpm: 136,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 9, // A major (Bm7 - E7)
        scaleId: 'dorian',
        chordProg: 'Bm7 | E7',
        description:
          'La sensible cromática A# detiene el descenso de Outline #1 y rodea la fundamental B (con C# superior y A# inferior) antes de bajar a A y resolver en G# (3.ª de E7).',
        tab: [
          { n: [1, 3], d: 0.5, c: 'Bm7' }, // D4
          { n: [1, 2], d: 0.5 }, // C#4
          { n: [2, 4], d: 0.5 }, // B3
          { n: [2, 3], d: 0.5 }, // A#3 (chromatic leading tone)
          { n: [2, 4], d: 0.5 }, // B3
          { n: [2, 2], d: 0.5 }, // A3
          { n: [2, 1], d: 0.5, c: 'E7', bar: '2' }, // G#3 (target 3rd)
          { n: [2, 4], d: 1.5 }, // B3
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch5',
    chapterNum: 'Cap. V',
    shortLabel: 'Cap. V · Outline No. 2 (’Round Midnight)',
    phase: 'outlines',
    title: 'V. Outline No. 2 (“’Round Midnight”): Antología de Solos (Ej. 124–198)',
    subtitle: 'Arpegio ascendente del ii7, notas de paso, extensiones, combinaciones y cambio de dirección',
    pages: 'págs. 49–64',
    intro:
      'Bautizado por Ligon como el esquema “’Round Midnight” (ocurre dos veces en la sección A del estándar de Thelonious Monk), Outline No. 2 asciende por el arpegio del acorde ii7 (1–3–5–7) y resuelve por grado conjunto a la 3.ª del V7. Su perfil arpegiado lo convierte en el terreno ideal para notas de paso diatónicas y extensiones hasta la 9.ª/11.ª.',
    keyTakeaways: [
      'Fuente clásica: Thelonious Monk (Ej. 124, Ebm7–Ab7) y la ornamentación guitarrística de Wes Montgomery (Ej. 125) con seisillo y aproximación cromática a C.',
      'Regla esencial de notas de paso (p. 54): rellena 1–(2)–3–(4)–5, pero salta directamente 5→7 sin tocar la 6.ª, reservando esa nota (3.ª del V7) para el acorde dominante.',
      'Sonny Stitt y Dizzy Gillespie añaden anacrusas cromáticas o repiten el arpegio del ii7 antes de resolver.',
      'Cambio de dirección (pp. 61–62): invertir el arpegio a descendente (7–5–3–1) manteniendo la resolución 7→3 en la octava superior.',
    ],
    featuredChords: [
      { symbol: 'Ebm7' },
      { symbol: 'Ab7' },
      { symbol: 'C#m7' },
      { symbol: 'F#7' },
      { symbol: 'Em7' },
      { symbol: 'A7' },
      { symbol: 'Gm7' },
      { symbol: 'C7' },
      { symbol: 'Dm7' },
      { symbol: 'G7' },
      { symbol: 'Cmaj7' },
    ],
    concepts: [
      {
        title: 'Estructura Completa del Capítulo V (pp. 49–64)',
        pages: 'pp. 49–64',
        body: [
          'Los 75 ejemplos del capítulo muestran cómo el arpegio ascendente del ii7 admite múltiples capas de elaboración sin perder su identidad melódica:',
        ],
        table: {
          headers: ['Sección del libro', 'Págs.', 'Rasgo distintivo', 'Artistas destacados'],
          rows: [
            ['Outline No. 2 in Simple Form', '49–51', 'Arpegio puro 1–3–5–7 → 3 de V7 (Monk, Montgomery, Clifford Brown)', 'Thelonious Monk, Wes Montgomery, Clifford Brown, John Coltrane, Paul Chambers'],
            ['Outline No. 2 in Minor', '52', 'Arpegio iiø7 (1–b3–b5–b7) → 3 de V7(b9)', 'Art Farmer, Jimmy Heath, Charlie Parker, Tom Harrell'],
            ['With Notes Added', '52–54', 'Anacrusas cromáticas, repetición del arpegio y tresillos', 'Sonny Stitt, Dizzy Gillespie, Sonny Rollins, Clifford Brown'],
            ['With Passing Tones (Simple, Pick-up, Extension)', '54–58', 'Relleno 1–2–3–4–5–7 → 3 de V7 (sin 6.ª en el ii7!) y extensión a 9.ª', 'Clifford Brown, Lee Morgan, Fats Navarro, Cannonball Adderley, Bill Evans'],
            ['Combinations, Change of Direction & Fragments', '59–64', 'Arpegio invertido, encadenamiento con Outline #1/#3 y motivos cortos', 'Charlie Parker, Josef Zawinul, Bill Evans, Scott Hamilton, Wes Montgomery'],
          ],
        },
      },
    ],
    figures: [
      {
        id: 'lh-ch5-monk-124',
        fig: 'Ex. 124 (p. 49)',
        title: 'Thelonious Monk — “’Round Midnight” Outline No. 2 Puro (Ebm7–Ab7)',
        page: 'p. 49',
        tracks: 'Cap. V',
        bpm: 96,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 1, // Db major
        scaleId: 'dorian',
        chordProg: 'Ebm7 | Ab7',
        description:
          'El arquetipo original del Outline No. 2: silencio en tiempo 1, arpegio ascendente 1–3–5–7 de Ebm7 (Eb–Gb–Bb–Db) y resolución inmediata a la 3.ª de Ab7 (C).',
        tab: [
          { n: [2, 8], d: 0.5, rest: true, c: 'Ebm7' },
          { n: [2, 8], d: 0.5 }, // Eb4
          { n: [1, 7], d: 0.5 }, // Gb4
          { n: [0, 6], d: 0.5 }, // Bb4
          { n: [0, 9], d: 0.5 }, // Db5
          { n: [0, 8], d: 2, c: 'Ab7', bar: '2' }, // C5
        ],
      },
      {
        id: 'lh-ch5-brown-152',
        fig: 'Ex. 152 (p. 54)',
        title: 'Clifford Brown — Outline No. 2 con Notas de Paso (Dm7–G7–C)',
        page: 'p. 54',
        tracks: 'Cap. V',
        bpm: 152,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Dm7 | G7 | C',
        description:
          'Demostración magistral de la regla de notas de paso: sube D–E–F–G–A y salta a C (evitando el B), para liberar el B justo en G7 y descender con acercamiento cromático D#→E sobre C.',
        tab: [
          { n: [2, 7], d: 0.5, c: 'Dm7' }, // D4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 5], d: 0.5 }, // A4
          { n: [0, 8], d: 0.5 }, // C5 (skips B!)
          { n: [0, 7], d: 0.5, c: 'G7', bar: '2' }, // B4 (punchline!)
          { n: [0, 5], d: 0.5 }, // A4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [1, 4], d: 0.5 }, // D#4
          { n: [1, 5], d: 2, c: 'C', bar: '3' }, // E4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch6',
    chapterNum: 'Cap. VI',
    shortLabel: 'Cap. VI · Outline No. 3 (Antología)',
    phase: 'outlines',
    title: 'VI. Outline No. 3: Antología de Solos Reales (Ej. 199–248)',
    subtitle: 'Arpegio descendente del ii7, dominantes suspendidos (ii/V), C.E.S.H. y nota pivote inferior',
    pages: 'págs. 65–75',
    intro:
      'Mientras Outline #2 asciende por el arpegio del ii7, Outline #3 desciende (5–3–1–7) para aterrizar en la 3.ª grave del V7 y cambiar de dirección ascendiendo 3–5–7–9 hacia la 5.ª de la tónica. Funciona además con enorme elegancia sobre acordes de dominante suspendido (ii sobre bajo V).',
    keyTakeaways: [
      'Cifrados equivalentes del Dominante Suspendido en Sol (p. 65): G7sus, G9sus, Dm7/G, Dm9/G y F/G. Como fusionan ii y V7, los tres Outlines funcionan sobre ellos.',
      'Tom Harrell (Ej. 200) toma la b9 (Db) prestada de Fa menor sobre Gm7–C7–Fmaj7.',
      'Nota pivote inferior (p. 71): usar una nota arpegiada grave como eje en el descenso del ii7 antes de rebotar sobre el V7.',
      'En C.E.S.H. (pp. 68–70), el descenso 5–3–1 incluye el paso cromático 1–#7–b7 hacia la 3.ª del V7.',
    ],
    featuredChords: [
      { symbol: 'C#m7' },
      { symbol: 'F#7' },
      { symbol: 'Bmaj7' },
      { symbol: 'Gm7' },
      { symbol: 'C7b9' },
      { symbol: 'Fmaj7' },
      { symbol: 'Abm7/Db' },
      { symbol: 'G7sus4' },
      { symbol: 'G9sus4' },
      { symbol: 'Dm7/G' },
    ],
    concepts: [
      {
        title: 'Dominantes Suspendidos (ii sobre V) y Subsecciones del Cap. VI (pp. 65–75)',
        pages: 'pp. 65–75',
        body: [
          'En muchas composiciones de jazz moderno aparece el acorde ii sobre el bajo del V7 (por ejemplo Abm7/Db en el Ej. 201 de Tom Harrell, o Dm7/G, G7sus4, G9sus4, F/G). Al contener simultáneamente el ii y el V7, cualquier Outline conecta ese compás con el siguiente con total naturalidad.',
        ],
        table: {
          headers: ['Sección del libro', 'Págs.', 'Enfoque técnico', 'Artistas destacados'],
          rows: [
            ['Outline No. 3 in Simple Form', '65–67', '5–3–1–7 ↓ → 3–5–7–9 ↑ (con o sin b9) y acordes sus (ii/V)', 'Jimmy Giuffre, Tom Harrell, Sonny Rollins, John Coltrane, Bill Evans, Lee Morgan'],
            ['Outline No. 3 C.E.S.H.', '68–70', 'Elaboración cromática 1–#7–b7 → 3 dentro del descenso', 'Jackie McLean, Cannonball Adderley, Sonny Stitt, Dexter Gordon, Freddie Hubbard, Kenny Barron'],
            ['Using a Lower Pivot Note', '71', 'Nota arpegiada inferior funcionando como pivote melódico', 'Clifford Brown, Charlie Parker, Tom Harrell'],
            ['Combinations & Passing Tones', '72–75', 'Fusión con otros Outlines y relleno por notas de paso', 'Cannonball Adderley, Bill Evans, Lee Morgan, Clifford Brown, Freddie Hubbard'],
          ],
        },
      },
    ],
    figures: [
      {
        id: 'lh-ch6-harrell-200',
        fig: 'Ex. 200 (p. 65)',
        title: 'Tom Harrell — Outline No. 3 con b9 Prestada (Gm7–C7–Fmaj7)',
        page: 'p. 65',
        tracks: 'Cap. VI',
        bpm: 140,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 5,
        scaleId: 'major',
        chordProg: 'Gm7 | C7(b9) | Fmaj7',
        description:
          'Arpegio descendente 5–3–1–7 de Gm7 (D–Bb–G–F) resolviendo a E (3.ª de C7) y subiendo 3–5–7–b9 (E–G–Bb–Db, préstamo de Fa menor) hasta C–A en Fmaj7.',
        tab: [
          { n: [0, 10], d: 0.5, c: 'Gm7' }, // D5
          { n: [0, 6], d: 0.5 }, // Bb4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 5], d: 0.5, c: 'C7b9', bar: '2' }, // E4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 6], d: 0.5 }, // Bb4
          { n: [0, 9], d: 0.5 }, // Db5 (borrowed b9)
          { n: [0, 8], d: 0.5, c: 'Fmaj7', bar: '3' }, // C5
          { n: [0, 5], d: 1.5 }, // A4
        ],
      },
      {
        id: 'lh-ch6-giuffre-199',
        fig: 'Ex. 199 (p. 65)',
        title: 'Jimmy Giuffre — Outline No. 3 Puro (C#m7–F#7–Bmaj7)',
        page: 'p. 65',
        tracks: 'Cap. VI',
        bpm: 132,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 11, // B major
        scaleId: 'major',
        chordProg: 'C#m7 | F#7 | Bmaj7',
        description:
          'Ejemplo espejo en Si mayor con la 9.ª natural (G#) sobre F#7 resolviendo a la 5.ª y 3.ª de Bmaj7 (F#–D#).',
        tab: [
          { n: [1, 9], d: 0.5, c: 'C#m7' }, // G#4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [2, 6], d: 0.5 }, // C#4
          { n: [2, 4], d: 0.5 }, // B3
          { n: [2, 3], d: 0.5, c: 'F#7', bar: '2' }, // A#3
          { n: [2, 6], d: 0.5 }, // C#4
          { n: [1, 5], d: 0.5 }, // E4
          { n: [1, 9], d: 0.5 }, // G#4 (natural 9th)
          { n: [1, 7], d: 0.5, c: 'Bmaj7', bar: '3' }, // F#4
          { n: [1, 4], d: 1.5 }, // D#4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch7-8',
    chapterNum: 'Caps. VII–VIII',
    shortLabel: 'Caps. VII–VIII · Fragmentos y Temas Modales',
    phase: 'outlines',
    title: 'VII & VIII. Fragmentos de Outlines y Outlines en Temas Modales',
    subtitle: 'Secuencias sobre ciclos de dominantes y vocabulario bebop sobre centros modales (Dórico y Mixolidio)',
    pages: 'págs. 76–79',
    intro:
      'No siempre hace falta un ii–V–I completo para oír armonía lineal: basta un fragmento (7→3) sobre ciclos de dominantes o progresiones que descienden por tonos. Además, músicos como Randy Brecker y Cannonball Adderley trasladan los Outlines al jazz modal implicando movimientos ii–V internos sobre un solo acorde estático.',
    keyTakeaways: [
      'Fragmentos (Cap. VII): Charlie Parker (Ej. 249) encadena el giro + salto 3→1 sobre D7–G7–C7–F7 apoyándose en la resolución 7→3.',
      'Clifford Brown (Ej. 250–251) aplica fragmentos simétricos sobre secuencias descendentes por tono (Abm7–Db7 → F#m7–B7).',
      'Jazz Modal (Cap. VIII): en “Passenger” (G Dórico), Randy Brecker rodea la tónica G con F# y A e implica C7 mediante E natural.',
      'Cannonball Adderley (Ej. 256) contrasta el lenguaje blues/motívico con un Outline #3 C.E.S.H. sobre G Mixolidio en 3/4.',
    ],
    featuredChords: [
      { symbol: 'D7' },
      { symbol: 'G7' },
      { symbol: 'C7' },
      { symbol: 'F7' },
      { symbol: 'Abm7' },
      { symbol: 'Db7' },
      { symbol: 'F#m7' },
      { symbol: 'B7' },
      { symbol: 'G Dorian' },
      { symbol: 'A Dorian' },
      { symbol: 'G Mixolydian' },
    ],
    concepts: [
      {
        title: 'Fragmentos y Secuencias por Ciclo de Quintas / Tonos (Cap. VII · pp. 76–77)',
        pages: 'pp. 76–77',
        body: [
          'Cuando el ritmo armónico se acelera o aparecen cadenas de dominantes (puentes de Rhythm Changes) o pares ii–V descendentes por tono entero (Abm7–Db7 → F#m7–B7), la claridad armónica se mantiene con solo el fragmento esencial: la 7.ª resolviendo a la 3.ª del acorde siguiente.',
        ],
        chords: [
          { symbol: 'D7' },
          { symbol: 'G7' },
          { symbol: 'C7' },
          { symbol: 'F7' },
          { symbol: 'Abm7' },
          { symbol: 'Db7' },
          { symbol: 'F#m7' },
          { symbol: 'B7' },
        ],
      },
      {
        title: 'Bebop Lineal sobre Armonía Modal (Cap. VIII · pp. 78–79)',
        pages: 'pp. 78–79',
        body: [
          'En piezas modales estáticas (Dórico o Mixolidio), introducir un Outline bebop implica momentáneamente el acorde V o IV del modo (ej. implicar C7 dentro de G Dórico mediante E natural aproximado por arriba y abajo, o usar C.E.S.H. sobre G Mixolidio). Haz clic en cualquiera de los centros modales abajo para abrir su escala completa en Scale Patterns (Parte VII) o en el Diapasón (Parte IV).',
        ],
        chords: [
          { symbol: 'G Dorian' },
          { symbol: 'A Dorian' },
          { symbol: 'G Mixolydian' },
        ],
      },
    ],
    figures: [
      {
        id: 'lh-ch8-brecker-254',
        fig: 'Ex. 254 (p. 78)',
        title: 'Randy Brecker (“Passenger”) — Outline No. 1 en G Dórico',
        page: 'p. 78',
        tracks: 'Cap. VIII',
        bpm: 132,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 7, // G Dorian
        scaleId: 'dorian',
        chordProg: 'G Dorian (implica Gm7 → C7)',
        description:
          'F# y A cercan la tónica G; el E natural (6.ª mayor dórica) implica C7 aproximado por arriba y abajo (F–D#–E) antes de subir al arpegio E–G–Bb.',
        tab: [
          { n: [0, 6], d: 0.5, c: 'Gm7' }, // Bb4
          { n: [0, 5], d: 0.5 }, // A4
          { n: [1, 7], d: 0.5 }, // F#4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 5], d: 0.5 }, // A4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 4], d: 0.5 }, // D#4
          { n: [1, 5], d: 0.5, c: 'C7', bar: '2' }, // E4 (implies C7)
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 6], d: 1.5 }, // Bb4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-ch9-11',
    chapterNum: 'Caps. IX, XI y Ap. IV',
    shortLabel: 'Caps. IX & XI · Método de Práctica y Docencia',
    phase: 'practice',
    title: 'IX, XI & Apéndice IV: Cómo Practicar, Interiorizar y Enseñar los Outlines',
    subtitle: 'El protocolo de 9 pasos, entrenamiento auditivo “movable DOO/DAHT” y currículo de clase',
    pages: 'págs. 80–81, 129–130, 144',
    intro:
      'Saber la teoría no basta para improvisar en tiempo real. Bert Ligon propone un plan sistemático para automatizar los tres Outlines —como los 800 saques de tenis o la jugada de relevo en béisbol— hasta convertirlos en reflejo musical y oído interior.',
    keyTakeaways: [
      'Aprende los 3 Outlines desnudos en las 12 tonalidades mayores y 12 menores armónicas antes de ornamentarlos.',
      'Coloca el metrónomo en los tiempos 2 y 4 (como chasquido de dedos) y acentúa los contratiempos (upbeats).',
      'Personaliza favoritos cambiando 1–2 notas, alterando ritmos, añadiendo/quitando ornamentos o llevándolos al modo menor.',
      'Canta los Outlines sobre estándares y modulaciones a tonalidades vecinas (ii, iii, IV, V, vi) para oír cambios desconocidos al vuelo.',
      'Escucha grabaciones completas de los maestros: la partitura solo aproxima alturas y tiempos; el swing, timbre e inflexión viven en el audio.',
    ],
    featuredChords: [
      { symbol: 'F' },
      { symbol: 'Bb7' },
      { symbol: 'Cm7' },
      { symbol: 'F7' },
      { symbol: 'B°7' },
      { symbol: 'Aø7' },
      { symbol: 'D7', hint: 'minor' },
      { symbol: 'Gm7' },
      { symbol: 'C7' },
    ],
    concepts: [
      {
        title: 'Protocolo de 9 Pasos: “Get It In Your Playing” (Cap. IX · pp. 80–81)',
        pages: 'pp. 80–81',
        body: [
          'Aplica este orden de práctica sobre cualquier estándar (por ejemplo, el Blues en Fa de la p. 80: | F | Bb7 | F | Cm7 F7 | Bb7 | B°7 | F | Aø7 D7 | Gm7 | C7 | F | Gm7 C7 |):',
        ],
        bullets: [
          '1. Domina los tres Outlines desnudos en todas las tonalidades mayores y menores armónicas.',
          '2. Practícalos con articulación jazz y corcheas swing acentuando contratiempos (empieza en negras hasta fijarlos y acelera).',
          '3. Inserta los Outlines desnudos en estándares: varios coros solo con #1, luego solo #2, luego solo #3 (incluyendo ii–V/IV en c.4 y iiø–V7/ii en c.8).',
          '4. Transcribe y practica tus frases favoritas de la antología en los 12 tonos, acentuando picos melódicos y cambios de dirección.',
          '5. Manipula y personaliza: cambia 1–2 notas, desplaza el ritmo, añade/quita giros, conviértelo a menor.',
          '6. Inventa tus propias líneas combinando 1 Outline + 1 recurso de embellecimiento (Cap. III) en las 12 tonalidades.',
          '7. Inserta tus líneas originales en progresiones estándar preparándolas con antelación.',
          '8. Usa los Outlines para entrenar el oído: canta modulaciones desde I hacia ii, iii, IV, V, vi y de vuelta a I.',
          '9. ESCUCHA activamente a los grandes artistas para absorber articulación, fraseo, espacio y contraste.',
        ],
        chords: [
          { symbol: 'F' },
          { symbol: 'Bb7' },
          { symbol: 'Cm7' },
          { symbol: 'F7' },
          { symbol: 'B°7' },
          { symbol: 'Aø7' },
          { symbol: 'D7', hint: 'minor' },
          { symbol: 'Gm7' },
          { symbol: 'C7' },
        ],
      },
      {
        title: 'Los 5 Pilares para Clases de Improvisación (Apéndice IV · p. 144)',
        pages: 'p. 144',
        body: [
          'Estructura docente recomendada por Ligon para cursos y talleres de improvisación jazzística:',
        ],
        table: {
          headers: ['Componente', 'Actividad en clase / estudio', 'Objetivo pedagógico'],
          rows: [
            ['1. Componente Escrito', 'Escribir los Outlines sobre cada nuevo tema asignado y componer 1–2 variaciones originales por semestre.', 'Reconocer patrones visuales, asimilar la progresión y detectar alteraciones de modulación.'],
            ['2. Entrenamiento Auditivo', 'Cantar los Outlines anticipando el tiempo 1 en el "y" del 4; solos scat usando sílabas DOO y DAHT ("movable DOO").', 'Interiorizar la articulación jazz y reconocer las notas guía de oído.'],
            ['3. Rutina Técnica', 'Tocar colectivamente cada Outline sobre la forma y trabajar los ejercicios del Cap. X en los 12 tonos.', 'Desarrollar agilidad mecánica y memoria muscular sin titubeos.'],
            ['4. Improvisación Controlada', 'Limitar a cada solista a improvisar usando estrictamente un solo Outline a la vez (#1 → #2 → #3).', 'Limitar el material desarrolla verdadero control expresivo y armónico.'],
            ['5. Improvisación Integrada', 'Improvisar libremente mezclando los 3 Outlines, blues, motivos y tensión deliberada.', 'Brindar un mapa seguro del cual alejarse creativamente sabiendo siempre volver.'],
          ],
        },
        callout: {
          label: '“What To Do Next?” (Cap. XI · p. 129)',
          text: 'Al igual que el equipo de béisbol repite 45 minutos el relevo o un tenista practica 800 saques, los componentes de la improvisación se desmontan y se repiten hasta volverse reacción automática; luego se reintegran buscando balance entre claridad armónica, espacio, ritmo y blues.',
        },
      },
    ],
  },
  {
    id: 'sec-lh-ch10-prog',
    chapterNum: 'Cap. X (1–16)',
    shortLabel: 'Cap. X · Ejercicios y 6 Progresiones Estándar',
    phase: 'practice',
    title: 'X. Ejercicios de Outlines y 6 Progresiones Estándar de Jazz',
    subtitle: 'Ejercicios 1–10 en 12 tonos + Blues, Rhythm Changes, All the Things, Stella, Bird Blues y Giant Steps',
    pages: 'págs. 82–127',
    intro:
      'Para tocar solo tres estándares clásicos —All the Things You Are, Cherokee y Body and Soul— ya necesitas dominar las 12 tonalidades. El Capítulo X comienza con 10 bloques técnicos (ciclos de tonalidades, dispositivos y turnarounds) y culmina aplicando los tres Outlines completos a las 6 progresiones más importantes del repertorio de jazz.',
    keyTakeaways: [
      'Ejercicios 1–5 (pp. 82–94): los 3 Outlines básicos en ritmo armónico de redondas y blancas, entrenamiento auditivo y aplicación individual de cada recurso del Cap. III.',
      'Ejercicios 6–10 (pp. 95–101): progresiones típicas (raíz ↓3.ª y por pasos), conexión de otros acordes, turnarounds (I–VI–ii–V) y ciclo completo de centros tonales.',
      'Progresiones Estándar I–VI (pp. 102–127): haz clic en CUALQUIER acorde de las 6 progresiones abajo para escucharlo y saltar directamente a su ficha en la Biblioteca de Acordes (Parte III/IV) o a su escala recomendada en Scale Patterns (Parte VII/IV).',
    ],
    featuredChords: [
      { symbol: 'Bb7' },
      { symbol: 'Eb7' },
      { symbol: 'Dø7' },
      { symbol: 'G7b9' },
      { symbol: 'Cm7' },
      { symbol: 'F7' },
      { symbol: 'Ebmaj7' },
      { symbol: 'Ab9', hint: 'lydian' },
      { symbol: 'B°7' },
      { symbol: 'Eø7' },
      { symbol: 'Abm7' },
      { symbol: 'Db7' },
      { symbol: 'F#7' },
    ],
    hasStandardProgressions: true,
    concepts: [
      {
        title: 'Mapa de los Ejercicios Técnicos 1–10 (pp. 82–101)',
        pages: 'pp. 82–101',
        body: [
          'Usa siempre metrónomo marcando 2 y 4. Tu meta en el Ejercicio 1.1 (16 compases en cada tono mayor) es arrancar en cualquier tonalidad y modular por las 12 sin pausa ni error.',
        ],
        table: {
          headers: ['Bloque', 'Págs.', 'Contenido y Meta de Práctica'],
          rows: [
            ['1. Learn the Basic Outlines', '82–84', 'Ej. 1.1–1.4: los 3 Outlines en redondas y blancas en las 12 tonalidades mayores y menores.'],
            ['2. Outlines and Ear Training', '85–87', 'Cantar y tocar las líneas guía 3→7→3 reconociendo cambios de tonalidad de oído.'],
            ['3–5. Applying Devices to #1, #2, #3', '88–94', 'Aplicar notas vecinas, cromatismos, desplazamientos, C.E.S.H. y notas de paso a cada Outline por separado.'],
            ['6–8. Typical & Other Chords', '95–98', 'Conectar movimientos de raíz por 3.ªs, grados conjuntos y modulaciones no diatónicas.'],
            ['9–10. Turnarounds & Key Center Cycle', '99–101', 'Encadenar turnarounds I–vi–ii–V / I–VI7–ii–V y recorrer el ciclo completo de centros tonales.'],
          ],
        },
      },
    ],
  },
  {
    id: 'sec-lh-ch10-quiz',
    chapterNum: 'Cap. X (Ej. 17)',
    shortLabel: 'Ej. 17 · Quiz: Identificar Outlines (Adderley)',
    phase: 'practice',
    title: 'Ejercicio 17 & Apéndice V: Laboratorio de Identificación de Outlines',
    subtitle: '5 transcripciones reales de Cannonball Adderley con verificación interactiva (p. 128 y p. 145)',
    pages: 'págs. 128 y 145',
    intro:
      'Aprende a reconocer de vista y de oído qué Outline subyace bajo una frase bebop real y qué dispositivos de embellecimiento empleó el solista. Aquí tienes los 5 ejemplos exactos de Cannonball Adderley (17.1 a 17.5) con audio/TAB interactiva y corrección oficial del Apéndice V (p. 145).',
    keyTakeaways: [
      'Identifica primero la nota guía en tiempos fuertes del ii7 y del V7 para revelar si el esqueleto es #1 (descenso paso), #2 (arpegio ↑) o #3 (arpegio ↓).',
      'Compara luego los adornos: dirección invertida, desplazamiento de octava, ritmos stop-and-go, diente de sierra o doble cercado cromático.',
    ],
    featuredChords: [
      { symbol: 'Ebm7' },
      { symbol: 'Ab7' },
      { symbol: 'Gm7' },
      { symbol: 'C7' },
      { symbol: 'Fmaj7' },
      { symbol: 'Bø7' },
      { symbol: 'E7', hint: 'minor' },
      { symbol: 'Am7' },
      { symbol: 'Cm7' },
      { symbol: 'F7' },
    ],
    hasIdentifyingQuiz: true,
    concepts: [],
  },
  {
    id: 'sec-lh-appendices',
    chapterNum: 'Apéndices I–III',
    shortLabel: 'Apéndices I–III · Estudios y Solos Completos',
    phase: 'repertoire',
    title: 'Apéndices I, II y III: Tres Estudios + Solos de Lou Donaldson y Tom Harrell',
    subtitle: 'Aplicación integral en solos completos anotados con Outlines #1, #2 y #3',
    pages: 'págs. 131–143',
    intro:
      'Los apéndices musicales demuestran cómo los tres esquemas conviven en solos extensos reales: tres estudios escritos por Bert Ligon sobre progresiones estándar, el célebre solo de Lou Donaldson en “Live at Birdland” (Art Blakey) y el extenso solo contemporáneo de Tom Harrell (225 compases sobre Rhythm Changes en Fa).',
    keyTakeaways: [
      'Apéndice I (pp. 131–133): 3 Estudios integrando los 3 Outlines sobre Rhythm Changes (Etude 1), Are You All the Outlines? (Etude 2) y Outlines by Starlight (Etude 3).',
      'Apéndice II (pp. 134–137): Lou Donaldson en Eb mayor (Ebmaj7 | Dø7 G7b9 | Cm7 | Bbm7 Eb7 | Abmaj7 Db9 | Ebmaj7 | F9 | Fm7 Bb7) — Clifford Brown toca inmediatamente después casi exclusivamente con Outline #1.',
      'Apéndice III (pp. 138–143): Tom Harrell en Fa mayor (Fmaj7 D7 | Gm7 C7 | Am7 D7 | Gm7 C7 | F7 | Bbmaj7 Eb9...) combinando Outlines #1, #2 y #3 con armonía moderna y frases sobre el puente Em7–A7–Am7–D7–Dm7–G7–Gm7–C7.',
    ],
    featuredChords: [
      { symbol: 'Ebmaj7' },
      { symbol: 'Dø7' },
      { symbol: 'G7b9' },
      { symbol: 'Cm7' },
      { symbol: 'Bbm7' },
      { symbol: 'Eb7' },
      { symbol: 'Abmaj7' },
      { symbol: 'Db9', hint: 'lydian' },
      { symbol: 'F9' },
      { symbol: 'Fm7' },
      { symbol: 'Bb7' },
      { symbol: 'Fmaj7' },
      { symbol: 'Eb9', hint: 'lydian' },
      { symbol: 'Em7' },
      { symbol: 'A7' },
    ],
    concepts: [
      {
        title: 'Apéndice I: Tres Estudios sobre Progresiones Estándar (pp. 131–133)',
        pages: 'pp. 131–133',
        body: [
          'Cada estudio sintetiza los tres Outlines con recursos del Capítulo III en una forma estándar completa para servir como modelo de composición de solos propios:',
        ],
        bullets: [
          'Etude 1 (p. 131) — Standard Progression II: “Rhythm Changes” (Bb mayor).',
          'Etude 2 (p. 132) — Standard Progression III: “Are You All the Outlines?” (Ab mayor, modulando por C, Eb, G y E).',
          'Etude 3 (p. 133) — Standard Progression IV: “Outlines by Starlight” (Bb mayor, énfasis en iiø7–V7 menores).',
        ],
      },
      {
        title: 'Apéndice II: Análisis del Solo de Lou Donaldson (Live at Birdland · pp. 134–137)',
        pages: 'pp. 134–137',
        body: [
          'Grabado con Art Blakey (Live at Birdland), en Eb mayor. Bert Ligon señala compás por compás cómo Donaldson encadena Outline #2 sobre Bbm7–Eb7 (c. 7–8 y c. 22–23), Outline #1 sobre Fm7–Bb7 (c. 15–16) y Outline #3 enlazando hacia Eb7 (c. 23–24), alternando ornamentos de grupeto (turns) sobre G7b9 y Cm7.',
        ],
        chords: [
          { symbol: 'Ebmaj7' },
          { symbol: 'Dø7' },
          { symbol: 'G7b9' },
          { symbol: 'Cm7' },
          { symbol: 'Bbm7' },
          { symbol: 'Eb7' },
          { symbol: 'Abmaj7' },
          { symbol: 'Db9', hint: 'lydian' },
          { symbol: 'F9' },
          { symbol: 'Fm7' },
          { symbol: 'Bb7' },
        ],
      },
      {
        title: 'Apéndice III: Análisis del Solo de Tom Harrell (225 Compases en Fa · pp. 138–143)',
        pages: 'pp. 138–143',
        body: [
          'Solo extenso sobre una estructura Rhythm Changes en Fa mayor. Destaca especialmente el puente (c. 17–24) donde Harrell encadena los tres esquemas consecutivamente: Outline #1 sobre Em7–A7, Outline #2 sobre Am7–D7, Outline #3 sobre Dm7–G7 y Outline #2 nuevamente sobre Gm7–C7, cerrando en c. 221–225 con Outline #2 sobre Cm7–F7 → Bbmaj7–B°7 → F.',
        ],
        chords: [
          { symbol: 'Fmaj7' },
          { symbol: 'D7', hint: 'minor' },
          { symbol: 'Gm7' },
          { symbol: 'C7' },
          { symbol: 'Am7' },
          { symbol: 'F7' },
          { symbol: 'Bbmaj7' },
          { symbol: 'Eb9', hint: 'lydian' },
          { symbol: 'Em7' },
          { symbol: 'A7' },
          { symbol: 'Dm7' },
          { symbol: 'G7' },
          { symbol: 'B°7' },
        ],
      },
    ],
    figures: [
      {
        id: 'lh-app2-donaldson',
        fig: 'Apéndice II (c. 7–9)',
        title: 'Lou Donaldson — Extracto Outline #2 (Bbm7–Eb7–Abmaj7)',
        page: 'p. 134',
        tracks: 'Apéndice II',
        bpm: 156,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 3, // Eb major
        scaleId: 'major',
        chordProg: 'Bbm7 | Eb7 | Abmaj7',
        description:
          'Fragmento anotado como “No. 2” en el compás 7–9 del solo de Lou Donaldson: arpegio ascendente 1–3–5–7 sobre Bbm7 (Bb–Db–F–Ab) resolviendo a G (3.ª de Eb7) y bajando con cromatismo hacia C en Abmaj7.',
        tab: [
          { n: [3, 8], d: 0.5, c: 'Bbm7' }, // Bb3
          { n: [2, 6], d: 0.5 }, // Db4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 9], d: 0.5 }, // Ab4
          { n: [1, 8], d: 0.5, c: 'Eb7', bar: '2' }, // G4 (3rd of Eb7)
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 4], d: 0.5 }, // Eb4
          { n: [2, 6], d: 0.5 }, // Db4
          { n: [2, 5], d: 2, c: 'Abmaj7', bar: '3' }, // C4 (3rd of Abmaj7)
        ],
      },
      {
        id: 'lh-app3-harrell',
        fig: 'Apéndice III (c. 221–225)',
        title: 'Tom Harrell — Cierre del Solo con Outline #2 (Cm7–F7–Bbmaj7–B°7–F)',
        page: 'p. 143',
        tracks: 'Apéndice III',
        bpm: 164,
        subdivision: 'Corcheas swing 4/4',
        origKeyPc: 5, // F major
        scaleId: 'major',
        chordProg: 'Cm7 F7 | Bbmaj7 B°7 | F | Gm7 C7 | F',
        description:
          'Compases finales 221–225 del Apéndice III: Outline #2 en ritmo armónico de blancas sobre Cm7–F7 resolviendo a D en Bbmaj7, ascendiendo por B°7 y cerrando sobre Gm7–C7–F.',
        tab: [
          { n: [2, 5], d: 0.5, c: 'Cm7' }, // C4
          { n: [2, 8], d: 0.5 }, // Eb4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [0, 6], d: 0.5 }, // Bb4
          { n: [0, 5], d: 0.5, c: 'F7' }, // A4
          { n: [1, 8], d: 0.5 }, // G4
          { n: [1, 6], d: 0.5 }, // F4
          { n: [1, 4], d: 0.5 }, // Eb4
          { n: [2, 7], d: 1, c: 'Bbmaj7', bar: '2' }, // D4
          { n: [1, 9], d: 0.5, c: 'B°7' }, // Ab4
          { n: [0, 7], d: 0.5 }, // B4
          { n: [0, 10], d: 0.5 }, // D5
          { n: [0, 8], d: 0.5, c: 'F', bar: '3' }, // C5
          { n: [0, 5], d: 0.5 }, // A4
          { n: [1, 6], d: 1.5 }, // F4
        ],
      },
    ],
  },
  {
    id: 'sec-lh-index',
    chapterNum: 'Índice',
    shortLabel: 'Índice · 36 Maestros del Jazz (p. 146)',
    phase: 'repertoire',
    title: 'Índice de Ejemplos Musicales por Artista (p. 146)',
    subtitle: 'Directorio completo buscable de todos los artistas citados en Connecting Chords with Linear Harmony',
    pages: 'pág. 146',
    intro:
      'Referencia completa de los 36 grandes maestros del jazz (y J. S. Bach) analizados por Bert Ligon a lo largo del libro, con sus números exactos de página para estudio auditivo y discográfico.',
    keyTakeaways: [
      'Usa este índice junto con el paso #9 del Cap. IX (“LISTEN!”) para localizar grabaciones completas de cada solista y comparar cómo personalizan los mismos tres esquemas.',
    ],
    featuredChords: [
      { symbol: 'Dm7' },
      { symbol: 'G7' },
      { symbol: 'Cmaj7' },
    ],
    hasArtistIndex: true,
    concepts: [],
  },
];

export const LINEAR_HARMONY_MODULES: LinearHarmonyModule[] = BASE_LINEAR_HARMONY_MODULES.map(
  (mod) => {
    const extras = LINEAR_HARMONY_EXTRA_FIGURES[mod.id];
    if (!extras || extras.length === 0) return mod;
    return {
      ...mod,
      figures: [...(mod.figures || []), ...extras],
    };
  }
);
