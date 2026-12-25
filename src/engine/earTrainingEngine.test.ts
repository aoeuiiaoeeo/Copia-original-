import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EAR_CHORDS,
  EAR_INTERVALS,
  EAR_NOTES,
  EAR_PROGRESSIONS,
  EAR_SCALES,
} from './earTrainingCatalog';
import {
  EAR_CURRICULUMS,
  formatItemDisplayLabel,
  getAllLessonsForSkill,
  getDefaultPracticePool,
} from './earTrainingCurriculum';
import {
  applyChordInversion,
  buildAudioSpecForItem,
  calcStarsFromAccuracy,
  createDefaultPracticeConfig,
  createDefaultProgress,
  evaluateAnswer,
  formatPitchClass,
  generateLessonQuestions,
  generateMixedTryoutSession,
  generateQuestion,
  getLocalDateKey,
  getOverallEarStats,
  getSkillSummary,
  getWeeklyActivity,
  isLessonUnlocked,
  recordAttempt,
  recordLessonCompletion,
} from './earTrainingEngine';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('catalog completeness: notes, intervals, chords, scales, and Ligon progressions', () => {
  assert.equal(EAR_NOTES.length, 12);
  assert.equal(EAR_INTERVALS.length, 12);
  assert.ok(EAR_CHORDS.length >= 16);
  assert.ok(EAR_SCALES.length >= 18);
  assert.ok(EAR_PROGRESSIONS.length >= 18);

  // Confirm key progressions from Parts XI & XII exist
  const progIds = new Set(EAR_PROGRESSIONS.map((p) => p.id));
  assert.ok(progIds.has('I_IV_V_I'));
  assert.ok(progIds.has('I_V_vi_IV'));
  assert.ok(progIds.has('ii_V_I'));
  assert.ok(progIds.has('blues_12_std'));
  assert.ok(progIds.has('ligon_jazz_blues'));
  assert.ok(progIds.has('ligon_bird_blues'));
  assert.ok(progIds.has('ligon_giant_steps'));
  assert.ok(progIds.has('modal_iv'));
});

test('notation and accidental formatting (C D E vs Do Re Mi, # vs b)', () => {
  assert.equal(formatPitchClass(0, 'anglo', 'sharp'), 'C');
  assert.equal(formatPitchClass(0, 'solfege', 'sharp'), 'Do');
  assert.equal(formatPitchClass(6, 'anglo', 'sharp'), 'F#');
  assert.equal(formatPitchClass(6, 'anglo', 'flat'), 'Gb');
  assert.equal(formatPitchClass(10, 'solfege', 'flat'), 'Sib');
  assert.equal(formatPitchClass(10, 'solfege', 'sharp'), 'La#');
  assert.equal(formatPitchClass(3, 'both', 'flat'), 'Eb (Mib)');

  const lbl = formatItemDisplayLabel('pitch', '1', 'solfege', 'flat');
  assert.equal(lbl.short, 'Reb');
});

test('applyChordInversion raises lowest tones by an octave and keeps sorted order', () => {
  const cMaj = [60, 64, 67];
  assert.deepEqual(applyChordInversion(cMaj, 0), [60, 64, 67]);
  assert.deepEqual(applyChordInversion(cMaj, 1), [64, 67, 72]);
  assert.deepEqual(applyChordInversion(cMaj, 2), [67, 72, 76]);
  assert.deepEqual(applyChordInversion(cMaj, 3), [60, 64, 67]);
});

test('buildAudioSpecForItem builds valid MIDI payloads across all 5 skills', () => {
  const note = buildAudioSpecForItem('pitch', '4', 4, 60, { referencePc: 0 });
  assert.equal(note.kind, 'note');
  assert.equal(note.midi, 64);
  assert.equal(note.referenceMidi, 60);

  const iv = buildAudioSpecForItem('interval', 'P5', 2, 60, { direction: 'descending' });
  assert.equal(iv.kind, 'interval');
  assert.equal(iv.lowMidi, 62);
  assert.equal(iv.highMidi, 69);
  assert.equal(iv.direction, 'descending');

  const chRoot = buildAudioSpecForItem('chord', 'maj', 0, 60, { voicing: 'root' });
  const chInv = buildAudioSpecForItem('chord', 'maj', 0, 60, { voicing: 'inversions', inversionIdx: 1 });
  assert.equal(chRoot.kind, 'chord');
  assert.deepEqual(chRoot.midis, [60, 64, 67]);
  assert.equal(chInv.kind, 'chord');
  assert.deepEqual(chInv.midis, [64, 67, 72]);

  const sc = buildAudioSpecForItem('scale', 'lydian', 0, 60);
  assert.equal(sc.kind, 'scale');
  assert.deepEqual(sc.midis, [60, 62, 64, 66, 67, 69, 71, 72]);

  const pr = buildAudioSpecForItem('progression', 'I_IV_V_I', 0, 60, { voicing: 'root' });
  assert.equal(pr.kind, 'progression');
  assert.equal(pr.chords.length, 4);
  assert.deepEqual(pr.romans, ['I', 'IV', 'V', 'I']);
});

test('generateQuestion respects pool, avoids immediate repeat, and supports yes/no mode', () => {
  const rng = makeSeededRng(123);
  const prefs = { notation: 'anglo' as const, accidentals: 'sharp' as const, timbre: 'piano' as const };
  const cfg = {
    ...createDefaultPracticeConfig('pitch'),
    poolIds: ['0', '2', '4'],
    questionFormat: 'multiple' as const,
  };

  let prev: string | null = null;
  for (let i = 0; i < 12; i++) {
    const q = generateQuestion(cfg, prefs, { avoidTargetId: prev, questionIndex: i, rng });
    assert.ok(['0', '2', '4'].includes(q.targetItemId));
    if (prev !== null) assert.notEqual(q.targetItemId, prev);
    assert.ok(q.options.some((o) => o.id === q.correctOptionId));
    assert.equal(q.options.length, 3);
    prev = q.targetItemId;
  }

  const yesNoQ = generateQuestion(
    { ...cfg, questionFormat: 'yesno' },
    prefs,
    { questionIndex: 0, rng }
  );
  assert.equal(yesNoQ.format, 'yesno');
  assert.deepEqual(
    yesNoQ.options.map((o) => o.id),
    ['yes', 'no']
  );
  assert.ok(yesNoQ.promptTitle.startsWith('¿Es '));
});

test('generateMixedTryoutSession covers all 5 skills exactly once', () => {
  const prefs = { notation: 'both' as const, accidentals: 'sharp' as const, timbre: 'guitar' as const };
  const qs = generateMixedTryoutSession(prefs, makeSeededRng(99));
  assert.equal(qs.length, 5);
  assert.deepEqual(
    qs.map((q) => q.skill),
    ['pitch', 'interval', 'chord', 'scale', 'progression']
  );
});

test('evaluateAnswer handles right, wrong (with comparison audio), and skipped', () => {
  const prefs = { notation: 'anglo' as const, accidentals: 'sharp' as const, timbre: 'piano' as const };
  const q = generateQuestion(
    { ...createDefaultPracticeConfig('chord'), poolIds: ['maj', 'min', 'dim'] },
    prefs,
    { rng: makeSeededRng(7) }
  );
  const wrongId = q.options.find((o) => o.id !== q.correctOptionId)!.id;

  const rightRes = evaluateAnswer(q, q.correctOptionId, prefs, false);
  assert.equal(rightRes.isCorrect, true);
  assert.equal(rightRes.skipped, false);
  assert.equal(rightRes.selectedAudio, null);

  const wrongRes = evaluateAnswer(q, wrongId, prefs, false);
  assert.equal(wrongRes.isCorrect, false);
  assert.ok(wrongRes.selectedAudio !== null);
  assert.equal(wrongRes.answerAudio.kind, 'chord');

  const skipRes = evaluateAnswer(q, null, prefs, true);
  assert.equal(skipRes.isCorrect, false);
  assert.equal(skipRes.skipped, true);
  assert.equal(skipRes.selectedAudio, null);
});

test('curriculum unlocking, lesson completion stars, weekly activity, and best item stats', () => {
  let state = createDefaultProgress();
  const pitchLessons = getAllLessonsForSkill('pitch');
  assert.ok(pitchLessons.length >= 18);
  assert.equal(isLessonUnlocked(state, 'pitch', pitchLessons[0].id), true);
  assert.equal(isLessonUnlocked(state, 'pitch', pitchLessons[1].id), false);

  assert.equal(calcStarsFromAccuracy(95, 70), 3);
  assert.equal(calcStarsFromAccuracy(82, 70), 2);
  assert.equal(calcStarsFromAccuracy(70, 70), 1);
  assert.equal(calcStarsFromAccuracy(50, 70), 0);

  state = recordLessonCompletion(state, pitchLessons[0], 95);
  assert.equal(state.lessons[pitchLessons[0].id].completed, true);
  assert.equal(state.lessons[pitchLessons[0].id].stars, 3);
  assert.equal(isLessonUnlocked(state, 'pitch', pitchLessons[1].id), true);

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  state = recordAttempt(state, 'pitch', '0', true, todayKey);
  state = recordAttempt(state, 'pitch', '0', true, todayKey);
  state = recordAttempt(state, 'pitch', '4', false, todayKey);
  state = recordAttempt(state, 'interval', 'P5', true, todayKey);

  const pitchSum = getSkillSummary(state, 'pitch');
  assert.equal(pitchSum.totalAttempts, 3);
  assert.equal(pitchSum.totalCorrect, 2);
  assert.equal(pitchSum.accuracyPct, 67);
  assert.equal(pitchSum.bestItemId, '0');
  assert.equal(pitchSum.bestItemAccuracy, 100);
  assert.equal(pitchSum.weakestItemId, '4');

  const overall = getOverallEarStats(state);
  assert.equal(overall.totalReps, 4);
  assert.equal(overall.streakDays, 1);
  assert.equal(overall.lessonsCompleted, 1);

  const week = getWeeklyActivity(state, today);
  assert.equal(week.length, 7);
  assert.equal(week[6].isToday, true);
  assert.equal(week[6].reps, 4);

  // Check lesson generator produces exact requested count
  const generated = generateLessonQuestions(pitchLessons[0], state.prefs, makeSeededRng(5));
  assert.equal(generated.length, pitchLessons[0].questionCount);

  // Ensure every curriculum skill has at least 2 units
  assert.ok(EAR_CURRICULUMS.pitch.length >= 5);
  assert.ok(EAR_CURRICULUMS.interval.length >= 3);
  assert.ok(EAR_CURRICULUMS.chord.length >= 3);
  assert.ok(EAR_CURRICULUMS.scale.length >= 3);
  assert.ok(EAR_CURRICULUMS.progression.length >= 2);
  assert.ok(getDefaultPracticePool('scale', 'all').length >= 18);
});
