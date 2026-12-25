import test from 'node:test';
import assert from 'node:assert/strict';
import { COCHRANE_EXTRA_CHAPTERS } from './cochraneExtraChapters';
import { LINEAR_HARMONY_MODULES } from './linearHarmonyData';
import { LINEAR_HARMONY_EXTRA_FIGURES, pitchNameToMidi } from './linearHarmonyExpansion';
import { MODERN_METHOD_EXTRA_FIGURES } from './modernMethodExpansion';
import { MODERN_METHOD_VOL1_SECTION1_CHAPTERS } from './modernMethodVol1DataA';
import { MODERN_METHOD_VOL1_SECTION2_CHAPTERS } from './modernMethodVol1DataB';
import { MODERN_METHOD_VOL2_SECTION1_CHAPTERS } from './modernMethodVol2DataA';
import { MODERN_METHOD_VOL2_SECTION2_CHAPTERS } from './modernMethodVol2DataB';
import { MODERN_METHOD_VOL3_SECTION1_CHAPTERS } from './modernMethodVol3DataA';
import { MODERN_METHOD_VOL3_SECTION2_CHAPTERS } from './modernMethodVol3DataB';

const DEG_BASE: Record<string, number> = {
  '1': 0,
  '2': 2,
  '3': 4,
  '4': 5,
  '5': 7,
  '6': 9,
  '7': 11,
};

function parseFormulaToSemis(formula: string): number[] {
  return formula
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const m = tok.match(/^(b+|#+|♮)?([1-7])$/);
      assert.ok(m, `Invalid degree token "${tok}" in formula "${formula}"`);
      const acc = m[1] || '';
      const base = DEG_BASE[m[2]];
      let delta = 0;
      if (acc.startsWith('b')) delta = -acc.length;
      else if (acc.startsWith('#')) delta = acc.length;
      return ((base + delta) % 12 + 12) % 12;
    });
}

test('Parte VIII (Cochrane 2.ª Ed.): 17 nuevos grupos (Caps. 16, 17, 18) con 133 modos matemáticamente válidos', () => {
  assert.equal(COCHRANE_EXTRA_CHAPTERS.length, 17);
  const totalModes = COCHRANE_EXTRA_CHAPTERS.reduce((acc, g) => acc + g.modes.length, 0);
  assert.equal(totalModes, 133);

  const ids = new Set<string>();
  for (const grp of COCHRANE_EXTRA_CHAPTERS) {
    assert.ok(!ids.has(grp.id), `Duplicate Cochrane group ID: ${grp.id}`);
    ids.add(grp.id);
    for (const [label, formula] of grp.modes) {
      const semis = parseFormulaToSemis(formula);
      const unique = new Set(semis);
      assert.equal(
        unique.size,
        semis.length,
        `Duplicate pitch classes in ${grp.id} (${label}): "${formula}"`
      );
      if (grp.id.startsWith('c16-')) {
        assert.equal(semis.length, 8, `Cap. 16 octatonic mode must have 8 notes: ${label}`);
      } else if (grp.id.startsWith('c17n-')) {
        assert.equal(semis.length, 9, `Cap. 17 nonatonic mode must have 9 notes: ${label}`);
      }
    }
  }
});

test('Parte XII (Bert Ligon): todas las transcripciones, ejercicios Cap. X y Apéndices I–III son válidos', () => {
  const allModuleIds = new Set(LINEAR_HARMONY_MODULES.map((m) => m.id));
  for (const targetId of Object.keys(LINEAR_HARMONY_EXTRA_FIGURES)) {
    assert.ok(allModuleIds.has(targetId), `Orphan Ligon expansion target module: ${targetId}`);
  }

  const allFigures = LINEAR_HARMONY_MODULES.flatMap((m) => m.figures || []);
  assert.ok(allFigures.length >= 45, `Expected >= 45 notated Ligon figures, got ${allFigures.length}`);

  const figIds = new Set<string>();
  for (const fig of allFigures) {
    assert.ok(!figIds.has(fig.id), `Duplicate Ligon figure ID: ${fig.id}`);
    figIds.add(fig.id);
    assert.ok(fig.tab.length >= 4, `Ligon figure too short: ${fig.id}`);
    for (const ev of fig.tab) {
      assert.ok((ev.d ?? 0.25) > 0, `Non-positive duration in ${fig.id}`);
      const notes: [number, number][] = Array.isArray(ev.n[0])
        ? (ev.n as [number, number][])
        : [ev.n as [number, number]];
      for (const [s, f] of notes) {
        assert.ok(s >= 0 && s <= 5, `Invalid string in ${fig.id}: [${s}, ${f}]`);
        assert.ok(f >= 0 && f <= 22, `Invalid fret in ${fig.id}: [${s}, ${f}]`);
      }
    }
  }

  // Must include all 3 Etudes + full Lou Donaldson & Tom Harrell Chorus I
  for (const requiredId of [
    'lh-app1-etude1',
    'lh-app1-etude2',
    'lh-app1-etude3',
    'lh-app2-donaldson-full',
    'lh-app3-harrell-bridge',
    'lh-ch10-ex1-1',
    'lh-ch10-prog6-giant',
  ]) {
    assert.ok(figIds.has(requiredId), `Missing required Bert Ligon piece: ${requiredId}`);
  }

  // Sanity check pitch parser
  assert.equal(pitchNameToMidi('C4'), 60);
  assert.equal(pitchNameToMidi('A4'), 69);
  assert.equal(pitchNameToMidi('Bb4'), 70);
});

test('Parte XIII (William Leavitt Vols. 1–3): cubre los 36 capítulos con dúos (G1+G2), Reading Studies y solos completos', () => {
  const baseChapters = [
    ...MODERN_METHOD_VOL1_SECTION1_CHAPTERS,
    ...MODERN_METHOD_VOL1_SECTION2_CHAPTERS,
    ...MODERN_METHOD_VOL2_SECTION1_CHAPTERS,
    ...MODERN_METHOD_VOL2_SECTION2_CHAPTERS,
    ...MODERN_METHOD_VOL3_SECTION1_CHAPTERS,
    ...MODERN_METHOD_VOL3_SECTION2_CHAPTERS,
  ];
  assert.equal(baseChapters.length, 36);
  const validChapterIds = new Set(baseChapters.map((c) => c.id));

  for (const chId of Object.keys(MODERN_METHOD_EXTRA_FIGURES)) {
    assert.ok(validChapterIds.has(chId), `Orphan Leavitt expansion chapter ID: ${chId}`);
  }
  assert.equal(
    Object.keys(MODERN_METHOD_EXTRA_FIGURES).length,
    36,
    'Every single one of the 36 chapters across Vols. 1–3 must receive faithful expansions'
  );

  const figIds = new Set<string>(baseChapters.flatMap((c) => c.figures.map((f) => f.id)));
  const extraFigs = Object.values(MODERN_METHOD_EXTRA_FIGURES).flat();
  assert.ok(extraFigs.length >= 48, `Expected >= 48 extra Leavitt pieces, got ${extraFigs.length}`);

  let g1Duets = 0;
  let g2Duets = 0;
  let polyphonicSteps = 0;
  for (const fig of extraFigs) {
    assert.ok(!figIds.has(fig.id), `Duplicate Leavitt figure ID: ${fig.id}`);
    figIds.add(fig.id);
    if (fig.tracks.includes('1.ª Guitarra')) g1Duets++;
    if (fig.tracks.includes('2.ª Guitarra')) g2Duets++;
    assert.ok(fig.tab.length >= 5, `Leavitt piece too short: ${fig.id}`);
    for (const ev of fig.tab) {
      assert.ok((ev.d ?? 0.25) > 0, `Non-positive duration in ${fig.id}`);
      const notes: [number, number][] = Array.isArray(ev.n[0])
        ? (ev.n as [number, number][])
        : [ev.n as [number, number]];
      if (notes.length > 1) polyphonicSteps++;
      const stringsUsed = new Set<number>();
      for (const [s, f] of notes) {
        assert.ok(s >= 0 && s <= 5 && f >= 0 && f <= 20, `Invalid voicing [${s},${f}] in ${fig.id}`);
        assert.ok(!stringsUsed.has(s), `Duplicate string ${s} in polyphonic chord of ${fig.id}`);
        stringsUsed.add(s);
      }
    }
  }

  assert.ok(polyphonicSteps >= 30, `Expected >= 30 polyphonic chord steps across Leavitt, got ${polyphonicSteps}`);
  assert.ok(g1Duets >= 8 && g2Duets >= 8, `Expected >= 8 G1 and G2 duets, got ${g1Duets}/${g2Duets}`);

  // Must include iconic concert solos across Vols. 2 & 3
  for (const requiredSolo of [
    'mm-v1-p86-blues-g-g2',
    'mm-v2-p119-solo-in-d-full',
    'mm-v3-p11-solo-in-bb',
    'mm-v3-p86-polka-dot',
    'mm-v3-p101-daydreams',
    'mm-v3-p122-pretty-please',
    'mm-v3-p136-teeah-wanna',
    'mm-v3-p142-fsm-etude',
    'mm-v3-p160-its-late-finale',
  ]) {
    assert.ok(figIds.has(requiredSolo), `Missing iconic Leavitt piece: ${requiredSolo}`);
  }
});

test('Parte X (Joe Stump Sweep & Chop Shop): piezas largas completas con trastes/cuerdas y duraciones válidas', async () => {
  const { JOE_STUMP_BOOK2_CHAPTERS } = await import('./joeStumpSweepData');
  const { JOE_STUMP_BOOK1_CHAPTERS } = await import('./joeStumpChopShopData');
  const {
    CHOP_FIG_3_2_TAB,
    CHOP_FIG_6_1_TAB,
    CHOP_FIG_8_3_TAB,
    CHOP_FIG_10_1_TAB,
  } = await import('./joeStumpChopShopLongPieces');

  assert.ok(JOE_STUMP_BOOK2_CHAPTERS.length >= 6, `Expected >= 6 Sweep chapters, got ${JOE_STUMP_BOOK2_CHAPTERS.length}`);
  assert.equal(JOE_STUMP_BOOK1_CHAPTERS.length, 11);

  const sweepFigs = JOE_STUMP_BOOK2_CHAPTERS.flatMap((c) => c.figures);
  const chopFigs = JOE_STUMP_BOOK1_CHAPTERS.flatMap((c) => c.figures);
  assert.ok(sweepFigs.length >= 65, `Expected >= 65 Sweep figures, got ${sweepFigs.length}`);
  assert.ok(chopFigs.length >= 85, `Expected >= 85 Chop Shop figures, got ${chopFigs.length}`);

  const allIds = new Set<string>();
  for (const fig of [...sweepFigs, ...chopFigs]) {
    assert.ok(!allIds.has(fig.id), `Duplicate Joe Stump figure ID: ${fig.id}`);
    allIds.add(fig.id);
    assert.ok(fig.tab.length >= 4, `Joe Stump figure too short: ${fig.id}`);
    for (const ev of fig.tab) {
      assert.ok((ev.d ?? 0.25) > 0, `Invalid duration in ${fig.id}`);
      const notes: [number, number][] = Array.isArray(ev.n[0])
        ? (ev.n as [number, number][])
        : [ev.n as [number, number]];
      for (const [s, f] of notes) {
        assert.ok(s >= 0 && s <= 5, `Invalid string ${s} in ${fig.id}`);
        assert.ok(f >= 0 && f <= 24, `Invalid fret ${f} in ${fig.id}`);
      }
    }
  }

  // Verify expanded long pieces have full length & preserved non-default durations (dur -> d)
  assert.ok(CHOP_FIG_3_2_TAB.length >= 250, 'Cap. 3 Solo (40 bars) must be full length');
  assert.ok(CHOP_FIG_6_1_TAB.length >= 400, 'Cap. 6 Shredfest #3 (62 bars) must be full length');
  assert.ok(CHOP_FIG_8_3_TAB.length >= 300, 'Cap. 8 String-Skipping Etude (16 bars) must be full length');
  assert.ok(CHOP_FIG_10_1_TAB.length >= 220, 'Cap. 10 Sacrifice (18 bars) must be full length');
  assert.ok(CHOP_FIG_10_1_TAB.some((step) => (step.d ?? 0) >= 2), 'Sustained half-note durations must be preserved');
});

test('Parte V (Petrucci Rock Discipline & Olvera): las 16 transcripciones extendidas tienen estructura TAB válida', async () => {
  const part5 = await import('./part5LongPieces');
  const expectedExports = [
    'PETRUCCI_INTRO_P6_7_RAW',
    'PETRUCCI_INTRO_P8_RAW',
    'PETRUCCI_INTRO_P9_10_RAW',
    'PETRUCCI_INTRO_P11_13_RAW',
    'PETRUCCI_EJ16_CHORUS1_RAW',
    'PETRUCCI_EJ16_CHORUS2_RAW',
    'PETRUCCI_EJ16_CHORUS3_RAW',
    'PETRUCCI_EJ34A_ARPEGGIOS_RAW',
    'PETRUCCI_EJ35_RHY1_RAW',
    'PETRUCCI_EJ35_RHY2_RAW',
    'PETRUCCI_EJ35_SOLO_P1_RAW',
    'PETRUCCI_EJ35_SOLO_P2_RAW',
    'OLVERA_COMB1_RAW',
    'OLVERA_COMB2_RAW',
    'OLVERA_COMB3_RAW',
    'OLVERA_COMB4_RAW',
  ] as const;

  for (const key of expectedExports) {
    const seq = part5[key];
    assert.ok(Array.isArray(seq) && seq.length >= 24, `Part 5 export ${key} must have >= 24 events`);
    for (const ev of seq) {
      if (Array.isArray(ev)) {
        const [s, f] = ev;
        assert.ok(s >= 0 && s <= 5, `Invalid string ${s} in ${key}`);
        assert.ok(f >= 0 && f <= 24, `Invalid fret ${f} in ${key}`);
      } else if ('rest' in ev && ev.rest) {
        assert.ok((ev.durBeats ?? 0.25) > 0, `Invalid rest duration in ${key}`);
      } else if ('chord' in ev) {
        assert.ok(ev.chord.length >= 2, `Chord event must have >= 2 notes in ${key}`);
        for (const [s, f] of ev.chord) {
          assert.ok(s >= 0 && s <= 5, `Invalid chord string ${s} in ${key}`);
          assert.ok(f >= 0 && f <= 24, `Invalid chord fret ${f} in ${key}`);
        }
      } else {
        assert.fail(`Unexpected event shape in ${key}`);
      }
    }
  }
  assert.ok(part5.OLVERA_COMB4_RAW.length >= 120, 'Olvera Comb. 4 must cover all 16 bars');
});

test('Parte XI (Teoría Musical Integral): 13 Quizzes y 7 Ear Training Drills completos con respuestas exactas', async () => {
  const { THEORY_UNITS_A } = await import('./theoryEducationUnitsA');
  const { THEORY_UNITS_B } = await import('./theoryEducationUnitsB');
  const units = [...THEORY_UNITS_A, ...THEORY_UNITS_B];
  assert.equal(units.length, 12);

  const quizzes = units.flatMap((u) => u.quizzes || []);
  const drills = units.flatMap((u) => u.earDrills || []);
  assert.equal(quizzes.length, 13);
  assert.equal(drills.length, 7);

  const quizNums = new Set(quizzes.map((q) => q.quizNumber));
  for (let i = 1; i <= 13; i++) {
    assert.ok(quizNums.has(i), `Missing Kolb Quiz #${i}`);
  }
  const drillNums = new Set(drills.map((d) => d.drillNumber));
  for (let i = 1; i <= 7; i++) {
    assert.ok(drillNums.has(i), `Missing Kolb Ear Training Drill #${i}`);
  }

  const byQuizNum = new Map(quizzes.map((q) => [q.quizNumber, q]));
  assert.equal(byQuizNum.get(4)?.questions.length, 30);
  assert.equal(byQuizNum.get(5)?.questions.length, 12);
  assert.equal(byQuizNum.get(6)?.questions.length, 12);
  assert.equal(byQuizNum.get(7)?.questions.length, 12);
  assert.equal(byQuizNum.get(8)?.questions.length, 10);
  assert.equal(byQuizNum.get(9)?.questions.length, 12);

  const byDrillNum = new Map(drills.map((d) => [d.drillNumber, d]));
  assert.equal(byDrillNum.get(1)?.items.length, 24);
  assert.equal(byDrillNum.get(2)?.items.length, 36);
  assert.equal(byDrillNum.get(3)?.items.length, 21);

  for (const q of quizzes) {
    for (const item of q.questions) {
      assert.ok(
        item.correctIdx >= 0 && item.correctIdx < item.options.length,
        `Out-of-range correctIdx in ${q.id} Q#${item.num}`
      );
    }
  }
  for (const d of drills) {
    for (const item of d.items) {
      assert.ok(
        item.correctIdx >= 0 && item.correctIdx < item.options.length,
        `Out-of-range correctIdx in ${d.id} item #${item.num}`
      );
    }
  }
});

test('Biblioteca de PDFs: los 22 archivos referenciados en workbookEngine.js existen y tienen cabecera %PDF', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const engineSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/engine/workbookEngine.js'), 'utf8');
  const urls = Array.from(engineSrc.matchAll(/url:\s*'(\/assets\/aistudio\/[^']+\.pdf)'/g)).map((m) => m[1]);
  assert.equal(urls.length, 22, `Expected 22 PDF references, found ${urls.length}`);
  for (const relUrl of urls) {
    const absPath = path.resolve(process.cwd(), 'public', relUrl.slice(1));
    assert.ok(fs.existsSync(absPath), `Missing PDF asset on disk: ${relUrl}`);
    const head = Buffer.alloc(5);
    const fd = fs.openSync(absPath, 'r');
    fs.readSync(fd, head, 0, 5, 0);
    fs.closeSync(fd);
    assert.equal(head.toString('ascii'), '%PDF-', `Invalid PDF header in ${relUrl}`);
  }
});

