import { mkTab } from './joeStumpTypes';
import {
  ChordScaleSyllabusRow,
  GlossaryEntry,
  TheoryUnit,
} from './theoryEducationTypes';

export const CHORD_SCALE_SYLLABUS: ChordScaleSyllabusRow[] = [
  // Mayores (Latarski pp. 152–153)
  { group: 'Mayores', chords: 'Tríada mayor · maj6 · maj6/9 · maj7 · maj6/7 · maj9 · add9 · sus2', functionLabel: '(I)', scales: 'Jónica (Mayor) · Pentatónica Mayor', comments: 'En posición IV usa Lidia (muchos músicos de jazz también usan Lidia en I). El acorde sus2 no es mayor ni menor y puede sustituir a cualquiera.' },
  { group: 'Mayores', chords: 'maj7 · maj9 · maj6/9 (como grado IV)', functionLabel: '(IV)', scales: 'Lidia (1–2–3–#4–5–6–7)', comments: 'Evita la 4.ª justa ("avoid note") sobre acordes mayores de subdominante.' },
  { group: 'Mayores', chords: 'maj7b5 · maj9b5 · maj7#11 · maj9#11 · maj13#11', functionLabel: '(I) o (IV)', scales: 'Lidia', comments: 'La #11 coincide exactamente con la #4 característica del modo Lidio.' },
  { group: 'Mayores', chords: 'maj7#5', functionLabel: '(I) o (bIII)', scales: 'Lidia Aumentada (3.º modo Menor Melódica)', comments: 'Aporta 3, #4, #5 y 7; color moderno de jazz y fusión.' },
  // Menores
  { group: 'Menores', chords: 'Tríada menor · m7 · m9 · m11', functionLabel: '(i)', scales: 'Eólica · Menor Armónica · Pentatónica Menor · Blues', comments: 'Como tónica menor funcionan Eólica, Menor Armónica, Jazz Minor, Pentatónica Menor o Blues.' },
  { group: 'Menores', chords: 'm7 · m9 · m11', functionLabel: '(ii) o (iv)', scales: 'Dórica · Pentatónica Menor · Blues · Jazz Minor', comments: 'La 6.ª mayor del Dórico evita el choque de b6 sobre la función subdominante menor.' },
  { group: 'Menores', chords: 'm7 · tríada menor', functionLabel: '(iii) o (vi)', scales: 'Eólica (vi) o Frigia (iii)', comments: 'Conserva las notas diatónicas de la tonalidad mayor madre.' },
  { group: 'Menores', chords: 'm6 · m6/9 · m13', functionLabel: '(i), (ii) o (iv)', scales: 'Dórica · Pentatónica Menor · Jazz Minor · Blues', comments: 'La 6.ª mayor del acorde fija inmediatamente el color dórico o jazz minor sin importar si es i o ii.' },
  { group: 'Menores', chords: 'm7b5 (semidisminuido)', functionLabel: '(ii) o (vii)', scales: 'Locria · Locria #2 · Disminuida T–S', comments: 'Locria #2 (6.º modo menor melódica) suaviza la b2 sobre ii7b5 en cadencias ii–V–i.' },
  { group: 'Menores', chords: 'm(maj7) / m#7', functionLabel: 'Cualquiera', scales: 'Jazz Minor (Menor Melódica) · Menor Armónica', comments: 'Únicas escalas menores que combinan b3 y 7.ª mayor.' },
  // Dominantes
  { group: 'Dominantes', chords: '7 · 9 · 13', functionLabel: 'Cualquiera (V7)', scales: 'Mixolidia · Blues · Bebop Dominante', comments: 'Mixolidia para dominantes diatónicos; Blues para inflexión rock/blues.' },
  { group: 'Dominantes', chords: '7#5 · Aumentado 7 (+7)', functionLabel: 'Cualquiera', scales: 'Tonos Enteros · Mixolidia b6', comments: 'Ambas escalas contienen 1–3–#5–b7.' },
  { group: 'Dominantes', chords: '7b5 · 9b5 · 7#11 · 9#11', functionLabel: 'Cualquiera', scales: 'Lidia Dominante (Lidia b7) · Tonos Enteros · Blues', comments: 'Lidia Dominante (4.º modo Menor Melódica) es ideal para dominantes no resolutivos y sustituciones de tritono.' },
  { group: 'Dominantes', chords: '7b9 · 13b9', functionLabel: 'Cualquiera', scales: 'Dominante Disminuida (S–T) · Frigio Dominante · Alterada', comments: 'Frigio Dominante (5.º modo menor armónica) es el estándar sobre V7 → i menor; S–T aporta 13 natural + b9/#9.' },
  { group: 'Dominantes', chords: '7#9 · 13#9', functionLabel: 'Cualquiera', scales: 'Dominante Disminuida (S–T) · Blues · Dórica · Alterada', comments: 'En contexto blues/rock, Pentatónica Menor/Blues o Dórica sobre 7#9; en jazz, Alterada o S–T.' },
  { group: 'Dominantes', chords: '7(b5b9) · 7(b5#9) · 7(#5b9) · 7(#5#9)', functionLabel: 'Cualquiera', scales: 'Escala Alterada (Super Locria) · (S–T para b5b9)', comments: 'La Escala Alterada (7.º modo Menor Melódica) contiene TODAS las alteraciones posibles: b9, #9, b5/#11 y #5/b13.' },
  // Suspendidos
  { group: 'Suspendidos', chords: 'sus4 · 7sus4 · 9sus4 · 13sus4', functionLabel: 'Cualquiera', scales: 'Mixolidia · Blues · Pentatónica Mayor (desde b7)', comments: 'Sonoridad abierta; evita resolver prematuramente a la 3.ª mayor.' },
  { group: 'Suspendidos', chords: '7sus4(b9)', functionLabel: 'Cualquiera', scales: 'Frigia (susb9)', comments: 'Sonoridad modal frigia española/jazz moderno (ej. Fm/E = E7susb9).' },
  // Disminuidos
  { group: 'Disminuidos', chords: 'Tríada disminuida (°) · Disminuido 7 (°7)', functionLabel: 'Cualquiera', scales: 'Disminuida T–S (Whole/Half)', comments: 'Contiene las 4 notas del acorde disminuido más sus 4 tensiones un tono arriba de cada nota del acorde.' },
];

export const MASTER_GLOSSARY: GlossaryEntry[] = [
  { term: 'Accidental', termEs: 'Alteración accidental', definition: 'Sostenido (#), bemol (b) o becuadro (♮) fuera de la armadura; dura hasta el final del compás.', unitRef: 'U1' },
  { term: 'Altered Chord / Scale', termEs: 'Acorde / Escala Alterada', definition: 'Dominante con 5.ª y/o 9.ª alteradas (b5, #5, b9, #9). La Escala Alterada (Super Locria) incluye todas las alteraciones.', unitRef: 'U5 · U10' },
  { term: 'Arpeggio', termEs: 'Arpegio', definition: 'Ejecución sucesiva (una a una) de las notas de un acorde en orden ascendente o descendente.', unitRef: 'U11' },
  { term: 'Blue Note', termEs: 'Nota Blues (b5)', definition: 'Quinta disminuida (b5 / #4) añadida a la pentatónica menor para crear la escala Blues de 6 notas.', unitRef: 'U8' },
  { term: 'Borrowed Chord / Modal Interchange', termEs: 'Acorde Prestado / Intercambio Modal', definition: 'Acorde tomado temporalmente de una escala paralela (ej. iv, bVI o bVII de C menor usados en C Mayor).', unitRef: 'U7' },
  { term: 'Chord Families (Functional)', termEs: 'Familias Funcionales', definition: 'Tónica (I, iii, vi / i, bIII), Subdominante (IV, ii / iv, ii°) y Dominante (V, vii°).', unitRef: 'U6 · U12' },
  { term: 'Circle of Fifths', termEs: 'Círculo de Quintas', definition: 'Diagrama circular que ordena las 12 tonalidades por quintas ascendentes (sostenidos) y cuartas (bemoles).', unitRef: 'U2' },
  { term: 'Common Tone Substitution', termEs: 'Sustitución por Notas Comunes', definition: 'Reemplazar un acorde por otro que comparte 2 o 3 notas (ej. Cmaj7 → Em7 o Am7).', unitRef: 'U7 · U12' },
  { term: 'Composite Minor Scale', termEs: 'Escala Menor Compuesta', definition: 'Conjunto combinado de los acordes prácticos de las escalas menor natural, armónica y melódica.', unitRef: 'U6' },
  { term: 'Compound Interval', termEs: 'Intervalo Compuesto', definition: 'Intervalo mayor que una octava (9.ª, 10.ª, 11.ª, 13.ª); equivale al intervalo simple + 7.', unitRef: 'U3' },
  { term: 'Consonance / Dissonance', termEs: 'Consonancia / Disonancia', definition: 'Sensación de reposo y estabilidad (unísono, 3.ª, 5.ª, 6.ª, 8.ª) frente a tensión que pide resolución (2.ª, tritono, 7.ª).', unitRef: 'U4' },
  { term: 'Diatonic', termEs: 'Diatónico', definition: 'Perteneciente exclusivamente a las 7 notas de la tonalidad o escala vigente, sin alteraciones externas.', unitRef: 'U2 · U6' },
  { term: 'Differentiating Scale Degree', termEs: 'Nota Característica Modal', definition: 'Grado único que distingue a un modo de su escala mayor o menor de referencia (ej. #4 en Lidio, 6 en Dórico, b2 en Frigio).', unitRef: 'U9' },
  { term: 'Direct Modulation', termEs: 'Modulación Directa', definition: 'Cambio de tonalidad abrupto de una frase o sección a otra sin acorde pivote intermedio.', unitRef: 'U7' },
  { term: 'Double Sharp (x) / Double Flat (bb)', termEs: 'Doble Sostenido / Doble Bemol', definition: 'Alteraciones que suben o bajan una nota dos semitonos para conservar la ortografía diatónica correcta.', unitRef: 'U3' },
  { term: 'Dyad / Double Stop', termEs: 'Díada / Doble Cuerda', definition: 'Dos notas tocadas simultáneamente en guitarra (intervalo armónico).', unitRef: 'U3' },
  { term: 'Enharmonic', termEs: 'Enarmónico', definition: 'Dos nombres diferentes para la misma altura sonora (ej. F# y Gb; D# y Eb).', unitRef: 'U1 · U3' },
  { term: 'Extended Chord', termEs: 'Acorde Extendido', definition: 'Acorde que continúa apilando terceras más allá de la 7.ª: 9.ª (5 notas), 11.ª (6 notas) y 13.ª (7 notas).', unitRef: 'U5' },
  { term: 'Flat-Five / Tritone Substitution', termEs: 'Sustitución de Tritono (bII7)', definition: 'Reemplazar un dominante V7 por otro dominante a distancia de tritono (bII7), pues ambos comparten el mismo tritono guía (3 y b7 invertidos).', unitRef: 'U12' },
  { term: 'Functioning Secondary Dominant', termEs: 'Dominante Secundario Funcional', definition: 'Acorde dominante ajeno a la escala (ej. V7/ii = A7 en C) que resuelve efectivamente una 5.ª justa hacia abajo a su acorde objetivo (Dm7).', unitRef: 'U12' },
  { term: 'Harmonic Rhythm', termEs: 'Ritmo Armónico', definition: 'Velocidad o frecuencia con la que cambian los acordes a lo largo de los compases.', unitRef: 'U7' },
  { term: 'Horizontal vs. Vertical Approach', termEs: 'Enfoque Horizontal vs. Vertical', definition: 'Horizontal: improvisar con una sola escala padre sobre varios acordes. Vertical: cambiar de escala/arpegio siguiendo cada acorde individual.', unitRef: 'U11' },
  { term: 'Intonation', termEs: 'Entonación / Quintaje', definition: 'Precisión de afinación a lo largo de todo el mástil (comprobada igualando armónico y nota pisada en traste 12).', unitRef: 'U1' },
  { term: 'Inversion (Interval & Chord)', termEs: 'Inversión', definition: 'En intervalos: invertir orden de notas (Regla del 9). En acordes: colocar una nota distinta de la fundamental en el bajo (1.ª, 2.ª o 3.ª inv.).', unitRef: 'U3 · U4' },
  { term: 'Leading Tone', termEs: 'Sensible', definition: 'Séptimo grado mayor a un semitono debajo de la tónica (ej. B en C), con fuerte atracción resolutiva hacia la tónica.', unitRef: 'U2 · U12' },
  { term: 'Mode', termEs: 'Modo', definition: 'Escala derivada de empezar y centrar una escala madre en cualquiera de sus grados, reordenando su patrón de tonos y semitonos.', unitRef: 'U9 · U10' },
  { term: 'Ostinato', termEs: 'Ostinato', definition: 'Patrón melódico o rítmico repetido persistentemente que puede generar escalas sintéticas o armonía modal.', unitRef: 'U11' },
  { term: 'Parallel vs. Relative', termEs: 'Paralelas vs. Relativas', definition: 'Relativas comparten notas (C Mayor / A menor). Paralelas comparten tónica (C Mayor / C menor; A pent. menor / A pent. mayor).', unitRef: 'U2 · U8 · U9' },
  { term: 'Pivot Chord Modulation', termEs: 'Modulación por Acorde Pivote', definition: 'Cambio de tonalidad suave usando un acorde diatónico común a la tonalidad vieja y a la nueva.', unitRef: 'U7' },
  { term: 'Polychord', termEs: 'Poliacorde', definition: 'Superposición de dos acordes (generalmente tríadas) escritos con barra horizontal (ej. D sobre E = E11).', unitRef: 'U5' },
  { term: 'Quick-Change Blues', termEs: 'Blues con Cambio Rápido', definition: 'Variante del blues de 12 compases donde el acorde IV7 aparece brevemente en el compás 2 antes de volver a I7 en el compás 3.', unitRef: 'U8' },
  { term: 'Reharmonization', termEs: 'Rearmonización', definition: 'Sustituir o enriquecer los acordes originales de una progresión preservando la melodía principal.', unitRef: 'U12' },
  { term: 'Root Movement', termEs: 'Movimiento de Fundamentales', definition: 'Intervalo entre las raíces de acordes consecutivos: por 5.ªs/4.ªs (máxima fuerza), por 2.ªs (suave) o por 3.ªs (suavidad con notas comunes).', unitRef: 'U7' },
  { term: 'Slash Chord', termEs: 'Acorde con Barra (Slash)', definition: 'Cifrado Acorde/Bajo (ej. G/B para inversión, o Bb/C para expresar C9sus4 de forma compacta).', unitRef: 'U5' },
  { term: 'Superimposition', termEs: 'Superposición', definition: 'Tocar una escala, tríada o arpegio desde otra raíz sobre un acorde dado para generar tensiones superiores (ej. G pent. mayor sobre Cmaj7 = 6 y 9).', unitRef: 'U8 · U12' },
  { term: 'Synthetic Scale', termEs: 'Escala Sintética', definition: 'Escala creada alterando grados de una escala tradicional o empalmando dos mitades de escalas distintas (ej. Mayor Armónica, Enigmática, Napolitana).', unitRef: 'U11' },
  { term: 'Turnaround', termEs: 'Turnaround (Vuelta)', definition: 'Secuencia armónica en los últimos 2 compases (compases 11 y 12 del blues) que prepara el regreso al compás 1.', unitRef: 'U8' },
];

export const THEORY_UNITS_B: TheoryUnit[] = [
  /* =========================================================================
     UNIDAD 7 — CENTROS TONALES, PROGRESIONES, INTERCAMBIO MODAL Y MODULACIÓN
     Fusión: Kolb Cap. 9 (Determining Key Centers, Modal Interchange, Direct & Pivot Modulation + Ear Drill #4)
             + Latarski (Chord Progressions: Tension & Release, Root Movement, Common Tone Substitution,
             Harmonic Rhythm, Borrowed Chords, Changing Chord Quality, Creating Progressions pp. 140–150)
     ========================================================================= */
  {
    id: 'sec-edu-u7',
    unitNum: 7,
    shortLabel: 'U7 · Centros Tonales e Intercambio',
    title: 'Unidad 7 · Centros Tonales, Progresiones, Intercambio Modal y Modulación',
    subtitle: 'Cómo deducir tonalidades, movimiento de fundamentales, ritmo armónico, préstamos modales y modulación',
    topicsSummary: 'Deducción tonal · Tensión/Resolución · Movimiento de raíces · Ritmo armónico · Intercambio Modal · Modulación · Ear Drill #4',
    intro:
      'Entender cómo se conectan los acordes transforma una lista de cifras en música viva. Aquí se integran el método paso a paso para identificar el centro tonal de cualquier progresión, las leyes de movimiento de fundamentales y ritmo armónico, el intercambio modal (acordes prestados) y las técnicas de modulación.',
    keyTakeaways: [
      'Para determinar el centro tonal de una progresión: revisa qué tonalidad contiene todos los acordes; busca pistas únicas (dos acordes mayores a 1 tono = IV y V; un único acorde dominante 7 = V7; primer y último acorde suelen señalar I o i).',
      'Fuerza del Movimiento de Fundamentales: 1) Por 5.ªs descendentes / 4.ªs ascendentes (el más fuerte y direccional, ej. ii–V–I); 2) Por 2.ªs (ej. IV–V, bVI–bVII–I); 3) Por 3.ªs (más suave porque conserva 2 notas comunes, ej. I–vi–IV).',
      'Intercambio Modal (Acordes Prestados): en tonalidad mayor se toman prestados acordes de la paralela menor (iv, bVI, bVII, bIII, ii7b5), como C – F – Fm – C o A – D – C – G – A.',
      'Modulación: puede ser Directa (cambio inmediato sin transición) o por Acorde Pivote (un acorde diatónico que pertenece a la tonalidad original y a la nueva, puenteando el cambio suavemente).',
    ],
    concepts: [
      {
        id: 'u7-progressions',
        title: '7.1 Tensión y Resolución, Movimiento de Raíces y Ritmo Armónico',
        body: [
          'Toda progresión efectiva equilibra Tensión (acordes dominantes y disonantes que buscan destino) y Resolución (descanso en la tónica). El Ritmo Armónico (la frecuencia con la que cambian los acordes — cada 2 compases, cada compás, cada 2 pulsos) controla el impulso rítmico tanto como la batería.',
          'Al crear progresiones propias, puedes variar el color mediante: Sustitución por Notas Comunes (cambiar I por vi o iii, que comparten 2 notas con la tríada), Cambio de Calidad del Acorde (transformar un acorde menor diatónico en mayor o dominante: ej. ii → II7, IV → iv, vi → VI7) y Acordes Prestados de la escala paralela.',
        ],
      },
      {
        id: 'u7-modal-interchange-analysis',
        title: '7.2 Análisis Guiado de 6 Progresiones con Intercambio Modal (Cap. 9)',
        body: [
          'Estudia estos seis ejemplos reales de intercambio modal: compara cada acorde con la tonalidad principal para detectar exactamente qué acorde(s) vienen prestados de la escala paralela.',
        ],
        table: {
          headers: ['Progresión', 'Tonalidad', 'Análisis Romano', 'Acorde(s) de Intercambio Modal'],
          rows: [
            ['Amaj7 – Dmaj7 – G – Amaj7', 'A Mayor', 'Imaj7 – IVmaj7 – bVII – Imaj7', 'G (bVII prestado de A menor)'],
            ['E – C – D – E', 'E Mayor', 'I – bVI – bVII – I', 'C (bVI) y D (bVII) prestados de E menor'],
            ['F – Gm – Bb – F – Gm – Bbm – F', 'F Mayor', 'I – ii – IV – I – ii – iv – I', 'Bbm (iv prestado de F menor)'],
            ['A – D – C – G – A', 'A Mayor', 'I – IV – bIII – bVII – I', 'C (bIII) y G (bVII) prestados de A menor'],
            ['Gm7 – Cm7 – Ebmaj7 – Dm7 – Gm – C – Gm', 'G menor', 'i7 – iv7 – bVImaj7 – v7 – i – IV – i', 'C (IV prestado de G Mayor / G Dórico)'],
            ['Em7 – Bm7 – Amaj7 – Em7', 'E menor', 'i7 – v7 – IVmaj7 – i7', 'Amaj7 (IVmaj7 prestado de E Mayor)'],
          ],
          transposeCols: [0],
        },
      },
    ],
    figures: [
      {
        id: 'edu-u7-modal-interchange',
        fig: 'Ej. 7.1',
        title: 'Progresión con Intercambio Modal: I – IV – iv – bVII – I',
        page: 'Unidad 7 · Intercambio Modal',
        tracks: 'Audio interactivo',
        bpm: 88,
        subdivision: 'Blancas · 4/4',
        origKeyPc: 0,
        scaleId: 'major',
        chordProg: 'C – F – Fm – Bb – C',
        description:
          'Escucha el contraste cinematográfico de pasar del IV mayor diatónico (F) al iv menor prestado (Fm) y al bVII prestado (Bb) antes de resolver en la tónica mayor (C).',
        tab: mkTab(2, [
          { n: [[4, 3], [3, 2], [2, 0], [1, 1]], p: 'Π', c: 'C (I)', bar: '1' },
          { n: [[5, 1], [4, 3], [3, 3], [2, 2]], p: 'Π', c: 'F (IV)' },
          { n: [[5, 1], [4, 3], [3, 3], [2, 1]], p: 'Π', c: 'Fm (iv*)', bar: '2' },
          { n: [[4, 1], [3, 3], [2, 3], [1, 3]], p: 'Π', c: 'Bb (bVII*)' },
          { n: [[4, 3], [3, 2], [2, 0], [1, 1]], d: 4, p: 'Π', c: 'C (I)', bar: '3' },
        ]),
      },
    ],
    earDrills: [
      {
        id: 'ear-drill-4',
        drillNumber: 4,
        title: 'Ear Training Drill #4 · Centros Tonales (Mayor/Menor) e Intercambio Modal',
        trackRef: 'Track 34 (Audio interactivo real)',
        instructions:
          'Primero suena la nota tónica de referencia y luego la progresión completa. Sección A: identifica si la progresión es Mayor o Menor (8 ejercicios). Sección B: detecta si la progresión Mayor incluye o no un acorde de Intercambio Modal (5 ejercicios).',
        items: [
          // Sec A (8 items exact from p. 100: Maj, Min, Min, Maj, Maj, Maj, Min, Min)
          { num: 1, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 0, answerLabel: 'Mayor (I–vi–IV–V)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[9,12,16],[5,9,12],[7,11,14]] } },
          { num: 2, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 1, answerLabel: 'Menor (i–bVI–bVII–i)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,3,7],[8,12,15],[10,14,17],[0,3,7]] } },
          { num: 3, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 1, answerLabel: 'Menor (i7–iv7–v7–i7)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,3,7,10],[5,8,12,15],[7,10,14,17],[0,3,7,10]] } },
          { num: 4, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 0, answerLabel: 'Mayor (Imaj7–ii7–V7–Imaj7)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7,11],[2,5,9,12],[7,11,14,17],[0,4,7,11]] } },
          { num: 5, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 0, answerLabel: 'Mayor (I–IV–ii–V)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[5,9,12],[2,5,9],[7,11,14]] } },
          { num: 6, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 0, answerLabel: 'Mayor (Imaj7–iii7–IVmaj7–V7)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7,11],[4,7,11,14],[5,9,12,16],[7,11,14,17]] } },
          { num: 7, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 1, answerLabel: 'Menor (i–bIII–bVII–iv)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,3,7],[3,7,10],[10,14,17],[5,8,12]] } },
          { num: 8, section: 'Sección A · Progresión Mayor o Menor', options: ['Mayor', 'Menor'], correctIdx: 1, answerLabel: 'Menor (i7–bVImaj7–ii7b5–V7)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,3,7,10],[8,12,15,19],[2,5,8,12],[7,11,14,17]] } },
          // Sec B (5 items exact from p. 100: Yes, No, Yes, Yes, No)
          { num: 9, section: 'Sección B · ¿Contiene Intercambio Modal?', options: ['Sí (Intercambio Modal)', 'No (100% Diatónica)'], correctIdx: 0, answerLabel: 'Sí (incluye bVII prestado)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[5,9,12],[10,14,17],[0,4,7]] } },
          { num: 10, section: 'Sección B · ¿Contiene Intercambio Modal?', options: ['Sí (Intercambio Modal)', 'No (100% Diatónica)'], correctIdx: 1, answerLabel: 'No (I–vi–ii–V diatónica)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[9,12,16],[2,5,9],[7,11,14]] } },
          { num: 11, section: 'Sección B · ¿Contiene Intercambio Modal?', options: ['Sí (Intercambio Modal)', 'No (100% Diatónica)'], correctIdx: 0, answerLabel: 'Sí (incluye iv menor prestado)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[5,9,12],[5,8,12],[0,4,7]] } },
          { num: 12, section: 'Sección B · ¿Contiene Intercambio Modal?', options: ['Sí (Intercambio Modal)', 'No (100% Diatónica)'], correctIdx: 0, answerLabel: 'Sí (incluye bVI–bVII prestados)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[8,12,15],[10,14,17],[0,4,7]] } },
          { num: 13, section: 'Sección B · ¿Contiene Intercambio Modal?', options: ['Sí (Intercambio Modal)', 'No (100% Diatónica)'], correctIdx: 1, answerLabel: 'No (I–iii–IV–V diatónica)', audio: { kind: 'progression', playTonicFirst: true, chords: [[0,4,7],[4,7,11],[5,9,12],[7,11,14]] } },
        ],
      },
    ],
  },

  /* =========================================================================
     UNIDAD 8 — ARMONÍA BLUES, ESCALAS PENTATÓNICAS Y SUPERPOSICIÓN
     Fusión: Kolb Cap. 10 (12/8/16-Bar Blues, Quick-Change, Turnaround, Minor Blues, Pentatónicas,
             Parallel Pentatonics + Quiz #10 + Ear Drill #5) + Latarski (The Blues Scale pp. 90–93,
             Pentatonic Scales & Superimposition pp. 106–109)
     ========================================================================= */
  {
    id: 'sec-edu-u8',
    unitNum: 8,
    shortLabel: 'U8 · Blues, Pentatónicas y Oído #5',
    title: 'Unidad 8 · Armonía Blues, Escalas Pentatónicas, Paralelas y Superposición',
    subtitle: 'Estructuras de 12, 8 y 16 compases, escala Blues, pentatónicas paralelas y tabla de superposición pentatónica',
    topicsSummary: '12/8/16-Bar Blues · Quick-Change · Turnaround · Pentatónica Mayor/Menor · Escala Blues · Paralela Híbrida · Superposición · Quiz #10 · Ear Drill #5',
    intro:
      'El blues desafía la armonía diatónica clásica haciendo que I, IV y V sean todos acordes dominantes séptima (I7–IV7–V7). A su alrededor orbitan las escalas pentatónicas mayor y menor, la escala Blues con su "blue note" (b5), la combinación de pentatónicas paralelas y la técnica avanzada de superposición pentatónica.',
    keyTakeaways: [
      'Blues estándar de 12 compases: | I7 | I7 (o IV7 Quick-Change) | I7 | I7 | IV7 | IV7 | I7 | I7 | V7 | IV7 | I7 | V7 (Turnaround compases 11–12) |.',
      'La Pentatónica Menor (1–b3–4–5–b7) y Mayor (1–2–3–5–6) tienen 5 notas y CERO semitonos. La Escala Blues (1–b3–4–b5–5–b7) tiene 6 notas; su b5 actúa como b9 alterada sobre el acorde IV7.',
      'Pentatónicas Paralelas combinadas (ej. A pent. menor + A pent. mayor = 1–2–b3–3–4–5–6–b7): escala híbrida de 8 notas que mezcla 3.ª menor y 3.ª mayor sobre el I7.',
      'Superposición Pentatónica (Latarski p. 107): tocar una pentatónica mayor desde otro grado distinto de la raíz del acorde inyecta tensiones limpias (ej. Cmaj7 + G pent. mayor = añade 6.ª y 9.ª → Cmaj6/9).',
    ],
    scales: [
      {
        id: 'u8-min-pent',
        name: 'Pentatónica Menor',
        category: 'pentatonic_blues',
        isScale: true,
        tones: [[0, '1'], [3, 'b3'], [5, '4'], [7, '5'], [10, 'b7']],
        targetChords: 'm7 · m9 · I7 (Blues) · Rock riffs',
        notes: '5 notas, 0 semitonos. Relativa de la Pentatónica Mayor situada una 3.ª menor arriba.',
      },
      {
        id: 'u8-blues',
        name: 'Escala Blues (Menor + b5)',
        category: 'pentatonic_blues',
        isScale: true,
        tones: [[0, '1'], [3, 'b3'], [5, '4'], [6, 'b5'], [7, '5'], [10, 'b7']],
        targetChords: 'I7 · IV7 · V7 · m7',
        notes: '6 notas. La b5 ("blue note") genera una tensión b9 punzante sobre el acorde IV7.',
      },
      {
        id: 'u8-maj-pent',
        name: 'Pentatónica Mayor',
        category: 'pentatonic_blues',
        isScale: true,
        tones: [[0, '1'], [2, '2'], [4, '3'], [7, '5'], [9, '6']],
        targetChords: 'Tríada Mayor · sus2 · 6 · 6/9 · add9 · maj7 · maj9 · I7 (Country/Blues)',
        notes: 'Sobre I7 aporta 1–9–3–5–6; sobre IV7 aporta 5–6–maj7–9–3 (ojo al roce de maj7); sobre V7 aporta 4–5–6–1–9.',
      },
      {
        id: 'u8-parallel-hybrid',
        name: 'Pentatónica Paralela Mayor/Menor Combinada (8 Notas)',
        category: 'pentatonic_blues',
        isScale: true,
        tones: [[0, '1'], [2, '2'], [3, 'b3'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [10, 'b7']],
        targetChords: 'I7 en Blues, Blues-Rock, Soul y Jazz Blues',
        notes: 'Fusiona ambas pentatónicas paralelas (1 y 5 coinciden), permitiendo deslizar b3 → 3 con total naturalidad.',
      },
    ],
    concepts: [
      {
        id: 'u8-blues-forms',
        title: '8.1 Formas del Blues: 12 Compases, Quick-Change, 8 Compases, 16 Compases y Blues Menor',
        body: [
          'Además del Blues estándar de 12 compases (con o sin Quick-Change al IV7 en el compás 2 y Turnaround en los compases 11–12), el repertorio utiliza el Blues de 8 compases (I–V–IV–IV–I–V–I–V), el Blues de 16 compases (extiende la sección I7 y/o V7–IV7) y el Blues Menor (i7 – iv7 – i7 – bVI7 – V7alt – i7).',
        ],
      },
      {
        id: 'u8-superimposition',
        title: '8.2 Superposición de la Pentatónica Mayor (Tabla Completa, p. 107)',
        body: [
          'Superponer significa tocar una escala, acorde o arpegio cuya tónica es diferente a la raíz del acorde base. Ejemplo matemático: Cmaj7 (C–E–G–B) + G Pentatónica Mayor (G–A–B–D–E) = C–E–G–A–B–D, añadiendo limpiamente la 6.ª (A) y la 9.ª (D) al sonido del acorde.',
        ],
        table: {
          headers: ['Tipo de Acorde', 'Raíz de la Pentatónica Mayor superpuesta', 'Notas nuevas / color añadido'],
          rows: [
            ['Tríada Mayor', 'Sobre la fundamental (1)', 'Solo notas del acorde + 2 y 6'],
            ['Maj9 / Maj7', 'Sobre la 5.ª del acorde (ej. G sobre Cmaj7)', 'Añade 6.ª y 9.ª (sonoridad Maj6/9)'],
            ['Maj13', 'Sobre la 9.ª del acorde (ej. D sobre Cmaj13)', 'Añade #11 (Lidio) y notas del acorde'],
            ['m7', 'Sobre la b3 del acorde (ej. Eb sobre Cm7)', 'Añade 11.ª (equivalente a C pent. menor)'],
            ['m9', 'Sobre la b7 del acorde (ej. Bb sobre Cm9)', 'Añade 11.ª y 9.ª (sonoridad Dórica)'],
            ['m13', 'Sobre la 4.ª del acorde (ej. F sobre Cm13)', 'Solo notas del acorde (9, 11, 13)'],
            ['Dom7', 'Sobre la fundamental (1)', 'Añade 9.ª y 13.ª'],
            ['7sus4', 'Sobre la 4.ª o la b7 del acorde', 'En 4.ª añade 9.ª y 13.ª; en b7 añade 9.ª y 11.ª'],
            ['Dom 7#9', 'Sobre la #9 (b3) del acorde (ej. Eb sobre C7#9)', 'Añade 11.ª y #9'],
            ['Dom 7(#5#9 / alt)', 'A un tritono de la raíz (ej. F# sobre C7alt)', 'Añade b9, #11 y b13 (color alterado puro)'],
          ],
        },
      },
    ],
    figures: [
      {
        id: 'edu-u8-blues-hybrid-lick',
        fig: 'Ej. 8.1',
        title: 'Frase Blues Híbrida (Pentatónica Paralela Mayor/Menor + Blue Note)',
        page: 'Unidad 8 · Blues y Pentatónicas',
        tracks: 'Audio interactivo',
        bpm: 96,
        subdivision: 'Corcheas (Swing) · 4/4',
        origKeyPc: 9,
        scaleId: 'blues_hybrid',
        chordProg: 'A7 – D7 – A7',
        description:
          'Combina la b3 deslizándose hacia la 3.ª mayor con la 6.ª mayor de la pentatónica mayor y la b5 de la escala Blues sobre un giro I7–IV7.',
        tab: mkTab(0.5, [
          [4, 5, '/', 'Π', 'A7', '1'],
          [4, 7, '', 'V'],
          [3, 5, '', 'Π'],
          [3, 6, 'H', 'V'],
          [2, 5, '', 'Π'],
          [2, 7, '', 'V'],
          [2, 8, '/', 'Π'],
          [2, 7, '', 'V'],
          [3, 7, '', 'Π', 'D7', '2'],
          [3, 5, 'P', 'V'],
          [4, 7, '', 'Π'],
          [4, 5, '', 'V'],
          [5, 5, '', 'Π', 'A7'],
          [5, 8, '', 'V'],
          [4, 7, '', 'Π'],
          [3, 7, '', 'V'],
        ]),
      },
    ],
    quizzes: [
      {
        id: 'quiz-10',
        quizNumber: 10,
        title: 'Quiz #10 · Armonía Blues y Escalas Pentatónicas',
        subtitle: 'Las 11 preguntas exactas del Capítulo 10',
        questions: [
          { num: 1, prompt: '¿Cuál es el acorde de "quick-change" (cambio rápido) en un blues de 12 compases?', options: ['El acorde V', 'El acorde IV', 'El acorde ii', 'El acorde bVII'], correctIdx: 1, explanation: 'El acorde IV (IV7) se adelanta en el compás 2.' },
          { num: 2, prompt: '¿En qué compás ocurre el "quick-change"?', options: ['En el compás 1', 'En el compás 2', 'En el compás 5', 'En el compás 9'], correctIdx: 1, explanation: 'Ocurre en el compás 2, regresando al I7 en los compases 3 y 4.' },
          { num: 3, prompt: '¿En qué compases se ubica el "turnaround" en un blues de 12 compases?', options: ['Compases 1 y 2', 'Compases 5 y 6', 'Compases 9 y 10', 'Compases 11 y 12'], correctIdx: 3, explanation: 'Los compases 11 y 12 forman el turnaround que devuelve la progresión al compás 1.' },
          { num: 4, prompt: '¿Cuántas notas tiene la escala pentatónica menor?', options: ['4', '5', '6', '7'], correctIdx: 1, explanation: 'Cinco (penta = 5): 1 – b3 – 4 – 5 – b7.' },
          { num: 5, prompt: '¿Cuántos intervalos de semitono contiene la escala pentatónica?', options: ['Ninguno (0)', '1', '2', '3'], correctIdx: 0, explanation: 'Ninguno: sus distancias son solo tonos enteros (T) y terceras menores (T+S).' },
          { num: 6, prompt: '¿Cuántas notas tiene la escala Blues?', options: ['5', '6', '7', '8'], correctIdx: 1, explanation: 'Seis notas: 1 – b3 – 4 – b5 – 5 – b7.' },
          { num: 7, prompt: 'La b5 de la escala Blues crea una alteración b9 sobre ¿qué acorde: I, IV o V?', options: ['El acorde I', 'El acorde IV', 'El acorde V', 'Ninguno'], correctIdx: 1, explanation: 'En A blues, la b5 es Eb; sobre el acorde IV (D7), Eb es exactamente la b9.' },
          { num: 8, prompt: '¿Cuál es la fórmula de la escala pentatónica mayor?', options: ['1 – b3 – 4 – 5 – b7', '1 – 2 – 3 – 5 – 6', '1 – 2 – 4 – 5 – 6', '1 – 3 – 4 – 5 – 7'], correctIdx: 1, explanation: 'Fórmula de la pentatónica mayor: 1 – 2 – 3 – 5 – 6.' },
          { num: 9, prompt: '¿Cuál es la calidad de acorde más común en el Blues?', options: ['Mayor 7', 'Menor 7', 'Dominante séptima', 'Disminuido 7'], correctIdx: 2, explanation: 'Acordes Dominantes Séptima (I7, IV7, V7).' },
          { num: 10, prompt: 'La pentatónica menor de A es RELATIVA a la pentatónica de ___.', options: ['A Mayor', 'C Mayor', 'G Mayor', 'D Mayor'], correctIdx: 1, explanation: 'A pentatónica menor y C pentatónica mayor comparten exactamente las mismas 5 notas (A, C, D, E, G).' },
          { num: 11, prompt: 'La pentatónica menor de A es PARALELA a la pentatónica de ___.', options: ['C Mayor', 'A Mayor', 'E menor', 'D menor'], correctIdx: 1, explanation: 'Las escalas paralelas comparten la misma tónica (A): A pentatónica menor ↔ A pentatónica mayor.' },
        ],
      },
    ],
    earDrills: [
      {
        id: 'ear-drill-5',
        drillNumber: 5,
        title: 'Ear Training Drill #5 · Pentatónica Menor, Pentatónica Mayor y Escala Blues (12 Ejercicios)',
        trackRef: 'Track 48 (Audio interactivo real)',
        instructions:
          'Escucha cada escala tocada en dos octavas desde la tónica y decide si es Pentatónica Menor, Pentatónica Mayor o Escala Blues.',
        items: [
          // Exact 12 answers from p. 101: min, maj, blues, maj, blues, min, min, blues, maj, blues, maj, min
          { num: 1, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 0, answerLabel: 'Pentatónica Menor (1–b3–4–5–b7)', audio: { kind: 'scale', intervals: [0,3,5,7,10], twoOctaves: true } },
          { num: 2, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 1, answerLabel: 'Pentatónica Mayor (1–2–3–5–6)', audio: { kind: 'scale', intervals: [0,2,4,7,9], twoOctaves: true } },
          { num: 3, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 2, answerLabel: 'Escala Blues (1–b3–4–b5–5–b7)', audio: { kind: 'scale', intervals: [0,3,5,6,7,10], twoOctaves: true } },
          { num: 4, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 1, answerLabel: 'Pentatónica Mayor', audio: { kind: 'scale', intervals: [0,2,4,7,9], twoOctaves: true } },
          { num: 5, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 2, answerLabel: 'Escala Blues', audio: { kind: 'scale', intervals: [0,3,5,6,7,10], twoOctaves: true } },
          { num: 6, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 0, answerLabel: 'Pentatónica Menor', audio: { kind: 'scale', intervals: [0,3,5,7,10], twoOctaves: true } },
          { num: 7, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 0, answerLabel: 'Pentatónica Menor', audio: { kind: 'scale', intervals: [0,3,5,7,10], twoOctaves: true } },
          { num: 8, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 2, answerLabel: 'Escala Blues', audio: { kind: 'scale', intervals: [0,3,5,6,7,10], twoOctaves: true } },
          { num: 9, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 1, answerLabel: 'Pentatónica Mayor', audio: { kind: 'scale', intervals: [0,2,4,7,9], twoOctaves: true } },
          { num: 10, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 2, answerLabel: 'Escala Blues', audio: { kind: 'scale', intervals: [0,3,5,6,7,10], twoOctaves: true } },
          { num: 11, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 1, answerLabel: 'Pentatónica Mayor', audio: { kind: 'scale', intervals: [0,2,4,7,9], twoOctaves: true } },
          { num: 12, options: ['Pentatónica Menor', 'Pentatónica Mayor', 'Escala Blues'], correctIdx: 0, answerLabel: 'Pentatónica Menor', audio: { kind: 'scale', intervals: [0,3,5,7,10], twoOctaves: true } },
        ],
      },
    ],
  },

  /* =========================================================================
     UNIDAD 9 — LOS 7 MODOS DE LA ESCALA MAYOR Y ARMONÍA MODAL
     Fusión: Latarski (Major Scale Modes pp. 28–51 & Modal Harmonization pp. 135–137)
             + Kolb Cap. 11 (Modes & Modal Harmony, Differentiating Degree, Modal Progressions + Quiz #11 + Ear Drill #6)
     ========================================================================= */
  {
    id: 'sec-edu-u9',
    unitNum: 9,
    shortLabel: 'U9 · Los 7 Modos y Oído #6',
    title: 'Unidad 9 · Los 7 Modos de la Escala Mayor y Armonía Modal',
    subtitle: 'Jónico, Dórico, Frigio, Lidio, Mixolidio, Eólico y Locrio: nota característica, paralelismo y progresiones modales',
    topicsSummary: '7 Modos Griegos · Nota Diferenciadora · Enfoque Relativo vs. Paralelo · Vampiros Modales · Quiz #11 · Ear Drill #6',
    intro:
      'Los modos no son simples "cajas" diferentes de la escala mayor: son 7 colores sonoros distintos definidos por el acorde o pedal sobre el que suenan. Dominar los modos exige compararlos en PARALELO (desde la misma tónica) y resaltar su nota diferenciadora característica.',
    keyTakeaways: [
      '3 Modos Mayores (con 3.ª mayor): Lidio (#4, el más brillante), Jónico (escala mayor) y Mixolidio (b7, modo dominante).',
      '3 Modos Menores (con b3): Dórico (6.ª mayor, menor luminoso/jazz/funk), Eólico (menor natural, b6) y Frigio (b2, español/oscuro).',
      '1 Modo Semidisminuido: Locrio (b2 y b5, el más oscuro e inestable; asociado a vii7b5 en mayor o ii7b5 en menor).',
      'Armonía Modal: utiliza pocos acordes (generalmente 2, un "vamp" que enfatiza el acorde de tónica modal + el acorde que contiene la nota característica: ej. Dórico i7–IV7; Lidio Imaj7–II; Mixolidio I–bVII; Frigio i–bII).',
    ],
    interactiveWidget: 'modal_lab',
    scales: [
      { id: 'u9-ionian', name: '1. Jónico (Ionian)', category: 'major_mode', parentInfo: '1.º grado de Mayor', characteristicDegree: '4.ª justa y 7.ª mayor (escala Mayor)', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'I · Imaj7 · Imaj9 · I6/9', modalProg: 'Imaj7 – IVmaj7 – V7 – Imaj7' },
      { id: 'u9-dorian', name: '2. Dórico (Dorian)', category: 'major_mode', parentInfo: '2.º grado de Mayor (1 tono abajo)', characteristicDegree: '6.ª mayor (6)', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: 'i7 · i9 · i6 · i13', modalProg: 'i7 – IV7 (o i7 – ii7)' },
      { id: 'u9-phrygian', name: '3. Frigio (Phrygian)', category: 'major_mode', parentInfo: '3.º grado de Mayor (2 tonos abajo)', characteristicDegree: '2.ª menor (b2)', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], targetChords: 'i7 · i(susb9)', modalProg: 'i – bII (o i – bII – bVII – i)' },
      { id: 'u9-lydian', name: '4. Lidio (Lydian)', category: 'major_mode', parentInfo: '4.º grado de Mayor (5 semitonos abajo)', characteristicDegree: '4.ª aumentada (#4)', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'Imaj7#11 · Imaj9#11', modalProg: 'Imaj7 – II (o Imaj7 – II/I)' },
      { id: 'u9-mixolydian', name: '5. Mixolidio (Mixolydian)', category: 'major_mode', parentInfo: '5.º grado de Mayor (7 semitonos abajo)', characteristicDegree: '7.ª menor (b7)', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: 'I7 · I9 · I13 · I7sus4', modalProg: 'I7 – bVII – IV – I7' },
      { id: 'u9-aeolian', name: '6. Eólico (Aeolian)', category: 'major_mode', parentInfo: '6.º grado de Mayor (3 semitonos arriba)', characteristicDegree: '6.ª menor (b6)', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], targetChords: 'i · i7 · i(add9)', modalProg: 'i – bVI – bVII – i' },
      { id: 'u9-locrian', name: '7. Locrio (Locrian)', category: 'major_mode', parentInfo: '7.º grado de Mayor (1 semitono arriba)', characteristicDegree: '2.ª menor (b2) y 5.ª disminuida (b5)', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']], targetChords: 'i7b5 (semidisminuido)', modalProg: 'i7b5 – bIImaj7 – bv7' },
    ],
    concepts: [
      {
        id: 'u9-bright-to-dark',
        title: '9.1 Orden de Brillo Modal (de Más Luminoso a Más Oscuro)',
        body: [
          'Si ordenamos los 7 modos en paralelo desde la misma tónica quitando un sostenido (o añadiendo un bemol) en cada paso, aparece el espectro exacto de luminosidad modal: Lidio (#4) → Jónico (natural) → Mixolidio (b7) → Dórico (b3, b7) → Eólico (b3, b6, b7) → Frigio (b2, b3, b6, b7) → Locrio (b2, b3, b5, b6, b7).',
        ],
      },
    ],
    figures: [
      {
        id: 'edu-u9-dorian-lydian',
        fig: 'Ej. 9.1',
        title: 'Fraseo Modal Comparativo: Dórico (6.ª mayor) y Lidio (#4)',
        page: 'Unidad 9 · Armonía Modal',
        tracks: 'Audio interactivo',
        bpm: 94,
        subdivision: 'Corcheas · 4/4',
        origKeyPc: 2,
        scaleId: 'dorian',
        chordProg: 'Dm7 – G7 | Dm7 – G7',
        description:
          'Destaca la nota característica del modo Dórico (la 6.ª mayor, B en D Dórico) sobre un vamp clásico i7–IV7. Transponible a cualquiera de las 12 tonalidades.',
        tab: mkTab(0.5, [
          [4, 5, '', 'Π', 'Dm7', '1'],
          [4, 7, '', 'V'],
          [4, 8, '', 'Π'],
          [3, 5, '', 'V'],
          [3, 7, '', 'Π'],
          [3, 9, '', 'V', '6ª (B)'],
          [2, 5, '', 'Π'],
          [2, 7, '', 'V'],
          [1, 6, '', 'Π', 'G7', '2'],
          [2, 7, '', 'V'],
          [2, 5, '', 'Π'],
          [3, 9, '', 'V', '6ª (B)'],
          [3, 7, '', 'Π'],
          [3, 5, '', 'V'],
          [4, 8, '', 'Π'],
          [4, 5, '', 'V'],
        ]),
      },
    ],
    quizzes: [
      {
        id: 'quiz-11',
        quizNumber: 11,
        title: 'Quiz #11 · Los 7 Modos de la Escala Mayor',
        subtitle: 'Las 12 preguntas exactas del Capítulo 11',
        questions: [
          { num: 1, prompt: '¿Cuál es la escala mayor madre de G Dórico?', options: ['G Mayor', 'F Mayor', 'C Mayor', 'Bb Mayor'], correctIdx: 1, explanation: 'G es el 2.º grado de F Mayor → G Dórico usa las notas de F Mayor.' },
          { num: 2, prompt: '¿Cuál es la escala mayor madre de A Mixolidio?', options: ['D Mayor', 'E Mayor', 'G Mayor', 'A Mayor'], correctIdx: 0, explanation: 'A es el 5.º grado de D Mayor → A Mixolidio.' },
          { num: 3, prompt: '¿Cuál es la escala mayor madre de C Lidio?', options: ['F Mayor', 'G Mayor', 'C Mayor', 'D Mayor'], correctIdx: 1, explanation: 'C es el 4.º grado de G Mayor (con F#, que es la #4 de C).' },
          { num: 4, prompt: 'Verdadero o Falso: Dórico es un modo menor.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: contiene 3.ª menor (b3).' },
          { num: 5, prompt: 'Verdadero o Falso: Lidio es un modo mayor.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: contiene 3.ª mayor (3) y 7.ª mayor (7).' },
          { num: 6, prompt: '¿Qué modo es llamado a veces el "modo dominante"?', options: ['Lidio', 'Dórico', 'Mixolidio', 'Frigio'], correctIdx: 2, explanation: 'Mixolidio (1–2–3–4–5–6–b7), construido sobre el grado V7.' },
          { num: 7, prompt: '¿Qué dos modos contienen una 2.ª menor (b2)?', options: ['Dórico y Eólico', 'Frigio y Locrio', 'Lidio y Mixolidio', 'Frigio y Dórico'], correctIdx: 1, explanation: 'Solo Frigio y Locrio poseen b2.' },
          { num: 8, prompt: '¿Qué modo contiene una 4.ª aumentada (#4)?', options: ['Jónico', 'Mixolidio', 'Lidio', 'Dórico'], correctIdx: 2, explanation: 'Lidio (1–2–3–#4–5–6–7).' },
          { num: 9, prompt: '¿Cuál es el grado diferenciador (característico) del modo Dórico?', options: ['b2', '#4', '6.ª mayor (6th)', 'b7'], correctIdx: 2, explanation: 'La 6.ª mayor distingue al Dórico de la escala menor natural (Eólica).' },
          { num: 10, prompt: '¿Cuál es el nombre modal de la escala mayor?', options: ['Eólico', 'Jónico (Ionian)', 'Lidio', 'Dórico'], correctIdx: 1, explanation: 'Jónico (Ionian) es el 1.º modo de la escala mayor.' },
          { num: 11, prompt: 'Verdadero o Falso: Lidio es muy cercano en estructura a la escala mayor.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: solo cambia una nota (el 4.º grado sube a #4).' },
          { num: 12, prompt: 'Verdadero o Falso: Locrio está asociado al acorde ii (ii7b5) en tonalidades menores.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: vii7b5 de mayor es el ii7b5 de la relativa menor.' },
        ],
      },
    ],
    earDrills: [
      {
        id: 'ear-drill-6',
        drillNumber: 6,
        title: 'Ear Training Drill #6 · Reconocimiento Auditivo de los 7 Modos (10 Ejercicios)',
        trackRef: 'Track 62 (Audio interactivo real)',
        instructions:
          'Escucha cada modo en dos octavas desde la tónica y elige entre las dos opciones propuestas exactamente como en el Capítulo 11.',
        items: [
          // Exact 10 answers from p. 101: Ionian, Dorian, Aeolian, Lydian, Mixolydian, Mixolydian, Locrian, Dorian, Aeolian, Lydian
          { num: 1, options: ['Jónico', 'Mixolidio'], correctIdx: 0, answerLabel: 'Jónico (7.ª mayor)', audio: { kind: 'scale', intervals: [0,2,4,5,7,9,11], twoOctaves: true } },
          { num: 2, options: ['Dórico', 'Frigio'], correctIdx: 0, answerLabel: 'Dórico (2.ª mayor y 6.ª mayor)', audio: { kind: 'scale', intervals: [0,2,3,5,7,9,10], twoOctaves: true } },
          { num: 3, options: ['Eólico', 'Locrio'], correctIdx: 0, answerLabel: 'Eólico (5.ª justa y 2.ª mayor)', audio: { kind: 'scale', intervals: [0,2,3,5,7,8,10], twoOctaves: true } },
          { num: 4, options: ['Lidio', 'Jónico'], correctIdx: 0, answerLabel: 'Lidio (#4 brillante)', audio: { kind: 'scale', intervals: [0,2,4,6,7,9,11], twoOctaves: true } },
          { num: 5, options: ['Mixolidio', 'Dórico'], correctIdx: 0, answerLabel: 'Mixolidio (3.ª mayor + b7)', audio: { kind: 'scale', intervals: [0,2,4,5,7,9,10], twoOctaves: true } },
          { num: 6, options: ['Mixolidio', 'Jónico'], correctIdx: 0, answerLabel: 'Mixolidio (b7)', audio: { kind: 'scale', intervals: [0,2,4,5,7,9,10], twoOctaves: true } },
          { num: 7, options: ['Frigio', 'Locrio'], correctIdx: 1, answerLabel: 'Locrio (b2 y b5)', audio: { kind: 'scale', intervals: [0,1,3,5,6,8,10], twoOctaves: true } },
          { num: 8, options: ['Jónico', 'Dórico'], correctIdx: 1, answerLabel: 'Dórico (b3 y b7)', audio: { kind: 'scale', intervals: [0,2,3,5,7,9,10], twoOctaves: true } },
          { num: 9, options: ['Dórico', 'Eólico'], correctIdx: 1, answerLabel: 'Eólico (b6 oscura)', audio: { kind: 'scale', intervals: [0,2,3,5,7,8,10], twoOctaves: true } },
          { num: 10, options: ['Lidio', 'Mixolidio'], correctIdx: 0, answerLabel: 'Lidio (#4 y 7.ª mayor)', audio: { kind: 'scale', intervals: [0,2,4,6,7,9,11], twoOctaves: true } },
        ],
      },
    ],
  },

  /* =========================================================================
     UNIDAD 10 — MODOS DE LA MENOR MELÓDICA (JAZZ MINOR) Y DE LA MENOR ARMÓNICA
     Fusión: Latarski (Melodic Minor Modes pp. 52–68 + Harmonic Minor Modes pp. 69–89)
             + Kolb Cap. 12 (Harmonic Minor, Phrygian Dominant, Melodic Minor, Lydian Dominant, Locrian #2, Altered)
     ========================================================================= */
  {
    id: 'sec-edu-u10',
    unitNum: 10,
    shortLabel: 'U10 · Menor Melódica y Armónica',
    title: 'Unidad 10 · Los 14 Modos de la Menor Melódica (Jazz Minor) y la Menor Armónica',
    subtitle: 'Sistema modal completo del jazz moderno y el metal neoclásico: los 7 modos de Jazz Minor y los 7 de Menor Armónica',
    topicsSummary: 'Jazz Minor (7 modos: Lidia Aum., Lidia Dom., Locria #2, Super Locria/Alterada) · Menor Armónica (7 modos: Frigio Dominante, Dórico #4, Ultralocrio)',
    intro:
      'Así como la escala mayor genera 7 modos diatónicos, la Escala Menor Melódica ascendente (Jazz Minor: 1–2–b3–4–5–6–7) y la Escala Menor Armónica (1–2–b3–4–5–b6–7) generan 7 modos propios cada una—catorce colores fundamentales para el jazz contemporáneo, la fusión, el flamenco y el rock/metal neoclásico.',
    keyTakeaways: [
      'Jazz Minor (Menor Melódica) difiere de la Escala Mayor en UNA sola nota (b3). En jazz y teoría moderna se usa igual subiendo y bajando.',
      'Sus modos estrella son: Modo 3 (Lidia Aumentada para maj7#5), Modo 4 (Lidia Dominante para 7#11), Modo 6 (Locria #2 para m7b5) y Modo 7 (Super Locria / Alterada para V7alt).',
      'Menor Armónica tiene un característico salto de 2.ª aumentada (3 semitonos = T+S) entre b6 y 7.',
      'Su modo más célebre es el Modo 5 (Frigio Dominante / Mixolidia b9 b13: 1–b2–3–4–5–b6–b7), imprescindible sobre V7b9 que resuelve a i menor.',
    ],
    scales: [
      // 7 Modos de la Menor Melódica (Latarski pp. 52–68)
      { id: 'u10-mm1', name: 'MM1 · Jazz Minor (Menor Melódica)', category: 'melodic_minor_mode', parentInfo: '1.º modo Menor Melódica', characteristicDegree: 'b3 con 6 y 7 mayores', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'm(maj7) · m6 · m6/9 · m(maj9)' },
      { id: 'u10-mm2', name: 'MM2 · Dórico b2 (Javanés / Phrygidorian)', category: 'melodic_minor_mode', parentInfo: '2.º modo Menor Melódica', characteristicDegree: 'b2 y 6 mayor', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: 'm7 · 7susb9 · 13susb9' },
      { id: 'u10-mm3', name: 'MM3 · Lidio Aumentado', category: 'melodic_minor_mode', parentInfo: '3.º modo Menor Melódica', characteristicDegree: '#4 y #5', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[9,'6'],[11,'7']], targetChords: 'maj7#5 · maj9#5 · maj7#11#5' },
      { id: 'u10-mm4', name: 'MM4 · Lidio Dominante (Lidio b7)', category: 'melodic_minor_mode', parentInfo: '4.º modo Menor Melódica', characteristicDegree: '#4 y b7', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: '7#11 · 9#11 · 13#11 · bII7 (sust. tritono)' },
      { id: 'u10-mm5', name: 'MM5 · Mixolidio b6 (Hindú)', category: 'melodic_minor_mode', parentInfo: '5.º modo Menor Melódica', characteristicDegree: '3 mayor con b6 y b7', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], targetChords: '7b13 · 9b13 · 7#5' },
      { id: 'u10-mm6', name: 'MM6 · Locrio #2 (Locrio Natural 2 / Semidisminuido)', category: 'melodic_minor_mode', parentInfo: '6.º modo Menor Melódica', characteristicDegree: '2 mayor con b5', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']], targetChords: 'm7b5 · m9b5 (ii7b5 en tonalidad menor)' },
      { id: 'u10-mm7', name: 'MM7 · Super Locrio (Escala Alterada)', category: 'melodic_minor_mode', parentInfo: '7.º modo Menor Melódica', characteristicDegree: 'b9, #9, b5 (#11) y #5 (b13)', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'#2'],[4,'3'],[6,'b5'],[8,'#5'],[10,'b7']], targetChords: '7alt · 7#5#9 · 7#5b9 · 7b5#9 · 7b5b9' },
      // 7 Modos de la Menor Armónica (Latarski pp. 69–89)
      { id: 'u10-hm1', name: 'MA1 · Menor Armónica (Modo 1)', category: 'harmonic_minor_mode', parentInfo: '1.º modo Menor Armónica', characteristicDegree: 'b6 y 7 mayor (salto T+S)', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[11,'7']], targetChords: 'm(maj7) · m(add9) · i menor' },
      { id: 'u10-hm2', name: 'MA2 · Locrio #6 (Modo 2)', category: 'harmonic_minor_mode', parentInfo: '2.º modo Menor Armónica', characteristicDegree: 'b2, b5 y 6 mayor', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[9,'6'],[10,'b7']], targetChords: 'm7b5 · ii7b5 en menor armónica' },
      { id: 'u10-hm3', name: 'MA3 · Jónico #5 (Modo 3)', category: 'harmonic_minor_mode', parentInfo: '3.º modo Menor Armónica', characteristicDegree: '#5 con 3 y 7 mayores', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[8,'#5'],[9,'6'],[11,'7']], targetChords: 'maj7#5 · Tríada aumentada (+)' },
      { id: 'u10-hm4', name: 'MA4 · Dórico #4 / Rumano (Modo 4)', category: 'harmonic_minor_mode', parentInfo: '4.º modo Menor Armónica', characteristicDegree: 'b3, #4 y 6 mayor', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: 'm7 · m6 · iv7 en menor' },
      { id: 'u10-hm5', name: 'MA5 · Frigio Dominante / Mixolidio b9 b13 (Modo 5)', category: 'harmonic_minor_mode', parentInfo: '5.º modo Menor Armónica', characteristicDegree: 'b2 y 3 mayor (flamenco/neoclásico)', isScale: true, tones: [[0,'1'],[1,'b2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']], targetChords: '7b9 · 7(b9b13) · V7 → i menor' },
      { id: 'u10-hm6', name: 'MA6 · Lidio #2 (Modo 6)', category: 'harmonic_minor_mode', parentInfo: '6.º modo Menor Armónica', characteristicDegree: '#2 y #4', isScale: true, tones: [[0,'1'],[3,'#2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'maj7#11 · bVImaj7 en menor' },
      { id: 'u10-hm7', name: 'MA7 · Super Locrio bb7 / Ultralocrio (Modo 7)', category: 'harmonic_minor_mode', parentInfo: '7.º modo Menor Armónica', characteristicDegree: 'b2, b4, b5 y bb7', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[4,'b4'],[6,'b5'],[8,'b6'],[9,'bb7']], targetChords: '°7 (vii°7 de menor armónica)' },
    ],
    concepts: [
      {
        id: 'u10-shortcut-tip',
        title: '10.1 Atajo Práctico de Aplicación para Improvisar con Menor Melódica y Armónica',
        body: [
          'En lugar de memorizar 14 digitaciones aisladas desde cero, usa los atajos relativos de raíz sobre la guitarra y el teclado:',
        ],
        bullets: [
          'Escala Alterada (sobre G7alt): toca Menor Melódica un semitono ARRIBA de la raíz (Ab Menor Melódica).',
          'Lidia Dominante (sobre G7#11): toca Menor Melódica una 5.ª JUSTA ARRIBA (D Menor Melódica).',
          'Locria #2 (sobre Bm7b5): toca Menor Melódica una 3.ª MENOR ARRIBA (D Menor Melódica).',
          'Frigio Dominante (sobre E7b9 → Am): toca A Menor Armónica (una 4.ª justa arriba del dominante).',
        ],
      },
    ],
    figures: [
      {
        id: 'edu-u10-altered-ii-v-i',
        fig: 'Ej. 10.1',
        title: 'Resolución Jazz ii7b5 (Locria #2) → V7alt (Alterada) → i(maj7)',
        page: 'Unidad 10 · Modos Menores Avanzados',
        tracks: 'Audio interactivo',
        bpm: 100,
        subdivision: 'Corcheas · 4/4',
        origKeyPc: 0,
        scaleId: 'altered',
        chordProg: 'Dm7b5 – G7alt – Cm(maj7)',
        description:
          'Aplica la Escala Alterada (Ab Menor Melódica) sobre G7alt resolviendo con tensión cromática exacta hacia la 3.ª y 5.ª de Cm(maj7).',
        tab: mkTab(0.5, [
          [4, 5, '', 'Π', 'Dm7b5', '1'],
          [4, 7, '', 'V'],
          [4, 8, '', 'Π'],
          [3, 6, '', 'V'],
          [3, 5, '', 'Π', 'G7alt'],
          [3, 6, '', 'V'],
          [2, 5, '', 'Π'],
          [2, 7, '', 'V'],
          [1, 6, '', 'Π', 'b9/#9', '2'],
          [1, 8, '', 'V'],
          [0, 6, '', 'Π'],
          [0, 4, '', 'V'],
          [0, 3, '', 'Π', 'Cm(maj7)'],
          [1, 4, '', 'V'],
          [2, 4, '', 'Π'],
          [2, 5, '', 'V'],
        ]),
      },
    ],
  },

  /* =========================================================================
     UNIDAD 11 — ESCALAS SIMÉTRICAS, SINTÉTICAS, BEBOP, ARPEGIOS Y RELACIÓN ACORDE-ESCALA
     Fusión: Latarski (Whole-Tone pp. 94–95, Diminished pp. 96–98, Augmented pp. 99–100, Chromatic pp. 101–102,
             Synthetic pp. 103, Bebop pp. 104–105, Horizontal/Vertical & Chord-Scale Syllabus pp. 151–153)
             + Kolb Cap. 12 (Other Scales, Arpeggios, Chord/Scale Relationships + Quiz #12 + Ear Drill #7)
     ========================================================================= */
  {
    id: 'sec-edu-u11',
    unitNum: 11,
    shortLabel: 'U11 · Simétricas, Sintéticas y Oído #7',
    title: 'Unidad 11 · Escalas Simétricas, Sintéticas, Bebop, Arpegios y Syllabus Acorde–Escala',
    subtitle: 'Tonos Enteros, Disminuidas, Aumentada, Cromática, 11 Escalas Sintéticas, 3 Bebop, Arpegios y Guía Acorde/Escala',
    topicsSummary: 'Simétricas (WT, Dim T/S y S/T, Aum., Cromática) · 11 Sintéticas · 3 Bebop · Arpegios · Horizontal vs. Vertical · Syllabus · Quiz #12 · Ear Drill #7',
    intro:
      'Más allá de las escalas diatónicas de 7 notas existe un universo fascinante: escalas simétricas que se repiten geométricamente en el mástil, escalas Bebop de 8 notas diseñadas para cuadrar las notas del acorde en tiempos fuertes, escalas sintéticas y folclóricas de todo el mundo, arpegios y el Syllabus completo Acorde–Escala.',
    keyTakeaways: [
      'Escalas Simétricas: Tonos Enteros (6 notas, solo 2 escalas únicas), Disminuida T–S (8 notas, para °7) y Dominante Disminuida S–T (8 notas, para 7b9/#9/#11/13), Aumentada (6 notas: T+S, S) y Cromática (12 notas, no diatónica).',
      'Escalas Bebop (8 notas): añaden una nota de paso cromática para que las notas del acorde caigan siempre en los pulsos fuertes tocando corcheas (Bebop Mayor añade #5/b6; Bebop Dominante añade 7 mayor; Bebop Menor añade 3 mayor).',
      'Escalas Sintéticas (Latarski p. 103): se crean modificando un grado (ej. Mayor b2) o empalmando dos mitades de escalas (ej. Mayor Armónica = mitad inferior Mayor + mitad superior Menor Armónica).',
      'Improvisación Horizontal vs. Vertical (p. 151): Horizontal usa una escala general cuando no hay cambios de tonalidad; Vertical cambia de escala/arpegio acorde por acorde en progresiones modulantes o jazz.',
    ],
    interactiveWidget: 'chord_scale_syllabus',
    scales: [
      // Simétricas
      { id: 'u11-wt', name: 'Tonos Enteros (Whole-Tone)', category: 'symmetric', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[10,'b7']], targetChords: '7#5 · 7b5 · Tríada aumentada (+)', notes: '6 notas separadas todas por tonos enteros (T–T–T–T–T–T). Solo existen 2 escalas distintas (C y Db).' },
      { id: 'u11-dim-wh', name: 'Disminuida Tono–Semitono (W/H)', category: 'symmetric', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[9,'6'],[11,'7']], targetChords: '°7 · Tríada disminuida', notes: '8 notas simétricas (T–S–T–S–T–S–T–S). Solo existen 3 escalas disminuidas únicas.' },
      { id: 'u11-dim-hw', name: 'Dominante Disminuida Semitono–Tono (H/W)', category: 'symmetric', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'#2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: '7b9 · 7#9 · 13b9 · 7b5b9', notes: '8 notas simétricas (S–T–S–T–S–T–S–T). Contiene 1, 3, 5, b7, b9, #9, #11 y 13.' },
      { id: 'u11-aug', name: 'Escala Aumentada Simétrica', category: 'symmetric', isScale: true, tones: [[0,'1'],[3,'#2'],[4,'3'],[7,'5'],[8,'#5'],[11,'7']], targetChords: 'maj7#5 · Tríada aumentada (+)', notes: '6 notas alternando 3.ª menor y semitono (dos tríadas aumentadas a distancia de semitono).' },
      { id: 'u11-chrom', name: 'Escala Cromática (12 Semitonos)', category: 'symmetric', isScale: true, tones: [[0,'1'],[1,'b2'],[2,'2'],[3,'b3'],[4,'3'],[5,'4'],[6,'b5'],[7,'5'],[8,'b6'],[9,'6'],[10,'b7'],[11,'7']], targetChords: 'Notas de paso, enclosures y conexión cromática', notes: 'Las 12 notas de la octava. NO es una escala diatónica.' },
      // Bebop (Latarski pp. 104–105)
      { id: 'u11-bebop-maj', name: 'Bebop Mayor (8 notas)', category: 'bebop', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[8,'#5'],[9,'6'],[11,'7']], targetChords: 'Maj6 · Maj7 · Maj6/9', notes: 'Escala Mayor + nota de paso cromática #5 (b6) entre 5 y 6.' },
      { id: 'u11-bebop-dom', name: 'Bebop Dominante (8 notas)', category: 'bebop', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7'],[11,'7']], targetChords: 'Dom7 · 9 · 13 (y ii7–V7)', notes: 'Mixolidia + nota de paso cromática 7.ª mayor entre b7 y 1.' },
      { id: 'u11-bebop-min', name: 'Bebop Menor (8 notas)', category: 'bebop', isScale: true, tones: [[0,'1'],[2,'2'],[3,'b3'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: 'm7 · m6 · ii7 Dórico', notes: 'Dórica + nota de paso cromática 3.ª mayor entre b3 y 4.' },
      // 11 Escalas Sintéticas & Folclóricas exactas (Latarski p. 103)
      { id: 'u11-syn-majb2', name: 'Mayor b2 (Sintética)', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'Maj7(b9)' },
      { id: 'u11-syn-harm-maj', name: 'Mayor Armónica (Empalme Mayor + Menor Armónica)', category: 'synthetic', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[11,'7']], targetChords: 'Maj7 · Maj7b13 · iv(maj7)' },
      { id: 'u11-syn-neap-min', name: 'Napolitana Menor', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[11,'7']], targetChords: 'm(maj7) · bII napolitano' },
      { id: 'u11-syn-neap-maj', name: 'Napolitana Mayor', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], targetChords: 'm(maj7) · m6(b9)' },
      { id: 'u11-syn-oriental', name: 'Oriental', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[4,'3'],[5,'4'],[6,'b5'],[9,'6'],[10,'b7']], targetChords: '7b5b9 · 13b5b9' },
      { id: 'u11-syn-dbl-harm', name: 'Doble Armónica (Bizantina)', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[11,'7']], targetChords: 'Maj7(b9) · V7 flamenco' },
      { id: 'u11-syn-enigmatic', name: 'Enigmática (Verdi)', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[4,'3'],[6,'#4'],[8,'#5'],[10,'#6'],[11,'7']], targetChords: 'Maj7#5#11 · sonoridad enigmática' },
      { id: 'u11-syn-maj-loc', name: 'Mayor Locria (Árabe)', category: 'synthetic', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']], targetChords: '7b5 · 9b5b13' },
      { id: 'u11-syn-lyd-min', name: 'Lidia Menor', category: 'synthetic', isScale: true, tones: [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[8,'b6'],[10,'b7']], targetChords: '7#11b13' },
      { id: 'u11-syn-hung-maj', name: 'Húngara Mayor', category: 'synthetic', isScale: true, tones: [[0,'1'],[3,'#2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']], targetChords: '7#9#11 · 13#9#11' },
      { id: 'u11-syn-8tone', name: 'Española de 8 Tonos (Eight-Tone Spanish)', category: 'synthetic', isScale: true, tones: [[0,'1'],[1,'b2'],[3,'b3'],[4,'3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']], targetChords: '7alt · 7b9#9 · cadencia andaluza' },
      // Arpegios (Kolb Cap. 12)
      { id: 'u11-arp-maj', name: 'Arpegio Tríada Mayor', category: 'arpeggio', isScale: false, tones: [[0,'1'],[4,'3'],[7,'5']], targetChords: 'Tríada Mayor' },
      { id: 'u11-arp-min', name: 'Arpegio Tríada Menor', category: 'arpeggio', isScale: false, tones: [[0,'1'],[3,'b3'],[7,'5']], targetChords: 'Tríada Menor' },
      { id: 'u11-arp-maj7', name: 'Arpegio Mayor 7 (Maj7)', category: 'arpeggio', isScale: false, tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7']], targetChords: 'Maj7 · Maj9' },
      { id: 'u11-arp-min7', name: 'Arpegio Menor 7 (m7)', category: 'arpeggio', isScale: false, tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7']], targetChords: 'm7 · m9 · m11' },
      { id: 'u11-arp-dom7', name: 'Arpegio Dominante 7 (Dom7)', category: 'arpeggio', isScale: false, tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7']], targetChords: '7 · 9 · 13' },
      { id: 'u11-arp-m7b5', name: 'Arpegio Semidisminuido (m7b5)', category: 'arpeggio', isScale: false, tones: [[0,'1'],[3,'b3'],[6,'b5'],[10,'b7']], targetChords: 'm7b5' },
    ],
    concepts: [
      {
        id: 'u11-horiz-vert',
        title: '11.1 Enfoque Horizontal vs. Vertical en la Improvisación (p. 151)',
        body: [
          'El enfoque Horizontal funciona muy bien en canciones sin cambios de tonalidad (una sola escala padre recorre toda la progresión). El enfoque Vertical es esencial cuando hay modulaciones frecuentes o cambios de calidad de acorde (como en standards de jazz), enlazando arpegios y escalas específicas sobre cada acorde individual. El improvisador completo domina y combina ambos enfoques.',
        ],
      },
    ],
    figures: [
      {
        id: 'edu-u11-bebop-dom',
        fig: 'Ej. 11.1',
        title: 'Línea Descendente de Escala Bebop Dominante (Notas del Acorde en Tiempos Fuertes)',
        page: 'Unidad 11 · Escalas Bebop',
        tracks: 'Audio interactivo',
        bpm: 112,
        subdivision: 'Corcheas · 4/4',
        origKeyPc: 7,
        scaleId: 'bebop_dom',
        chordProg: 'G7 – Cmaj7',
        description:
          'Al insertar la 7.ª mayor (F#) entre G y F natural en descenso sobre G7, las notas estructurales (G, F, D, B) caen exactamente en los pulsos 1, 2, 3 y 4.',
        tab: mkTab(0.5, [
          [0, 3, '', 'Π', 'G7', '1'],
          [0, 2, '', 'V'],
          [0, 1, '', 'Π'],
          [1, 3, '', 'V'],
          [1, 1, '', 'Π'],
          [1, 0, '', 'V'],
          [2, 2, '', 'Π'],
          [2, 0, '', 'V'],
          [3, 2, '', 'Π', 'Cmaj7', '2'],
          [3, 5, '', 'V'],
          [2, 4, '', 'Π'],
          [2, 5, '', 'V'],
          [1, 5, '', 'Π'],
          [0, 3, '', 'V'],
          [0, 7, '', 'Π'],
          [0, 8, '', 'V'],
        ]),
      },
    ],
    quizzes: [
      {
        id: 'quiz-12',
        quizNumber: 12,
        title: 'Quiz #12 · Escalas Menores, Simétricas, Exóticas y Arpegios',
        subtitle: 'Las 11 afirmaciones Verdadero/Falso exactas del Capítulo 12',
        questions: [
          { num: 1, prompt: 'La escala menor armónica es una escala menor con el 7.º grado ascendido.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: 1–2–b3–4–5–b6–7.' },
          { num: 2, prompt: 'Frigio Dominante es un modo de la escala mayor.', options: ['Verdadero', 'Falso'], correctIdx: 1, explanation: 'Falso: es el 5.º modo de la escala Menor Armónica.' },
          { num: 3, prompt: 'La escala menor melódica es como el modo Dórico pero con el 7.º grado ascendido.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: Dórico (1–2–b3–4–5–6–b7) con 7 natural = Menor Melódica.' },
          { num: 4, prompt: 'Lidia Dominante es un modo de la escala menor melódica.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: es el 4.º modo de la Menor Melódica.' },
          { num: 5, prompt: 'Locria #2 es una buena elección de escala para acordes mayor séptima (maj7).', options: ['Verdadero', 'Falso'], correctIdx: 1, explanation: 'Falso: Locria #2 tiene b3, b5 y b7, por lo que se usa sobre acordes m7b5.' },
          { num: 6, prompt: 'La Escala Alterada contiene todas las alteraciones posibles de un dominante.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: incluye b9, #9, b5 (#11) y #5 (b13).' },
          { num: 7, prompt: 'La escala disminuida es una serie de intervalos de tono entero.', options: ['Verdadero', 'Falso'], correctIdx: 1, explanation: 'Falso: esa es la escala de Tonos Enteros. La disminuida alterna tonos y semitonos (T–S o S–T).' },
          { num: 8, prompt: 'La escala de tonos enteros contiene seis notas.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: 1–2–3–#4–#5–b7 (6 notas).' },
          { num: 9, prompt: 'La escala cromática es una escala diatónica.', options: ['Verdadero', 'Falso'], correctIdx: 1, explanation: 'Falso: la escala cromática incluye los 12 semitonos, no pertenece a ninguna tonalidad diatónica de 7 notas.' },
          { num: 10, prompt: 'Cuando tocas las notas de un acorde una a la vez, se llama arpegio.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: definición exacta de arpegio.' },
          { num: 11, prompt: 'Un arpegio de Cmaj7 es el complemento perfecto para un acorde Cmaj7.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: delinea exactamente las 4 notas estructurales del acorde (C–E–G–B).' },
        ],
      },
    ],
    earDrills: [
      {
        id: 'ear-drill-7',
        drillNumber: 7,
        title: 'Ear Training Drill #7 · Escalas Avanzadas (9) y Arpegios (6)',
        trackRef: 'Track 81 (Audio interactivo real)',
        instructions:
          'Sección A (1–9): escucha la escala avanzada en dos octavas y elige la correcta. Sección B (10–15): identifica el arpegio tocado en dos octavas.',
        items: [
          // Sec A (1–9 exact from p. 102)
          { num: 1, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Menor Armónica', 'Escala Mayor'], correctIdx: 0, answerLabel: 'Menor Armónica', audio: { kind: 'scale', intervals: [0,2,3,5,7,8,11], twoOctaves: true } },
          { num: 2, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Menor Melódica', 'Dórica'], correctIdx: 0, answerLabel: 'Menor Melódica', audio: { kind: 'scale', intervals: [0,2,3,5,7,9,11], twoOctaves: true } },
          { num: 3, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Tonos Enteros', 'Disminuida (T–S)'], correctIdx: 1, answerLabel: 'Disminuida (Tono/Semitono)', audio: { kind: 'scale', intervals: [0,2,3,5,6,8,9,11], twoOctaves: true } },
          { num: 4, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Dom. Disminuida (S–T)', 'Frigia'], correctIdx: 0, answerLabel: 'Dominante Disminuida (S–T)', audio: { kind: 'scale', intervals: [0,1,3,4,6,7,9,10], twoOctaves: true } },
          { num: 5, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Escala Alterada', 'Lidia Dominante'], correctIdx: 1, answerLabel: 'Lidia Dominante', audio: { kind: 'scale', intervals: [0,2,4,6,7,9,10], twoOctaves: true } },
          { num: 6, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Locria #2', 'Mixolidia'], correctIdx: 0, answerLabel: 'Locria #2', audio: { kind: 'scale', intervals: [0,2,3,5,6,8,10], twoOctaves: true } },
          { num: 7, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Lidia Aumentada', 'Escala Cromática'], correctIdx: 1, answerLabel: 'Escala Cromática', audio: { kind: 'scale', intervals: [0,1,2,3,4,5,6,7,8,9,10,11], twoOctaves: false } },
          { num: 8, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Frigio Dominante', 'Escala Alterada'], correctIdx: 0, answerLabel: 'Frigio Dominante', audio: { kind: 'scale', intervals: [0,1,4,5,7,8,10], twoOctaves: true } },
          { num: 9, section: 'Sección A · Escalas Avanzadas y Simétricas', options: ['Escala Alterada', 'Eólica'], correctIdx: 0, answerLabel: 'Escala Alterada', audio: { kind: 'scale', intervals: [0,1,3,4,6,8,10], twoOctaves: true } },
          // Sec B (10–15 exact from p. 102: Major, Maj7, Min7, m7b5, Dom7, Minor)
          { num: 10, section: 'Sección B · Arpegios', options: ['Tríada Mayor', 'Tríada Menor'], correctIdx: 0, answerLabel: 'Arpegio Tríada Mayor', audio: { kind: 'arpeggio', intervals: [0,4,7], twoOctaves: true } },
          { num: 11, section: 'Sección B · Arpegios', options: ['Tríada Mayor', 'Mayor 7 (Maj7)'], correctIdx: 1, answerLabel: 'Arpegio Mayor 7', audio: { kind: 'arpeggio', intervals: [0,4,7,11], twoOctaves: true } },
          { num: 12, section: 'Sección B · Arpegios', options: ['Mayor 7 (Maj7)', 'Menor 7 (m7)'], correctIdx: 1, answerLabel: 'Arpegio Menor 7', audio: { kind: 'arpeggio', intervals: [0,3,7,10], twoOctaves: true } },
          { num: 13, section: 'Sección B · Arpegios', options: ['Menor 7b5 (m7b5)', 'Dominante 7'], correctIdx: 0, answerLabel: 'Arpegio Menor 7b5', audio: { kind: 'arpeggio', intervals: [0,3,6,10], twoOctaves: true } },
          { num: 14, section: 'Sección B · Arpegios', options: ['Dominante 7', 'Mayor 7 (Maj7)'], correctIdx: 0, answerLabel: 'Arpegio Dominante 7', audio: { kind: 'arpeggio', intervals: [0,4,7,10], twoOctaves: true } },
          { num: 15, section: 'Sección B · Arpegios', options: ['Tríada Menor', 'Tríada Mayor'], correctIdx: 0, answerLabel: 'Arpegio Tríada Menor', audio: { kind: 'arpeggio', intervals: [0,3,7], twoOctaves: true } },
        ],
      },
    ],
  },

  /* =========================================================================
     UNIDAD 12 — SUSTITUCIÓN DE ACORDES, REARMONIZACIÓN Y GLOSARIO MAESTRO
     Fusión: Kolb Cap. 13 (Chord Embellishment, Diatonic Substitution & Families, Secondary Dominants,
             Tritone/Flat-Five Sub, Diminished Seventh Sub Fig. 10, Arpeggio Sub + Quiz #13)
             + Latarski (Secondary Dominants, Diminished Chords, Tritone Sub pp. 145–147 + Glossary pp. 155–158)
     ========================================================================= */
  {
    id: 'sec-edu-u12',
    unitNum: 12,
    shortLabel: 'U12 · Sustitución y Glosario',
    title: 'Unidad 12 · Sustitución de Acordes, Rearmonización y Glosario Maestro',
    subtitle: 'Embellecimiento, familias funcionales, dominantes secundarios, sustitución de tritono, disminuidos de paso y arpegios sustitutos',
    topicsSummary: 'Embellecimiento · Familias Diatónicas · Dominantes Secundarios · Sustitución de Tritono (bII7) · Disminuidos (vii°7/x) · Sustitución de Arpegios · Quiz #13 · Glosario',
    intro:
      'La culminación de la teoría práctica es la rearmonización: transformar progresiones sencillas en arreglos ricos y expresivos sin perder la coherencia tonal. Cerramos el programa con las cinco grandes técnicas de sustitución armónica y el Glosario Maestro de términos de ambos volúmenes.',
    keyTakeaways: [
      'Familias Funcionales Diatónicas (Mayor): Tónica (I, iii, vi), Subdominante (IV, ii) y Dominante (V, vii°). En Menor: Tónica (i, bIII), Subdominante (iv, ii°), Dominante (v/V, vii°). Los acordes de la misma familia pueden sustituirse entre sí.',
      'Dominantes Secundarios: cualquier acorde diatónico (excepto vii°) puede ser precedido por su propio V7 (V7/ii, V7/iii, V7/IV, V7/V, V7/vi). Es "funcional" cuando efectivamente resuelve una 5.ª abajo a su objetivo.',
      'Sustitución de Tritono (Flat-Five Sub): reemplaza V7 por bII7 (a un tritono de distancia, ej. Db7 por G7 en C, o Gb7 por C7 en F) porque ambos comparten exactamente el mismo tritono (3.ª y b7 intercambiadas).',
      'Sustitución de Disminuido 7 (Fig. 10): un acorde °7 construido un semitono debajo del siguiente acorde sustituye a un dominante secundario (ej. Cmaj7 – C#°7 [vii°7/ii] – Dm7 – D#°7 [vii°7/iii] – Em7) creando una línea de bajo cromática.',
    ],
    interactiveWidget: 'glossary',
    concepts: [
      {
        id: 'u12-five-techniques',
        title: '12.1 Las Cinco Técnicas Profesionales de Sustitución y Rearmonización',
        body: [
          '1) Embellecimiento (Sustitución Directa): enriquecer un acorde sin cambiar su función ni su fundamental (C → C6, Cmaj7, Cadd9, Cmaj9).',
          '2) Sustitución Diatónica: intercambiar acordes dentro de su misma familia funcional (ej. en C Mayor: cambiar Cmaj7 por Am7 o Em7; cambiar Fmaj7 por Dm7; cambiar G7 por Bm7b5).',
          '3) Dominantes Secundarios (Funcionales y No Funcionales): en C Mayor, A7 es V7/ii (resuelve a Dm7), B7 es V7/iii (a Em7), C7 es V7/IV (a Fmaj7), D7 es V7/V (a G7) y E7 es V7/vi (a Am7).',
          '4) Sustitución de Tritono (bII7): en ii–V–I (Dm7 – G7 – Cmaj7), sustituir G7 por Db7 produce Dm7 – Db7 – Cmaj7 con un movimiento cromático descendente impecable en el bajo (D → Db → C).',
          '5) Sustitución de Disminuido 7 y Sustitución de Arpegios: un acorde °7 funciona como V7b9 sin fundamental (B°7 = G7b9 sin G; C#°7 = A7b9 sin A). En improvisación, tocar el arpegio del grado iii (Em7) sobre Imaj7 (Cmaj7) produce exactamente 3–5–7–9 (sonoridad Cmaj9).',
        ],
        table: {
          headers: ['Familia Funcional', 'Grados en Mayor (Tríadas / 7.ªs)', 'Grados en Menor', 'Ejemplo de Sustitución en C'],
          rows: [
            ['Tónica (Reposo)', 'I, iii, vi · Imaj7, iii7, vi7', 'i, bIII · i7, bIIImaj7', 'Cmaj7 ↔ Am7 ↔ Em7'],
            ['Subdominante (Movimiento)', 'IV, ii · IVmaj7, ii7', 'iv, ii° · iv7, ii7b5', 'Fmaj7 ↔ Dm7'],
            ['Dominante (Tensión → Tónica)', 'V, vii° · V7, vii7b5 (+ bII7 tritono)', 'V7, vii°7 (+ bII7)', 'G7 ↔ Bm7b5 ↔ Db7 ↔ B°7'],
          ],
          transposeCols: [3],
        },
      },
    ],
    figures: [
      {
        id: 'edu-u12-dim-passing',
        fig: 'Ej. 12.1',
        title: 'Sustitución Cromática con Disminuidos 7 (Fig. 10, Track 94)',
        page: 'Unidad 12 · Rearmonización Completa',
        tracks: 'Track 94 · Audio interactivo',
        bpm: 96,
        subdivision: 'Blancas (Swing) · 4/4',
        origKeyPc: 0,
        scaleId: 'dim_wh',
        chordProg: 'Cmaj7 – C#°7 – Dm7 – D#°7 – Em7 – Am7 – Dm7 – B°7 – Cmaj7',
        description:
          'Ejemplo completo de bajos cromáticos ascendentes usando disminuidos de paso como sustitutos de dominantes secundarios (vii°7/ii y vii°7/iii) y vii°7 resolviendo a Imaj7.',
        tab: mkTab(2, [
          { n: [[4, 3], [3, 5], [2, 4], [1, 5]], p: 'Π', c: 'Cmaj7 (I)', bar: '1' },
          { n: [[4, 4], [3, 5], [2, 3], [1, 5]], p: 'Π', c: 'C#°7 (vii°7/ii)' },
          { n: [[4, 5], [3, 7], [2, 5], [1, 6]], p: 'Π', c: 'Dm7 (ii7)', bar: '2' },
          { n: [[4, 6], [3, 7], [2, 5], [1, 7]], p: 'Π', c: 'D#°7 (vii°7/iii)' },
          { n: [[4, 7], [3, 9], [2, 7], [1, 8]], p: 'Π', c: 'Em7 (iii7)', bar: '3' },
          { n: [[5, 5], [3, 5], [2, 5], [1, 5]], p: 'Π', c: 'Am7 (vi7)' },
          { n: [[4, 5], [3, 7], [2, 5], [1, 6]], p: 'Π', c: 'Dm7 (ii7)', bar: '4' },
          { n: [[4, 2], [3, 3], [2, 1], [1, 3]], p: 'Π', c: 'B°7 (vii°7)' },
          { n: [[4, 3], [3, 5], [2, 4], [1, 5]], d: 4, p: 'Π', c: 'Cmaj7 (I)', bar: '5' },
        ]),
      },
    ],
    quizzes: [
      {
        id: 'quiz-13',
        quizNumber: 13,
        title: 'Quiz #13 · Sustitución de Acordes y Rearmonización',
        subtitle: 'Las 11 preguntas exactas del Capítulo 13',
        questions: [
          { num: 1, prompt: '¿Qué tríadas pertenecen a la familia de Tónica en la escala mayor?', options: ['I, IV y V', 'I, iii y vi', 'ii, IV y vi', 'I, ii y iii'], correctIdx: 1, explanation: 'I, iii y vi comparten dos notas con la tónica y conforman la familia de Tónica.' },
          { num: 2, prompt: '¿Qué tríadas pertenecen a la familia de Tónica en la escala menor?', options: ['i y iv', 'i y bIII', 'i y bVI', 'i y v'], correctIdx: 1, explanation: 'En tonalidad menor, la familia de Tónica está formada por i y bIII.' },
          { num: 3, prompt: '¿Qué acordes de séptima pertenecen a la familia Subdominante de la escala mayor?', options: ['Imaj7 y vi7', 'IVmaj7 y ii7', 'V7 y vii7b5', 'iii7 y vi7'], correctIdx: 1, explanation: 'IVmaj7 y ii7 conforman la familia Subdominante.' },
          { num: 4, prompt: '¿Qué acordes de séptima pertenecen a la familia Dominante de la escala mayor?', options: ['V7 y vii7b5', 'IVmaj7 y V7', 'ii7 y V7', 'iii7 y V7'], correctIdx: 0, explanation: 'V7 y vii7b5 contienen el tritono con la sensible y conforman la familia Dominante.' },
          { num: 5, prompt: 'Verdadero o Falso: G7 contiene la nota sensible (leading tone) de C Mayor.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: la sensible de C Mayor es B, que es la 3.ª mayor de G7.' },
          { num: 6, prompt: 'Verdadero o Falso: A7 es un dominante secundario en la tonalidad de C Mayor.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: A7 es el V7/ii (dominante secundario de Dm7).' },
          { num: 7, prompt: 'Verdadero o Falso: En C Mayor, Bm7b5 es una sustitución diatónica para G7.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: ambos pertenecen a la familia Dominante y comparten B, D y F.' },
          { num: 8, prompt: 'Verdadero o Falso: En C Mayor, Ebm7 es una sustitución diatónica para Cmaj7.', options: ['Verdadero', 'Falso'], correctIdx: 1, explanation: 'Falso: Ebm7 no es diatónico a C Mayor (sus sustitutos diatónicos son Em7 y Am7).' },
          { num: 9, prompt: 'Verdadero o Falso: En C Mayor, D#°7 funciona como el vii°7 del acorde iii (Em7).', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: D# es la sensible de E (un semitono abajo), así que D#°7 = vii°7/iii.' },
          { num: 10, prompt: 'Verdadero o Falso: Un dominante secundario FUNCIONAL resuelve a su acorde I o i objetivo en la progresión.', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: se llama funcional cuando efectivamente resuelve una 5.ª justa hacia abajo a su destino.' },
          { num: 11, prompt: 'Verdadero o Falso: En la tonalidad de F Mayor, Gb7 puede usarse como sustitución de tritono (flat-five) para el acorde V (C7).', options: ['Verdadero', 'Falso'], correctIdx: 0, explanation: 'Verdadero: Gb está exactamente a un tritono de C, y Gb7 (Bb–Fb/E) comparte el mismo tritono que C7 (E–Bb).' },
        ],
      },
    ],
  },
];
