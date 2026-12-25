import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PART_SLUGS,
  buildRoutePath,
  parseRoutePath,
  resolveSectionIdFromSlug,
  slugifyText,
} from './urlRouter';
import {
  SearchItem,
  normalizeSearchText,
  rankSearchItems,
  splitHighlightSegments,
} from './globalSearch';

test('slugifyText strips accents and formats musical symbols cleanly', () => {
  assert.equal(slugifyText('Escalas & Arpegios'), 'escalas-y-arpegios');
  assert.equal(slugifyText('Lección 8 · Dórica y Mixolidia'), 'leccion-8-dorica-y-mixolidia');
  assert.equal(slugifyText('Acorde CΔ / m7(b5)'), 'acorde-cmaj7-m7-b5');
});

test('buildRoutePath omits section slug on covers and includes slug on lessons', () => {
  assert.equal(buildRoutePath(1, 'sec-cover', 'Portada', 'sec-cover'), '/escalas-y-arpegios');
  assert.equal(
    buildRoutePath(1, 'sec-l8', 'Lección 8 · Escala Dórica', 'sec-cover'),
    '/escalas-y-arpegios/leccion-8-escala-dorica'
  );
  assert.equal(buildRoutePath(14, 'sec-pitch-trainer', 'Pitch Trainer', 'sec-pitch-trainer'), '/pitch-trainer');
  assert.equal(buildRoutePath(15, 'sec-cof-wheel', '1. Círculo de Quintas', 'sec-cof-wheel'), '/circulo-de-quintas');
  assert.equal(
    buildRoutePath(15, 'sec-spiral-array', '3. Spiral Array Model 3D', 'sec-cof-wheel'),
    '/circulo-de-quintas/3-spiral-array-model-3d'
  );
  assert.equal(Object.keys(PART_SLUGS).length, 15);
});

test('parseRoutePath handles clean slugs, spaces, aliases, and nested sections', () => {
  assert.deepEqual(parseRoutePath('/'), { part: null, sectionSlug: null });
  assert.deepEqual(parseRoutePath('/escalas-y-arpegios'), { part: 1, sectionSlug: null });
  assert.deepEqual(parseRoutePath('/escalas%20y%20arpegios'), { part: 1, sectionSlug: null });
  assert.deepEqual(parseRoutePath('/acordes'), { part: 3, sectionSlug: null });
  assert.deepEqual(parseRoutePath('/circulo-de-quintas'), { part: 15, sectionSlug: null });
  assert.deepEqual(parseRoutePath('/tonnetz/sec-spiral-array'), { part: 15, sectionSlug: 'sec-spiral-array' });
  assert.deepEqual(parseRoutePath('/leavitt/vol-2-c3'), { part: 13, sectionSlug: 'vol-2-c3' });
  assert.deepEqual(parseRoutePath('/teoria-musical-integral/sec-edu-u5/'), {
    part: 11,
    sectionSlug: 'sec-edu-u5',
  });
  assert.deepEqual(parseRoutePath('/ruta-desconocida'), { part: null, sectionSlug: null });
});

test('resolveSectionIdFromSlug matches ids, labels, and truncated slugs', () => {
  const entries = [
    { id: 'sec-cover', label: 'Portada · Néstor Crespo' },
    { id: 'sec-l8', label: 'Lección 8 · Escala Dórica y Escala Mixolidia' },
    { id: 'sec-l11', label: 'Lección 11 · Escala Menor Armónica y Escala Menor Melódica' },
  ];
  assert.equal(resolveSectionIdFromSlug(1, 'sec-l8', entries), 'sec-l8');
  assert.equal(
    resolveSectionIdFromSlug(1, 'leccion-8-escala-dorica-y-escala-mixolidia', entries),
    'sec-l8'
  );
  assert.equal(resolveSectionIdFromSlug(1, 'leccion-11-escala-menor-armonica', entries), 'sec-l11');
  assert.equal(resolveSectionIdFromSlug(1, 'menor-melodica', entries), 'sec-l11');
});

test('rankSearchItems performs accent-insensitive multi-token ranking and musical symbol lookup', () => {
  const sample: SearchItem[] = [
    {
      id: 'm1',
      part: 1,
      partRoman: 'I',
      partTitle: 'Néstor Crespo',
      category: 'scales',
      kind: 'module',
      title: 'Escalas & Arpegios',
      subtitle: '20 Lecciones',
      keywords: 'nestor crespo modos',
      sectionId: 'sec-cover',
      routePath: '/escalas-y-arpegios',
    },
    {
      id: 's8',
      part: 1,
      partRoman: 'I',
      partTitle: 'Néstor Crespo',
      category: 'scales',
      kind: 'section',
      title: 'Lección 8 · Escala Dórica y Mixolidia',
      subtitle: 'Modos griegos',
      keywords: 'dorico mixolidio modos',
      sectionId: 'sec-l8',
      routePath: '/escalas-y-arpegios/leccion-8-escala-dorica-y-mixolidia',
    },
    {
      id: 'c1',
      part: 3,
      partRoman: 'III',
      partTitle: 'Biblioteca de Acordes',
      category: 'chords',
      kind: 'chord',
      title: 'm7(b5) · Semidisminuido (ø)',
      subtitle: 'Séptima',
      keywords: 'half diminished locrio',
      sectionId: 'sec-chords-gallery',
      routePath: '/biblioteca-de-acordes/m7b5',
    },
  ];

  assert.ok(normalizeSearchText('Dórica').includes('dorica'));
  const dorico = rankSearchItems(sample, 'dorica');
  assert.equal(dorico.total, 1);
  assert.equal(dorico.results[0].id, 's8');

  const semi = rankSearchItems(sample, 'm7b5');
  assert.equal(semi.total, 1);
  assert.equal(semi.results[0].id, 'c1');

  const onlyChords = rankSearchItems(sample, 'acorde', 'chords');
  assert.equal(onlyChords.results[0].part, 3);

  const empty = rankSearchItems(sample, '');
  assert.equal(empty.total, 1); // modules only when query is empty in 'all'
  assert.equal(empty.results[0].id, 'm1');
});

test('splitHighlightSegments highlights accent-insensitive matches safely', () => {
  const segs = splitHighlightSegments('Lección 8 · Escala Dórica', 'dorica');
  assert.equal(segs.some((s) => s.match && s.text === 'Dórica'), true);
});
