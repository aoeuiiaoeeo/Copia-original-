import { mkTab } from './joeStumpTypes';
import { ModernMethodChapter } from './modernMethodTypes';

export const MODERN_METHOD_VOL3_SECTION2_CHAPTERS: ModernMethodChapter[] = [
  // ============================================================================
  // VOL. 3 · CAP. 7 (pp. 78–92) — Section II
  // ============================================================================
  {
    id: 'sec-mm-v3-ch7',
    volume: 3,
    section: 2,
    chapterNum: 7,
    shortLabel: 'V3 · C7 · Dom7 Abiertos, Samba, Polka Dot y VIm7',
    title: 'Voicings Abiertos Dom7, Samba, Polka Dot, Pos. VIII y Sustitución Diatónica',
    subtitle:
      'Sección II · Tritonos Dom7 Abiertos (pp. 78–80, 92), Samba #1 y #2, Polka Dot (Duet), Pos. VIII y Melodización VIm7 / IIm7 / Lidio #4',
    pages: 'pp. 78–92',
    intro:
      'La Sección II del Volumen 3 lleva la armonía guitarrística al territorio de los voicings abiertos (Open Voicings) y la sustitución diatónica avanzada. Arranca preparando los tritonos de Dominante 7 en todos los pares de cuerdas adyacentes y alternas (3&4, 2&3, 4&5, 2&4, 3&5) por el ciclo de quintas hasta dominar todas las inversiones abiertas de Dom7 (pp. 78–80, 92). Completa los arpegios de 4 notas en las tonalidades lejanas (Db, B, F#, Gb, C#, Cb), introduce el ritmo brasileño "Samba #1 y #2" con sus variaciones (p. 83), el dúo humorístico en 2/4 "Polka Dot" (pp. 84–85), las 12 escalas mayores en Posición VIII (p. 86) y la melodización de acordes Tónicos Mayores, VIm7 como sustitución diatónica de I, Subdominantes Mayores (#4 Lidio) y IIm7 (pp. 87–88).',
    keyTakeaways: [
      'Voicings Abiertos de Dominante 7 (pp. 78–80, 92): separar el tritono (3 y b7) con una cuerda intermedia o combinarlo con una voz superior/inferior distante genera acordes diáfanos y con conducción de voces orquestal.',
      'Samba #1 y #2 (p. 83): sentida en 2 (¢), combina negras marcadas con anticipaciones de corchea ligadas al tiempo siguiente ("1-2-3-&-4 | &1-&2") y rasgueos fantasma entre paréntesis.',
      'Sustitución Diatónica de VIm7 por I (pp. 87–88): en tonalidad mayor, VIm7 (ej. Am7 en C) comparte tres notas con I6 (C6 = C-E-G-A) y funciona como sonoridad tónica; por ello se melodiza con la escala mayor de la tónica (C Mayor).',
      'Subdominante Mayor (#4 Lidio, p. 88): el acorde IV (ej. F en C) lleva naturalmente la 4.ª aumentada (#4 = B♮) como tensión melódica diatónica.',
    ],
    theoryNotes: [
      {
        title: 'Samba #1 y #2 — Mano Derecha Brasileña en 2 (p. 83)',
        page: 'p. 83',
        body: 'Leavitt presenta dos patrones matrices de Samba en compás partido (¢) más 3 variaciones progresivas para cada uno:',
        bullets: [
          'Samba #1 (en F–C7–F): compás 1 con ataque firme + anticipación sincopada al compás 2; compás 2 con contra-acentos Π V Π y rasgueo fantasma (V) en el último pulso.',
          'Samba #2 (en Ab–Eb7–Ab): arranca con la síncopa anticipada desde el 2.º tiempo del compás 1, produciendo un balanceo continuo de 2 compases.',
        ],
      },
      {
        title: 'Melodización de I, VIm7, IV (#4) y IIm7 (pp. 87–88)',
        page: 'pp. 87–88',
        body: 'Comparación práctica de cómo las mismas digitaciones de 3 voces responden a diferentes funciones armónicas:',
        bullets: [
          'I Mayor (Tónica): escala mayor desde la fundamental (evitando la 4.ª justa sobre la 3.ª mayor en tiempos largos).',
          'VIm7 (Sustitución Diatónica de I): usa las mismas notas melódicas que la tónica I.',
          'IV Mayor (Subdominante): usa la escala mayor desde su 5.ª (Lidio, con #4 natural).',
          'IIm7 (Subdominante Menor): escala mayor desde su b7 (Dórico, con 6.ª mayor brillante).',
        ],
      },
    ],
    rhythmExercises: [
      {
        id: 'mm-v3-rhy-samba',
        title: 'Samba #1 y Samba #2 — Patrones en 2 (¢) y Variaciones (p. 83)',
        page: 'p. 83',
        timeSig: '4/4',
        feel: 'In 2 (¢) · Samba #1: Π Π Π (antic. Π) | Π V Π (x) · Samba #2: Π V Π  Π | Π V Π (x) · Síncopa continua de 2 compases',
        origKeyPc: 5,
        bpm: 136,
        note: 'En la Samba la guitarra sustituye al tamborim/ganzá: suelta la presión de la mano izquierda en las comas (,) para lograr el rebote percusivo característico.',
        bars: [
          { chords: ['F'], position: 'I', beatsLabel: 'Samba #1: Π, Π, Π  Π→' },
          { chords: ['F'], position: 'I', beatsLabel: '→Π, V, Π  (x)' },
          { chords: ['C7'], position: 'III', beatsLabel: 'simile (compás 1)' },
          { chords: ['C7'], position: 'III', beatsLabel: 'simile (compás 2)' },
          { chords: ['Ab'], position: 'IV', beatsLabel: 'Samba #2: Π  V Π  Π→' },
          { chords: ['Ab'], position: 'IV', beatsLabel: '→Π, V, Π  (x)' },
          { chords: ['Eb7'], position: 'VI', beatsLabel: 'simile (compás 1)' },
          { chords: ['Eb7'], position: 'VI', beatsLabel: 'Resolución a Ab' },
        ],
      },
    ],
    figures: [
      {
        id: 'mm-v3-f14',
        fig: 'Vol. 3 · p. 92',
        title: 'Dom7th Open Voicings — Todas las Inversiones Abiertas (3 Voces) en G7 y C7',
        page: 'p. 92',
        tracks: 'Vol. 3 · Sec. II · Dom7 Open Voicings All Inversions',
        bpm: 76,
        subdivision: 'Blancas (4/4) · Inversiones abiertas subiendo por el diapasón',
        origKeyPc: 7,
        scaleId: 'dom7',
        chordProg: 'G7 (1-b7-3 → 3-1-b7 → 5-3-b7 → b7-5-3) → C7 (Open Inversions)',
        pickPattern: 'Sonido abierto tipo "Drop 2" sin cuerdas adyacentes turbias en el grave',
        description:
          'Estudio de inversiones abiertas de 3 notas para Dominante 7 (p. 92): cada acorde expone el tritono 3–b7 más la raíz o la 5.ª en disposición abierta, logrando máxima claridad armónica al acompañar o armonizar melodías.',
        tab: [
          // G7 Open inversions (G-F-B, B-G-F, D-B-F, F-D-B)
          { n: [[5, 3], [3, 3], [2, 4]], d: 2, p: 'Π', c: 'G7 (1-b7-3)', bar: '1' },
          { n: [[4, 2], [2, 0], [1, 6]], d: 2, p: 'Π', c: 'G7 (3-1-b7)' },
          { n: [[4, 5], [2, 4], [1, 6]], d: 2, p: 'Π', c: 'G7 (5-3-b7)', bar: '2' },
          { n: [[3, 3], [1, 3], [0, 7]], d: 2, p: 'Π', c: 'G7 (b7-5-3)' },
          // C7 Open inversions (C-Bb-E, E-C-Bb, G-E-Bb, Bb-G-E)
          { n: [[4, 3], [2, 3], [1, 5]], d: 2, p: 'Π', c: 'C7 (1-b7-3)', bar: '3' },
          { n: [[4, 7], [2, 5], [1, 11]], d: 2, p: 'Π', c: 'C7 (3-1-b7)' },
          { n: [[3, 5], [1, 5], [0, 6]], d: 2, p: 'Π', c: 'C7 (5-3-b7)', bar: '4' },
          { n: [[3, 8], [1, 8], [0, 12]], d: 2, p: 'Π', c: 'C7 (b7-5-3)' },
          { n: [[4, 3], [3, 2], [2, 3], [1, 5]], d: 4, p: 'Π', c: 'C7 (Resolución)', bar: '5' },
        ],
      },
      {
        id: 'mm-v3-f15',
        fig: 'Vol. 3 · pp. 84–85',
        title: 'Polka Dot (Polka-Duet · 2/4) — Tema Melódico Sincopado en Do Mayor',
        page: 'pp. 84–85',
        tracks: 'Vol. 3 · Sec. II · Polka Dot (Duet)',
        bpm: 108,
        subdivision: 'Corcheas y semicorcheas en 2/4 (estilo Polka brillante)',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'C – G7 – C – Am – Dm7 – G7 – C – F – G7 – C',
        pickPattern: 'Articulación ágil con staccato ligero y saltos interválicos limpios',
        description:
          'Tema principal del dúo "Polka Dot" (pp. 84–85) en 2/4: fraseo alegre que ejercita saltos de arpegio, notas de adorno y lectura ágil en Posición V.',
        tab: mkTab(0.5, [
          [2, 5, '', 'Π', 'C', '1'], [1, 5, '', 'V'], [0, 3, '', 'Π'], [1, 5, '', 'V'],
          [1, 6, '', 'Π', 'G7', '2'], [0, 7, '', 'V'], [0, 5, '', 'Π'], [0, 3, '', 'V'],
          [0, 8, '', 'Π', 'C', '3'], [0, 7, '', 'V'], [0, 5, '', 'Π'], [0, 3, '', 'V'],
          [1, 5, '', 'Π', 'Am', '4'], [2, 5, '', 'V'], [1, 5, '', 'Π'], [1, 8, '', 'V'],
          [1, 6, '', 'Π', 'Dm7', '5'], [0, 5, '', 'V'], [0, 8, '', 'Π'], [0, 5, '', 'V'],
          [0, 7, '', 'Π', 'G7', '6'], [0, 5, '', 'V'], [0, 3, '', 'Π'], [1, 6, '', 'V'],
          [1, 5, '', 'Π', 'C', '7'], [0, 3, '', 'V'], [0, 8, '', 'Π'], [1, 8, '', 'V'],
          { n: [[4, 3], [2, 5], [1, 5], [0, 8]], d: 2, p: 'Π', c: 'C (fine)', bar: '8' },
        ]),
      },
    ],
  },

  // ============================================================================
  // VOL. 3 · CAP. 8 (pp. 93–108) — Section II
  // ============================================================================
  {
    id: 'sec-mm-v3-ch8',
    volume: 3,
    section: 2,
    chapterNum: 8,
    shortLabel: 'V3 · C8 · Armonía a 5 Voces (9.ªs), Daydreams y Pos. X',
    title: 'Sib Mayor (12 Pos.), Armonía a 5 Voces (Novenas), Arpegios de 5 Notas y Daydreams',
    subtitle:
      'Sección II · G Harmonic Minor & Etude, Diatónicos Menor Armónica, Pos. X, Construcción de Acordes de 9.ª, Arpegios de 5 Notas y Daydreams (Duet)',
    pages: 'pp. 93–108',
    intro:
      'Capítulo de expansión hacia las sonoridades extendidas del jazz. Recorre Sib Mayor en 12 posiciones (p. 93), Sol Menor Armónica en 9 posiciones y el "Etude In G Minor" (pp. 94–95), la simetría de arpegios Dim7 y Dom7b5 (pp. 96–97), la teoría de Séptimas Diatónicas en Menor Armónica con sus sustituciones (p. 98), la melodización de IVm6, IIm7b5, IV7/bVII7 y VI7 (pp. 99–100) y las escalas mayores y R.M.M. en Posición X (pp. 101–102). Luego da el salto histórico a la Armonía a 5 Voces — Acordes de Novena (p. 104), los Arpegios de 5 Notas (Maj7/9, Dom9, Min9 y Dim9, pp. 105 & 108) y el lirismo de la balada a dúo "Daydreams" (pp. 106–107).',
    keyTakeaways: [
      'Armonía a 5 Voces (p. 104): al apilar una tercera más sobre los acordes de 7.ª aparecen las novenas (9, b9, #9): Maj7/9, Dom9, Min9, m(maj7/9), Dim9, 9sus4, 7b9, 7#9, 9+5, 9b5 y m9b5.',
      'Simetría Tritónica en Dom7(b5) (p. 97): un acorde Dom7(b5) (ej. C7b5 = C-E-Gb-Bb) contiene exactamente las mismas 4 notas que el Dom7(b5) a un tritono de distancia (Gb7b5 = Gb-Bb-C-E), base de la sustitución tritónica.',
      'Séptimas Diatónicas en Menor Armónica (p. 98): Im(maj7) · IIm7b5 · bIIIMaj7+5 · IVm7 · V7(b9) · bVIMaj7 · VII°7.',
      'Daydreams (pp. 106–107): balada "Slow 4" en Fa Mayor que combina armonía cromática descendente (Am7–Ab7–Gm7–C7) y modulación al bVI (Db Mayor) en el puente.',
    ],
    theoryNotes: [
      {
        title: 'Armonía a 5 Voces — Acordes de Novena y Arpegios de 5 Notas (pp. 104–105, 108)',
        page: 'pp. 104–108',
        body: 'En la guitarra, un acorde de 9.ª suele tocarse en 4 voces omitiendo la 5.ª (o la raíz si hay bajista), pero en arpegios melódicos debemos dominar las 5 notas completas en posición:',
        bullets: [
          'Maj7/9 (1–3–5–7–9): color luminoso y abierto sobre acordes I y IV.',
          'Dom9 (1–3–5–b7–9): base del sonido dominante sin alterar (I7, II7, V7).',
          'Min9 (1–b3–5–b7–9): sonoridad elegante para IIm7, VIm7 y Im7.',
          'Dim9 (1–b3–b5–bb7–9): acorde disminuido con 9.ª mayor (a un tono sobre la raíz) de gran riqueza lírica.',
        ],
      },
      {
        title: 'Séptimas Diatónicas de Menor Armónica y Sustituciones (p. 98)',
        page: 'p. 98',
        body: 'Estructura completa armonizada en La Menor Armónica y sus relaciones funcionales:',
        bullets: [
          'I = Am(maj7) · II = Bm7b5 · bIII = Cmaj7(#5) · IV = Dm7 · V = E7(b9) · bVI = Fmaj7 · VII = G#°7.',
          'G#°7 comparte 3 notas con E7(b9) (es un E7b9 sin raíz), por lo que ambos resuelven indistintamente hacia Am.',
        ],
      },
    ],
    figures: [
      {
        id: 'mm-v3-f16',
        fig: 'Vol. 3 · pp. 105 & 108',
        title: 'Arpegios de 5 Notas — Maj7/9, Dom9, Min9 y Dim9 en Posición V',
        page: 'pp. 105 & 108',
        tracks: 'Vol. 3 · Sec. II · 5-Note Ninth Chord Arpeggios',
        bpm: 86,
        subdivision: 'Corcheas (4/4) · Recorrido de las 5 notas (1–3–5–7–9)',
        origKeyPc: 0,
        scaleId: 'maj7',
        chordProg: 'Cmaj9 – C9 – Cm9 – C°9 – Fmaj9',
        pickPattern: 'Π V alternado · Evita barrer involuntariamente cuerdas vecinas',
        description:
          'Estudio directo de los arpegios de 5 notas de las pp. 105 y 108 en Posición V: Cmaj9 (C-E-G-B-D), C9 (C-E-G-Bb-D), Cm9 (C-Eb-G-Bb-D) y C°9 (C-Eb-Gb-A-D), cerrando sobre Fmaj9.',
        tab: mkTab(0.5, [
          // Cmaj9: C E G B D B G E
          [5, 8, '', 'Π', 'Cmaj9', '1'], [4, 7, '', 'V'], [3, 5, '', 'Π'], [3, 9, '', 'V'],
          [2, 7, '', 'Π'], [3, 9, '', 'V'], [3, 5, '', 'Π'], [4, 7, '', 'V'],
          // C9: C E G Bb D Bb G E
          [5, 8, '', 'Π', 'C9', '2'], [4, 7, '', 'V'], [3, 5, '', 'Π'], [3, 8, '', 'V'],
          [2, 7, '', 'Π'], [3, 8, '', 'V'], [3, 5, '', 'Π'], [4, 7, '', 'V'],
          // Cm9: C Eb G Bb D Bb G Eb
          [5, 8, '', 'Π', 'Cm9', '3'], [4, 6, '', 'V'], [3, 5, '', 'Π'], [3, 8, '', 'V'],
          [2, 7, '', 'Π'], [3, 8, '', 'V'], [3, 5, '', 'Π'], [4, 6, '', 'V'],
          // Cdim9: C Eb Gb A D A Gb Eb
          [5, 8, '', 'Π', 'C°9', '4'], [4, 6, '', 'V'], [3, 4, '', 'Π'], [3, 7, '', 'V'],
          [2, 7, '', 'Π'], [3, 7, '', 'V'], [3, 4, '', 'Π'], [4, 6, '', 'V'],
          // Resolve to Fmaj9 (F A C E G)
          [4, 8, '', 'Π', 'Fmaj9', '5'], [3, 7, '', 'V'], [2, 5, '', 'Π'], [1, 5, '', 'V'],
          [1, 8, '', 'Π'], [1, 5, '', 'V'], [2, 5, '', 'Π'], [3, 7, '', 'V'],
          { n: [[4, 8], [3, 7], [2, 5], [1, 8]], d: 4, p: 'Π', c: 'Fmaj9', bar: '6' },
        ]),
      },
      {
        id: 'mm-v3-f17',
        fig: 'Vol. 3 · pp. 106–107',
        title: 'Daydreams (Duet · Slow 4 en Fa Mayor) — Tema Principal y Conducción de Voces',
        page: 'pp. 106–107',
        tracks: 'Vol. 3 · Sec. II · Daydreams (Ballad Duet)',
        bpm: 72,
        subdivision: 'Corcheas y negras con puntillo (4/4 · Slow 4)',
        origKeyPc: 5,
        scaleId: 'major',
        chordProg: 'F – D7(b9) – Gm7 – Gb7 – F – F#° – Gm7 – Am7(b5) D7 – Gm – D7alt – Gm7 – C7(b9) – F',
        pickPattern: 'Fraseo legato cantabile · Aproximación cromática hacia el clímax de la frase',
        description:
          'Transcripción del tema A de "Daydreams" (p. 106), mostrando la elegante línea melódica ascendente sobre F – D7(b9) – Gm7 – Gb7 (sustitución tritónica hacia F) y la cadencia cromática en Sol menor.',
        tab: [
          // Bar 1: F -> D7(b9) (p.106 top staff: rest(8th), A4-Bb4-C5-C#5-D5-E5-F5 | A5 dotted qtr, G5 8th, D5 half)
          { n: [2, 2], d: 0.5, rest: true, c: 'F', bar: '1' },
          { n: [2, 5], d: 0.5, p: 'Π' },
          { n: [1, 6], d: 0.5, p: 'V' },
          { n: [0, 5], d: 0.5, p: 'Π' },
          { n: [0, 6], d: 0.5, p: 'V', c: 'D7(b9)' },
          { n: [0, 7], d: 0.5, p: 'Π' },
          { n: [0, 8], d: 0.5, p: 'V' },
          { n: [0, 10], d: 0.5, p: 'Π' },
          // Bar 2: Gm7 -> Gb7
          { n: [0, 13], d: 1.5, p: 'Π', c: 'Gm7', bar: '2' },
          { n: [0, 12], d: 0.5, p: 'V' },
          { n: [0, 8], d: 2, p: 'Π', c: 'Gb7' },
          // Bar 3: F -> F#°
          { n: [2, 2], d: 0.5, rest: true, c: 'F', bar: '3' },
          { n: [2, 5], d: 0.5, p: 'Π' },
          { n: [1, 6], d: 0.5, p: 'V' },
          { n: [0, 5], d: 0.5, p: 'Π' },
          { n: [0, 6], d: 0.5, p: 'V', c: 'F#°' },
          { n: [0, 7], d: 0.5, p: 'Π' },
          { n: [0, 8], d: 0.5, p: 'V' },
          { n: [0, 10], d: 0.5, p: 'Π' },
          // Bar 4: Gm7 -> Am7(b5) D7
          { n: [0, 13], d: 1, p: 'Π', c: 'Gm7', bar: '4' },
          { n: [0, 12], d: 1, p: 'V' },
          { n: [0, 10], d: 1, p: 'Π', c: 'Am7(b5)' },
          { n: [0, 8], d: 1, p: 'V', c: 'D7' },
          // Bar 5: Gm -> Gm6 -> Gm7 -> D7alt
          { n: [[3, 5], [2, 3], [1, 3]], d: 1, p: 'Π', c: 'Gm', bar: '5' },
          { n: [[3, 5], [2, 3], [1, 5]], d: 1, p: 'Π', c: 'Gm6' },
          { n: [[3, 5], [2, 3], [1, 6]], d: 1, p: 'Π', c: 'Gm7' },
          { n: [[4, 5], [3, 4], [2, 5], [1, 6]], d: 1, p: 'Π', c: 'D7alt' },
          // Bar 6: Gm7 -> C7(b9) -> F
          { n: [[5, 3], [3, 3], [2, 3], [1, 3]], d: 2, p: 'Π', c: 'Gm7', bar: '6' },
          { n: [[4, 3], [3, 2], [2, 3], [1, 2]], d: 2, p: 'Π', c: 'C7(b9)' },
          { n: [[5, 1], [3, 2], [2, 2], [1, 1]], d: 4, p: 'Π', c: 'Fmaj7', bar: '7' },
        ],
      },
    ],
  },

  // ============================================================================
  // VOL. 3 · CAP. 9 (pp. 109–123) — Section II
  // ============================================================================
  {
    id: 'sec-mm-v3-ch9',
    volume: 3,
    section: 2,
    chapterNum: 9,
    shortLabel: 'V3 · C9 · Acordes Intercambiables, Joropo y Alteraciones Dom7',
    title: 'Re Mayor (12 Pos.), Estructuras Intercambiables, Joropo/Ñáñigo y Dom7 Alterados',
    subtitle:
      'Sección II · B Harmonic Minor & Etude, Regla de Oro de Progresiones (p. 112), Estructuras Intercambiables (p. 113), Joropo, Melodización Cromática y Alteraciones Dom7 (pp. 122–123)',
    pages: 'pp. 109–123',
    intro:
      'Capítulo fundamental de teoría armónica aplicada. Además de D Mayor en 12 posiciones (p. 109), Si Menor Armónica y "B Minor Etude" (pp. 110–111), y el estudio de Dom7 con b5 en el bajo (p. 112), Leavitt formula su célebre Regla de Oro de Análisis Armónico ("Mira hacia adelante para analizar la progresión; mira hacia atrás para determinar la escala relacionada"), presenta la tabla de Estructuras de Acordes Intercambiables (p. 113), el ritmo afro-latino en 3/4 "Joropo / Ñáñigo" (p. 114), la Melodización Cromática de Dom7 cubriendo 11 de los 12 semitonos (p. 116), "Melodic Rhythm Study No. 11" (p. 117), arpegios de 5 notas (m6/9, Maj6/9, 9sus4, 7b9, pp. 118–119), voicings de Min7/Min6 + estudio IIm7–V7–I (pp. 120–121) y las reglas exactas de Alteraciones Especiales en Dominantes 7 (pp. 122–123).',
    keyTakeaways: [
      'Regla de Oro de Progresiones (p. 112): "LOOK AHEAD to the next chord to analyze a progression; LOOK BACK to the preceding chord to determine the related scale."',
      'Estructuras Intercambiables (p. 113): un mismo voicing de 4 notas puede cumplir hasta 5 identidades armónicas distintas según el bajo: C6 = Am7 = F9 (sin raíz) = Dm11 = D9sus4; y Cm6 = Am7b5 = F9 = D7b9sus4 = B7alt.',
      'Joropo y Ñáñigo (p. 114): compás 3/4 sentido "en 1" (rápido) con acentuación hemiólica 6/8–3/4 ("tap foot in 1"), en versión Basic, Basic/Orchestral y Orchestral.',
      'Alteraciones Especiales en Dom7 (pp. 122–123): alt 5 → Escala de Tonos Enteros; alt (5 y 9) → Menor Melódica Real desde la b9 del acorde (Escala Alterada); #11/+11 → Menor Melódica Real desde la 5.ª (Lidia b7); +11(alt 9) → Escala Disminuida desde 3, 5, b7, b9.',
    ],
    theoryNotes: [
      {
        title: 'Alteraciones Especiales en Dominantes 7 — Raíz Diatónica vs IV7/No Diatónica (pp. 122–123)',
        page: 'pp. 122–123',
        body: 'Resumen operativo de las dos páginas clave de alteraciones sobre acordes dominantes:',
        bullets: [
          'sus4 / 11th → sonoridad de IIm7 (o IV6); tratar según esa función.',
          'ALT 5 (#5/b5 con 9.ª natural) → Escala de Tonos Enteros desde cualquier nota del acorde.',
          'ALT (5 y 9) [ej. 7alt, 7+5b9, 7b5#9] → Menor Melódica Real desde la b9 del acorde (= Escala Alterada / Super Locria).',
          'AUG 11 (+11 / #11) → Menor Melódica Real desde la 5.ª del acorde (en IV7 y raíces no diatónicas ya viene incluida).',
          '+11(alt 9) / 13(b9) → Escala Disminuida desde los grados 3, 5, b7 o b9 del acorde.',
          'b13 (con 9.ª natural) → Menor Melódica Real desde la I.T. (Mixolidia b6); b13(alt 9) → Menor Armónica desde la I.T.',
        ],
      },
      {
        title: 'Melodización Cromática de Dom7 (11 de 12 Notas, p. 116)',
        page: 'p. 116',
        body: 'Sobre un acorde dominante 7 (ej. G7), casi cualquiera de los 12 sonidos cromáticos (todos excepto la 7.ª mayor F#) funciona como voz superior en un voicing de 3 notas combinado con el tritono (B–F):',
        bullets: [
          'Grados utilizables: 1 (G), b9 (Ab), 9 (A), #9 (Bb), 3 (B), 11 (C), #11/b5 (C#/Db), 5 (D), #5/b13 (D#/Eb), 13 (E) y b7 (F).',
          'Regla práctica: la 7.ª mayor (F#) es la única nota evitada porque destruye el carácter dominante del tritono.',
        ],
      },
    ],
    substitutionChartTitle: 'Estructuras de Acordes Intercambiables — Equivalencias de Voicings (p. 113)',
    substitutionChartHeaders: ['Voicing Base', 'Identidades Equivalentes', 'Bajo / Contexto', 'Aplicación en Guitarra (p. 113)'],
    substitutionChart: [
      {
        category: 'Familia Mayor 6 (C6)',
        symbols: ['C6', 'Am7', 'F9 (no root)', 'Dm11', 'D9sus4'],
        substitute: 'C6 / Am7',
        rule: 'Las 4 notas C–E–G–A funcionan como tónica (C6), relativo menor (Am7), dominante sin raíz (F9) o subdominante suspendido (D9sus4 / Dm11).',
      },
      {
        category: 'Familia Menor 6 (Cm6)',
        symbols: ['Cm6', 'Am7b5', 'F9', 'D7b9sus4', 'B7alt'],
        substitute: 'Cm6 / Am7b5',
        rule: 'Las 4 notas C–Eb–G–A generan Cm6, Am7b5 (IIm7b5 de G menor), F9 (3-5-b7-9) y el sonido alterado de B7alt (b9-3-#5-b7).',
      },
      {
        category: 'Familia Disminuida (C#°7)',
        symbols: ['C#°7', 'E°7', 'G°7', 'Bb°7', 'A7b9 / C7b9 / Eb7b9 / Gb7b9'],
        substitute: 'Dim7 = Dom7(b9)',
        rule: 'Todo acorde Dim7 equivale a cuatro acordes Dom7(b9) sin raíz situados un semitono debajo de cada una de sus 4 notas.',
      },
      {
        category: 'Familia Mayor 7 (Cmaj7)',
        symbols: ['Cmaj7', 'Em(b6)', 'Am9 (no root)', 'F#m7b5(11)'],
        substitute: 'Cmaj7 = Am9',
        rule: 'Un voicing de Cmaj7 (C–E–G–B) tocado sobre un bajo de La produce instantáneamente un rico acorde de Am9 (b3–5–b7–9).',
      },
    ],
    rhythmExercises: [
      {
        id: 'mm-v3-rhy-joropo',
        title: 'Joropo (y Ñáñigo) — 3/4 Rápido en 1 (Basic y Orchestral, p. 114)',
        page: 'p. 114',
        timeSig: '3/4',
        feel: 'Mod. fast to fast (Tap foot in 1) · Basic: Π V V Π V V (acentos hemiólicos 2 contra 3) · Orchestral: silencio corchea + Π V  Π V',
        origKeyPc: 7,
        bpm: 156,
        note: 'Marca un solo pulso con el pie por cada compás de 3/4. El contraste entre el patrón Basic (en G–D7) y el Orchestral (en Eb–Bb7) crea la polirritmia clásica del Joropo y el Ñáñigo.',
        bars: [
          { chords: ['G'], position: 'III', beatsLabel: 'Basic: >Π V V >Π V V' },
          { chords: ['G'], position: 'III', beatsLabel: 'simile (en 1)' },
          { chords: ['D7'], position: 'V', beatsLabel: 'Π (V) Π (V) Π (V)' },
          { chords: ['D7'], position: 'V', beatsLabel: '>Π VΠ V  Π V V' },
          { chords: ['F'], position: 'I', beatsLabel: 'Basic/Orch: V Π Π V Π Π' },
          { chords: ['C7'], position: 'III', beatsLabel: 'V Π Π (acentos >)' },
          { chords: ['Eb'], position: 'VI', beatsLabel: 'Orchestral: (sil.) Π V  Π V' },
          { chords: ['Bb7'], position: 'VI', beatsLabel: 'Resolución a Eb' },
        ],
      },
    ],
    figures: [
      {
        id: 'mm-v3-f18',
        fig: 'Vol. 3 · p. 114',
        title: 'Arpeggio Study — Secuencia 9.ª y 7.ª en Posición Fija (G9 – C7 – F9 – Bb7 – Eb9 – Ab7 – Db)',
        page: 'p. 114',
        tracks: 'Vol. 3 · Sec. II · Cycle 5 Ninth & Seventh Arpeggio Study',
        bpm: 96,
        subdivision: 'Corcheas (4/4) · Mantener posición fija durante toda la secuencia',
        origKeyPc: 1,
        scaleId: 'dom7',
        chordProg: 'G9 – C7 – F9 – Bb7 – Eb9 – Ab7 – Db (y variante con Min9 / Dom7b9)',
        pickPattern: 'Π V alternado · Practica también el 1.º acorde de cada compás como Min9 y como Dom7(b9)',
        description:
          'Transcripción exacta del estudio de arpegios de la parte inferior de la p. 114: enlaza acordes de 9.ª (ascendiendo desde la 3.ª o 5.ª) con acordes de 7.ª descendiendo por el ciclo de quintas sin mover la mano de posición.',
        tab: mkTab(0.5, [
          // G9 (B-D-F-A -> Pos V: s3 f9? Let's stay in Pos III/IV like p.114: G9: G-B-D-F-A -> s5 f3, s4 f2, s4 f5, s3 f3, s2 f2? Actually p.114 notes are: G3-B3-D4-F4-A4 | G4-E4-C4-Bb3)
          // Exact p.114 notes (sounding octave below written): G9 = G-B-D-F-A -> C7 = G-E-C-Bb | F9 = F-A-C-Eb-G -> Bb7 = F-D-Bb-Ab | Eb9 = Eb-G-Bb-Db-F -> Ab7 = Eb-C-Ab-Gb | Db whole
          // Position III-IV playable fingering:
          [3, 5, '', 'Π', 'G9', '1'], [2, 4, '', 'V'], [1, 3, '', 'Π'], [1, 6, '', 'V'],
          [0, 5, '', 'Π', 'C7'], [0, 3, '', 'V'], [1, 5, '', 'Π'], [2, 5, '', 'V'],
          [3, 3, '', 'Π', 'F9', '2'], [2, 2, '', 'V'], [2, 5, '', 'Π'], [1, 4, '', 'V'],
          [0, 3, '', 'Π', 'Bb7'], [1, 6, '', 'V'], [1, 3, '', 'Π'], [2, 3, '', 'V'],
          [4, 6, '', 'Π', 'Eb9', '3'], [3, 5, '', 'V'], [2, 3, '', 'Π'], [2, 6, '', 'V'],
          [1, 6, '', 'Π', 'Ab7'], [1, 4, '', 'V'], [2, 5, '', 'Π'], [3, 6, '', 'V'],
          { n: [4, 4], d: 4, p: 'Π', c: 'Db', bar: '4' },
          // Second line of p.114: D9 -> G7 | C9 -> F7 | Bb9 -> Eb7 | Ab
          [4, 5, '', 'Π', 'D9', '5'], [3, 4, '', 'V'], [2, 2, '', 'Π'], [2, 5, '', 'V'],
          [1, 5, '', 'Π', 'G7'], [1, 3, '', 'V'], [2, 4, '', 'Π'], [3, 5, '', 'V'],
          [4, 3, '', 'Π', 'C9', '6'], [3, 2, '', 'V'], [3, 5, '', 'Π'], [2, 3, '', 'V'],
          [1, 3, '', 'Π', 'F7'], [2, 5, '', 'V'], [2, 2, '', 'Π'], [3, 3, '', 'V'],
          [5, 6, '', 'Π', 'Bb9', '7'], [4, 5, '', 'V'], [3, 3, '', 'Π'], [3, 6, '', 'V'],
          [2, 5, '', 'Π', 'Eb7'], [2, 3, '', 'V'], [3, 5, '', 'Π'], [4, 6, '', 'V'],
          { n: [5, 4], d: 4, p: 'Π', c: 'Ab', bar: '8' },
        ]),
      },
      {
        id: 'mm-v3-f19',
        fig: 'Vol. 3 · p. 116',
        title: 'Melodización Cromática de G7 — 11 Notas Cromáticas sobre el Tritono (3 y b7)',
        page: 'p. 116',
        tracks: 'Vol. 3 · Sec. II · Chromatic Melodization of Dom7',
        bpm: 76,
        subdivision: 'Negras (4/4) · Escala cromática armonizada en la voz superior',
        origKeyPc: 7,
        scaleId: 'altered',
        chordProg: 'G7 (1 → b9 → 9 → #9 → 3 → 11 → #11 → 5 → b13 → 13 → b7 → 1)',
        pickPattern: 'Tritono fijo B–F en voces inferiores · Voz melódica asciende cromáticamente',
        description:
          'Demostración práctica de la p. 116: manteniendo el tritono guía de G7 (F en 4.ª cuerda y B en 3.ª cuerda, o B–F), la voz superior recorre 11 de los 12 grados cromáticos (omitiendo únicamente F# = 7.ª mayor) antes de resolver en Cmaj7.',
        tab: [
          { n: [[3, 3], [2, 4], [0, 3]], d: 1, p: 'Π', c: 'G7 (1)', bar: '1' },
          { n: [[3, 3], [2, 4], [0, 4]], d: 1, p: 'Π', c: 'b9' },
          { n: [[3, 3], [2, 4], [0, 5]], d: 1, p: 'Π', c: '9' },
          { n: [[3, 3], [2, 4], [0, 6]], d: 1, p: 'Π', c: '#9' },
          { n: [[3, 3], [2, 4], [0, 7]], d: 1, p: 'Π', c: '3', bar: '2' },
          { n: [[3, 3], [2, 4], [0, 8]], d: 1, p: 'Π', c: '11' },
          { n: [[3, 3], [2, 4], [0, 9]], d: 1, p: 'Π', c: '#11' },
          { n: [[3, 3], [2, 4], [0, 10]], d: 1, p: 'Π', c: '5' },
          { n: [[3, 3], [2, 4], [1, 4]], d: 1, p: 'Π', c: 'b13', bar: '3' },
          { n: [[3, 3], [2, 4], [1, 5]], d: 1, p: 'Π', c: '13' },
          { n: [[3, 3], [2, 4], [1, 6]], d: 1, p: 'Π', c: 'b7' },
          { n: [[3, 3], [2, 4], [1, 8]], d: 1, p: 'Π', c: '1' },
          { n: [[4, 3], [3, 2], [2, 4], [1, 5]], d: 4, p: 'Π', c: 'Cmaj7', bar: '4' },
        ],
      },
    ],
  },

  // ============================================================================
  // VOL. 3 · CAP. 10 (pp. 124–135) — Section II
  // ============================================================================
  {
    id: 'sec-mm-v3-ch10',
    volume: 3,
    section: 2,
    chapterNum: 10,
    shortLabel: 'V3 · C10 · Pretty Please, Lead Sheet y Cm Armónica',
    title: 'Pretty Please, Armonización desde Lead Sheet, Do Menor Armónica y Acordes Alterados',
    subtitle:
      'Sección II · Pretty Please (Duet), Harmonizing from a Lead Sheet (p. 126), Eb Mayor / C Harmonic Minor & Etude, Acorde-Escala Maj/Min7 y Melodización Menor Armónica',
    pages: 'pp. 124–135',
    intro:
      'Bloque dedicado al arreglo chord-melody y la armonía menor avanzada. Comienza con el dúo de jazz-balada "Pretty Please" (pp. 124–125) con modulaciones cromáticas a Re Mayor y cadencias G13(b9), continúa con los arpegios de 5 notas Dom7(#9) y la lección esencial "Harmonizing a Melody From a Lead Sheet" (p. 126), donde Leavitt enseña a pensar la melodía una octava arriba y sostener notas del acorde debajo sin sobre-armonizar cada corchea. Incluye Eb Mayor en 12 posiciones (p. 127), Do Menor Armónica en 9 posiciones y el profundo "Etude In C Minor" (pp. 128–129), Relaciones Acorde-Escala para Acordes Mayores y Min7 (p. 130), voicings abiertos de Min6/Min7 (p. 131), arpegios de 5 notas alterados (7+5+9, 9+5, 7+5b9, p. 132) y la Melodización de Im, IIm7b5 y Dom7 con la Escala Menor Armónica (pp. 133–135).',
    keyTakeaways: [
      'Armonización desde un Lead Sheet (p. 126): "Piensa la melodía escrita una octava arriba y añade debajo las notas del acorde más importantes físicamente disponibles. Intentar tocar un acorde en cada nota melódica niega uno de los efectos más bellos de la guitarra: una melodía en movimiento sobre notas del acorde SOSTENIDAS."',
      'Acordes Mayores — Acorde-Escala (p. 130): acordes mayores con raíz diatónica (excepto IV) representan sonido Tónico → Escala Mayor desde el nombre del acorde. El acorde IV y todos los mayores con raíz no diatónica representan sonido Subdominante → Escala Mayor desde la 5.ª del acorde (Lidio).',
      'Acordes Min7 — Acorde-Escala (p. 130): todos representan IIm7 (Escala Mayor desde b7 = Dórico), excepto IIIm7 y VIm7 (sustituciones de I → Escala Mayor de la tónica reemplazada) y VIIm7 (= IIIm7 de la tonalidad de la dominante).',
      'Melodización con Menor Armónica (pp. 133–135): sobre Im se usa la escala menor armónica desde el nombre del acorde (con Maj7 como voz interna en b3/9); sobre IIm7b5 desde la b7; sobre Dom7 desde la I.T. (con b9 como voz interna).',
    ],
    theoryNotes: [
      {
        title: 'Harmonizing a Melody From a Lead Sheet (p. 126)',
        page: 'p. 126',
        body: 'El secreto del arreglo chord-melody profesional en guitarra según William Leavitt:',
        bullets: [
          '1. Transporta mentalmente la melodía una octava arriba (hacia las cuerdas 1 y 2) para dejar espacio físico a la armonía debajo.',
          '2. Prioriza las notas guía (3.ª y 7.ª/6.ª) y la fundamental cuando no haya bajista.',
          '3. Deja sonar (sustain) el voicing mientras la melodía se mueve por notas de paso o tresillos — menos acordes = mayor musicalidad y fluidez.',
        ],
      },
      {
        title: 'Relaciones Acorde-Escala: Acordes Mayores y Min7 (p. 130)',
        page: 'p. 130',
        body: 'Reglas literales de la p. 130 (recordando la máxima: mirar adelante para analizar, mirar atrás para elegir la escala):',
        bullets: [
          'Mayores con raíz diatónica (excepto IV) → Escala Mayor desde la raíz del acorde.',
          'IV Mayor y Mayores con raíz no diatónica (ej. Abmaj7, Bbmaj7, Dbmaj7 en C) → Escala Mayor desde la 5.ª del acorde (Lidio #11).',
          'IIm7 → Escala Mayor desde b7 del acorde (Dórico) · IIIm7 y VIm7 → Escala Mayor de la tónica I reemplazada · VIIm7 → IIIm7 de la tonalidad del V.',
        ],
      },
    ],
    figures: [
      {
        id: 'mm-v3-f20',
        fig: 'Vol. 3 · p. 126',
        title: 'Harmonizing a Melody From a Lead Sheet — Melodía en Movimiento sobre Armonía Sostenida',
        page: 'p. 126',
        tracks: 'Vol. 3 · Sec. II · Lead Sheet Chord-Melody Example (p. 126)',
        bpm: 84,
        subdivision: 'Corcheas, tresillos y negras (4/4)',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'C – C7 – F – Fm – Em7 [C] – A7 [C#°] – Dm7 – G7+ – C',
        pickPattern: 'Sostén las voces inferiores mientras la voz superior frasea el tresillo y las corcheas',
        description:
          'Transcripción exacta del ejemplo pedagógico de la p. 126 ("Harmonizing a Melody From a Lead Sheet"): la melodía original se coloca en registro agudo sobre voces guía sostenidas en C – C7 – F – Fm – Em7 – A7 – Dm7 – G7+ – C.',
        tab: [
          // Bar 1: C (melody G4-A4-B4-C5 | C7: D5-C5-Bb4 triplet) -> octave up in guitar
          { n: [[4, 3], [3, 2], [2, 0]], d: 0.5, p: 'Π', c: 'C', bar: '1' },
          { n: [2, 2], d: 0.5, p: 'V' },
          { n: [1, 0], d: 0.5, p: 'Π' },
          { n: [1, 1], d: 0.5, p: 'V' },
          { n: [[4, 3], [3, 2], [2, 3], [1, 3]], d: 0.6667, p: 'Π', c: 'C7' },
          { n: [1, 1], d: 0.6667, p: 'V' },
          { n: [2, 3], d: 0.6667, p: 'Π' },
          // Bar 2: F -> Fm (melody A4, G4-F4, Ab4)
          { n: [[4, 8], [3, 7], [2, 5], [1, 6]], d: 1, p: 'Π', c: 'F', bar: '2' },
          { n: [1, 8], d: 0.5, p: 'Π' },
          { n: [1, 6], d: 0.5, p: 'V' },
          { n: [[4, 8], [3, 6], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Fm' },
          // Bar 3: Em7 [C] -> A7 [C#°] -> Dm7 -> G7+
          { n: [[4, 7], [3, 5], [2, 7], [1, 8]], d: 1, p: 'Π', c: 'Em7', bar: '3' },
          { n: [[4, 4], [3, 5], [2, 6], [1, 5]], d: 1, p: 'Π', c: 'A7 [C#°]' },
          { n: [[4, 5], [3, 3], [2, 5], [1, 6]], d: 1, p: 'Π', c: 'Dm7' },
          { n: [[5, 3], [3, 3], [2, 4], [1, 4]], d: 1, p: 'Π', c: 'G7+' },
          // Bar 4: C resolution
          { n: [[4, 3], [3, 2], [2, 0], [1, 1], [0, 3]], d: 4, p: 'Π', c: 'C', bar: '4' },
        ],
      },
      {
        id: 'mm-v3-f21',
        fig: 'Vol. 3 · pp. 124–125',
        title: 'Pretty Please (Duet · Slow 4 en Do Mayor) — Tema A y Cadencia Alterada',
        page: 'pp. 124–125',
        tracks: 'Vol. 3 · Sec. II · Pretty Please (Jazz Ballad Duet)',
        bpm: 74,
        subdivision: 'Negras, corcheas y tresillos (4/4 · Slow 4)',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'Cmaj7 – Eb7 – Dm7 – G13(b9) F° – Em7 Eb° – Dm7 G13(b9) – Abmaj7 Fm9 – Dm7(b5) G7alt5 – Cmaj7',
        pickPattern: 'Melodía expresiva en posiciones V–IX con armonización de jazz moderno',
        description:
          'Tema principal de "Pretty Please" (pp. 124–125): progresión sofisticada que enlaza Cmaj7 con el dominante cromático Eb7 hacia Dm7 – G13(b9) – F° – Em7 – Eb° – Dm7 – G13(b9) y cierra con el intercambio modal Abmaj7 – Fm9 – Dm7b5 – G7alt5 – Cmaj7.',
        tab: [
          { n: [[4, 3], [3, 5], [2, 4], [1, 5]], d: 2, p: 'Π', c: 'Cmaj7', bar: '1' },
          { n: [0, 7], d: 1, p: 'Π' },
          { n: [0, 5], d: 1, p: 'V' },
          { n: [[4, 6], [3, 5], [2, 6], [1, 4]], d: 2, p: 'Π', c: 'Eb7', bar: '2' },
          { n: [1, 8], d: 1, p: 'Π' },
          { n: [1, 6], d: 1, p: 'V' },
          { n: [[4, 5], [3, 3], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7', bar: '3' },
          { n: [0, 8], d: 1, p: 'Π' },
          { n: [0, 5], d: 1, p: 'V' },
          { n: [[5, 3], [3, 3], [2, 4], [1, 5]], d: 2, p: 'Π', c: 'G13(b9)', bar: '4' },
          { n: [[3, 3], [2, 4], [1, 3], [0, 4]], d: 2, p: 'Π', c: 'F°' },
          { n: [[4, 7], [3, 5], [2, 7], [1, 8]], d: 2, p: 'Π', c: 'Em7', bar: '5' },
          { n: [[4, 6], [3, 7], [2, 5], [1, 7]], d: 2, p: 'Π', c: 'Eb°' },
          { n: [[4, 5], [3, 3], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7', bar: '6' },
          { n: [[5, 3], [3, 3], [2, 4], [1, 5]], d: 2, p: 'Π', c: 'G13(b9)' },
          { n: [[5, 4], [3, 5], [2, 5], [1, 4]], d: 2, p: 'Π', c: 'Abmaj7', bar: '7' },
          { n: [[4, 8], [3, 6], [2, 8], [1, 8]], d: 2, p: 'Π', c: 'Fm9' },
          { n: [[4, 5], [3, 6], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7(b5)', bar: '8' },
          { n: [[5, 3], [3, 3], [2, 4], [1, 4]], d: 2, p: 'Π', c: 'G7(alt5)' },
          { n: [[4, 3], [3, 5], [2, 4], [1, 5], [0, 7]], d: 4, p: 'Π', c: 'Cmaj7', bar: '9' },
        ],
      },
      {
        id: 'mm-v3-f22',
        fig: 'Vol. 3 · p. 129',
        title: 'Etude In C Minor (Solo · Rubato · 3/4) — Polifonía de Concierto en Do Menor Armónica',
        page: 'p. 129',
        tracks: 'Vol. 3 · Sec. II · Etude In C Minor (Solo)',
        bpm: 68,
        subdivision: 'Corcheas arpegiadas en 3/4 (Pos. VIII → VII → V → I → IV)',
        origKeyPc: 0,
        scaleId: 'harm_minor',
        chordProg: 'Cm (Pos. VIII) – G7/B (Pos. VII) – Cm/Bb – Abmaj7 – D7(b5) – G7(b9) – Cm',
        pickPattern: 'Voces ligadas con "let ring" (arcos de prolongación) creando textura de arpa',
        description:
          'Transcripción de apertura y cadencia final de "Etude In C Minor" (p. 129): explora el mástil desde Posición VIII descendiendo por VII, V y I con arpegios sostenidos en Do Menor Armónica (Ab y B♮).',
        tab: mkTab(0.5, [
          // Bar 1 (Pos VIII): C4-Eb4-G4-C5-Eb5-D5 (3/4 = 6 eighth notes)
          [3, 10, '', 'Π', 'Cm (Pos. VIII)', '1'], [2, 8, '', 'V'], [1, 8, '', 'Π'],
          [0, 8, '', 'V'], [0, 11, '', 'Π'], [0, 10, '', 'V'],
          // Bar 2 (Pos VII): B3-D4-G4-B4-D5-C5
          [3, 9, '', 'Π', 'G7/B (Pos. VII)', '2'], [2, 7, '', 'V'], [1, 8, '', 'Π'],
          [0, 7, '', 'V'], [0, 10, '', 'Π'], [0, 8, '', 'V'],
          // Bar 3 (Pos V): Bb3-Eb4-G4-C5-Bb4-Ab4
          [3, 8, '', 'Π', 'Cm/Bb (Pos. V)', '3'], [2, 8, '', 'V'], [1, 8, '', 'Π'],
          [0, 8, '', 'V'], [0, 6, '', 'Π'], [1, 9, '', 'V'],
          // Bar 4 (Pos I): Ab2-Eb3-Ab3-C4-G4-F4
          [5, 4, '', 'Π', 'Abmaj7', '4'], [3, 1, '', 'V'], [2, 1, '', 'Π'],
          [1, 1, '', 'V'], [0, 3, '', 'Π'], [0, 1, '', 'V'],
          // Bar 5 (Pos III): G2-F3-B3-D4-Ab4-G4
          [5, 3, '', 'Π', 'G7(b9)', '5'], [3, 3, '', 'V'], [2, 4, '', 'Π'],
          [1, 3, '', 'V'], [0, 4, '', 'Π'], [0, 3, '', 'V'],
          // Final Cm chord (p.129 fine)
          { n: [[4, 3], [3, 5], [2, 5], [1, 4], [0, 3]], d: 3, p: 'Π', c: 'Cm (fine)', bar: '6' },
        ]),
      },
    ],
  },

  // ============================================================================
  // VOL. 3 · CAP. 11 (pp. 136–146) — Section II
  // ============================================================================
  {
    id: 'sec-mm-v3-ch11',
    volume: 3,
    section: 2,
    chapterNum: 11,
    shortLabel: 'V3 · C11 · Teeah-Wanna, Paso Doble, m6/m7b5 y F#m Etude',
    title: 'Teeah-Wanna, Paso Doble, Acorde-Escala m6/m7b5, F#m Etude y Estudios en Fa',
    subtitle:
      'Sección II · Teeah-Wanna (Latin Duet + Análisis Numérico), Paso Doble #1 y #2, Acorde-Escala m6/m7b5 (p. 140), A Mayor / F#m Armónica y Estudios en Fa Mayor/Menor (p. 145)',
    pages: 'pp. 136–146',
    intro:
      'Bloque que integra en repertorio vivo todo el sistema Acorde-Escala aprendido hasta aquí. Abre con "Teeah-Wanna" (pp. 136–137), un brillante dúo Latin en Sib Mayor cuya segunda guitarra toca explícitamente las escalas correspondientes a cada cifrado (con el análisis numérico completo en p. 137: I – VII7 – I – III7 – VI9 – II7 – V7 – IIIm7/bIII7 – IIm7/V7b9...). Presenta el ritmo español "Paso Doble #1 (2/4) y #2 (3/4)" más el estudio de Min7 con b5 cromático en el bajo (p. 138), arpegios de 5 notas de sonoridad avanzada (m(maj7/9), 7b5b9, 7b9sus4, 9b5, 7+9sus4, 7b5+9, pp. 139, 144, 146), las reglas Acorde-Escala para Minor 6th y Minor 7b5 (p. 140), La Mayor en 12 posiciones (p. 141), Fa# Menor Armónica en 9 posiciones y el "F# Minor Etude" con semicorcheas atresilladas (pp. 142–143), cerrando con los estudios de 3 voces en Fa Mayor y Fa Menor Armónica (p. 145).',
    keyTakeaways: [
      'Teeah-Wanna — Análisis Acorde-Escala en Vivo (pp. 136–137): progresión modelo en Bb: Bb6 (I) – A7 (VII7 → D Harm. Min.) – Bb6 (I) – D7b9 (III7 → G Harm. Min.) – G9 (VI9 → C R.M.M.) – C7 (II7 → F Maj.) – F7 (V7 → Bb Maj.) – Dm7/Db9 (IIIm7/bIII7) – Cm7/F13b9.',
      'Paso Doble #1 (2/4) y #2 (3/4) (p. 138): ritmo taurino/español enérgico con figuras de semicorcheas y tresillos de semicorchea marcados con púa alternada firme.',
      'Acordes Minor 6th — Acorde-Escala (p. 140): todos los m6 como tónica o subdominante menor usan Menor Melódica Real desde su nombre. IIm6, Vm6 y VIm6 suelen funcionar como V9 → Escala Mayor un tono debajo del acorde m6.',
      'Acordes Minor 7b5 — Acorde-Escala (p. 140): IIIm7b5, #IVm7b5 y VIIm7b5 (función dominante de V7) → Escala Mayor medio tono arriba. Todos los demás m7b5 (función IIm7b5 o VIm7b5) → Menor Melódica Real desde su b3 (Locria #2). En paquete IIm7b5 → V7 menor: Menor Armónica de la tónica menor.',
    ],
    theoryNotes: [
      {
        title: 'Relaciones Acorde-Escala: Minor 6th y Minor 7b5 (p. 140)',
        page: 'p. 140',
        body: 'Clasificación definitiva de la página 140 para improvisar con criterio sobre acordes menores con 6.ª y semidisminuidos:',
        bullets: [
          'Im6 / IVm6 → Menor Melódica Real desde la raíz del acorde.',
          'IIm6, Vm6, VIm6 (como IIm6 para V9) → Escala Mayor un tono completo debajo del m6 (ej. Dm6 = G9 → C Mayor).',
          'IIIm7b5, #IVm7b5, VIIm7b5 → Escala Mayor un semitono arriba (ej. Bm7b5 en C → C Mayor).',
          'IIm7b5 (por IVm6) y otros m7b5 → Menor Melódica Real desde la b3 del acorde (ej. Dm7b5 → F Menor Melódica Real = D Locria #2).',
          'Paquete "Package Deal" (IIm7b5 → V7 en menor): ej. Bm7b5 → E7 puede tratarse como una sola unidad con La Menor Armónica.',
        ],
      },
      {
        title: 'Desglose Numérico de Teeah-Wanna (p. 137)',
        page: 'p. 137',
        body: 'Transcripción literal del análisis armónico de William Leavitt en la página 137 para estudiar la relación escala-acorde de cada compás:',
        bullets: [
          'Sección A (1.ª casilla): I | VII7 | I | III7 | VI9 | II7 V7 | IIIm7 bIII7 | IIm7 V7b9.',
          'Sección B (Puente, c. 17): I7 | IV7 | IV7 | I IIm7 | I IIIm7 #I° | II7 | II7 | IIm7 | V9+5.',
          'Sección A final: I | VII7 | I | III7 | VI9 | II7 V7 | I bVII7 | I.',
        ],
      },
    ],
    rhythmExercises: [
      {
        id: 'mm-v3-rhy-pasodoble',
        title: 'Paso Doble #1 (2/4) y Paso Doble #2 (3/4) — Mano Derecha (p. 138)',
        page: 'p. 138',
        timeSig: '2/4',
        feel: 'Mod. Fast · Paso Doble #1 (2/4): (Π) Π V Π V · Versión moderada con tresillos: Π (VΠV) Π V · Paso Doble #2: versión en 3/4 (A–E7–A y Bb–F7–Bb)',
        origKeyPc: 5,
        bpm: 120,
        note: 'En la variante moderada, Leavitt propone también el rasgueo con púa "Π  ΠVΠ  VΠ" para proyectar el redoble de marcha española sobre las 4 cuerdas agudas.',
        bars: [
          { chords: ['F'], position: 'I', beatsLabel: 'Paso Doble #1: (Π) Π V  Π V' },
          { chords: ['F'], position: 'I', beatsLabel: 'simile' },
          { chords: ['C7'], position: 'III', beatsLabel: '(Π) Π V  Π V Π V' },
          { chords: ['C7'], position: 'III', beatsLabel: 'simile → F' },
          { chords: ['G'], position: 'III', beatsLabel: 'Mod. (3illo): Π (VΠV) Π V' },
          { chords: ['D7'], position: 'V', beatsLabel: 'Π (VΠV) Π (VΠV)' },
          { chords: ['D7'], position: 'V', beatsLabel: 'Π (VΠV) Π V' },
          { chords: ['G'], position: 'III', beatsLabel: 'Cierre Π seco' },
        ],
      },
    ],
    figures: [
      {
        id: 'mm-v3-f23',
        fig: 'Vol. 3 · pp. 136–137',
        title: 'Teeah-Wanna (Mod. 4 Latin en Sib Mayor) — Línea Acorde-Escala de la 2.ª Guitarra',
        page: 'pp. 136–137',
        tracks: 'Vol. 3 · Sec. II · Teeah-Wanna (Chord-Scale Duet)',
        bpm: 112,
        subdivision: 'Corcheas (4/4 · Latin) · Escala exacta sobre cada acorde',
        origKeyPc: 10,
        scaleId: 'major',
        chordProg: 'Bb6 (I) – A7 (VII7) – Bb6 (I) – D7(b9) (III7) – G9 (VI9) – C7 F7 – Dm7 Db9 – Cm7 F13(b9) – Bb',
        pickPattern: 'Π V alternado · Escucha el cambio exacto de escala en A7, D7(b9), G9 y Db9',
        description:
          'Transcripción de la parte inferior (línea escala-acorde) de los primeros 8 compases de "Teeah-Wanna" (p. 136): Bb Mayor sobre Bb6, Re Menor Armónica (C#, Bb) sobre A7, Sol Menor Armónica (F#, Eb) sobre D7(b9), Do Menor Melódica Real sobre G9 y cadencia C7–F7–Dm7–Db9–Cm7–F13b9.',
        tab: mkTab(0.5, [
          // Bar 1: Bb6 (Bb Mayor)
          [4, 1, '', 'Π', 'Bb6 (I)', '1'], [4, 3, '', 'V'], [3, 0, '', 'Π'], [3, 1, '', 'V'],
          [3, 3, '', 'Π'], [2, 0, '', 'V'], [2, 2, '', 'Π'], [2, 3, '', 'V'],
          // Bar 2: A7 (VII7 -> D Harm Min: A-Bb-C#-D-E-F-G)
          [2, 2, '', 'Π', 'A7 (D Harm. Min.)', '2'], [2, 3, '', 'V'], [2, 2, '', 'Π'], [3, 3, '', 'V'],
          [3, 2, '', 'Π'], [3, 0, '', 'V'], [4, 4, '', 'Π'], [4, 1, '', 'V'],
          // Bar 3: Bb6 (I)
          [4, 1, '', 'Π', 'Bb6 (I)', '3'], [4, 3, '', 'V'], [3, 0, '', 'Π'], [3, 1, '', 'V'],
          [3, 3, '', 'Π'], [2, 0, '', 'V'], [2, 2, '', 'Π'], [2, 3, '', 'V'],
          // Bar 4: D7(b9) (III7 -> G Harm Min: D-Eb-F#-G-A-Bb-C)
          [2, 7, '', 'Π', 'D7(b9) (G Harm. Min.)', '4'], [2, 5, '', 'V'], [2, 3, '', 'Π'], [2, 2, '', 'V'],
          [3, 5, '', 'Π'], [3, 4, '', 'V'], [3, 1, '', 'Π'], [3, 0, '', 'V'],
          // Bar 5: G9 (VI9 -> C R.M.M.: G-A-B-C-D-Eb-F)
          [5, 3, '', 'Π', 'G9 (C R.M.M.)', '5'], [4, 2, '', 'V'], [4, 3, '', 'Π'], [3, 0, '', 'V'],
          [3, 1, '', 'Π'], [3, 3, '', 'V'], [2, 0, '', 'Π'], [2, 2, '', 'V'],
          // Bar 6: C7 -> F7
          [2, 5, '', 'Π', 'C7 → F7', '6'], [2, 3, '', 'V'], [2, 2, '', 'Π'], [3, 5, '', 'V'],
          [3, 3, '', 'Π'], [3, 1, '', 'V'], [3, 0, '', 'Π'], [4, 3, '', 'V'],
          // Bar 7: Dm7 -> Db9 (Lydian Dominant: Ab R.M.M.)
          [3, 0, '', 'Π', 'Dm7 → Db9', '7'], [3, 3, '', 'V'], [2, 2, '', 'Π'], [2, 5, '', 'V'],
          [2, 4, '', 'Π'], [2, 3, '', 'V'], [2, 1, '', 'Π'], [3, 3, '', 'V'],
          // Bar 8: Cm7 -> F13(b9) -> Bb
          [4, 3, '', 'Π', 'Cm7 → F13(b9)', '8'], [3, 1, '', 'V'], [3, 3, '', 'Π'], [2, 3, '', 'V'],
          [2, 2, '', 'Π'], [2, 1, '', 'V'], [3, 3, '', 'Π'], [4, 1, '', 'V'],
          { n: [[5, 6], [3, 5], [2, 7], [1, 6]], d: 4, p: 'Π', c: 'Bb6', bar: '9' },
        ]),
      },
      {
        id: 'mm-v3-f24',
        fig: 'Vol. 3 · p. 143',
        title: 'F# Minor Etude (Solo · Slow Tempo con Swing 16ths) — Fa# Menor Armónica',
        page: 'p. 143',
        tracks: 'Vol. 3 · Sec. II · F# Minor Etude (Solo)',
        bpm: 64,
        subdivision: 'Semicorcheas atresilladas (4/4 · Slow Tempo · Feel Blues-Clásico)',
        origKeyPc: 6,
        scaleId: 'harm_minor',
        chordProg: 'F#m – C#7/F# – F#m – Bm – C#7(b9) – F#m (Pos. I → III → IV → VI → IX → II)',
        pickPattern: 'Bajo pedal F#–E#–E♮–D# bajo acordes sincopados con swing de semicorcheas',
        description:
          'Tema principal y cierre de "F# Minor Etude" (p. 143): combina la tensión dramática de Fa# Menor Armónica con un groove lento atresillado ("play all 16ths as triplets") recorriendo de Posición I hasta Posición X.',
        tab: [
          { n: [5, 2], d: 1, p: 'Π', c: 'F#m (Pos. I)', bar: '1' },
          { n: [[3, 4], [2, 2], [1, 2]], d: 1, p: 'Π' },
          { n: [5, 1], d: 1, p: 'Π', c: 'C#7/E#' },
          { n: [[3, 3], [2, 4], [1, 2]], d: 1, p: 'Π' },
          { n: [5, 2], d: 1, p: 'Π', c: 'F#m (Pos. III)', bar: '2' },
          { n: [[3, 4], [2, 2], [1, 5]], d: 1, p: 'Π' },
          { n: [4, 2], d: 1, p: 'Π', c: 'Bm (Pos. IV)' },
          { n: [[3, 4], [2, 4], [1, 3]], d: 1, p: 'Π' },
          { n: [4, 4], d: 1, p: 'Π', c: 'C#7(b9) (Pos. VI)', bar: '3' },
          { n: [[3, 6], [2, 6], [1, 6]], d: 1, p: 'Π' },
          { n: [4, 2], d: 1, p: 'Π', c: 'Bm6' },
          { n: [[3, 4], [2, 4], [1, 5]], d: 1, p: 'Π' },
          { n: [[5, 2], [3, 2], [2, 2], [1, 2]], d: 2, p: 'Π', c: 'F#m7 (Pos. II)', bar: '4' },
          { n: [[4, 4], [3, 3], [2, 4], [1, 3]], d: 2, p: 'Π', c: 'C#7(b9)' },
          { n: [[5, 2], [4, 4], [3, 4], [2, 2], [1, 2], [0, 2]], d: 4, p: 'Π', c: 'F#m (fine)', bar: '5' },
        ],
      },
      {
        id: 'mm-v3-f25',
        fig: 'Vol. 3 · p. 145',
        title: 'Study in F Major & Study in F (Harmonic) Minor — Armonización a 3 Voces',
        page: 'p. 145',
        tracks: 'Vol. 3 · Sec. II · 3-Note Voicings Studies (F Maj & F Harm. Min.)',
        bpm: 84,
        subdivision: 'Negras y blancas (Cut Time ¢ / 4/4) · Melodía sobre voces sostenidas',
        origKeyPc: 5,
        scaleId: 'harm_minor',
        chordProg: 'F – Gm7 – Am7 – Bb – C7 – F  ||  Fm – Gm7(b5) – Ab+ – Bbm – C7 – Fm',
        pickPattern: 'Voces 2 y 3 sostenidas en blancas mientras la 1.ª voz camina en negras',
        description:
          'Comparación directa de los dos estudios de la p. 145: primero la progresión diatónica en Fa Mayor (F – Gm7 – Am7 – Bb – C7 – F) y enseguida su contraparte exacta en Fa Menor Armónica (Fm – Gm7b5 – Ab+ – Bbm – C7 – Fm), destacando el color del acorde bIII+ (Ab+).',
        tab: [
          // F Major excerpt (p.145 top)
          { n: [[4, 3], [3, 3], [2, 2]], d: 1, p: 'Π', c: 'F (Mayor)', bar: '1' },
          { n: [2, 5], d: 1, p: 'V' },
          { n: [[3, 3], [2, 2], [1, 1]], d: 1, p: 'Π' },
          { n: [1, 3], d: 1, p: 'V' },
          { n: [[3, 5], [2, 3], [1, 3]], d: 1, p: 'Π', c: 'Gm7', bar: '2' },
          { n: [1, 6], d: 1, p: 'V' },
          { n: [[3, 5], [2, 5], [1, 5]], d: 1, p: 'Π', c: 'C7' },
          { n: [1, 3], d: 1, p: 'V' },
          // F Harmonic Minor excerpt (p.145 bottom): Fm -> Gm7b5 -> Ab+ -> Bbm -> C7 -> Fm
          { n: [[4, 3], [3, 3], [2, 1]], d: 1, p: 'Π', c: 'Fm (Armónica)', bar: '3' },
          { n: [2, 5], d: 1, p: 'V' },
          { n: [[3, 3], [2, 1], [1, 1]], d: 1, p: 'Π' },
          { n: [1, 3], d: 1, p: 'V' },
          { n: [[3, 5], [2, 3], [1, 2]], d: 1, p: 'Π', c: 'Gm7(b5)', bar: '4' },
          { n: [1, 6], d: 1, p: 'V' },
          { n: [[3, 6], [2, 5], [1, 5]], d: 1, p: 'Π', c: 'Ab+' },
          { n: [1, 4], d: 1, p: 'V' },
          { n: [[3, 8], [2, 6], [1, 6]], d: 1, p: 'Π', c: 'Bbm', bar: '5' },
          { n: [1, 8], d: 1, p: 'V' },
          { n: [[3, 8], [2, 5], [1, 5]], d: 1, p: 'Π', c: 'C7' },
          { n: [1, 6], d: 1, p: 'V' },
          { n: [[4, 3], [3, 3], [2, 1], [1, 1]], d: 4, p: 'Π', c: 'Fm', bar: '6' },
        ],
      },
    ],
  },

  // ============================================================================
  // VOL. 3 · CAP. 12 (pp. 147–157) — Section II (GRAND FINALE OF THE TRILOGY)
  // ============================================================================
  {
    id: 'sec-mm-v3-ch12',
    volume: 3,
    section: 2,
    chapterNum: 12,
    shortLabel: 'V3 · C12 · Voicings 4 Voces, It’s Late y Tabla Maestra',
    title: 'Voicings Abiertos de 4 Voces, It’s Late (Finale) y Tabla Maestra Escala-Acorde',
    subtitle:
      'Sección II · Digitaciones Menores Adicionales, Dim7/Aug, Preparación de 4 Voces Abiertas (pp. 149–155), Sobre la Improvisación, It’s Late (Duet) y Tabla Maestra (pp. 156–157)',
    pages: 'pp. 147–157',
    intro:
      'Cierre monumental de toda la trilogía "A Modern Method for Guitar" de William G. Leavitt. Reúne las digitaciones menores adicionales en Posición VI (p. 147), las relaciones Acorde-Escala para Disminuidos 7 y Tríadas Aumentadas (p. 148), el sistema completo de Preparación de Voicings Abiertos a 4 Voces añadiendo progresivamente la 5.ª (p. 149), la Fundamental (p. 150), la 3.ª (p. 154) y la 7.ª/6.ª (p. 155) sobre los voicings abiertos de 3 voces, los arpegios de 5 notas Min9b5 y el ensayo filosófico "About Improvisation" (p. 151), la obra final de concierto a dúo "It’s Late" en Fa Mayor (pp. 152–153), y la célebre Tabla Maestra de Relaciones Escala-Acorde (pp. 156–157) que condensa todo el método Berklee en cinco familias de escalas.',
    keyTakeaways: [
      'Dim7 y Tríadas Aumentadas (p. 148): casi todo Dim7 es un Dom7(b9) sin raíz (#I° = VI7b9, II° = III7b9, I° = VII7b9 o disminuida simétrica); las tríadas aumentadas usan Tonos Enteros (o Menor Armónica/R.M.M. una 3.ª menor abajo para I+ y IV+).',
      'Preparación de Voicings Abiertos a 4 Voces (pp. 149–150, 154–155): transforma cualquier voicing abierto de 3 voces en un voicing de 4 voces ("Drop 2" / "Drop 3") añadiendo el grado faltante (5.ª, Fundamental, 3.ª o 7.ª/6.ª) "por dentro" (inside) o "por arriba" (above).',
      'Sobre la Improvisación (p. 151): las relaciones acorde-escala dan la materia prima, pero NO hacen música por sí solas. Equilibra las notas "cálidas" (3 y b7), las "neutras" (1 y 5), las tensiones con "chispa" (sparkle/buzz) y busca siempre las LÍNEAS CROMÁTICAS en las voces internas.',
      'Tabla Maestra Escala-Acorde (pp. 156–157): las 5 escalas que gobiernan toda la armonía tonal y del jazz moderno — Mayor, Menor Armónica, Menor Melódica Real, Tonos Enteros y Disminuida.',
    ],
    theoryNotes: [
      {
        title: 'Sobre la Improvisación — Consejos Finales de William Leavitt (p. 151)',
        page: 'p. 151',
        body: 'El testamento pedagógico del Volumen 3 para convertir la teoría en música expresiva:',
        bullets: [
          'Las notas "cálidas" (warm notes) del acorde son la 3.ª y la 7.ª (definen el carácter armónico); la 1.ª y la 5.ª son "neutras" (bland).',
          'Las tensiones (9, 11, 13) y alteraciones añaden el "brillo" (sparkle) y la "vibración/tensión" (buzz); la variedad es esencial.',
          'Busca las LÍNEAS CROMÁTICAS y diatónicas que emergen en las voces internas al enlazar acordes ("guide-tone lines"): son la base del "comping" y de melodías secundarias memorables.',
          'Estudia las posibilidades de TENSIÓN Y RESOLUCIÓN sobre cada estructura: ahí nacen las ideas melódicas más hermosas.',
        ],
      },
      {
        title: 'Acorde-Escala para Disminuidos 7 y Tríadas Aumentadas (p. 148)',
        page: 'p. 148',
        body: 'Cómo descifrar el nombre real oculto detrás de un acorde disminuido o aumentado:',
        bullets: [
          '#I° casi siempre = VI7(b9) (ocasionalmente I7b9) · II° casi siempre = III7(b9) (ocasionalmente V7b9).',
          'I° es normalmente un Dim7 verdadero, pero suena más musical tratado melódicamente como VII7(b9) (ocasionalmente II7b9).',
          'Tríadas Aumentadas: primariamente Escala de Tonos Enteros desde cualquier nota del acorde (incluyendo 9). En I+ y IV+ también aceptan Menor Armónica o R.M.M. una 3.ª menor abajo.',
        ],
      },
    ],
    chordDiagrams: [
      {
        id: 'mm-v3-chd-c6-add5',
        name: 'C6 (4-Part Open · Add 5th Inside)',
        movable: true,
        frets: [-1, 3, 2, 2, 1, -1],
        fingers: ['X', '3', '2', '1', '1', 'X'],
        rootStrings: [1],
        baseFret: 1,
        positionLabel: 'II',
        derivedFrom: 'p. 149 (3-Part Open + 5th)',
        note: 'C–E–A–C ampliado con la 5.ª (G) o en Pos. III–V: C–G–A–E.',
      },
      {
        id: 'mm-v3-chd-f6-addroot',
        name: 'F6 (4-Part Open · Add Root Inside)',
        movable: true,
        frets: [-1, 8, 7, 7, 6, -1],
        fingers: ['X', '3', '2', '2', '1', 'X'],
        rootStrings: [1],
        baseFret: 6,
        positionLabel: 'VI',
        derivedFrom: 'p. 150 (3-Part Open + Root)',
        note: 'Voicing abierto equilibrado en cuerdas 5–4–3–2 (Drop 2).',
      },
      {
        id: 'mm-v3-chd-g6-add3',
        name: 'G6 (4-Part Open · Add 3rd Inside)',
        movable: true,
        frets: [3, -1, 2, 4, 3, -1],
        fingers: ['2', 'X', '1', '4', '3', 'X'],
        rootStrings: [0],
        baseFret: 2,
        positionLabel: 'II',
        derivedFrom: 'p. 154 (Add 3rd Inside)',
        note: 'Sonoridad Drop 3 (G–E–B–D): claridad máxima en registro medio-grave.',
      },
      {
        id: 'mm-v3-chd-f7-11',
        name: 'F7(#11) — Acorde Final de It’s Late',
        movable: true,
        frets: [1, -1, 1, 2, 0, 0],
        fingers: ['1', 'X', '1', '3', '0', '0'],
        rootStrings: [0],
        baseFret: 1,
        positionLabel: 'I',
        derivedFrom: 'p. 153 (It’s Late Finale)',
        note: 'Voicing final de p. 153 con #11 (B♮) y 7.ª mayor/13 resonando en cuerdas agudas.',
      },
    ],
    substitutionChartTitle: 'Tabla Maestra de Relaciones Escala-Acorde — Síntesis Completa de Berklee (pp. 156–157)',
    substitutionChartHeaders: ['Familia de Escala', 'Acordes / Funciones Aplicables', 'Grado de Inicio', 'Regla y Notas de William Leavitt (pp. 156–157)'],
    substitutionChart: [
      {
        category: '1. Escalas Mayores (1–3)',
        symbols: ['Diatónicos en Mayor', 'Mayores raíz diatónica (exc. IV)', 'IV y Mayores raíz no diatónica'],
        substitute: '1 (Tónica) o 5 (Lidio)',
        rule: '1) Todas las estructuras diatónicas. 2) Mayores no diatónicos con raíz de escala (excepto IV) → Mayor desde el nombre. 3) IV y Mayores con raíz fuera de escala (y +11) → Mayor desde la 5.ª del acorde.',
      },
      {
        category: '2. Escalas Mayores (4–6)',
        symbols: ['Min7 no diatónicos (exc. VIIm7)', 'I7, II7 y 13th raíz de escala', 'III7, VI7b9, VII7 (2.ª opción)'],
        substitute: 'b7 / I.T. / 3.ª M abajo',
        rule: '4) Min7 no diatónicos como IIm7 → Mayor desde b7 (VIIm7 = IIIm7 de V). 5) I7, II7 y 13th (exc. IV7) → Mayor desde I.T. 6) III7/VI7b9/VII7 (2.ª opción) → Mayor una 3.ª M abajo (= Menor Natural desde I.T.).',
      },
      {
        category: '3. Menor Armónica (1–5)',
        symbols: ['Diatónicos en Menor', 'III7, VII7, VI7b9 (en Mayor)', 'Io / #Io / IIo', 'Dom7(alt9, b13)', 'I+ (2.ª opción)'],
        substitute: 'Desde I.T. (o 3.ªm abajo)',
        rule: '1) Diatónicos en tonalidad menor. 2) III7, VII7, VI7b9 → desde I.T. 3) Io = VII7, #Io = VI7b9, IIo = III7. 4) Dom7 con alt 9 y b13 (o #5) → desde I.T. 5) I+ → desde 3.ª menor debajo.',
      },
      {
        category: '4. Menor Melódica Real (1–4)',
        symbols: ['IVm6 y Im6', 'IIm7b5 (en Mayor)', 'IV7 y Dom7 raíz no diatónica', 'Dom9(+11, 13) / I7+11 / II7+11 / V7+11'],
        substitute: 'Raíz o 5.ª del acorde',
        rule: '1) IVm6 y Im6 → desde el nombre del acorde. 2) IIm7b5 en Mayor → tratar como IVm6 (desde b3). 3) IV7 y Dom7 con raíz no diatónica → desde la 5.ª del acorde (Lidia b7). 4) Dom9(+11/13) y Dom7(+11/b5) → desde la 5.ª.',
      },
      {
        category: '5. Menor Melódica Real (5–9)',
        symbols: ['Dom9(b13 / #5)', 'Dom7 totalmente alterados (alt 5 y 9)', 'I7b9, II7b9, V7b9, Dom13b9', 'I+ / IV+ (2.ª opción)'],
        substitute: 'I.T. / b9 / b7',
        rule: '5) Dom9(b13) → desde I.T. 6) Dom7 completamente alterados (alt 9 y 5, incl. III7alt5 y VII7alt5) → desde b9 del acorde (Alterada). 7) I7b9/II7b9/V7b9/13b9 → desde b7 (cuidado: no contiene 3.ª). 9) I+/IV+ → desde 3.ªm abajo.',
      },
      {
        category: '6. Tonos Enteros (1)',
        symbols: ['Maj(#5)', 'Dom7(#5 / alt 5) con 9.ª natural'],
        substitute: 'Cualquier nota del acorde',
        rule: 'La 9.ª debe estar SIN alterar. Especialmente indispensable para dominantes aumentados con raíces no diatónicas.',
      },
      {
        category: '7. Escala Disminuida (1–4)',
        symbols: ['Io / #Io / IIo', 'IV7b9 y Dom7b9 raíz no diatónica', 'Todos los +11b9 (o alt 9)'],
        substitute: 'Notas del acorde (3, 5, b7, b9)',
        rule: '1–2) Dim7 desde cualquier nota del acorde (teóricamente perfecto en Io). 3–4) IV7b9, Dom7b9 con raíz no diatónica y todos los Dom7(+11, alt 9) → Escala Disminuida desde 3, 5, b7 o b9 del acorde.',
      },
    ],
    figures: [
      {
        id: 'mm-v3-f26',
        fig: 'Vol. 3 · pp. 149–150, 154–155',
        title: 'Preparación de Voicings Abiertos a 4 Voces — Progresión Diatónica en Do Mayor (Drop 2/3)',
        page: 'pp. 149–150, 154–155',
        tracks: 'Vol. 3 · Sec. II · 4-Part Open Voicings Progression',
        bpm: 72,
        subdivision: 'Blancas (4/4) · Enlace de 4 voces abiertas (añadiendo 5.ª, Raíz, 3.ª y 7.ª)',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'C6 – Cmaj7 – Dm7 – Em7 – F6 – Fmaj7 – G7 – C7 – Dm7 – Em7(b5) – F6 – Gm7 – Cmaj7',
        pickPattern: 'Sonoridad pianística rica · Escucha el movimiento melódico interno de la 4.ª voz añadida',
        description:
          'Síntesis práctica de las páginas 149, 150, 154 y 155: la progresión modelo de Leavitt (C6 – Cmaj7 – Dm7 – Em7 – F6 – G7 – C7 – Dm7 – Em7b5 – F6 – Gm7) armonizada en voicings abiertos de 4 voces (Drop 2 / Drop 3) a lo largo del diapasón.',
        tab: [
          { n: [[4, 3], [3, 5], [2, 2], [1, 5]], d: 2, p: 'Π', c: 'C6 (Add 5th)', bar: '1' },
          { n: [[4, 3], [3, 5], [2, 4], [1, 5]], d: 2, p: 'Π', c: 'Cmaj7' },
          { n: [[4, 5], [3, 7], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7', bar: '2' },
          { n: [[4, 7], [3, 9], [2, 7], [1, 8]], d: 2, p: 'Π', c: 'Em7' },
          { n: [[4, 8], [3, 10], [2, 7], [1, 10]], d: 2, p: 'Π', c: 'F6', bar: '3' },
          { n: [[4, 8], [3, 10], [2, 9], [1, 10]], d: 2, p: 'Π', c: 'Fmaj7' },
          { n: [[4, 10], [3, 12], [2, 10], [1, 12]], d: 2, p: 'Π', c: 'G7', bar: '4' },
          { n: [[4, 3], [3, 5], [2, 3], [1, 5]], d: 2, p: 'Π', c: 'C7' },
          { n: [[4, 5], [3, 7], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7', bar: '5' },
          { n: [[4, 7], [3, 8], [2, 7], [1, 8]], d: 2, p: 'Π', c: 'Em7(b5)' },
          { n: [[4, 8], [3, 7], [2, 7], [1, 6]], d: 2, p: 'Π', c: 'F6 (Add Root)', bar: '6' },
          { n: [[4, 10], [3, 8], [2, 10], [1, 8]], d: 2, p: 'Π', c: 'Gm7' },
          { n: [[5, 8], [3, 9], [2, 9], [1, 8]], d: 4, p: 'Π', c: 'Cmaj7 (Drop 3)', bar: '7' },
        ],
      },
      {
        id: 'mm-v3-f27',
        fig: 'Vol. 3 · pp. 152–153',
        title: 'It’s Late (Duet · Slow 4 en Fa Mayor) — Pieza Final de Concierto de la Trilogía',
        page: 'pp. 152–153',
        tracks: 'Vol. 3 · Sec. II · It’s Late (Grand Finale Duet)',
        bpm: 72,
        subdivision: 'Negras, corcheas y contratiempos jazz (4/4 · Slow 4)',
        origKeyPc: 5,
        scaleId: 'major',
        chordProg: 'Fmaj7 – Eb9 – Dm7 – G7 G7sus4 – C9sus4 – Db7 – C7 – C9 C7(b9) || Am7 Ab7 – Gm7 – Bbm/C Gb7(#11) – F7(#11)',
        pickPattern: 'Voicings de jazz moderno a 4 voces + conducción cromática de bajo y cierre #11',
        description:
          'Síntesis fiel de "It’s Late" (pp. 152–153), el broche de oro de toda la serie Modern Method for Guitar: abre con la cadencia Fmaj7 – Eb9 – Dm7 – G7sus4 – C9sus4 – Db7 – C7 y culmina con el inolvidable final cromático Am7 – Ab7 – Gm7 – Bbm/C – Gb7(#11) – F7(#11).',
        tab: [
          // Section A opening (p.152)
          { n: [[5, 1], [3, 2], [2, 2], [1, 1]], d: 2, p: 'Π', c: 'Fmaj7', bar: '1' },
          { n: [[4, 6], [3, 5], [2, 6], [1, 6]], d: 2, p: 'Π', c: 'Eb9' },
          { n: [[4, 5], [3, 3], [2, 5], [1, 6]], d: 2, p: 'Π', c: 'Dm7', bar: '2' },
          { n: [[5, 3], [3, 3], [2, 4], [1, 3]], d: 1, p: 'Π', c: 'G7' },
          { n: [[5, 3], [3, 3], [2, 5], [1, 3]], d: 1, p: 'Π', c: 'G7sus4' },
          { n: [[4, 3], [3, 3], [2, 3], [1, 3]], d: 2, p: 'Π', c: 'C9sus4', bar: '3' },
          { n: [[4, 4], [3, 3], [2, 4], [1, 2]], d: 2, p: 'Π', c: 'Db7' },
          { n: [[4, 3], [3, 2], [2, 3], [1, 3]], d: 2, p: 'Π', c: 'C9', bar: '4' },
          { n: [[4, 3], [3, 2], [2, 3], [1, 2]], d: 2, p: 'Π', c: 'C7(b9)' },
          // Grand Coda (p.153 bottom system): Am7 -> Ab7 | Gm7 | Bbm/C -> Gb7(#11) | F7(#11)
          { n: [[4, 0], [3, 5], [2, 5], [1, 5]], d: 2, p: 'Π', c: 'Am7', bar: '5' },
          { n: [[5, 4], [3, 4], [2, 5], [1, 4]], d: 2, p: 'Π', c: 'Ab7' },
          { n: [[5, 3], [3, 3], [2, 3], [1, 3]], d: 2, p: 'Π', c: 'Gm7', bar: '6' },
          { n: [[4, 3], [3, 3], [2, 3], [1, 2]], d: 2, p: 'Π', c: 'Bbm/C' },
          { n: [[5, 2], [3, 2], [2, 3], [1, 1]], d: 2, p: 'Π', c: 'Gb7(#11)', bar: '7' },
          { n: [[5, 1], [3, 1], [2, 2], [1, 0], [0, 0]], d: 4, p: 'Π', c: 'F7(#11) fine', bar: '8' },
        ],
      },
    ],
  },
];
