import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPitchClass,
  formatNoteName,
  formatChordSymbol,
  formatProgressionText,
  formatTuningStrings,
  formatKeyLabel,
  formatNoteRange,
  formatScaleTitle,
  parseAnyNoteName,
} from './musicNotation.ts';
import { translateTextToEn, getSeoMetaForRoute } from '../i18n/dictionary.ts';
import {
  extractLocaleFromPath,
  stripLocalePrefix,
  buildLocalizedRoutePath,
  parseLocalizedRoutePath,
  parseRoutePath,
} from './urlRouter.ts';
import { injectLocalizedHtml } from '../../server.ts';

test('formatPitchClass converts all 12 pitch classes in sharps and flats', () => {
  assert.equal(formatPitchClass(0, false, 'anglo'), 'C');
  assert.equal(formatPitchClass(0, false, 'solfege'), 'Do');
  assert.equal(formatPitchClass(1, false, 'solfege'), 'Do#');
  assert.equal(formatPitchClass(1, true, 'solfege'), 'Reb');
  assert.equal(formatPitchClass(6, false, 'solfege'), 'Fa#');
  assert.equal(formatPitchClass(6, true, 'solfege'), 'Solb');
  assert.equal(formatPitchClass(10, true, 'solfege'), 'Sib');
  assert.equal(formatPitchClass(11, false, 'solfege'), 'Si');
  assert.equal(formatPitchClass(-1, false, 'solfege'), 'Si');
});

test('formatNoteName handles enharmonics, double accidentals, octaves, lowercase strings, and clusters', () => {
  assert.equal(formatNoteName('F#', 'solfege'), 'Fa#');
  assert.equal(formatNoteName('Bb', 'solfege'), 'Sib');
  assert.equal(formatNoteName('Cb', 'solfege'), 'Dob');
  assert.equal(formatNoteName('E#', 'solfege'), 'Mi#');
  assert.equal(formatNoteName('B#', 'solfege'), 'Si#');
  assert.equal(formatNoteName('Fb', 'solfege'), 'Fab');
  assert.equal(formatNoteName('F𝄪', 'solfege'), 'Fa𝄪');
  assert.equal(formatNoteName('B𝄫', 'solfege'), 'Si𝄫');
  assert.equal(formatNoteName('C4', 'solfege'), 'Do4');
  assert.equal(formatNoteName('e', 'solfege'), 'mi');
  assert.equal(formatNoteName('F#/Gb', 'solfege'), 'Fa#/Solb');
  assert.equal(formatNoteName('C · C# · D', 'solfege'), 'Do · Do# · Re');
  assert.equal(formatNoteName('C·C#\nD', 'solfege'), 'Do·Do#\nRe');
  assert.equal(formatNoteName('F#', 'anglo'), 'F#');
});

test('formatChordSymbol converts complex chords and preserves prose/Roman numerals', () => {
  assert.equal(formatChordSymbol('Cm7', 'solfege'), 'Dom7');
  assert.equal(formatChordSymbol('G7sus4(b9)', 'solfege'), 'Sol7sus4(b9)');
  assert.equal(formatChordSymbol('Dø', 'solfege'), 'Reø');
  assert.equal(formatChordSymbol('Eb°7', 'solfege'), 'Mib°7');
  assert.equal(formatChordSymbol('CΔ(5+)', 'solfege'), 'DoΔ(5+)');
  assert.equal(formatChordSymbol('A/C#', 'solfege'), 'La/Do#');
  assert.equal(formatChordSymbol('C / Am', 'solfege'), 'Do / Lam');
  assert.equal(formatChordSymbol('F#m/Gbm', 'solfege'), 'Fa#m/Solbm');
  assert.equal(formatChordSymbol('Bbmaj7#11', 'solfege'), 'Sibmaj7#11');
  assert.equal(formatChordSymbol('C Am F G', 'solfege'), 'Do Lam Fa Sol');
  assert.equal(formatChordSymbol('Cm7', 'anglo'), 'Cm7');
});

test('formatProgressionText converts chord progressions while keeping Roman numerals intact', () => {
  assert.equal(formatProgressionText('Dm7 – G7 – Cmaj7', 'solfege'), 'Rem7 – Sol7 – Domaj7');
  assert.equal(formatProgressionText('ii7 – V7 – Imaj7', 'solfege'), 'ii7 – V7 – Imaj7');
  assert.equal(formatProgressionText('A/C# → D → E7', 'solfege'), 'La/Do# → Re → Mi7');
});

test('formatTuningStrings, formatKeyLabel, formatNoteRange, and parseAnyNoteName', () => {
  assert.deepEqual(formatTuningStrings(['E', 'A', 'D', 'G', 'B', 'e'], 'solfege'), [
    'Mi',
    'La',
    'Re',
    'Sol',
    'Si',
    'mi',
  ]);
  assert.equal(formatKeyLabel(1, 'anglo'), 'C# / Db');
  assert.equal(formatKeyLabel(1, 'solfege'), 'Do# / Reb');
  assert.equal(formatNoteRange('C3–C5', 'solfege'), 'Do3–Do5');

  assert.deepEqual(parseAnyNoteName('Do#'), { letter: 'C', acc: '#' });
  assert.deepEqual(parseAnyNoteName('Sib'), { letter: 'B', acc: 'b' });
  assert.deepEqual(parseAnyNoteName('Solb'), { letter: 'G', acc: 'b' });
  assert.deepEqual(parseAnyNoteName('Fa𝄪'), { letter: 'F', acc: '##' });
  assert.deepEqual(parseAnyNoteName('F#'), { letter: 'F', acc: '#' });

  assert.equal(formatScaleTitle('C Major / Ionian (#1)', 'solfege'), 'Do Major / Ionian (#1)');
  assert.equal(formatScaleTitle('F# Pentatónica Menor', 'solfege'), 'Fa# Pentatónica Menor');
  assert.equal(formatScaleTitle('Bb Melodic Minor', 'solfege'), 'Sib Melodic Minor');
  assert.equal(formatScaleTitle('C Major / Ionian (#1)', 'anglo'), 'C Major / Ionian (#1)');
});

test('translateTextToEn handles exact UI terms, templates, and prose while preserving chord symbols', () => {
  assert.equal(translateTextToEn('Escalas y Arpegios'), 'Scales & Arpeggios');
  assert.equal(translateTextToEn('Cuaderno de Estudio'), 'Study Workbook');
  assert.equal(translateTextToEn('Parte'), 'Part');
  assert.equal(translateTextToEn('Buscar...'), 'Search...');
  assert.equal(translateTextToEn('Notación:'), 'Notation:');
  assert.equal(translateTextToEn('Cambiar afinación'), 'Change tuning');
  assert.equal(translateTextToEn('Biblioteca (15 Módulos)'), 'Library (15 Modules)');
  assert.equal(translateTextToEn('Educación y Docencia'), 'Education & Teaching');
  assert.equal(translateTextToEn('Índice Activo'), 'Active Index');
  assert.equal(translateTextToEn('Filtrar sección...'), 'Filter section...');
  assert.equal(translateTextToEn('ESCALAS & ARPEGIOS'), 'SCALES & ARPEGGIOS');
  assert.equal(translateTextToEn('Bloque 1 · Fundamentos'), 'Block 1 · Fundamentals');
  assert.equal(translateTextToEn('Bloque 2 · Modos Griegos'), 'Block 2 · Greek Modes');
  assert.equal(translateTextToEn('3.ª'), '3rd');
  assert.equal(translateTextToEn('Escala Mayor Diatónica y Escala Menor Antigua'), 'Diatonic Major Scale & Natural Minor Scale');
  assert.equal(translateTextToEn('Círculo de Quintas Interactivo'), 'Interactive Circle of Fifths');
  assert.equal(translateTextToEn('Escalas (1609)'), 'Scales (1609)');
  assert.equal(translateTextToEn('Progresiones (187)'), 'Progressions (187)');
  assert.equal(translateTextToEn('Parte XV · Círculo de Quintas'), 'Part XV · Circle of Fifths');
  assert.equal(translateTextToEn('Lección 3 de 12'), 'Lesson 3 of 12');
  assert.equal(translateTextToEn('Dm7'), 'Dm7');
  assert.equal(translateTextToEn('Fa#'), 'Fa#');

  const translatedProse = translateTextToEn('Haz clic en el acorde Cmaj7 para escuchar las notas en el diapasón.');
  assert.ok(translatedProse.includes('Cmaj7'), 'chord symbol must be preserved');
  assert.ok(translatedProse.toLowerCase().includes('fretboard'), 'domain terms must translate');
});

test('Localized URL routing extracts /es and /en prefixes and supports English aliases', () => {
  assert.equal(extractLocaleFromPath('/en/circulo-de-quintas'), 'en');
  assert.equal(extractLocaleFromPath('/es/escalas-y-arpegios'), 'es');
  assert.equal(extractLocaleFromPath('/escalas-y-arpegios'), null);
  assert.equal(stripLocalePrefix('/en/circulo-de-quintas'), '/circulo-de-quintas');

  const parsedEn = parseLocalizedRoutePath('/en/circle-of-fifths');
  assert.equal(parsedEn.locale, 'en');
  assert.equal(parsedEn.part, 15);

  const parsedEs = parseLocalizedRoutePath('/es/circulo-de-quintas/toroide-tonnetz');
  assert.equal(parsedEs.locale, 'es');
  assert.equal(parsedEs.part, 15);
  assert.equal(parsedEs.sectionSlug, 'toroide-tonnetz');

  // Backward compatibility of parseRoutePath even with locale prefix
  assert.equal(parseRoutePath('/en/circulo-de-quintas').part, 15);
  assert.equal(buildLocalizedRoutePath('en', 15), '/en/circulo-de-quintas');
  assert.equal(buildLocalizedRoutePath('es', 1), '/es/escalas-y-arpegios');
});

test('SSR injectLocalizedHtml injects localized <html lang>, <title>, meta, hreflang, and safe JSON payload', () => {
  const sampleHtml = `<!doctype html>
<html lang="es">
  <head>
    <title>Default</title>
    <meta name="description" content="Default desc" />
    <meta property="og:title" content="Default" />
    <meta property="og:description" content="Default desc" />
  </head>
  <body><div id="root"></div></body>
</html>`;

  const enRes = injectLocalizedHtml(sampleHtml, '/en/circulo-de-quintas');
  assert.equal(enRes.locale, 'en');
  assert.equal(enRes.part, 15);
  assert.ok(enRes.html.includes('<html lang="en">'));
  assert.ok(enRes.html.includes(getSeoMetaForRoute('en', 15).title));
  assert.ok(enRes.html.includes('hreflang="en"'));
  assert.ok(enRes.html.includes('hreflang="es"'));
  assert.ok(enRes.html.includes('window.__INITIAL_I18N__='));

  const esRes = injectLocalizedHtml(sampleHtml, '/es/circulo-de-quintas');
  assert.equal(esRes.locale, 'es');
  assert.ok(esRes.html.includes('<html lang="es">'));
  assert.ok(esRes.html.includes(getSeoMetaForRoute('es', 15).title));

  // Security: malicious path payload must never break out of <script> or HTML
  const xssRes = injectLocalizedHtml(sampleHtml, '/en/"><script>alert(1)</script>');
  assert.equal(xssRes.locale, 'en');
  assert.ok(!xssRes.html.includes('<script>alert(1)</script>'));
});
