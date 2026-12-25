// ============================================================================
// Enciclopedia Cochrane — 2.ª Edición (466 págs.): Capítulos 16, 17 y 18
// Extraído directamente del PDF fuente:
//   Scale-and-Arpeggio-Resources--A-Guitar-Encyclopedia.pdf (págs. 311–360)
// ============================================================================

export interface CochraneBookGroup {
  id: string;
  ch: string;
  name: string;
  note: string;
  modes: [string, string, string][];
}

const ROMAN_MODES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

function rotateModes(
  baseName: string,
  baseSemis: number[],
  degreeSpellings?: string[],
  modeNotes?: string[]
): [string, string, string][] {
  const n = baseSemis.length;
  const SEMI_TO_DEG: Record<number, string> = {
    0: '1',
    1: 'b2',
    2: '2',
    3: 'b3',
    4: '3',
    5: '4',
    6: '#4',
    7: '5',
    8: 'b6',
    9: '6',
    10: 'b7',
    11: '7',
  };

  const modes: [string, string, string][] = [];
  for (let rot = 0; rot < n; rot++) {
    const start = baseSemis[rot];
    const rotated = baseSemis
      .map((s) => (s - start + 12) % 12)
      .sort((a, b) => a - b);

    let formula: string;
    if (rot === 0 && degreeSpellings && degreeSpellings.length === n) {
      formula = degreeSpellings.join(' ');
    } else {
      formula = rotated.map((s) => SEMI_TO_DEG[s]).join(' ');
    }

    const steps: string[] = [];
    for (let i = 0; i < n; i++) {
      const next = i + 1 < n ? rotated[i + 1] : 12;
      const diff = next - rotated[i];
      steps.push(
        diff === 1 ? 's' : diff === 2 ? 't' : diff === 3 ? 'mT' : diff === 4 ? 'MT' : `${diff}s`
      );
    }

    const note = modeNotes?.[rot] || `Intervalos: [${steps.join(', ')}]`;
    modes.push([`${baseName} Mode ${ROMAN_MODES[rot] || rot + 1}`, formula, note]);
  }
  return modes;
}

const CH16 = 'Cap. 16 · Octatónicas II (3 Semitonos Seguidos)';
const CH17 = 'Cap. 17 · Nonatónicas (9 Notas)';
const CH18 = 'Cap. 18 · Hexatónicas: Coscales y Reflexiones';

export const COCHRANE_EXTRA_CHAPTERS: CochraneBookGroup[] = [
  // ==================== CAPÍTULO 16.1: MAYOR CON NOTA AÑADIDA (PÁGS. 312–318) ====================
  {
    id: 'c16-1-1',
    ch: CH16,
    name: '16.1.1 Major Add b2 Scale Group',
    note: 'Escala Mayor con b2 añadida (3 semitonos seguidos · págs. 312–313).',
    modes: rotateModes(
      'Major Add b2',
      [0, 1, 2, 4, 5, 7, 9, 11],
      ['1', 'b2', '2', '3', '4', '5', '6', '7'],
      [
        'Mayor + b2 [s, s, t, s, t, t, t, s] · contiene Maj7 y cromatismo 7–1–b2–2.',
        'Modo II [s, t, s, t, t, t, s, s] · cromatismo b7–7–1–b2.',
        'Modo III [t, s, t, t, t, s, s, s] · 3 semitonos en la parte superior.',
        'Modo IV [s, t, t, t, s, s, s, t] · sonoridad Lidia/Frigia combinada.',
        'Modo V [t, t, t, s, s, s, t, s] · incluye tríadas mayores y aumentadas.',
        'Modo VI [t, t, s, s, s, t, s, t] · Dominante con 4 y #4.',
        'Modo VII [t, s, s, s, t, s, t, t] · Menor/Mayor con #2.',
        'Modo VIII [s, s, s, t, s, t, t, t] · Locrio con 2 natural.',
      ]
    ),
  },
  {
    id: 'c16-1-2',
    ch: CH16,
    name: '16.1.2 Major Add #2 Scale Group',
    note: 'Escala Mayor con #2 (= b3) añadida (págs. 314–315). Ideal sobre acordes mayores con inflexión blues.',
    modes: rotateModes(
      'Major Add #2',
      [0, 2, 3, 4, 5, 7, 9, 11],
      ['1', '2', '#2', '3', '4', '5', '6', '7'],
      [
        'Mayor + #2 [t, s, s, s, t, t, t, s] · fusiona Mayor con b3 blues.',
        'Modo II [s, s, s, t, t, t, s, t] · Dórico con b2.',
        'Modo III [s, s, t, t, t, s, t, s] · Lidio #5 con b2.',
        'Modo IV [s, t, t, t, s, t, s, s] · Frigio con b7 y 7.',
        'Modo V [t, t, t, s, t, s, s, s] · Lidio Bebop (6–b7–7–1).',
        'Modo VI [t, t, s, t, s, s, s, t] · Mixolidio con b6 y 6.',
        'Modo VII [t, s, t, s, s, s, t, t] · Dórico/Blues con #4 y b6.',
        'Modo VIII [s, t, s, s, s, t, t, t] · Alterado con 4 y #4.',
      ]
    ),
  },
  {
    id: 'c16-1-3',
    ch: CH16,
    name: '16.1.3 Major Add b5 Scale Group',
    note: 'Escala Mayor con b5 (#4) añadida (págs. 316–317). Combina Jónico y Lidio en un mismo sistema.',
    modes: rotateModes(
      'Major Add b5',
      [0, 2, 4, 5, 6, 7, 9, 11],
      ['1', '2', '3', '4', 'b5', '5', '6', '7'],
      [
        'Mayor + b5 [t, t, s, s, s, t, t, s] · paso cromático 4–#4–5.',
        'Modo II [t, s, s, s, t, t, s, t] · Mixolidio/Blues con #2.',
        'Modo III [s, s, s, t, t, s, t, t] · Eólico con b2.',
        'Modo IV [s, s, t, t, s, t, t, s] · Lidio con b2.',
        'Modo V [s, t, t, s, t, t, s, s] · Locrio con 7 natural.',
        'Modo VI [t, t, s, t, t, s, s, s] · Bebop Dominante (1 2 3 4 5 6 b7 7).',
        'Modo VII [t, s, t, t, s, s, s, t] · Dórico con b6 y 6.',
        'Modo VIII [s, t, t, s, s, s, t, t] · Frigio con #4.',
      ]
    ),
  },

  // ==================== CAPÍTULO 16.2: OTRAS HEPTATÓNICAS + 1 NOTA (PÁGS. 319–340) ====================
  {
    id: 'c16-2-1',
    ch: CH16,
    name: '16.2.1 Harmonic Minor Add #4 Scale Group',
    note: 'Menor Armónica con #4 añadida (págs. 320–321). Incluye el cromatismo 4–#4–5–b6.',
    modes: rotateModes(
      'Harmonic Minor Add #4',
      [0, 2, 3, 5, 6, 7, 8, 11],
      ['1', '2', 'b3', '4', '#4', '5', 'b6', '7']
    ),
  },
  {
    id: 'c16-2-2',
    ch: CH16,
    name: '16.2.2 Sulini Add b7 Scale Group',
    note: 'Melakarta Sulini (1 #2 3 4 5 6 7) con b7 añadida (págs. 322–323).',
    modes: rotateModes(
      'Sulini Add b7',
      [0, 3, 4, 5, 7, 9, 10, 11],
      ['1', '#2', '3', '4', '5', '6', 'b7', '7']
    ),
  },
  {
    id: 'c16-2-3',
    ch: CH16,
    name: '16.2.3 Naganandini Add #2 Scale Group',
    note: 'Melakarta Naganandini (Ionian #6) con #2 añadida (págs. 324–325).',
    modes: rotateModes(
      'Naganandini Add #2',
      [0, 2, 3, 4, 5, 7, 10, 11],
      ['1', '2', '#2', '3', '4', '5', 'b7', '7']
    ),
  },
  {
    id: 'c16-2-4',
    ch: CH16,
    name: '16.2.4 Ionian b5 Add b2 Scale Group',
    note: 'Jónica b5 con b2 añadida (págs. 325–327).',
    modes: rotateModes(
      'Ionian b5 Add b2',
      [0, 1, 2, 4, 5, 6, 9, 11],
      ['1', 'b2', '2', '3', '4', 'b5', '6', '7']
    ),
  },
  {
    id: 'c16-2-5',
    ch: CH16,
    name: '16.2.5 Ionian b5 Add #2 Scale Group',
    note: 'Jónica b5 con #2 añadida (págs. 327–329).',
    modes: rotateModes(
      'Ionian b5 Add #2',
      [0, 2, 3, 4, 5, 6, 9, 11],
      ['1', '2', '#2', '3', '4', 'b5', '6', '7']
    ),
  },
  {
    id: 'c16-2-6',
    ch: CH16,
    name: '16.2.6 Ionian b5 Add b7 Scale Group',
    note: 'Jónica b5 con b7 añadida (págs. 329–331).',
    modes: rotateModes(
      'Ionian b5 Add b7',
      [0, 2, 4, 5, 6, 9, 10, 11],
      ['1', '2', '3', '4', 'b5', '6', 'b7', '7']
    ),
  },
  {
    id: 'c16-2-7',
    ch: CH16,
    name: '16.2.7 Sarasangi Add b2 Scale Group',
    note: 'Melakarta Sarasangi (Mayor Armónica: 1 2 3 4 5 b6 7) con b2 añadida (págs. 331–333).',
    modes: rotateModes(
      'Sarasangi Add b2',
      [0, 1, 2, 4, 5, 7, 8, 11],
      ['1', 'b2', '2', '3', '4', '5', 'b6', '7']
    ),
  },
  {
    id: 'c16-2-8',
    ch: CH16,
    name: '16.2.8 Sarasangi Add #2 Scale Group',
    note: 'Mayor Armónica (Sarasangi) con #2 añadida (págs. 333–335).',
    modes: rotateModes(
      'Sarasangi Add #2',
      [0, 2, 3, 4, 5, 7, 8, 11],
      ['1', '2', '#2', '3', '4', '5', 'b6', '7']
    ),
  },
  {
    id: 'c16-2-9',
    ch: CH16,
    name: '16.2.9 Ultra Locrian Add #4 Scale Group',
    note: 'Ultra Locria (Super Locria bb7) con 5.ª justa / #4 añadida (págs. 335–337).',
    modes: rotateModes(
      'Ultra Locrian Add #4',
      [0, 1, 3, 4, 6, 7, 8, 9],
      ['1', 'b2', 'b3', '3', 'b5', '5', 'b6', '6']
    ),
  },
  {
    id: 'c16-2-10',
    ch: CH16,
    name: '16.2.10 Kantamani Add #2 Scale Group',
    note: 'Melakarta Kantamani (1 2 3 #4 5 b6 bb7) con #2 añadida (págs. 337–339).',
    modes: rotateModes(
      'Kantamani Add #2',
      [0, 2, 3, 4, 6, 7, 8, 9],
      ['1', '2', '#2', '3', '#4', '5', 'b6', '6']
    ),
  },
  {
    id: 'c16-2-11',
    ch: CH16,
    name: '16.2.11 Pavani Add b6 Scale Group',
    note: 'Melakarta Pavani (1 b2 2 #4 5 6 7) con b6 añadida (págs. 339–341).',
    modes: rotateModes(
      'Pavani Add b6',
      [0, 1, 2, 6, 7, 8, 9, 11],
      ['1', 'b2', '2', '#4', '5', 'b6', '6', '7']
    ),
  },

  // ==================== CAPÍTULO 17: NONATÓNICAS (PÁGS. 345–349) ====================
  {
    id: 'c17n-1',
    ch: CH17,
    name: '17.1 Major Add b2b6 Scale Group',
    note: 'Escala Nonatónica (9 notas): Mayor con b2 y b6 añadidas (págs. 345–347). Contiene 9 modos rotacionales completos.',
    modes: rotateModes(
      'Major Add b2b6',
      [0, 1, 2, 4, 5, 7, 8, 9, 11],
      ['1', 'b2', '2', '3', '4', '5', 'b6', '6', '7'],
      [
        'Modo I (Major Add b2b6) [s, s, t, s, t, s, s, t, s] · combina Bebop Mayor y paso cromático b2.',
        'Modo II [s, t, s, t, s, s, t, s, s] · superpone Menor Armónica y cromatismos superiores.',
        'Modo III [t, s, t, s, s, t, s, s, s] · Dórico #4 con doble aproximación cromática.',
        'Modo IV [s, t, s, s, t, s, s, s, t] · Dominante con b2, b6 y 6.',
        'Modo V [t, s, s, t, s, s, s, t, s] · Lidio/Mayor con #2 y b6.',
        'Modo VI [s, s, t, s, s, s, t, s, t] · Dominante Mixolidio con b2 y #4.',
        'Modo VII [s, t, s, s, s, t, s, t, s] · Lidio #5 con b2 y #2.',
        'Modo VIII [t, s, s, s, t, s, t, s, s] · Mayor con #2, b6 y b7.',
        'Modo IX [s, s, s, t, s, t, s, s, t] · Locrio/Alterado extendido de 9 notas.',
      ]
    ),
  },
  {
    id: 'c17n-2',
    ch: CH17,
    name: '17.2 Major Add #2b6 Scale Group',
    note: 'Escala Nonatónica (9 notas): Mayor con #2 (= b3) y b6 añadidas (págs. 347–349). Puente entre Mayor, Blues y Bebop Mayor.',
    modes: rotateModes(
      'Major Add #2b6',
      [0, 2, 3, 4, 5, 7, 8, 9, 11],
      ['1', '2', '#2', '3', '4', '5', 'b6', '6', '7'],
      [
        'Modo I (Major Add #2b6) [t, s, s, s, t, s, s, t, s] · Mayor + b3 blues + b6 bebop.',
        'Modo II [s, s, s, t, s, s, t, s, t] · Dórico #4 con b2.',
        'Modo III [s, s, t, s, s, t, s, t, s] · Lidio #5 con b2 y 4.',
        'Modo IV [s, t, s, s, t, s, t, s, s] · Frigio Dominante con #2 y 7.',
        'Modo V [t, s, s, t, s, t, s, s, s] · Lidio Bebop con #2.',
        'Modo VI [s, s, t, s, t, s, s, s, t] · Mixolidio con b2, b6 y 6.',
        'Modo VII [s, t, s, t, s, s, s, t, s] · Lidio con b2, #2 y b6.',
        'Modo VIII [t, s, t, s, s, s, t, s, s] · Eólico/Dórico con #4 y 7.',
        'Modo IX [s, t, s, s, s, t, s, s, t] · Dominante Alterado con 4, #4 y 6.',
      ]
    ),
  },

  // ==================== CAPÍTULO 18: INTRODUCCIÓN A COSCALES Y REFLEXIONES (PÁGS. 353–360) ====================
  {
    id: 'c18i-1',
    ch: CH18,
    name: '18.1–18.4 Coscales, Reflexiones y Simetría Binaria',
    note: 'Fundamentos matemáticos de la Parte III (Hexatónicas · págs. 353–360): representación binaria de 12 bits, escala complementaria (Coscale) e inversión especular (Reflection).',
    modes: [
      [
        'Ejemplo 18.2 · Escala Mayor (101011010101)',
        '1 2 3 4 5 6 7',
        'Código binario de 12 bits: cada "1" es una nota presente y cada "0" un semitono ausente. Su complementaria (Coscale) es la Pentatónica Mayor (010100101010).',
      ],
      [
        'Ejemplo 18.3 · Coscale Pentatónica (010100101010)',
        '1 2 3 5 6',
        'Coscale exacta de la Escala Mayor: las 5 teclas negras complementan a las 7 teclas blancas. En escalas hexatónicas (6 notas), la coscala también tiene 6 notas.',
      ],
      [
        'Ejemplo 18.4 · Hexatónica 100010101101 (Original vs Coscale vs Reflection)',
        '1 3 #4 b6 6 7',
        'Cada familia hexatónica de los Caps. 19–22 se organiza en 4 variantes relacionadas: Original, Coscale (complemento binario), Reflection (inversión) y Coscale Reflection.',
      ],
    ],
  },
];
