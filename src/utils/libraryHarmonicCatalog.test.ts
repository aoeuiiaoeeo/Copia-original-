import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIBRARY_PROGRESSIONS,
  LIBRARY_SCALES,
  filterLibraryProgressions,
  filterLibraryScales,
  getCochraneScaleChapters,
  getProgressionBooksMeta,
  getScaleBooksMeta,
  resolveLibraryProgressionForKey,
  resolveLibraryScaleForKey,
} from './libraryHarmonicCatalog';
import { parseChordToken, parseProgressionString } from './harmonicGeometry';

test('parseChordToken handles complex book chord notations and rejects non-chord prose', () => {
  const slash = parseChordToken('A/C#');
  assert.ok(slash);
  assert.equal(slash.rootPc, 9);
  assert.equal(slash.quality, 'maj');

  const delta = parseChordToken('CΔ');
  assert.ok(delta);
  assert.equal(delta.rootPc, 0);
  assert.equal(delta.hasMajor7th, true);

  const minDelta = parseChordToken('CmΔ');
  assert.ok(minDelta);
  assert.equal(minDelta.quality, 'min');
  assert.equal(minDelta.hasMajor7th, true);

  const susAlt = parseChordToken('G7sus4(b9)');
  assert.ok(susAlt);
  assert.equal(susAlt.rootPc, 7);
  assert.equal(susAlt.hasMinor7th, true);

  const halfDim = parseChordToken('Dø');
  assert.ok(halfDim);
  assert.equal(halfDim.quality, 'dim');
  assert.equal(halfDim.hasMinor7th, true);

  const dim7 = parseChordToken('Eb°7');
  assert.ok(dim7);
  assert.equal(dim7.quality, 'dim');
  assert.deepEqual(dim7.pitchClasses, [3, 6, 9, 0]);

  const augMaj7 = parseChordToken('CΔ(5+)');
  assert.ok(augMaj7);
  assert.equal(augMaj7.quality, 'aug');
  assert.equal(augMaj7.hasMajor7th, true);

  const dom9 = parseChordToken('Ab9');
  assert.ok(dom9);
  assert.equal(dom9.rootPc, 8);
  assert.equal(dom9.hasMinor7th, true);

  // Prose words must NOT parse as chords
  assert.equal(parseChordToken('Blues'), null);
  assert.equal(parseChordToken('compases'), null);
  assert.equal(parseChordToken('En'), null);
  assert.equal(parseChordToken('Pos.'), null);
});

test('all book scale sources are populated in LIBRARY_SCALES', () => {
  const books = getScaleBooksMeta();
  const ids = new Set(books.map((b) => b.id));
  for (const required of [
    'part1_crespo',
    'part2_latarski',
    'part7_patterns',
    'part8_cochrane',
    'part9_orbits',
    'part10_stump',
    'part11_theory',
    'part13_leavitt',
  ] as const) {
    assert.ok(ids.has(required), `Missing scale book ${required}`);
  }
  assert.ok(LIBRARY_SCALES.length > 900, `Expected >900 total scales across all books, got ${LIBRARY_SCALES.length}`);
  assert.ok(getCochraneScaleChapters().length >= 5, 'Expected Cochrane chapters');
});

test('all book progression sources are populated in LIBRARY_PROGRESSIONS', () => {
  const books = getProgressionBooksMeta();
  const ids = new Set(books.map((b) => b.id));
  for (const required of [
    'part1_crespo',
    'part3_chords',
    'part10_stump',
    'part11_theory',
    'part12_linear',
    'part13_leavitt',
    'part15_geometry',
  ] as const) {
    assert.ok(ids.has(required), `Missing progression book ${required}`);
  }
  assert.ok(
    LIBRARY_PROGRESSIONS.length >= 100,
    `Expected >=100 total real progressions across all books, got ${LIBRARY_PROGRESSIONS.length}`
  );
});

test('every scale resolves cleanly to valid pitch classes and ascending MIDIs across keys', () => {
  for (const sc of LIBRARY_SCALES) {
    assert.ok(sc.semitones.length >= 2, `Scale ${sc.id} has <2 semitones`);
    assert.equal(sc.semitones[0], 0, `Scale ${sc.id} must start at 0`);
    const resolvedC = resolveLibraryScaleForKey(sc, 0, false);
    const resolvedD = resolveLibraryScaleForKey(sc, 2, false);
    assert.equal(resolvedC.pcs[0], 0);
    assert.equal(resolvedD.pcs[0], 2);
    assert.equal(resolvedC.midis.length, sc.semitones.length + 1);
    for (let i = 1; i < resolvedC.midis.length; i++) {
      assert.ok(resolvedC.midis[i] > resolvedC.midis[i - 1], `MIDIs must ascend for ${sc.id}`);
    }
  }
});

test('every progression transposes cleanly and parses into >=2 valid chords', () => {
  for (const pr of LIBRARY_PROGRESSIONS) {
    for (const keyPc of [0, 5, 9]) {
      const resolved = resolveLibraryProgressionForKey(pr, keyPc, keyPc === 5);
      assert.ok(
        resolved.chords.length >= 2,
        `Progression ${pr.id} ("${pr.rawChordsText}") failed in key ${keyPc}: got "${resolved.chordsText}"`
      );
      const reparsed = parseProgressionString(resolved.chordsText);
      assert.equal(reparsed.length, resolved.chords.length);
      for (const ch of reparsed) {
        assert.ok(ch.pitchClasses.length >= 2);
        assert.ok(ch.rootPc >= 0 && ch.rootPc <= 11);
      }
    }
  }
});

test('filtering works for both scales and progressions across books and search queries', () => {
  const stumpHarmonic = filterLibraryScales('part10_stump', 'armonica');
  assert.ok(stumpHarmonic.length > 0, 'Should find Harmonic Minor in Joe Stump');

  const ligonStandards = filterLibraryProgressions('part12_linear', 'Rhythm Changes');
  assert.ok(ligonStandards.length > 0, 'Should find Rhythm Changes in Bert Ligon');

  const cochranePents = filterLibraryScales('part8_cochrane', '', 'Cap. 9 · Pentatónicas Pequeñas');
  assert.ok(cochranePents.length > 0, 'Should filter Cochrane Chapter 9 pentatonics');

  const commonMajPent = filterLibraryScales('part8_cochrane', 'Common Major Pentatonic');
  assert.ok(commonMajPent.length > 0, 'Should decode real Cochrane mode names (not fallback Modo 1)');
  assert.deepEqual(commonMajPent[0].semitones, [0, 2, 4, 7, 9]);
});
