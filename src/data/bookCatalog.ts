export type BookCategory = 'explorer' | 'education' | 'scales' | 'chords' | 'technique';

export interface BookModuleMeta {
  part: number;
  roman: string;
  shortTitle: string;
  fullTitle: string;
  author: string;
  summary: string;
  stats: string;
  category: BookCategory;
  defaultSectionId: string;
}

export const BOOK_CATEGORIES: { id: BookCategory; label: string }[] = [
  { id: 'explorer', label: 'Explorador Interactivo' },
  { id: 'education', label: 'Educación y Docencia' },
  { id: 'scales', label: 'Escalas y Modos' },
  { id: 'chords', label: 'Acordes y Armonía' },
  { id: 'technique', label: 'Técnica y Rutinas' },
];

export const BOOK_MODULES: BookModuleMeta[] = [
  {
    part: 4,
    roman: 'IV',
    shortTitle: 'Diapasón Completo',
    fullTitle: 'Diapasón Completo (22 Trastes)',
    author: 'Visualizador Interactivo Multifuente',
    summary:
      'Explora sobre 22 trastes o 61 teclas toda la biblioteca integrada: Néstor Crespo, Latarski (Arpegios, Scale Patterns y 40 Órbitas), Biblioteca de Acordes, Cochrane, Joe Stump, Teoría Integral, Armonía Lineal y la trilogía Modern Method de Leavitt.',
    stats: '22 Trastes · 61 Teclas · 10 Fuentes',
    category: 'explorer',
    defaultSectionId: 'sec-fretboard-explorer',
  },
  {
    part: 14,
    roman: 'XIV',
    shortTitle: 'Pitch Trainer',
    fullTitle: 'Pitch Trainer y Posiciones del Diapasón',
    author: 'Entrenador Auditivo y Visual · Sin Micrófono',
    summary:
      'Entrena las posiciones de cada nota en tu guitarra física con control manual y Contrarreloj en dos modalidades (Inmediato y Buscar-Confirmar), duraciones configurables y diapasón vertical desplazable de 0 a 22 trastes.',
    stats: '0–22 Trastes · 4 Modos · Manual y Auto',
    category: 'explorer',
    defaultSectionId: 'sec-pitch-trainer',
  },
  {
    part: 15,
    roman: 'XV',
    shortTitle: 'Círculo de Quintas & Tonnetz',
    fullTitle: 'Círculo de Quintas, Tonnetz 3D & Spiral Array',
    author: 'Geometría Armónica Interactiva · 2D y 3D',
    summary:
      'Rueda mecánica giratoria del Círculo de Quintas con ventana diatónica, Tonnetz plano de 12 particiones, Tonnetz Torus 3D interactivo y Spiral Array Model 3D con pentagrama y visualización 2D sincronizada para tu instrumento.',
    stats: '3 Secciones · Torus 3D · Spiral Array',
    category: 'explorer',
    defaultSectionId: 'sec-cof-wheel',
  },
  {
    part: 1,
    roman: 'I',
    shortTitle: 'Néstor Crespo',
    fullTitle: 'Escalas & Arpegios',
    author: 'Néstor Crespo · Serie 20 & 20',
    summary:
      '20 lecciones progresivas en 5 fórmulas móviles, ejercicios con pentagrama y TAB sincronizada, cuadro maestro y apéndice de 55 tracks.',
    stats: '20 Lecciones · 55 Tracks',
    category: 'scales',
    defaultSectionId: 'sec-cover',
  },
  {
    part: 7,
    roman: 'VII',
    shortTitle: 'Scale Patterns',
    fullTitle: 'Scale Patterns',
    author: 'Don Latarski · + Jorge Fernández',
    summary:
      '29 escalas y modos en 5/6 patrones móviles, escala eneáfona, pentatónicas disminuidas y tabla maestra Chord/Scale (págs. 68–71).',
    stats: '29 Escalas · Guía Chord/Scale',
    category: 'scales',
    defaultSectionId: 'sec-scales-cover',
  },
  {
    part: 8,
    roman: 'VIII',
    shortTitle: 'Enciclopedia Cochrane',
    fullTitle: 'Arpeggio & Scale Resources',
    author: 'Rich Cochrane · 2.ª Ed. Cap. 1–22 + Ap. A',
    summary:
      'Enciclopedia binaria completa (2.ª Ed.) con cajas CAGED, coscales, reflexiones espejo, matrices de superposición cromática, octatónicas, nonatónicas, hexatónicas y Melakatas.',
    stats: 'Cap. 1–22 · Apéndice A',
    category: 'scales',
    defaultSectionId: 'sec-cochrane-cover',
  },
  {
    part: 2,
    roman: 'II',
    shortTitle: 'Arpeggios (Latarski)',
    fullTitle: 'Arpeggios for Guitar',
    author: 'Don Latarski · 37 Fichas',
    summary:
      '37 tipos de acorde (págs. 10–46) organizados de izquierda a derecha en 5 formas móviles: Forma de Acorde → Arpegio → Escala / Modo.',
    stats: '37 Acordes · 5 Formas',
    category: 'chords',
    defaultSectionId: 'sec-latarski-cover',
  },
  {
    part: 3,
    roman: 'III',
    shortTitle: 'Biblioteca de Acordes',
    fullTitle: 'Biblioteca de Acordes',
    author: 'FaChords · 150 Essential · Chord Bible',
    summary:
      'Acordes abiertos, cejillas E y A, Three-Note Voicings, armonización diatónica, galería completa de 67 especies y tensiones armónicas.',
    stats: '67 Especies · Abiertos y Cejillas',
    category: 'chords',
    defaultSectionId: 'sec-chords-cover',
  },
  {
    part: 9,
    roman: 'IX',
    shortTitle: 'Embellecimientos & Órbitas',
    fullTitle: 'Chord Embellishments & Orbits',
    author: 'Don Latarski · 40 Órbitas',
    summary:
      'Intervalos simples/compuestos, harmonizaciones en 3.ªs, 4.ªs, 6.ªs, 10.ªs, Benson, McCoy Tyner, sustituciones y 40 Órbitas circulares.',
    stats: '10 Módulos · 40 Órbitas',
    category: 'chords',
    defaultSectionId: 'sec-embellish-cover',
  },
  {
    part: 5,
    roman: 'V',
    shortTitle: 'Técnica & Shred',
    fullTitle: 'Técnica & Shred',
    author: 'John Petrucci & Moisés Olvera',
    summary:
      'Rock Discipline (Ej. 1–35) + Neoclassical Shred (púa alterna, sweep, legato, tapping), escalas exóticas y mutación de power chords.',
    stats: '15 Módulos · Sincronía BPM',
    category: 'technique',
    defaultSectionId: 'sec-tech-cover',
  },
  {
    part: 6,
    roman: 'VI',
    shortTitle: 'Calentamientos & Rutinas',
    fullTitle: 'Calentamientos & Rutinas',
    author: '6+ Cuadernos Integrados',
    summary:
      'Selector de rutinas diarias y específicas: Cross-Picking, Ultimate Legato, Zotzin, Sweep D Mayor, Flamenco (7 Palos) y Pablo Mendoza.',
    stats: 'Rutinas Guiadas · Generador',
    category: 'technique',
    defaultSectionId: 'sec-warmup-cover',
  },
  {
    part: 10,
    roman: 'X',
    shortTitle: 'Joe Stump (2 Libros)',
    fullTitle: 'Metal Chop Shop & Sweep Picking',
    author: 'Joe Stump · Berklee Press (2 Libros)',
    summary:
      'Colección completa en orden: 1.º Metal Guitar Chop Shop (10 cap., 88 figuras) y 2.º Guitar Sweep Picking & Arpeggios (10 cap., 74 figuras · 87 tracks).',
    stats: '20 Capítulos · 162 Figuras',
    category: 'technique',
    defaultSectionId: 'sec-stump-b1-cover',
  },
  {
    part: 11,
    roman: 'XI',
    shortTitle: 'Teoría Musical Integral',
    fullTitle: 'Educación y Teoría Musical Integral (Fusión Completa)',
    author: 'Don Latarski + Tom Kolb · Programa Unificado',
    summary:
      'Currículo docente de 12 unidades progresivas fusionando ambos libros completos: fundamentos, intervalos, tríadas, acordes extendidos, armonización, intercambio modal, modos, escalas simétricas/sintéticas, improvisación, rearmonización, 13 Quizzes y 7 Pruebas Auditivas.',
    stats: '12 Unidades · 13 Quizzes · 7 Ear Drills',
    category: 'education',
    defaultSectionId: 'sec-edu-u1',
  },
  {
    part: 12,
    roman: 'XII',
    shortTitle: 'Armonía Lineal (Ligon)',
    fullTitle: 'Connecting Chords with Linear Harmony',
    author: 'Bert Ligon · Hal Leonard (146 Págs.)',
    summary:
      'Los 3 esquemas lineales (Outlines #1–#3), 16 recursos de embellecimiento, antología de solos, 6 progresiones estándar, quiz de Cannonball Adderley, estudios, solos completos e índice de 36 maestros. Cada acorde enlaza a Biblioteca de Acordes y su escala en Scale Patterns.',
    stats: '12 Módulos · 3 Outlines · 16 Dispositivos',
    category: 'chords',
    defaultSectionId: 'sec-lh-ch1',
  },
  {
    part: 13,
    roman: 'XIII',
    shortTitle: 'Modern Method (Leavitt)',
    fullTitle: 'A Modern Method for Guitar — Trilogía Completa Berklee (Vol. 1, 2 y 3)',
    author: 'William G. Leavitt · Berklee Press (Vol. 1, 2 y 3 Completos)',
    summary:
      'Los 3 volúmenes completos en orden estrictamente secuencial con Partitura (Pentagrama) + TAB sincronizada: Vol. 1 (1.ª posición, formas móviles, 5 Tipos de Digitación), Vol. 2 (5 posiciones, tríadas, Raíces Asumidas, Menor Melódica Real, cromática, tonos enteros) y Vol. 3 (12 digitaciones, 12 posiciones, Menor Armónica, Disminuidas, Apoyaturas, Armonía a 5 Voces, Voicings Abiertos de 3 y 4 partes, 10 ritmos avanzados y Tabla Maestra Escala-Acorde).',
    stats: 'Vol. 1, 2 y 3 (36 Cap.) · Partitura + TAB',
    category: 'education',
    defaultSectionId: 'sec-mm-v1-ch1',
  },
];

export function getBookModule(part: number): BookModuleMeta {
  return BOOK_MODULES.find((m) => m.part === part) || BOOK_MODULES[0];
}
