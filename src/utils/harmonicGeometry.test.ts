import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CIRCLE_OF_FIFTHS_KEYS,
  TONNETZ_PARTITIONS,
  SPIRAL_DEFAULTS,
  getDiatonicWheelWindow,
  getPythagoreanCommaInfo,
  buildTonnetz2DLattice,
  applyPLROp,
  findShortestPLRPath,
  classifyTriadTension,
  buildTonnetzTorusData,
  sampleTorusSurfaceTracePath,
  fifthIndexToNoteName,
  noteNameToFifthIndex,
  spiralPitchPoint,
  spiralMajorChordPoint,
  spiralMinorChordPoint,
  spiralMajorKeyPoint,
  spiralMinorKeyPoint,
  computeCenterOfEffect,
  findNearestKeysInSpiral,
  spellPitchFromCE,
  getPartitionSpiralMapping,
  getCanonicalTriangleForPartition,
  buildGeneralizedSpiralData,
  buildChewKeyRegionGeometry,
  parseProgressionString,
  computeSmoothVoiceLeading,
} from './harmonicGeometry';

test('Circle of Fifths contains 12 unique pitch classes and accurate C Major diatonic window', () => {
  assert.equal(CIRCLE_OF_FIFTHS_KEYS.length, 12);
  const pcs = new Set(CIRCLE_OF_FIFTHS_KEYS.map((k) => k.pc));
  assert.equal(pcs.size, 12);

  const cWindow = getDiatonicWheelWindow(0);
  const byRoman = Object.fromEntries(cWindow.map((c) => [c.roman, c.symbol]));
  assert.equal(byRoman['I'], 'C');
  assert.equal(byRoman['IV'], 'F');
  assert.equal(byRoman['V'], 'G');
  assert.equal(byRoman['ii'], 'Dm');
  assert.equal(byRoman['vi'], 'Am');
  assert.equal(byRoman['iii'], 'Em');
  assert.equal(byRoman['vii°'], 'B°');

  // Verify G Major (index 1) window rotates cleanly
  const gWindow = getDiatonicWheelWindow(1);
  const gByRoman = Object.fromEntries(gWindow.map((c) => [c.roman, c.symbol]));
  assert.equal(gByRoman['I'], 'G');
  assert.equal(gByRoman['IV'], 'C');
  assert.equal(gByRoman['V'], 'D');
  assert.equal(gByRoman['vi'], 'Em');
  assert.equal(gByRoman['vii°'], 'F#°');

  // Pythagorean comma ≈ 23.46 cents
  const comma = getPythagoreanCommaInfo();
  assert.ok(comma.cents > 23.4 && comma.cents < 23.5);
});

test('Generalized 2D Tonnetz supports all 12 partitions of 12 and produces valid Euler [3,4,5] & [4,4,4] lattices', () => {
  assert.equal(TONNETZ_PARTITIONS.length, 12);
  for (const p of TONNETZ_PARTITIONS) {
    assert.equal(p[0] + p[1] + p[2], 12);
    const lat = buildTonnetz2DLattice(p);
    assert.ok(lat.nodes.length > 20);
    assert.ok(lat.triangles.length > 20);
    assert.ok(lat.dualEdges.length > 10);
  }

  // Classic [3,4,5] must contain C major and C minor triads
  const classic = buildTonnetz2DLattice([3, 4, 5], { originPc: 0 });
  assert.ok(classic.triangles.some((t) => t.chordLabel === 'C'));
  assert.ok(classic.triangles.some((t) => t.chordLabel === 'Cm'));

  // Partition [4,4,4] starting on F (pc=5) should only contain pitch classes {F, A, C#} = {5, 9, 1}
  const aug = buildTonnetz2DLattice([4, 4, 4], { originPc: 5 });
  const uniquePcs = new Set(aug.nodes.map((n) => n.pc));
  assert.deepEqual([...uniquePcs].sort((a, b) => a - b), [1, 5, 9]);

  // Infinite viewBounds far away from origin must still generate a complete lattice
  const far = buildTonnetz2DLattice([3, 4, 5], {
    spacing: 78,
    originPc: 0,
    viewBounds: { minX: 2500, maxX: 3200, minY: -2000, maxY: -1500 },
  });
  assert.ok(far.nodes.length > 40);
  assert.ok(far.triangles.length > 50);
  assert.ok(far.dualEdges.length > 25);
});

test('Neo-Riemannian PLR algebra and shortest path solver are exact', () => {
  const C = { rootPc: 0, quality: 'maj' as const };
  assert.deepEqual(applyPLROp(C, 'P'), { rootPc: 0, quality: 'min' }); // Cm
  assert.deepEqual(applyPLROp(C, 'L'), { rootPc: 4, quality: 'min' }); // Em
  assert.deepEqual(applyPLROp(C, 'R'), { rootPc: 9, quality: 'min' }); // Am

  // Involutions: P(P(x)) = x, L(L(x)) = x, R(R(x)) = x
  assert.deepEqual(applyPLROp(applyPLROp(C, 'P'), 'P'), C);
  assert.deepEqual(applyPLROp(applyPLROp(C, 'L'), 'L'), C);
  assert.deepEqual(applyPLROp(applyPLROp(C, 'R'), 'R'), C);

  assert.equal(findShortestPLRPath(C, { rootPc: 9, quality: 'min' }), 'R');
  assert.equal(findShortestPLRPath(C, { rootPc: 0, quality: 'min' }), 'P');
  assert.equal(findShortestPLRPath(C, { rootPc: 4, quality: 'min' }), 'L');
  assert.equal(findShortestPLRPath(C, { rootPc: 8, quality: 'maj' }), 'PL'); // C -> Cm -> Ab
  assert.equal(classifyTriadTension(C, { rootPc: 9, quality: 'min' }), 'relaxed');
  assert.equal(classifyTriadTension(C, { rootPc: 6, quality: 'maj' }), 'tense'); // F# tritone
});

function sortedIntervalMultiset(pcs: readonly [number, number, number]): [number, number, number] {
  const s = [...pcs].sort((a, b) => a - b);
  const d0 = (s[1] - s[0] + 12) % 12;
  const d1 = (s[2] - s[1] + 12) % 12;
  const d2 = (s[0] + 12 - s[2]) % 12;
  const sorted = [d0, d1, d2].sort((a, b) => a - b);
  return [sorted[0], sorted[1], sorted[2]];
}

test('3D Tonnetz Torus closes seamlessly across all 12 partitions with exact triangles and degree-3 Dual graph', () => {
  const torus = buildTonnetzTorusData({ majorSegs: 12, minorSegs: 12 });
  assert.equal(torus.nodes.length, 144);
  assert.equal(torus.triangles.length, 288);
  assert.equal(torus.dualEdges.length, 144 * 3);
  const majTriangles = torus.triangles.filter((t) => t.quality === 'maj');
  const minTriangles = torus.triangles.filter((t) => t.quality === 'min');
  assert.equal(majTriangles.length, 144);
  assert.equal(minTriangles.length, 144);

  // Every major triangle's 3 pitch classes must form [R, R+4, R+7]
  for (const t of majTriangles) {
    const r = t.rootPc;
    const set = new Set(t.pcs);
    assert.ok(set.has(r) && set.has((r + 4) % 12) && set.has((r + 7) % 12));
  }

  // Test all 12 partitions including odd dyInterval with minorSegs=6 auto-bump
  for (const p of TONNETZ_PARTITIONS) {
    const t = buildTonnetzTorusData({ partition: p, majorSegs: 12, minorSegs: 6 });
    assert.equal((t.minorSegs * t.dyInterval) % 12, 0, `Partition ${p} must close without pitch seam`);
    const degree = new Array(t.triangles.length).fill(0);
    for (const de of t.dualEdges) {
      degree[de.aTriIdx] += 1;
      degree[de.bTriIdx] += 1;
    }
    assert.ok(degree.every((d) => d === 3), `Every triangle on Torus [${p}] must have Dual degree 3`);
    for (const tri of t.triangles.slice(0, 12)) {
      assert.deepEqual(sortedIntervalMultiset(tri.pcs), [...p].sort((a, b) => a - b));
    }
  }

  // Verify [4,4,4] torus contains exclusively F, A, C# augmented triads
  const augTorus = buildTonnetzTorusData({ partition: [4, 4, 4] });
  assert.ok(augTorus.triangles.every((t) => t.quality === 'aug'));
});

test('Spiral Array preserves Chew axioms, enharmonic pitch spelling (CE), and detects keys via CEG', () => {
  // Enharmonic distinction: Bb (k=-2) != A# (k=10)
  assert.equal(fifthIndexToNoteName(-2), 'Bb');
  assert.equal(fifthIndexToNoteName(10), 'A#');
  assert.equal(noteNameToFifthIndex('Bb'), -2);
  assert.equal(noteNameToFifthIndex('A#'), 10);
  const pBb = spiralPitchPoint(-2, SPIRAL_DEFAULTS);
  const pAs = spiralPitchPoint(10, SPIRAL_DEFAULTS);
  assert.notEqual(pBb.y, pAs.y);

  // Quarter-turn rotation: P(0) = [0, 0, r], P(1) = [r, h, 0]
  const p0 = spiralPitchPoint(0, SPIRAL_DEFAULTS);
  const p1 = spiralPitchPoint(1, SPIRAL_DEFAULTS);
  assert.ok(Math.abs(p0.x) < 1e-9 && Math.abs(p0.z - SPIRAL_DEFAULTS.r) < 1e-9);
  assert.ok(Math.abs(p1.x - SPIRAL_DEFAULTS.r) < 1e-9 && Math.abs(p1.y - SPIRAL_DEFAULTS.h) < 1e-9);

  // Chew axioms: ||P5|| < ||M3||, P(0) closest to T_M(0) among Major keys, and C_M(0) closest to C Mayor overall
  const p4 = spiralPitchPoint(4, SPIRAL_DEFAULTS);
  const dP5 = Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z);
  const dM3 = Math.hypot(p4.x - p0.x, p4.y - p0.y, p4.z - p0.z);
  assert.ok(dP5 < dM3, `Expected ||P5|| (${dP5}) < ||M3|| (${dM3})`);
  const nearestMajorToC = findNearestKeysInSpiral(p0, SPIRAL_DEFAULTS).filter((k) => k.mode === 'major');
  assert.equal(nearestMajorToC[0].label, 'C Mayor');
  const nearestToCMajChord = findNearestKeysInSpiral(spiralMajorChordPoint(0, SPIRAL_DEFAULTS), SPIRAL_DEFAULTS);
  assert.equal(nearestToCMajChord[0].label, 'C Mayor');

  // Verify C Major chords (F, G, C) place Center of Effect closest to C Major key T_M(0)
  const cCadencePitches = [
    { k: -1, weight: 1 }, { k: 0, weight: 2 }, { k: 3, weight: 1 }, // F (F, C, A)
    { k: 1, weight: 1 }, { k: 2, weight: 1 }, { k: 5, weight: 1 }, // G (G, D, B)
    { k: 0, weight: 2 }, { k: 1, weight: 1 }, { k: 4, weight: 1 }, // C (C, G, E)
  ];
  const ceC = computeCenterOfEffect(cCadencePitches, SPIRAL_DEFAULTS);
  const nearest = findNearestKeysInSpiral(ceC, SPIRAL_DEFAULTS);
  assert.equal(nearest[0].label, 'C Mayor');

  // Verify A minor cadence (Am - Dm - E - Am) detects A menor
  const amCadence = [
    { k: 3, weight: 2 }, { k: 4, weight: 1 }, { k: 0, weight: 1 }, // Am (A, E, C)
    { k: 2, weight: 1 }, { k: 3, weight: 1 }, { k: -1, weight: 1 }, // Dm (D, A, F)
    { k: 4, weight: 1 }, { k: 5, weight: 1 }, { k: 8, weight: 1 }, // E (E, B, G#)
    { k: 3, weight: 2 }, { k: 4, weight: 1 }, { k: 0, weight: 1 }, // Am
  ];
  const ceAm = computeCenterOfEffect(amCadence, SPIRAL_DEFAULTS);
  const nearestAm = findNearestKeysInSpiral(ceAm, SPIRAL_DEFAULTS);
  assert.equal(nearestAm[0].label, 'A menor');

  // Chew & Chen pitch spelling: pc=6 spells as F# in D Major context, and Gb in Db Major context
  const ceD = spiralMajorKeyPoint(2, SPIRAL_DEFAULTS);
  const ceDb = spiralMajorKeyPoint(-5, SPIRAL_DEFAULTS);
  assert.equal(spellPitchFromCE(6, ceD, SPIRAL_DEFAULTS).name, 'F#');
  assert.equal(spellPitchFromCE(6, ceDb, SPIRAL_DEFAULTS).name, 'Gb');

  // Chew Fig. 2 Key Region geometry: I, V, IV triangles & inner key triangle containing T_M(0)
  const region = buildChewKeyRegionGeometry(0, 'major', SPIRAL_DEFAULTS);
  assert.equal(region.chordTriangles.length, 3);
  assert.deepEqual(region.chordTriangles.map((c) => c.roman), ['I', 'V', 'IV']);
  assert.ok(Number.isFinite(spiralMajorChordPoint(0).x));
  assert.ok(Number.isFinite(spiralMinorChordPoint(3).y));
  assert.ok(Number.isFinite(spiralMajorKeyPoint(0).z));
  assert.ok(Number.isFinite(spiralMinorKeyPoint(3).x));
});

test('Generalized Spiral Array adapts faithfully to all 12 Tonnetz partitions and Dual adjacency', () => {
  for (const p of TONNETZ_PARTITIONS) {
    const spec = getPartitionSpiralMapping(p);
    assert.equal(spec.upOffset + spec.downOffset, 1, `Partition ${p} must satisfy downOffset = 1 - upOffset`);
    const data = buildGeneralizedSpiralData(p, SPIRAL_DEFAULTS, 6);
    assert.ok(data.pitchNodes.length === 13);
    assert.ok(data.upChords.length >= 6, `Partition ${p} should have up chords`);
    assert.ok(data.downChords.length >= 6, `Partition ${p} should have down chords`);
    assert.ok(data.dualEdges.length >= 8, `Partition ${p} should have 3D Dual edges`);

    const expectedIntervals = [...p].sort((a, b) => a - b);
    for (const ch of [...data.upChords, ...data.downChords]) {
      assert.deepEqual(
        sortedIntervalMultiset(ch.pcs),
        expectedIntervals,
        `Chord ${ch.label} in partition [${p}] must realize intervals [${expectedIntervals}]`
      );
    }

    // Every Dual edge must connect an up-chord and down-chord sharing exactly 2 pitch-index vertices
    const upById = new Map(data.upChords.map((c) => [c.id, c]));
    const dnById = new Map(data.downChords.map((c) => [c.id, c]));
    for (const de of data.dualEdges) {
      const u = upById.get(de.upId)!;
      const d = dnById.get(de.dnId)!;
      const shared = u.kIndices.filter((k) => d.kIndices.includes(k));
      assert.equal(shared.length, 2, `Dual edge ${de.upId}<>${de.dnId} in [${p}] must share 2 vertices`);
    }

    // Canonical origin triangle must realize exact partition intervals
    const canon = getCanonicalTriangleForPartition(p);
    assert.deepEqual(sortedIntervalMultiset(canon.pcs), expectedIntervals);
  }

  // Specific check for [1, 1, 10]: canonical triangle is chromatic cluster C · C# · D ([0, 1, 2])
  const c1110 = getCanonicalTriangleForPartition([1, 1, 10]);
  assert.deepEqual([...c1110.pcs].sort((a, b) => a - b), [0, 1, 2]);
  assert.equal(c1110.label, 'C · C# · D');
  assert.equal(c1110.quality, 'cluster');
});

test('Progression parser and smooth voice-leading detect held vs moving voices accurately', () => {
  const prog = parseProgressionString('C | Am | F | G');
  assert.equal(prog.length, 4);
  assert.deepEqual(
    prog.map((c) => c.symbol),
    ['C', 'Am', 'F', 'G']
  );

  const voiced = computeSmoothVoiceLeading(prog, false);
  assert.equal(voiced.length, 4);
  // C -> Am shares 2 common tones (C and E) and moves 1 voice (G -> A), PLR = R
  assert.equal(voiced[1].plrLabel, 'R');
  assert.equal(voiced[1].heldMidis.length, 2);
  assert.equal(voiced[1].movingPairs.length, 1);
});

test('Torus surface Trace path hugs outer torus skin and never pierces through the body', () => {
  const torus = buildTonnetzTorusData({
    majorSegs: 12,
    minorSegs: 12,
    majorRadius: 2.65,
    tubeRadius: 1.18,
  });
  const prog = parseProgressionString('C Cm Ab Abm E Em C F#m Dm Bb');
  const surfaceOffset = 0.14;
  const expectedRadius = torus.tubeRadius + surfaceOffset;
  const trace = sampleTorusSurfaceTracePath(torus, prog, {
    surfaceOffset,
    samplesPerSegment: 16,
  });

  assert.ok(trace.anchorPoints.length === prog.length);
  assert.ok(trace.curvePoints.length > prog.length * 10);

  for (const [x, y, z] of trace.curvePoints) {
    const radialXZ = Math.hypot(x, z);
    const distFromCenterline = Math.hypot(radialXZ - torus.majorRadius, y);
    assert.ok(
      distFromCenterline >= expectedRadius - 1e-4,
      `Trace point pierced torus: dist=${distFromCenterline} < ${expectedRadius}`
    );
  }
});
