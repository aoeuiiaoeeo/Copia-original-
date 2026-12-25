import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HARMONICA_KEYS,
  getHarmonicaKeyOption,
  getHarmonicaLayout,
  getHarmonicaPositionInfo,
  mapMidiToHarmonicaTab,
  renderHarmonicaDiagramSVG,
  formatHarmonicaGuideHTML,
} from './harmonicaEngine.ts';
import {
  LATARSKI_KEYS,
  TUNINGS,
  BASS_TUNINGS,
  buildTransposedTones,
  applyTuning,
  getEngineSnapshot,
  setEngineState,
} from './workbookEngine.js';

describe('Harmonica 10-hole Richter Engine', () => {
  it('exposes standard C, G, A, D, F, Bb common keys and 12 total keys', () => {
    assert.equal(HARMONICA_KEYS.length, 12);
    const commonIds = HARMONICA_KEYS.filter((k) => k.common).map((k) => k.id);
    assert.deepEqual(commonIds, ['C', 'G', 'A', 'D', 'F', 'Bb']);
    assert.equal(getHarmonicaKeyOption(0).id, 'C');
    assert.equal(getHarmonicaKeyOption(0).label, 'Do (C)');
    assert.equal(getHarmonicaKeyOption(7).id, 'G');
    assert.equal(getHarmonicaKeyOption(7).label, 'Sol (G)');
  });

  it('produces exact Richter blow/draw MIDI notes for C harmonica', () => {
    const layout = getHarmonicaLayout(0); // C4 = 60
    assert.deepEqual(
      layout.blow.map((n) => n.midi),
      [60, 64, 67, 72, 76, 79, 84, 88, 91, 96]
    );
    assert.deepEqual(
      layout.draw.map((n) => n.midi),
      [62, 67, 71, 74, 77, 81, 83, 86, 89, 93]
    );
  });

  it('produces exact Richter blow/draw MIDI notes for G harmonica', () => {
    const layout = getHarmonicaLayout(7); // G3 = 55
    assert.equal(layout.blow[0].midi, 55); // G3
    assert.equal(layout.blow[3].midi, 67); // G4 (+4)
    assert.equal(layout.draw[3].midi, 69); // A4 (-4)
    assert.equal(layout.blow[9].midi, 91); // G6 (+10)
  });

  it('maps chromatic notes across all 12 pitch classes with blow/draw/bends', () => {
    for (let pc = 0; pc < 12; pc++) {
      const mapped = mapMidiToHarmonicaTab(60 + pc, 0);
      assert.equal(mapped.pc, pc, `Expected pitch class ${pc} on C harp`);
      assert.ok(mapped.hole >= 1 && mapped.hole <= 10);
      assert.ok(mapped.action === 'blow' || mapped.action === 'draw');
    }

    // Middle C (72) on C harp -> +4 blow
    const c5 = mapMidiToHarmonicaTab(72, 0);
    assert.equal(c5.symbol, '+4');
    assert.equal(c5.action, 'blow');

    // D5 (74) on C harp -> -4 draw
    const d5 = mapMidiToHarmonicaTab(74, 0);
    assert.equal(d5.symbol, '-4');
    assert.equal(d5.action, 'draw');

    // Db5 (73) on C harp -> -4' draw bend
    const db5 = mapMidiToHarmonicaTab(73, 0);
    assert.equal(db5.symbol, "-4'");
    assert.equal(db5.bend, 1);

    // Auto-folds low guitar/bass note (E2 = 40) cleanly into harp range
    const lowE = mapMidiToHarmonicaTab(40, 0);
    assert.equal(lowE.pc, 4); // E
    assert.ok(lowE.midi >= 60 && lowE.midi <= 96);
  });

  it('computes harmonica positions accurately (Straight / Cross / Slant)', () => {
    assert.equal(getHarmonicaPositionInfo(0, 0).position, 1); // C harp in C = 1st
    assert.ok(getHarmonicaPositionInfo(0, 0).style.length > 0);
    assert.ok(getHarmonicaPositionInfo(0, 0).styleHint.length > 0);
    assert.equal(getHarmonicaPositionInfo(0, 7).position, 2); // C harp in G = 2nd (Cross)
    assert.equal(getHarmonicaPositionInfo(0, 2).position, 3); // C harp in D = 3rd
    assert.equal(getHarmonicaPositionInfo(7, 2).position, 2); // G harp in D = 2nd (Cross)
    assert.equal(getHarmonicaPositionInfo(9, 4).position, 2); // A harp in E = 2nd (Cross)
  });

  it('renders valid interactive SVG markup and clickable guide HTML', () => {
    const tones = buildTransposedTones(
      [
        [0, '1'],
        [2, '2'],
        [4, '3'],
        [5, '4'],
        [7, '5'],
        [9, '6'],
        [11, '7'],
      ],
      0,
      false
    );
    const svg = renderHarmonicaDiagramSVG({
      harmonicaKeyPc: 0,
      tones,
      rootPc: 0,
      darkMode: true,
    });
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.includes('↑ Soplar'));
    assert.ok(svg.includes('↓ Aspirar'));
    assert.ok(svg.includes('data-midi="72"'));

    const guide = formatHarmonicaGuideHTML(
      [
        { midi: 72, note: 'C', durBeats: 0.5 },
        { midi: 74, note: 'D', durBeats: 0.5 },
        { isRest: true, durBeats: 0.5 },
      ],
      0
    );
    assert.ok(guide.includes('↑4 (C)'));
    assert.ok(guide.includes('↓4 (D)'));
    assert.ok(guide.includes('data-is-rest="1"'));
  });
});

describe('Transposition & Tuning Verification', () => {
  it('transposes major scale intervals cleanly across all 12 keys', () => {
    const majorPairs: [number, string][] = [
      [0, '1'],
      [2, '2'],
      [4, '3'],
      [5, '4'],
      [7, '5'],
      [9, '6'],
      [11, '7'],
    ];
    for (const k of LATARSKI_KEYS) {
      const tones = buildTransposedTones(majorPairs, k.pc, k.preferFlats);
      assert.equal(tones.length, 7);
      assert.equal(tones[0].pc, k.pc);
      assert.equal(tones[4].pc, (k.pc + 7) % 12);
    }
  });

  it('applies guitar and bass tunings (4/5/6 strings) and harmonica instrument state cleanly', () => {
    setEngineState({ instrument: 'guitar', tuningId: 'drop_d', keyPc: 2 });
    let snap = getEngineSnapshot();
    assert.equal(snap.currentTuningId, 'drop_d');
    assert.deepEqual(snap.STRING_OPEN_MIDI, TUNINGS.find((t) => t.id === 'drop_d')?.midi);
    assert.equal(snap.keyPc, 2);

    setEngineState({ instrument: 'bass', bassStrings: 5, tuningId: 'bass5_standard', keyPc: 7 });
    snap = getEngineSnapshot();
    assert.equal(snap.currentInstrument, 'bass');
    assert.equal(snap.currentBassStrings, 5);
    assert.deepEqual(snap.STRING_OPEN_MIDI, BASS_TUNINGS.find((t) => t.id === 'bass5_standard')?.midi);
    assert.equal(snap.keyPc, 7);

    // Restore standard guitar
    applyTuning('standard');
    setEngineState({ instrument: 'guitar', tuningId: 'standard', keyPc: 0 });
  });
});
