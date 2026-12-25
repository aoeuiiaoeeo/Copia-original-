import {
  AccidentalStyle,
  EAR_CHORDS,
  EAR_INTERVALS,
  EAR_NOTES,
  EAR_PROGRESSIONS,
  EAR_SCALES,
  EarSkillId,
  IntervalDirection,
  NotationSystem,
  OctaveMode,
  QuestionFormat,
  VoicingMode,
} from './earTrainingCatalog';

export type LessonKind = 'learn' | 'quiz' | 'checkpoint';

export interface LearnCardDef {
  id: string;
  badge: string;
  title: string;
  body: string;
  /** Optional interactive playback & contour visualization */
  demo?:
    | { kind: 'note'; pc: number; octaveOffset?: number; label: string }
    | { kind: 'notes'; pcs: number[]; octaveOffset?: number; label: string }
    | { kind: 'motif'; rootPc: number; semis: number[]; label: string; caption: string }
    | { kind: 'interval_compare'; semitones: number; label: string }
    | { kind: 'chord'; chordId: string; rootPc: number; label: string }
    | { kind: 'scale'; scaleId: string; rootPc: number; label: string }
    | { kind: 'progression'; progId: string; rootPc: number; label: string };
  highlights?: { title: string; detail: string }[];
}

export interface EarLessonDef {
  id: string;
  skill: EarSkillId;
  unitId: string;
  number: number;
  title: string;
  subtitle: string;
  kind: LessonKind;
  itemIds: string[];
  questionCount: number;
  octave: OctaveMode;
  direction?: IntervalDirection;
  voicing?: VoicingMode;
  questionFormat?: QuestionFormat;
  referencePc?: number | null;
  minAccuracyToPass: number;
  learnCards?: LearnCardDef[];
}

export interface EarUnitDef {
  id: string;
  skill: EarSkillId;
  number: number;
  title: string;
  subtitle: string;
  accentTone?: 'default' | 'checkpoint';
  lessons: EarLessonDef[];
}

/* -------------------------------------------------------------------------
   1. PITCH TRAINER CURRICULUM (7 Units · 25 Lessons ending in Absolute Pitch)
   ------------------------------------------------------------------------- */
const PITCH_UNITS: EarUnitDef[] = [
  {
    id: 'pitch-u1',
    skill: 'pitch',
    number: 1,
    title: 'Unidad 1 · Do Mayor Central',
    subtitle: 'Primeros anclajes auditivos en la octava media (C4–B4)',
    lessons: [
      {
        id: 'pitch-l1',
        skill: 'pitch',
        unitId: 'pitch-u1',
        number: 1,
        title: 'Conoce C, D y E',
        subtitle: 'Tu hogar tonal y las dos primeras vecinas',
        kind: 'learn',
        itemIds: ['0', '2', '4'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 60,
        learnCards: [
          {
            id: 'p1-c1',
            badge: 'Fundamento',
            title: 'Conoce C (Do), tu hogar tonal',
            body: 'En la tonalidad de Do Mayor (sin sostenidos ni bemoles), Do actúa como punto de reposo. Escucha su timbre centrado antes de compararlo con Re y Mi.',
            demo: { kind: 'note', pc: 0, label: 'Escuchar Do central (C4)' },
            highlights: [
              { title: 'C · Do', detail: 'Tónica estable de reposo (Grado 1)' },
              { title: 'D · Re', detail: 'Un tono arriba (2.ª mayor): pide resolver' },
              { title: 'E · Mi', detail: 'Tercera mayor: aporta el color luminoso mayor' },
            ],
          },
          {
            id: 'p1-c2',
            badge: 'Escúchalo en un motivo',
            title: 'Contorno de tríada mayor (1–3–5)',
            body: 'Asocia cada nota a su posición dentro de la escala mayor de Do. Si retienes C en tu oído interno, D suena como un paso suave y E como un salto de tercera luminoso.',
            demo: {
              kind: 'motif',
              rootPc: 0,
              semis: [0, 2, 4, 2, 0],
              label: 'Reproducir C – D – E – D – C',
              caption: 'Paso diatónico ascendente y descenso de regreso a la tónica.',
            },
          },
        ],
      },
      {
        id: 'pitch-l2',
        skill: 'pitch',
        unitId: 'pitch-u1',
        number: 2,
        title: 'Reconocimiento rápido: ¿Es C, D o E?',
        subtitle: '6 preguntas de oído en octava media',
        kind: 'quiz',
        itemIds: ['0', '2', '4'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
      },
      {
        id: 'pitch-l3',
        skill: 'pitch',
        unitId: 'pitch-u1',
        number: 3,
        title: 'Añade F y G',
        subtitle: 'Subdominante y dominante de Do Mayor',
        kind: 'learn',
        itemIds: ['0', '2', '4', '5', '7'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'p3-c1',
            badge: 'Nuevo color',
            title: 'F (Fa) y G (Sol): los pilares de la cadencia',
            body: 'G (5.ª justa) tiene una estabilidad hueca y firme junto a C. F (4.ª justa) se ubica un semitono por encima de E y crea una sensación expectante.',
            demo: { kind: 'notes', pcs: [0, 5, 7], label: 'Escuchar C – F – G' },
            highlights: [
              { title: 'F · Fa', detail: 'Grado 4 (Subdominante): a un semitono de Mi' },
              { title: 'G · Sol', detail: 'Grado 5 (Dominante): soporte resonante perfecto' },
            ],
          },
        ],
      },
      {
        id: 'pitch-l4',
        skill: 'pitch',
        unitId: 'pitch-u1',
        number: 4,
        title: 'Añade A y B (Sensible)',
        subtitle: 'Completa las 7 notas naturales diatónicas',
        kind: 'learn',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 8,
        octave: 'medium',
        minAccuracyToPass: 62,
        learnCards: [
          {
            id: 'p4-c1',
            badge: 'Tensión hacia casa',
            title: 'A (La) nostálgico y B (Si) sensible',
            body: 'La (6.ª) es la relativa menor natural de Do. Si (7.ª) está a solo un semitono debajo de Do y siente una atracción magnética hacia la tónica.',
            demo: {
              kind: 'motif',
              rootPc: 0,
              semis: [7, 9, 11, 12],
              label: 'Reproducir G – A – B – C',
              caption: 'Observa cómo B (Si) pide resolver inmediatamente en C.',
            },
          },
        ],
      },
      {
        id: 'pitch-l5',
        skill: 'pitch',
        unitId: 'pitch-u1',
        number: 5,
        title: 'Checkpoint: 7 notas naturales',
        subtitle: 'Demuestra tu oído en Do Mayor completo',
        kind: 'checkpoint',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 10,
        octave: 'medium',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'pitch-u2',
    skill: 'pitch',
    number: 2,
    title: 'Unidad 2 · Cromatismo Central',
    subtitle: 'Incorpora las 5 alteraciones (# / b) en la paleta completa',
    lessons: [
      {
        id: 'pitch-l6',
        skill: 'pitch',
        unitId: 'pitch-u2',
        number: 6,
        title: 'C# / Db y D# / Eb',
        subtitle: 'Los colores oscuros b2 y b3 desde Do',
        kind: 'learn',
        itemIds: ['0', '1', '2', '3', '4'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'p6-c1',
            badge: 'Alteraciones',
            title: 'Tensión semitonal (b2) y color menor (b3)',
            body: 'C# (Db) suena un semitono arriba de Do —color frigio intenso—. D# (Eb) se sitúa a tres semitonos de Do y define al instante la tercera menor.',
            demo: {
              kind: 'motif',
              rootPc: 0,
              semis: [0, 1, 0, 3, 4],
              label: 'Escuchar C – Db – C – Eb – E',
              caption: 'Contrasta la oscuridad de Db y Eb contra el reposo de C y el brillo de E.',
            },
          },
        ],
      },
      {
        id: 'pitch-l7',
        skill: 'pitch',
        unitId: 'pitch-u2',
        number: 7,
        title: 'F# / Gb: el tritono brillante',
        subtitle: 'Justo en el centro exacto de la octava',
        kind: 'learn',
        itemIds: ['0', '5', '6', '7'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'p7-c1',
            badge: 'Color Lidio',
            title: 'Escúchalo en un motivo: 1 → #4 → 5',
            body: 'F# (Gb) divide la octava exactamente a la mitad (6 semitonos desde Do). Su elevación peculiar y brillante caracteriza al modo Lidio (Parte XI U9) y a la nota blues b5 (Unidad 8).',
            demo: {
              kind: 'motif',
              rootPc: 0,
              semis: [0, 6, 7],
              label: 'Escuchar C – F# – G',
              caption: 'El salto de 4.ª aumentada (tritono) resuelve con claridad hacia la 5.ª justa (G).',
            },
          },
        ],
      },
      {
        id: 'pitch-l8',
        skill: 'pitch',
        unitId: 'pitch-u2',
        number: 8,
        title: 'G# / Ab y A# / Bb',
        subtitle: 'Las alteraciones b6 y b7 hacia la octava',
        kind: 'learn',
        itemIds: ['7', '8', '9', '10', '11'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'p8-c1',
            badge: 'Paleta superior',
            title: 'Entre Sol y Si: colores b6 y b7',
            body: 'G# (Ab) introduce la carga dramática de la menor natural (b6) y del intercambio modal bVI. A# (Bb) suaviza el carácter hacia el sonido blues y mixolidio (b7).',
            demo: { kind: 'notes', pcs: [7, 8, 9, 10, 11], label: 'Escuchar G – Ab – A – Bb – B' },
          },
        ],
      },
      {
        id: 'pitch-l9',
        skill: 'pitch',
        unitId: 'pitch-u2',
        number: 9,
        title: 'La paleta completa (12 notas)',
        subtitle: 'Verificación rápida Sí / No antes del reto',
        kind: 'quiz',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 8,
        octave: 'medium',
        questionFormat: 'yesno',
        minAccuracyToPass: 62,
      },
      {
        id: 'pitch-l10',
        skill: 'pitch',
        unitId: 'pitch-u2',
        number: 10,
        title: 'Checkpoint: las 12 notas cromáticas',
        subtitle: 'Identifica cualquiera de las 12 alturas en octava media',
        kind: 'checkpoint',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 12,
        octave: 'medium',
        minAccuracyToPass: 66,
      },
    ],
  },
  {
    id: 'pitch-u3',
    skill: 'pitch',
    number: 3,
    title: 'Unidad 3 · El Registro Grave',
    subtitle: 'Reconoce notas fundamentales en la octava grave (C3–B3)',
    lessons: [
      {
        id: 'pitch-l11',
        skill: 'pitch',
        unitId: 'pitch-u3',
        number: 11,
        title: 'Graves naturales: C, F, G',
        subtitle: 'Las tres notas de bajo más frecuentes',
        kind: 'learn',
        itemIds: ['0', '5', '7'],
        questionCount: 6,
        octave: 'low',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'p11-c1',
            badge: 'Registro grave',
            title: 'Escucha la masa armónica en el bajo',
            body: 'En el registro grave los armónicos superiores se escuchan más claramente. Céntrate en el peso fundamental de C3, F3 y G3.',
            demo: { kind: 'notes', pcs: [0, 5, 7], octaveOffset: -1, label: 'Escuchar C3 – F3 – G3' },
          },
        ],
      },
      {
        id: 'pitch-l12',
        skill: 'pitch',
        unitId: 'pitch-u3',
        number: 12,
        title: 'Todas las naturales en grave',
        subtitle: '7 alturas en octava baja',
        kind: 'quiz',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 8,
        octave: 'low',
        minAccuracyToPass: 62,
      },
      {
        id: 'pitch-l13',
        skill: 'pitch',
        unitId: 'pitch-u3',
        number: 13,
        title: 'Cromáticas graves',
        subtitle: '12 notas en la región del bajo',
        kind: 'quiz',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 10,
        octave: 'low',
        minAccuracyToPass: 60,
      },
      {
        id: 'pitch-l14',
        skill: 'pitch',
        unitId: 'pitch-u3',
        number: 14,
        title: 'Checkpoint: Grave + Medio',
        subtitle: 'Salto entre dos octavas con Do como referencia',
        kind: 'checkpoint',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 10,
        octave: 'random',
        referencePc: 0,
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'pitch-u4',
    skill: 'pitch',
    number: 4,
    title: 'Unidad 4 · El Registro Agudo',
    subtitle: 'Afina el oído en la octava superior (C5–B5)',
    lessons: [
      {
        id: 'pitch-l15',
        skill: 'pitch',
        unitId: 'pitch-u4',
        number: 15,
        title: 'Naturales en registro agudo',
        subtitle: 'Brillo y articulación en octava alta',
        kind: 'learn',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 8,
        octave: 'high',
        minAccuracyToPass: 62,
        learnCards: [
          {
            id: 'p15-c1',
            badge: 'Registro agudo',
            title: 'Identifica la nota pese al brillo',
            body: 'Las notas agudas (C5–B5) tienen un ataque más corto y menos cuerpo grave. Apóyate en cantar mentalmente la altura una octava abajo si te resulta útil.',
            demo: { kind: 'notes', pcs: [0, 4, 7, 11], octaveOffset: 1, label: 'Escuchar C5 – E5 – G5 – B5' },
          },
        ],
      },
      {
        id: 'pitch-l16',
        skill: 'pitch',
        unitId: 'pitch-u4',
        number: 16,
        title: 'Cromáticas agudas',
        subtitle: 'Las 12 notas en octava superior',
        kind: 'quiz',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 10,
        octave: 'high',
        minAccuracyToPass: 60,
      },
      {
        id: 'pitch-l17',
        skill: 'pitch',
        unitId: 'pitch-u4',
        number: 17,
        title: 'Checkpoint: 3 Octavas (Naturales)',
        subtitle: 'Grave, Media y Aguda mezcladas',
        kind: 'checkpoint',
        itemIds: ['0', '2', '4', '5', '7', '9', '11'],
        questionCount: 10,
        octave: 'random',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'pitch-u5',
    skill: 'pitch',
    number: 5,
    title: 'Unidad 5 · Desafío Sin Red',
    subtitle: 'Verificación rápida y examen final multi-octava',
    lessons: [
      {
        id: 'pitch-l18',
        skill: 'pitch',
        unitId: 'pitch-u5',
        number: 18,
        title: 'Reflejo Sí / No (3 octavas)',
        subtitle: '¿Coincide la nota que oyes con la propuesta?',
        kind: 'quiz',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 10,
        octave: 'random',
        questionFormat: 'yesno',
        minAccuracyToPass: 70,
      },
      {
        id: 'pitch-l19',
        skill: 'pitch',
        unitId: 'pitch-u5',
        number: 19,
        title: 'Oído Absoluto',
        subtitle: '12 Notas · 3 Octavas · Aleatorio · Sin referencia',
        kind: 'checkpoint',
        itemIds: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
        questionCount: 15,
        octave: 'random',
        referencePc: null,
        minAccuracyToPass: 75,
      },
    ],
  },
];

/* -------------------------------------------------------------------------
   2. INTERVAL TRAINER CURRICULUM (Grounded in Part XI U3 & Drill #1)
   ------------------------------------------------------------------------- */
const INTERVAL_UNITS: EarUnitDef[] = [
  {
    id: 'int-u1',
    skill: 'interval',
    number: 1,
    title: 'Unidad 1 · Segundas y Terceras',
    subtitle: 'Drill #1 Sección A — distancias cortas fundamentales',
    lessons: [
      {
        id: 'int-l1',
        skill: 'interval',
        unitId: 'int-u1',
        number: 1,
        title: 'Qué es un intervalo',
        subtitle: 'Dos formas de oírlo: melódico vs armónico',
        kind: 'learn',
        itemIds: ['m2', 'M2', 'm3', 'M3'],
        questionCount: 6,
        octave: 'medium',
        direction: 'ascending',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'i1-c1',
            badge: 'Concepto clave',
            title: 'Dos formas de escuchar el mismo salto',
            body: 'Un intervalo es la distancia en semitonos entre dos notas. Melódicamente se toca una nota tras otra (como una frase); armónicamente suenan ambas a la vez (como una díada o doble cuerda).',
            demo: { kind: 'interval_compare', semitones: 4, label: 'Comparar Tercera Mayor (M3): melódica y armónica' },
            highlights: [
              { title: 'm2 (1 st)', detail: 'Semitono tenso · Inversión: M7' },
              { title: 'M2 (2 st)', detail: 'Tono entero · Inversión: m7' },
              { title: 'm3 (3 st)', detail: 'Color menor · Inversión: M6' },
              { title: 'M3 (4 st)', detail: 'Color mayor · Inversión: m6' },
            ],
          },
        ],
      },
      {
        id: 'int-l2',
        skill: 'interval',
        unitId: 'int-u1',
        number: 2,
        title: 'Duelo m2 vs M2 vs m3 vs M3',
        subtitle: 'Ascendente en registro medio',
        kind: 'quiz',
        itemIds: ['m2', 'M2', 'm3', 'M3'],
        questionCount: 8,
        octave: 'medium',
        direction: 'ascending',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'int-u2',
    skill: 'interval',
    number: 2,
    title: 'Unidad 2 · Cuartas, Quintas, Tritono y Octava',
    subtitle: 'Drill #1 Sección B — consonancias perfectas y el eje simétrico',
    lessons: [
      {
        id: 'int-l3',
        skill: 'interval',
        unitId: 'int-u2',
        number: 3,
        title: 'El eje P4 · Tritono · P5 · P8',
        subtitle: 'Contrasta estabilidad absoluta contra máxima tensión',
        kind: 'learn',
        itemIds: ['P4', 'TT', 'P5', 'P8'],
        questionCount: 8,
        octave: 'medium',
        direction: 'ascending',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'i3-c1',
            badge: 'Escúchalo en comparación',
            title: 'Tritono: el centro inquieto entre 4.ª y 5.ª',
            body: 'La 4.ª justa (E→A en guitarra) y la 5.ª justa (power chord) son consonancias perfectas. Justo en medio vive el tritono (6 semitonos), que divide la octava en dos mitades exactas.',
            demo: { kind: 'interval_compare', semitones: 6, label: 'Escuchar Tritono (A4/d5): melódico y armónico' },
          },
        ],
      },
      {
        id: 'int-l4',
        skill: 'interval',
        unitId: 'int-u2',
        number: 4,
        title: 'P4, Tritono, P5 y P8 (Armónico y Melódico)',
        subtitle: 'Dirección mixta para fortalecer el oído real',
        kind: 'quiz',
        itemIds: ['P4', 'TT', 'P5', 'P8'],
        questionCount: 8,
        octave: 'medium',
        direction: 'mixed',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'int-u3',
    skill: 'interval',
    number: 3,
    title: 'Unidad 3 · Sextas, Séptimas y Dominio Total',
    subtitle: 'Drill #1 Sección C — intervalos amplios e inversiones (Regla del 9)',
    lessons: [
      {
        id: 'int-l5',
        skill: 'interval',
        unitId: 'int-u3',
        number: 5,
        title: 'Sextas y Séptimas (m6, M6, m7, M7)',
        subtitle: 'Aplica la Regla del 9 para invertir mentalmente',
        kind: 'learn',
        itemIds: ['m6', 'M6', 'm7', 'M7'],
        questionCount: 8,
        octave: 'medium',
        direction: 'ascending',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'i5-c1',
            badge: 'Regla del 9 (Parte XI U3)',
            title: 'Invertir hace fácil reconocer saltos grandes',
            body: 'Mayor se invierte en menor y viceversa; la suma de números siempre da 9 (m6 ↔ M3, M6 ↔ m3, m7 ↔ M2, M7 ↔ m2). Si escuchas una 7.ª mayor, nota cómo roza a un semitono de la octava.',
            demo: { kind: 'interval_compare', semitones: 11, label: 'Escuchar Séptima Mayor (M7) y su roce con la octava' },
          },
        ],
      },
      {
        id: 'int-l6',
        skill: 'interval',
        unitId: 'int-u3',
        number: 6,
        title: 'Checkpoint: 12 Intervalos (m2 → P8)',
        subtitle: 'Ascendente, descendente y armónico mezclados',
        kind: 'checkpoint',
        itemIds: EAR_INTERVALS.map((i) => i.id),
        questionCount: 12,
        octave: 'medium',
        direction: 'mixed',
        minAccuracyToPass: 70,
      },
    ],
  },
];

/* -------------------------------------------------------------------------
   3. CHORD RECOGNITION CURRICULUM (Grounded in Part XI U4–U5 & Drill #2)
   ------------------------------------------------------------------------- */
const CHORD_UNITS: EarUnitDef[] = [
  {
    id: 'ch-u1',
    skill: 'chord',
    number: 1,
    title: 'Unidad 1 · Las 4 Tríadas',
    subtitle: 'Drill #2 Fig. 14A — Mayor, Menor, Disminuida y Aumentada',
    lessons: [
      {
        id: 'ch-l1',
        skill: 'chord',
        unitId: 'ch-u1',
        number: 1,
        title: 'Mayor, Menor y Disminuida',
        subtitle: 'Compara 1–3–5, 1–b3–5 y 1–b3–b5',
        kind: 'learn',
        itemIds: ['maj', 'min', 'dim'],
        questionCount: 6,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'c1-c1',
            badge: 'Tríadas (Parte XI U4)',
            title: 'Un solo semitono transforma el carácter',
            body: 'Baja la 3.ª de Mayor a Menor y baja también la 5.ª para escuchar la tensión aguda de la tríada Disminuida.',
            demo: { kind: 'chord', chordId: 'dim', rootPc: 0, label: 'Escuchar tríada Disminuida (C°)' },
            highlights: [
              { title: 'Mayor', detail: '1 – 3 – 5 · Estable y luminosa' },
              { title: 'Menor', detail: '1 – b3 – 5 · Introspectiva y cálida' },
              { title: 'Disminuida', detail: '1 – b3 – b5 · Tensa (tritono interno)' },
            ],
          },
        ],
      },
      {
        id: 'ch-l2',
        skill: 'chord',
        unitId: 'ch-u1',
        number: 2,
        title: 'Añade Aumentada (+)',
        subtitle: 'Las 4 especies de tríadas en posición fundamental',
        kind: 'quiz',
        itemIds: ['maj', 'min', 'dim', 'aug'],
        questionCount: 8,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'ch-u2',
    skill: 'chord',
    number: 2,
    title: 'Unidad 2 · Acordes de Séptima',
    subtitle: 'Maj7, m7, Dominante 7, Semidisminuido y Disminuido 7',
    lessons: [
      {
        id: 'ch-l3',
        skill: 'chord',
        unitId: 'ch-u2',
        number: 3,
        title: 'Maj7, m7 y Dominante 7',
        subtitle: 'Los tres colores básicos del jazz y pop',
        kind: 'learn',
        itemIds: ['maj7', 'min7', 'dom7'],
        questionCount: 8,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'c3-c1',
            badge: 'Séptimas (Parte XI U5)',
            title: 'Escucha la 7.ª sobre la tríada',
            body: 'Maj7 (7.ª mayor) suena lírico y soñador; Dominante 7 combina 3.ª mayor con b7 creando un tritono que empuja a resolver; m7 equilibra 3.ª menor y b7.',
            demo: { kind: 'chord', chordId: 'maj7', rootPc: 0, label: 'Escuchar Mayor 7 (Cmaj7)' },
          },
        ],
      },
      {
        id: 'ch-l4',
        skill: 'chord',
        unitId: 'ch-u2',
        number: 4,
        title: 'ø7, °7 y m(Δ7)',
        subtitle: 'Colores menores y simétricos de tensión',
        kind: 'quiz',
        itemIds: ['maj7', 'min7', 'dom7', 'm7b5', 'dim7', 'mmaj7'],
        questionCount: 10,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 65,
      },
    ],
  },
  {
    id: 'ch-u3',
    skill: 'chord',
    number: 3,
    title: 'Unidad 3 · Suspendidos, Inversiones y Extendidos',
    subtitle: 'sus2, sus4, 6, maj9, 7b9 y 7#9',
    lessons: [
      {
        id: 'ch-l5',
        skill: 'chord',
        unitId: 'ch-u3',
        number: 5,
        title: 'Checkpoint: Paleta completa con inversiones',
        subtitle: 'Reconoce calidad incluso cuando el bajo no es la raíz',
        kind: 'checkpoint',
        itemIds: EAR_CHORDS.map((c) => c.id),
        questionCount: 12,
        octave: 'medium',
        voicing: 'inversions',
        minAccuracyToPass: 66,
      },
    ],
  },
];

/* -------------------------------------------------------------------------
   4. SCALE DETECTION CURRICULUM (Grounded in Part XI Drills #5, #6, #7)
   ------------------------------------------------------------------------- */
const SCALE_UNITS: EarUnitDef[] = [
  {
    id: 'sc-u1',
    skill: 'scale',
    number: 1,
    title: 'Unidad 1 · Pentatónicas y Blues',
    subtitle: 'Drill #5 — Escalas de 5 y 6 notas sin misterios',
    lessons: [
      {
        id: 'sc-l1',
        skill: 'scale',
        unitId: 'sc-u1',
        number: 1,
        title: 'Pent. Mayor, Pent. Menor y Blues',
        subtitle: 'Detecta al instante la blue note (b5)',
        kind: 'learn',
        itemIds: ['pent_maj', 'pent_min', 'blues'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 's1-c1',
            badge: 'Drill #5 (Parte XI U8)',
            title: 'Cinco notas frente a la mordida cromática b5',
            body: 'Las dos pentatónicas carecen de semitonos. La Escala Blues añade la b5 entre la 4.ª y la 5.ª, creando ese giro cromático inconfundible.',
            demo: { kind: 'scale', scaleId: 'blues', rootPc: 0, label: 'Escuchar Escala Blues de Do' },
          },
        ],
      },
      {
        id: 'sc-l2',
        skill: 'scale',
        unitId: 'sc-u1',
        number: 2,
        title: 'Reto Mayor, Menor y Pentatónicas',
        subtitle: 'Distingue heptatónicas y pentatónicas de oído',
        kind: 'quiz',
        itemIds: ['major', 'nat_minor', 'pent_maj', 'pent_min', 'blues'],
        questionCount: 8,
        octave: 'medium',
        minAccuracyToPass: 70,
      },
    ],
  },
  {
    id: 'sc-u2',
    skill: 'scale',
    number: 2,
    title: 'Unidad 2 · Los 7 Modos Griegos',
    subtitle: 'Drill #6 — Ordenados de más brillante a más oscuro',
    lessons: [
      {
        id: 'sc-l3',
        skill: 'scale',
        unitId: 'sc-u2',
        number: 3,
        title: 'Lidio, Jónico y Mixolidio',
        subtitle: 'Los 3 modos mayores y sus notas clave (#4, 7, b7)',
        kind: 'learn',
        itemIds: ['lydian', 'major', 'mixolydian'],
        questionCount: 6,
        octave: 'medium',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 's3-c1',
            badge: 'Comparador Modal (Parte XI U9)',
            title: 'Escucha el brillo de la #4 lidia',
            body: 'Los tres modos tienen 3.ª mayor. Lidio eleva la 4.ª (#4, el más brillante), Jónico es la escala mayor de referencia y Mixolidio baja la 7.ª (b7).',
            demo: { kind: 'scale', scaleId: 'lydian', rootPc: 0, label: 'Escuchar Do Lidio (#4)' },
          },
        ],
      },
      {
        id: 'sc-l4',
        skill: 'scale',
        unitId: 'sc-u2',
        number: 4,
        title: 'Dórico, Eólico, Frigio y Locrio',
        subtitle: 'Los 4 modos menores por su grado característico',
        kind: 'quiz',
        itemIds: ['dorian', 'nat_minor', 'phrygian', 'locrian'],
        questionCount: 8,
        octave: 'medium',
        minAccuracyToPass: 65,
      },
    ],
  },
  {
    id: 'sc-u3',
    skill: 'scale',
    number: 3,
    title: 'Unidad 3 · Menores Avanzadas y Simétricas',
    subtitle: 'Drill #7 — Armónica, Melódica, Tonos Enteros, Disminuida y Alterada',
    lessons: [
      {
        id: 'sc-l5',
        skill: 'scale',
        unitId: 'sc-u3',
        number: 5,
        title: 'Checkpoint: Paleta completa (18 escalas)',
        subtitle: 'Desde Pentatónica hasta Alterada y Cromática',
        kind: 'checkpoint',
        itemIds: EAR_SCALES.map((s) => s.id),
        questionCount: 10,
        octave: 'medium',
        minAccuracyToPass: 60,
      },
    ],
  },
];

/* -------------------------------------------------------------------------
   5. CHORD PROGRESSIONS CURRICULUM (Grounded in Parts XI & XII Bert Ligon)
   ------------------------------------------------------------------------- */
const PROGRESSION_UNITS: EarUnitDef[] = [
  {
    id: 'pr-u1',
    skill: 'progression',
    number: 1,
    title: 'Unidad 1 · Cadencias y Progresiones Básicas',
    subtitle: 'Drill #3 — Diferencia progresiones mayores clave al oído',
    lessons: [
      {
        id: 'pr-l1',
        skill: 'progression',
        unitId: 'pr-u1',
        number: 1,
        title: 'I–IV–V–I vs I–V–vi–IV',
        subtitle: 'Reconoce el giro hacia el vi menor relativo',
        kind: 'learn',
        itemIds: ['I_IV_V_I', 'I_V_vi_IV', 'I_vi_IV_V'],
        questionCount: 6,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'pr1-c1',
            badge: 'Funciones armónicas',
            title: 'Detecta dónde cae el acorde menor',
            body: 'I–IV–V–I usa exclusivamente tríadas mayores. En I–V–vi–IV y I–vi–IV–V la aparición de vi menor cambia el color emocional al instante.',
            demo: { kind: 'progression', progId: 'I_V_vi_IV', rootPc: 0, label: 'Escuchar I–V–vi–IV en Do' },
          },
        ],
      },
      {
        id: 'pr-l2',
        skill: 'progression',
        unitId: 'pr-u1',
        number: 2,
        title: 'Turnarounds y Menores',
        subtitle: 'ii–V–I, vi–IV–I–V, i–bVI–bIII–bVII y i–iv–i–V',
        kind: 'quiz',
        itemIds: ['ii_V_I', 'ii_V_i_min', 'vi_IV_I_V', 'i_bVI_bIII_bVII', 'i_iv_i_V'],
        questionCount: 8,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 65,
      },
    ],
  },
  {
    id: 'pr-u2',
    skill: 'progression',
    number: 2,
    title: 'Unidad 2 · Intercambio Modal, Blues y Jazz (Ligon)',
    subtitle: 'Drill #4 + Estándares de la Parte XII (Bert Ligon)',
    lessons: [
      {
        id: 'pr-l3',
        skill: 'progression',
        unitId: 'pr-u2',
        number: 3,
        title: 'Intercambio Modal (Drill #4)',
        subtitle: 'Detecta iv y bVI–bVII prestados de la paralela menor',
        kind: 'learn',
        itemIds: ['I_IV_V_I', 'modal_iv', 'modal_bVI_bVII'],
        questionCount: 6,
        octave: 'medium',
        voicing: 'root',
        minAccuracyToPass: 66,
        learnCards: [
          {
            id: 'pr3-c1',
            badge: 'Parte XI · Unidad 7',
            title: 'Acordes prestados que sorprenden al oído',
            body: 'Pasar del IV mayor (F) al iv menor prestado (Fm) en Do Mayor genera una nostalgia instantánea. También ocurre con bVI (Ab) y bVII (Bb).',
            demo: { kind: 'progression', progId: 'modal_iv', rootPc: 0, label: 'Escuchar I–IV–iv*–I en Do' },
          },
        ],
      },
      {
        id: 'pr-l4',
        skill: 'progression',
        unitId: 'pr-u2',
        number: 4,
        title: 'Checkpoint: Blues & Jazz Standards (Ligon)',
        subtitle: 'Blues 12c, Jazz Blues en Bb, Rhythm Changes, Bird Blues y Giant Steps',
        kind: 'checkpoint',
        itemIds: ['blues_12_std', 'ligon_jazz_blues', 'ligon_rhythm_bridge', 'ligon_bird_blues', 'ligon_giant_steps'],
        questionCount: 8,
        octave: 'medium',
        voicing: 'inversions',
        minAccuracyToPass: 62,
      },
    ],
  },
];

export const EAR_CURRICULUMS: Record<EarSkillId, EarUnitDef[]> = {
  pitch: PITCH_UNITS,
  interval: INTERVAL_UNITS,
  chord: CHORD_UNITS,
  scale: SCALE_UNITS,
  progression: PROGRESSION_UNITS,
};

export function getAllLessonsForSkill(skill: EarSkillId): EarLessonDef[] {
  return EAR_CURRICULUMS[skill].flatMap((u) => u.lessons);
}

export function getDefaultPracticePool(skill: EarSkillId, tier: 'basic' | 'intermediate' | 'all'): string[] {
  if (skill === 'pitch') {
    if (tier === 'basic') return ['0', '2', '4', '5', '7'];
    if (tier === 'intermediate') return ['0', '2', '4', '5', '7', '9', '11'];
    return EAR_NOTES.map((n) => String(n.pc));
  }
  if (skill === 'interval') {
    if (tier === 'basic') return EAR_INTERVALS.filter((i) => i.tier === 'basic').map((i) => i.id);
    if (tier === 'intermediate') {
      return EAR_INTERVALS.filter((i) => i.tier === 'basic' || i.tier === 'intermediate').map((i) => i.id);
    }
    return EAR_INTERVALS.map((i) => i.id);
  }
  if (skill === 'chord') {
    if (tier === 'basic') return EAR_CHORDS.filter((c) => c.tier === 'basic').map((c) => c.id);
    if (tier === 'intermediate') {
      return EAR_CHORDS.filter((c) => c.tier === 'basic' || c.tier === 'intermediate').map((c) => c.id);
    }
    return EAR_CHORDS.map((c) => c.id);
  }
  if (skill === 'scale') {
    if (tier === 'basic') return EAR_SCALES.filter((s) => s.tier === 'basic').map((s) => s.id);
    if (tier === 'intermediate') {
      return EAR_SCALES.filter((s) => s.tier === 'basic' || s.tier === 'intermediate').map((s) => s.id);
    }
    return EAR_SCALES.map((s) => s.id);
  }
  if (tier === 'basic') return EAR_PROGRESSIONS.filter((p) => p.tier === 'basic').map((p) => p.id);
  if (tier === 'intermediate') {
    return EAR_PROGRESSIONS.filter((p) => p.tier === 'basic' || p.tier === 'intermediate').map((p) => p.id);
  }
  return EAR_PROGRESSIONS.map((p) => p.id);
}

export function formatItemDisplayLabel(
  skill: EarSkillId,
  itemId: string,
  notation: NotationSystem,
  accidentals: AccidentalStyle
): { short: string; full: string } {
  if (skill === 'pitch') {
    const pc = ((Number(itemId) % 12) + 12) % 12;
    const n = EAR_NOTES[pc] || EAR_NOTES[0];
    const anglo = accidentals === 'flat' ? n.flatAnglo : n.sharpAnglo;
    const solf = accidentals === 'flat' ? n.flatSolfege : n.sharpSolfege;
    if (notation === 'solfege') return { short: solf, full: `${solf} (${n.roleInC})` };
    if (notation === 'both') return { short: `${anglo} · ${solf}`, full: `${anglo} · ${solf} (${n.roleInC})` };
    return { short: anglo, full: `${anglo} (${n.roleInC})` };
  }
  if (skill === 'interval') {
    const found = EAR_INTERVALS.find((i) => i.id === itemId);
    return found
      ? { short: found.shortLabel, full: `${found.nameEs} (${found.semitones} st)` }
      : { short: itemId, full: itemId };
  }
  if (skill === 'chord') {
    const found = EAR_CHORDS.find((c) => c.id === itemId);
    return found ? { short: found.shortLabel, full: `${found.nameEs} (${found.formula})` } : { short: itemId, full: itemId };
  }
  if (skill === 'scale') {
    const found = EAR_SCALES.find((s) => s.id === itemId);
    return found ? { short: found.shortLabel, full: `${found.nameEs} (${found.formula})` } : { short: itemId, full: itemId };
  }
  const found = EAR_PROGRESSIONS.find((p) => p.id === itemId);
  return found ? { short: found.shortLabel, full: found.nameEs } : { short: itemId, full: itemId };
}
