import {
  FretNote,
  PianoNote,
  ToneInfo,
  SHAPE_PALETTE,
  LATARSKI_KEYS,
  CHORD_PROGRESSIONS,
  buildTransposedTones,
  buildOpenVoicing,
  buildTriadVoicings,
  buildBarreVoicings,
  buildSeventhVoicings,
  buildPowerChordVoicings,
  buildChordVoicing,
  buildPianoInversionNotes,
  getChordBuilderObj,
  getEngineSnapshot,
  getNotePillColors,
  getSvgTheme,
  getWindowNotes,
} from './workbookEngine';
import {
  formatChordSymbol,
  formatNoteName,
  formatNoteRange,
  formatPitchClass,
} from '../utils/musicNotation';

export type FretRangeMode = '0-22' | '0-12' | '12-22';
export type NoteDisplayMode = 'both' | 'note' | 'deg';

export interface FretboardChordShape {
  stepIndex?: number;
  roman?: string;
  fullSym?: string;
  tones?: ToneInfo[];
  chordPc?: number;
  label: string;
  color: string;
  border: string;
  badgeBg: string;
  notes: FretNote[];
  mutedStrings: number[];
  minF: number;
  maxF: number;
  barreFret: number | null;
  barreStrings: number[];
  fallbackNotice?: string;
}

export interface PianoChordShape {
  stepIndex?: number;
  roman?: string;
  fullSym?: string;
  tones?: ToneInfo[];
  chordPc?: number;
  label: string;
  color: string;
  border: string;
  badgeBg: string;
  notes: PianoNote[];
}

export interface PositionBracket {
  formNum: number;
  label?: string;
  win: [number, number];
}

function safeMinMaxFrets(notes: FretNote[]): { minF: number; maxF: number } {
  if (!notes || notes.length === 0) return { minF: 0, maxF: 0 };
  let minF = Infinity;
  let maxF = -Infinity;
  for (const n of notes) {
    if (Number.isFinite(n.fret)) {
      if (n.fret < minF) minF = n.fret;
      if (n.fret > maxF) maxF = n.fret;
    }
  }
  if (!Number.isFinite(minF) || !Number.isFinite(maxF)) return { minF: 0, maxF: 0 };
  return { minF, maxF };
}

/**
 * Robust single-chord voicing builder with zero NaN/Infinity crashes
 * and smart fallbacks for exotic chord extensions or alternate tunings.
 */
export function buildFixedSingleChordShapes(
  typeId: string,
  rootPc: number,
  voicingStyle: 'open' | 'triads' | 'barre' | 'seventh',
  triadStringSet: string
): {
  tones: ToneInfo[];
  fullSym: string;
  chordObj: ReturnType<typeof getChordBuilderObj>;
  shapes: FretboardChordShape[];
  notice?: string;
} {
  const chordObj = getChordBuilderObj(typeId);
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
  const tones = buildTransposedTones(chordObj.tones, rootPc, keyObj.preferFlats);
  const notation = getEngineSnapshot().notation;
  const fullSym = formatChordSymbol(`${keyObj.sym}${chordObj.sym}`, notation);

  let rawVoicings: {
    notes: FretNote[];
    mutedStrings: number[];
    minF: number;
    maxF: number;
    invName: string;
    barreFret: number | null;
    barreStrings: number[];
  }[] = [];
  let notice: string | undefined;

  if (typeId === '5') {
    rawVoicings = buildPowerChordVoicings(tones, rootPc, null).filter((v) => v.notes && v.notes.length >= 2);
  } else if (voicingStyle === 'open') {
    const v = buildOpenVoicing(tones, rootPc, typeId);
    if (v && v.notes && v.notes.length >= 2) {
      const { minF, maxF } = safeMinMaxFrets(v.notes);
      rawVoicings = [{ ...v, minF, maxF, invName: 'Abierta' }];
    } else {
      // Fallback to first playable barre/seventh voicing near nut
      const fb = buildBarreVoicings(tones, rootPc, 3);
      if (fb.length && fb[0].notes.length >= 2) {
        rawVoicings = [fb[0]];
        notice = 'Sin posición abierta estándar en esta afinación; mostrando posición móvil cercana.';
      }
    }
  } else if (voicingStyle === 'triads') {
    rawVoicings = buildTriadVoicings(tones, rootPc, triadStringSet, null).filter((v) => v.notes && v.notes.length >= 2);
    if (rawVoicings.length === 0) {
      // Try building compact 3-note subsets across the neck if chord has >3 notes or altered voicing
      const fallbackZones = [2, 7, 12];
      const snapForTriad = getEngineSnapshot();
      const allStrIndices = Array.from({ length: snapForTriad.STRING_NAMES.length }, (_, i) => i);
      const prefBass = Math.min(2, Math.max(0, snapForTriad.STRING_NAMES.length - 3));
      fallbackZones.forEach((zf, idx) => {
        const built = buildChordVoicing(tones, zf, Math.min(20, zf + 4), rootPc, prefBass);
        if (built.notesList.length >= 3) {
          const slice = built.notesList.slice(-3);
          const { minF, maxF } = safeMinMaxFrets(slice);
          rawVoicings.push({
            notes: slice,
            mutedStrings: allStrIndices.filter((s) => !slice.some((n) => n.string === s)),
            minF,
            maxF,
            invName: `Voicing ${idx + 1}`,
            barreFret: null,
            barreStrings: [],
          });
        }
      });
      if (rawVoicings.length > 0) {
        notice = `Adaptado al set de cuerdas disponible para ${fullSym}.`;
      }
    }
  } else if (voicingStyle === 'barre') {
    rawVoicings = buildBarreVoicings(tones, rootPc, null).filter((v) => v.notes && v.notes.length >= 2);
    if (rawVoicings.length === 0) {
      rawVoicings = buildSeventhVoicings(tones, rootPc, null).filter((v) => v.notes && v.notes.length >= 2);
      if (rawVoicings.length > 0) {
        notice = 'Mostrando posiciones móviles de 4 notas (cejilla no aplicable a esta afinación/especie).';
      }
    }
  } else {
    rawVoicings = buildSeventhVoicings(tones, rootPc, null).filter((v) => v.notes && v.notes.length >= 2);
  }

  // Last-resort universal fallback so the fretboard is never blank
  if (rawVoicings.length === 0) {
    const built = buildChordVoicing(tones, 0, 5, rootPc, 0);
    if (built.notesList.length > 0) {
      const { minF, maxF } = safeMinMaxFrets(built.notesList);
      rawVoicings = [
        {
          notes: built.notesList,
          mutedStrings: built.mutedStrings,
          minF,
          maxF,
          invName: `Pos. 1 (Tr. ${minF}–${maxF})`,
          barreFret: null,
          barreStrings: [],
        },
      ];
      notice = 'Mostrando disposición optimizada para la afinación actual.';
    }
  }

  const shapes: FretboardChordShape[] = rawVoicings.map((v, i) => {
    const pal = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
    const { minF, maxF } = safeMinMaxFrets(v.notes);
    return {
      label: `${fullSym} · ${v.invName}`,
      color: pal.line,
      border: pal.border,
      badgeBg: pal.badgeBg,
      notes: v.notes,
      mutedStrings: v.mutedStrings || [],
      minF,
      maxF,
      barreFret: v.barreFret ?? null,
      barreStrings: v.barreStrings || [],
    };
  });

  return { tones, fullSym, chordObj, shapes, notice };
}

/**
 * Robust progression builder with clean non-overlapping fret zone distribution
 * when viewing all chords on one fretboard, OR true open/compact voicings when stacked/focused.
 */
export function buildFixedProgressionShapes(
  progressionId: string,
  rootPc: number,
  voicingStyle: 'open' | 'triads' | 'barre' | 'seventh',
  triadStringSet: string,
  customProg: { semi: number; typeId: string }[],
  layoutMode: 'combined' | 'stacked'
): { progName: string; shapes: FretboardChordShape[] } {
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
  const prog = CHORD_PROGRESSIONS.find((p) => p.id === progressionId) || CHORD_PROGRESSIONS[0];
  const steps =
    progressionId === 'custom'
      ? customProg.map((st, idx) => ({ ...st, roman: `Acorde ${idx + 1}` }))
      : prog.steps;

  // Well-spaced target fret centers across 22 frets so shapes don't pile onto each other in combined view
  const zoneCenters = steps.length === 3 ? [2, 9, 15] : [2, 7, 12, 17];
  const shapes: FretboardChordShape[] = [];

  steps.forEach((st, idx) => {
    const chordPc = ((rootPc + st.semi) % 12 + 12) % 12;
    const chordKeyObj = LATARSKI_KEYS.find((k) => k.pc === chordPc) || LATARSKI_KEYS[0];
    const chordObj = getChordBuilderObj(st.typeId);
    const tones = buildTransposedTones(chordObj.tones, chordPc, keyObj.preferFlats);
    const fullSym = formatChordSymbol(`${chordKeyObj.sym}${chordObj.sym}`, getEngineSnapshot().notation);
    const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
    const centerTarget = zoneCenters[idx] ?? 2 + idx * 5;

    let picked: {
      notes: FretNote[];
      mutedStrings: number[];
      barreFret: number | null;
      barreStrings: number[];
    } | null = null;

    if (st.typeId === '5') {
      const pw = buildPowerChordVoicings(tones, chordPc, centerTarget);
      if (pw[0] && pw[0].notes.length >= 2) picked = pw[0];
    } else if (voicingStyle === 'open') {
      if (layoutMode === 'stacked' || idx === 0) {
        const ov = buildOpenVoicing(tones, chordPc, st.typeId);
        if (ov && ov.notes.length >= 2) picked = ov;
      } else {
        // In combined 1-neck view, place chords cleanly along the neck so they never overwrite each other
        const bv = buildBarreVoicings(tones, chordPc, centerTarget);
        if (bv[0] && bv[0].notes.length >= 2) picked = bv[0];
        else {
          const ov = buildOpenVoicing(tones, chordPc, st.typeId);
          if (ov && ov.notes.length >= 2) picked = ov;
        }
      }
    } else if (voicingStyle === 'triads') {
      const tv = buildTriadVoicings(tones, chordPc, triadStringSet, centerTarget);
      if (tv[0] && tv[0].notes.length >= 2) picked = tv[0];
    } else if (voicingStyle === 'barre') {
      const bv = buildBarreVoicings(tones, chordPc, centerTarget);
      if (bv[0] && bv[0].notes.length >= 2) picked = bv[0];
    } else {
      const sv = buildSeventhVoicings(tones, chordPc, centerTarget);
      if (sv[0] && sv[0].notes.length >= 2) picked = sv[0];
    }

    // Safe fallback if the primary style found no voicing
    if (!picked) {
      const sFret = Math.max(0, Math.min(16, centerTarget - 2));
      const built = buildChordVoicing(tones, sFret, Math.min(20, sFret + 4), chordPc, 0);
      if (built.notesList.length >= 2) {
        picked = {
          notes: built.notesList,
          mutedStrings: built.mutedStrings,
          barreFret: null,
          barreStrings: [],
        };
      }
    }

    if (picked && picked.notes.length > 0) {
      const { minF, maxF } = safeMinMaxFrets(picked.notes);
      shapes.push({
        stepIndex: idx,
        roman: st.roman,
        fullSym,
        tones,
        chordPc,
        label: `${idx + 1}. ${fullSym} (${st.roman})`,
        color: pal.line,
        border: pal.border,
        badgeBg: pal.badgeBg,
        notes: picked.notes,
        mutedStrings: picked.mutedStrings || [],
        minF,
        maxF,
        barreFret: picked.barreFret ?? null,
        barreStrings: picked.barreStrings || [],
      });
    }
  });

  return { progName: prog.name, shapes };
}

export function buildFixedPianoSingleChordShapes(
  typeId: string,
  rootPc: number,
  voicingStyle: string
): {
  tones: ToneInfo[];
  fullSym: string;
  chordObj: ReturnType<typeof getChordBuilderObj>;
  shapes: PianoChordShape[];
} {
  const chordObj = getChordBuilderObj(typeId);
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
  const tones = buildTransposedTones(chordObj.tones, rootPc, keyObj.preferFlats);
  const fullSym = formatChordSymbol(`${keyObj.sym}${chordObj.sym}`, getEngineSnapshot().notation);
  const invNames = ['Fund.', '1.ª Inv.', '2.ª Inv.', '3.ª Inv.'];
  const bases = [36, 48, 60, 72];
  const count = Math.min(Math.max(1, tones.length), 4);
  const shapes: PianoChordShape[] = [];

  for (let i = 0; i < count; i++) {
    const notes = buildPianoInversionNotes(tones, rootPc, i, bases[i], voicingStyle);
    const pal = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
    shapes.push({
      label: `${fullSym} · ${invNames[i]}`,
      color: pal.line,
      border: pal.border,
      badgeBg: pal.badgeBg,
      notes,
    });
  }
  return { tones, fullSym, chordObj, shapes };
}

export function buildFixedPianoProgressionShapes(
  progressionId: string,
  rootPc: number,
  voicingStyle: string,
  customProg: { semi: number; typeId: string }[]
): { progName: string; shapes: PianoChordShape[] } {
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === rootPc) || LATARSKI_KEYS[0];
  const prog = CHORD_PROGRESSIONS.find((p) => p.id === progressionId) || CHORD_PROGRESSIONS[0];
  const steps =
    progressionId === 'custom'
      ? customProg.map((st, idx) => ({ ...st, roman: `Acorde ${idx + 1}` }))
      : prog.steps;

  const baseOctaves = steps.length === 3 ? [48, 60, 72] : [36, 48, 60, 72];
  const shapes: PianoChordShape[] = [];

  steps.forEach((st, idx) => {
    const chordPc = ((rootPc + st.semi) % 12 + 12) % 12;
    const chordKeyObj = LATARSKI_KEYS.find((k) => k.pc === chordPc) || LATARSKI_KEYS[0];
    const chordObj = getChordBuilderObj(st.typeId);
    const tones = buildTransposedTones(chordObj.tones, chordPc, keyObj.preferFlats);
    const fullSym = formatChordSymbol(`${chordKeyObj.sym}${chordObj.sym}`, getEngineSnapshot().notation);
    const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
    const notes = buildPianoInversionNotes(tones, chordPc, 0, baseOctaves[idx] || 60, voicingStyle);

    shapes.push({
      stepIndex: idx,
      roman: st.roman,
      fullSym,
      tones,
      chordPc,
      label: `${idx + 1}. ${fullSym} (${st.roman})`,
      color: pal.line,
      border: pal.border,
      badgeBg: pal.badgeBg,
      notes,
    });
  });

  return { progName: prog.name, shapes };
}

export interface ArbitraryProgressionStepInput {
  chordPc: number;
  typeId: string;
  roman: string;
  displaySymbol?: string;
}

export function buildFixedArbitraryProgressionShapes(
  steps: ArbitraryProgressionStepInput[],
  keyPreferFlats: boolean,
  voicingStyle: 'open' | 'triads' | 'barre' | 'seventh',
  triadStringSet: string,
  layoutMode: 'combined' | 'stacked'
): FretboardChordShape[] {
  const shapes: FretboardChordShape[] = [];
  const count = Math.max(1, steps.length);

  steps.forEach((st, idx) => {
    const chordPc = ((st.chordPc % 12) + 12) % 12;
    const chordKeyObj = LATARSKI_KEYS.find((k) => k.pc === chordPc) || LATARSKI_KEYS[0];
    const chordObj = getChordBuilderObj(st.typeId);
    const tones = buildTransposedTones(chordObj.tones, chordPc, keyPreferFlats);
    const fullSym = formatChordSymbol(st.displaySymbol || `${chordKeyObj.sym}${chordObj.sym}`, getEngineSnapshot().notation);
    const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
    const centerTarget =
      count === 1 ? 5 : Math.round(2 + (idx / Math.max(1, count - 1)) * Math.min(15, count * 3.5));

    let picked: {
      notes: FretNote[];
      mutedStrings: number[];
      barreFret: number | null;
      barreStrings: number[];
    } | null = null;

    if (st.typeId === '5') {
      const pw = buildPowerChordVoicings(tones, chordPc, centerTarget);
      if (pw[0] && pw[0].notes.length >= 2) picked = pw[0];
    } else if (voicingStyle === 'open') {
      if (layoutMode === 'stacked' || idx === 0) {
        const ov = buildOpenVoicing(tones, chordPc, st.typeId);
        if (ov && ov.notes.length >= 2) picked = ov;
      } else {
        const bv = buildBarreVoicings(tones, chordPc, centerTarget);
        if (bv[0] && bv[0].notes.length >= 2) picked = bv[0];
      }
    } else if (voicingStyle === 'triads') {
      const tv = buildTriadVoicings(tones, chordPc, triadStringSet, centerTarget);
      if (tv[0] && tv[0].notes.length >= 2) picked = tv[0];
    } else if (voicingStyle === 'barre') {
      const bv = buildBarreVoicings(tones, chordPc, centerTarget);
      if (bv[0] && bv[0].notes.length >= 2) picked = bv[0];
    } else {
      const sv = buildSeventhVoicings(tones, chordPc, centerTarget);
      if (sv[0] && sv[0].notes.length >= 2) picked = sv[0];
    }

    if (!picked) {
      const sFret = Math.max(0, Math.min(16, centerTarget - 2));
      const built = buildChordVoicing(tones, sFret, Math.min(20, sFret + 4), chordPc, 0);
      if (built.notesList.length >= 2) {
        picked = {
          notes: built.notesList,
          mutedStrings: built.mutedStrings,
          barreFret: null,
          barreStrings: [],
        };
      }
    }

    if (picked && picked.notes.length > 0) {
      const { minF, maxF } = safeMinMaxFrets(picked.notes);
      shapes.push({
        stepIndex: idx,
        roman: st.roman,
        fullSym,
        tones,
        chordPc,
        label: `${idx + 1}. ${fullSym}`,
        color: pal.line,
        border: pal.border,
        badgeBg: pal.badgeBg,
        notes: picked.notes,
        mutedStrings: picked.mutedStrings || [],
        minF,
        maxF,
        barreFret: picked.barreFret ?? null,
        barreStrings: picked.barreStrings || [],
      });
    }
  });

  return shapes;
}

export function buildFixedPianoArbitraryProgressionShapes(
  steps: ArbitraryProgressionStepInput[],
  keyPreferFlats: boolean,
  voicingStyle: string
): PianoChordShape[] {
  const shapes: PianoChordShape[] = [];
  const octaves = [36, 48, 60, 72];

  steps.forEach((st, idx) => {
    const chordPc = ((st.chordPc % 12) + 12) % 12;
    const chordKeyObj = LATARSKI_KEYS.find((k) => k.pc === chordPc) || LATARSKI_KEYS[0];
    const chordObj = getChordBuilderObj(st.typeId);
    const tones = buildTransposedTones(chordObj.tones, chordPc, keyPreferFlats);
    const fullSym = formatChordSymbol(st.displaySymbol || `${chordKeyObj.sym}${chordObj.sym}`, getEngineSnapshot().notation);
    const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
    const baseOct = octaves[idx % octaves.length];
    const notes = buildPianoInversionNotes(tones, chordPc, 0, baseOct, voicingStyle);

    shapes.push({
      stepIndex: idx,
      roman: st.roman,
      fullSym,
      tones,
      chordPc,
      label: `${idx + 1}. ${fullSym}`,
      color: pal.line,
      border: pal.border,
      badgeBg: pal.badgeBg,
      notes,
    });
  });

  return shapes;
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function drawInteractiveNoteCircle(
  cx: number,
  cy: number,
  r: number,
  deg: string,
  note: string,
  colors: { fill: string; stroke: string; textFill: string },
  displayMode: NoteDisplayMode,
  meta: { midi: number; string?: number; fret?: number },
  strokeW = 1.75
): string {
  const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const degStr = escapeXml(deg || '');
  const noteStr = escapeXml(note || '');

  let inner = '';
  if (displayMode === 'note') {
    const fs = noteStr.length >= 4 ? r * 0.56 : noteStr.length >= 3 ? r * 0.66 : noteStr.length >= 2 ? r * 0.8 : r * 0.9;
    inner = `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${fs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${noteStr}</text>`;
  } else if (displayMode === 'deg') {
    const fs = degStr.length >= 3 ? r * 0.68 : r * 0.85;
    inner = `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${fs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${degStr}</text>`;
  } else {
    const degFs = degStr.length >= 3 ? r * 0.52 : r * 0.62;
    const noteFs = noteStr.length >= 4 ? r * 0.40 : noteStr.length >= 3 ? r * 0.47 : noteStr.length >= 2 ? r * 0.54 : r * 0.6;
    inner =
      `<text x="${cx.toFixed(1)}" y="${(cy - r * 0.34).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${degFs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${degStr}</text>` +
      `<text x="${cx.toFixed(1)}" y="${(cy + r * 0.36).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${noteFs.toFixed(1)}" font-weight="700" fill="${colors.textFill}">${noteStr}</text>`;
  }

  return `<g class="fb-note-hit" data-midi="${meta.midi}" data-note="${noteStr}" data-deg="${degStr}" ${meta.string !== undefined ? `data-string="${meta.string}"` : ''} ${meta.fret !== undefined ? `data-fret="${meta.fret}"` : ''} style="cursor:pointer;">
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="${strokeW}"/>
    ${inner}
  </g>`;
}

/**
 * Completely fixed horizontal full-neck SVG renderer:
 * - Supports fret ranges (0-22, 0-12, 12-22)
 * - Zero nut/open-string/muted-string collision (generous left gutter)
 * - Zero NaN/Infinity crashes
 * - Dynamic 2-tier non-overlapping chord badges clamped to canvas
 * - Always-visible curved voice-leading arcs
 * - Proper Fret-0 highlight window inclusion
 * - Interactive clickable notes (data-midi)
 */
export function renderFixedHorizontalFretboardSVG(opts: {
  tones: ToneInfo[];
  rootPc: number;
  fretRange?: FretRangeMode;
  displayMode?: NoteDisplayMode;
  highlightWin?: [number, number] | null;
  highlightLabel?: string;
  exactNotes?: FretNote[] | null;
  mutedStrings?: number[];
  showOutsideDimmed?: boolean;
  showAllNotes?: boolean;
  chromaticMapMode?: boolean;
  preferFlats?: boolean;
  stringNamesOverride?: string[];
  openMidiOverride?: number[];
  isBassOverride?: boolean;
  chordShapes?: FretboardChordShape[] | null;
  showShapeLines?: boolean;
  showVoiceLeading?: boolean;
  positionBrackets?: PositionBracket[] | null;
}): string {
  const {
    tones,
    rootPc,
    fretRange = '0-22',
    displayMode = 'both',
    highlightWin = null,
    highlightLabel = '',
    exactNotes = null,
    mutedStrings = [],
    showOutsideDimmed = true,
    showAllNotes = false,
    chromaticMapMode = false,
    preferFlats,
    stringNamesOverride,
    openMidiOverride,
    isBassOverride,
    chordShapes = null,
    showShapeLines = true,
    showVoiceLeading = true,
    positionBrackets = null,
  } = opts;

  const snap = getEngineSnapshot();
  const STRING_NAMES = stringNamesOverride && stringNamesOverride.length ? stringNamesOverride : snap.STRING_NAMES;
  const STRING_OPEN_MIDI = openMidiOverride && openMidiOverride.length ? openMidiOverride : snap.STRING_OPEN_MIDI;
  const nStr = Math.max(4, STRING_NAMES.length);
  const isBass = isBassOverride !== undefined ? isBassOverride : snap.currentInstrument === 'bass';
  const oledMode = snap.oledMode;
  const th = getSvgTheme();
  const activeKeyDef = LATARSKI_KEYS.find((k) => k.pc === ((rootPc % 12) + 12) % 12);
  const useFlats = preferFlats !== undefined ? preferFlats : activeKeyDef?.preferFlats ?? true;

  const startFret = fretRange === '12-22' ? 12 : 0;
  const endFret = fretRange === '0-12' ? 12 : 22;
  const includesNut = startFret === 0;

  // Generous left gutter when nut (fret 0) is shown so string names, X muted marks, and fret-0 circles NEVER collide
  const marginLeft = includesNut ? 96 : 64;
  const marginRight = 28;
  const hasShapes = !!(chordShapes && chordShapes.length > 0);
  const marginTop = hasShapes ? 68 : 52;
  const marginBottom = positionBrackets && positionBrackets.length ? 70 : 44;
  const stringGap = nStr === 4 ? 46 : nStr === 5 ? 43 : 40;
  const neckH = (nStr - 1) * stringGap;

  // Build fret X coordinates map: fretLineX[f] is the right wire of fret f (fretLineX[0] = nut)
  const fretLineX: Record<number, number> = {};
  let curX = marginLeft;
  const firstWireFret = includesNut ? 0 : startFret - 1;
  fretLineX[firstWireFret] = curX;

  const baseStep = fretRange === '0-22' ? 66 : 86;
  const minStep = fretRange === '0-22' ? 45 : 64;
  const decay = fretRange === '0-22' ? 0.85 : 1.1;

  for (let f = firstWireFret + 1; f <= endFret; f++) {
    const relIdx = f - firstWireFret;
    curX += Math.max(minStep, baseStep - relIdx * decay);
    fretLineX[f] = curX;
  }

  const width = curX + marginRight;
  const height = marginTop + neckH + marginBottom;
  const uiFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const monoFont = "'JetBrains Mono', ui-monospace, monospace";
  const mutedSet = new Set(mutedStrings);
  const noteR = 14.8;

  const getFretCenterX = (f: number): number | null => {
    if (f === 0) return includesNut ? marginLeft - 24 : null;
    if (f < startFret || f > endFret) return null;
    const xL = fretLineX[f - 1];
    const xR = fretLineX[f];
    if (xL === undefined || xR === undefined) return null;
    return (xL + xR) / 2;
  };

  const getStringY = (s: number): number => marginTop + (nStr - 1 - s) * stringGap;

  const markerId = `vlArrow_${Math.round(width)}_${startFret}_${endFret}`;

  let svg = `<svg viewBox="0 0 ${width.toFixed(0)} ${height.toFixed(0)}" xmlns="http://www.w3.org/2000/svg" role="img" class="select-none">`;
  svg += `<defs>
    <marker id="${markerId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${th.accent}"/>
    </marker>
  </defs>`;

  // Wood / Board background
  svg += `<rect x="${marginLeft}" y="${marginTop}" width="${(curX - marginLeft).toFixed(1)}" height="${neckH}" rx="4" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="1.1"/>`;

  // Highlight Window (Scales / Formulas / Latarski Forms) — properly includes fret 0 when ws === 0
  if (!hasShapes && highlightWin) {
    const [wsRaw, weRaw] = highlightWin;
    const ws = Math.max(startFret, wsRaw);
    const we = Math.min(endFret, weRaw);
    if (we >= ws) {
      const rx = ws === 0 && includesNut ? marginLeft - 44 : (fretLineX[ws - 1] ?? marginLeft);
      const rxEnd = fretLineX[we] ?? curX;
      const rw = Math.max(36, rxEnd - rx);
      svg += `<rect x="${rx.toFixed(1)}" y="${marginTop - 6}" width="${rw.toFixed(1)}" height="${neckH + 12}" rx="8" fill="${th.hlWinFill}" fill-opacity="${th.hlWinOpacity}" stroke="${th.hlWinStroke}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
      if (highlightLabel) {
        const labelX = Math.max(110, Math.min(width - 110, rx + rw / 2));
        svg += `<text x="${labelX.toFixed(1)}" y="${marginTop - 16}" text-anchor="middle" font-family="${uiFont}" font-size="12.5" font-weight="800" fill="${th.accent}">${escapeXml(highlightLabel)}</text>`;
      }
    }
  }

  // Chord / Progression boxes + NON-OVERLAPPING 2-tier clamped badges
  if (hasShapes && chordShapes) {
    const placedBadges: { x1: number; x2: number; tier: number }[] = [];

    chordShapes.forEach((sh) => {
      const visibleNotes = sh.notes.filter((n) => n.fret >= startFret && n.fret <= endFret);
      if (visibleNotes.length === 0) return;

      const { minF, maxF } = safeMinMaxFrets(visibleNotes);
      const xStart =
        minF === 0 && includesNut
          ? marginLeft - 44
          : (fretLineX[Math.max(firstWireFret, minF - 1)] ?? marginLeft) + 3;
      const xEnd = (fretLineX[Math.min(endFret, Math.max(firstWireFret + 1, maxF))] ?? curX) - 3;
      const boxW = Math.max(46, xEnd - xStart);
      const midX = xStart + boxW / 2;

      svg += `<rect x="${xStart.toFixed(1)}" y="${marginTop - 6}" width="${boxW.toFixed(1)}" height="${neckH + 12}" rx="8" fill="${sh.color}" fill-opacity="${oledMode ? '0.14' : '0.09'}" stroke="${sh.color}" stroke-width="1.5" stroke-dasharray="4 3"/>`;

      // Dynamic badge width & horizontal clamping
      const badgeW = Math.max(92, Math.min(200, sh.label.length * 7.2 + 22));
      let bx = midX - badgeW / 2;
      bx = Math.max(12, Math.min(width - badgeW - 12, bx));
      const bx2 = bx + badgeW;

      // 2-tier collision detection so adjacent badges never overlap
      let tier = 0;
      const collidesTier0 = placedBadges.some((b) => b.tier === 0 && !(bx2 + 6 < b.x1 || bx - 6 > b.x2));
      if (collidesTier0) tier = 1;
      placedBadges.push({ x1: bx, x2: bx2, tier });

      const by = tier === 0 ? marginTop - 34 : marginTop - 58;
      // Subtle connector stem when staggered to tier 1
      if (tier === 1) {
        const stemX = Math.max(bx + 10, Math.min(bx2 - 10, midX));
        svg += `<line x1="${stemX.toFixed(1)}" y1="${by + 20}" x2="${stemX.toFixed(1)}" y2="${marginTop - 6}" stroke="${sh.color}" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.7"/>`;
      }
      svg += `<rect x="${bx.toFixed(1)}" y="${by}" width="${badgeW.toFixed(1)}" height="21" rx="6" fill="${sh.badgeBg}"/>`;
      svg += `<text x="${(bx + badgeW / 2).toFixed(1)}" y="${by + 14}" text-anchor="middle" font-family="${uiFont}" font-size="11" font-weight="700" fill="#ffffff">${escapeXml(sh.label)}</text>`;
    });
  }

  // Fretboard inlays
  const singleDots = [3, 5, 7, 9, 15, 17, 19, 21];
  singleDots.forEach((f) => {
    const cx = getFretCenterX(f);
    if (cx !== null) {
      svg += `<circle cx="${cx.toFixed(1)}" cy="${marginTop + neckH / 2}" r="5.5" fill="${th.dotLight}"/>`;
    }
  });
  const cx12 = getFretCenterX(12);
  if (cx12 !== null) {
    svg += `<circle cx="${cx12.toFixed(1)}" cy="${(marginTop + neckH * 0.28).toFixed(1)}" r="5.5" fill="${th.dot12}"/>`;
    svg += `<circle cx="${cx12.toFixed(1)}" cy="${(marginTop + neckH * 0.72).toFixed(1)}" r="5.5" fill="${th.dot12}"/>`;
  }

  // Fret wires & fret numbers
  for (let f = firstWireFret + 1; f <= endFret; f++) {
    const x = fretLineX[f];
    svg += `<line x1="${x.toFixed(1)}" y1="${marginTop}" x2="${x.toFixed(1)}" y2="${marginTop + neckH}" stroke="${th.fretLine}" stroke-width="1.25"/>`;
    const isDot = singleDots.includes(f) || f === 12;
    const fx = getFretCenterX(f);
    if (fx !== null) {
      svg += `<text x="${fx.toFixed(1)}" y="${marginTop + neckH + 27}" text-anchor="middle" font-family="${monoFont}" font-size="${isDot ? 12 : 10.5}" font-weight="${isDot ? 800 : 600}" fill="${isDot ? th.inkStrong : th.muted}">${f}</text>`;
    }
  }
  if (includesNut) {
    const fx0 = getFretCenterX(0);
    if (fx0 !== null) {
      svg += `<text x="${fx0.toFixed(1)}" y="${marginTop + neckH + 27}" text-anchor="middle" font-family="${monoFont}" font-size="10.5" font-weight="700" fill="${th.muted}">0</text>`;
    }
    // Nut bar
    svg += `<line x1="${marginLeft}" y1="${marginTop - 1}" x2="${marginLeft}" y2="${marginTop + neckH + 1}" stroke="${th.nut}" stroke-width="5.5" stroke-linecap="square"/>`;
  } else {
    svg += `<line x1="${marginLeft}" y1="${marginTop}" x2="${marginLeft}" y2="${marginTop + neckH}" stroke="${th.fretLine}" stroke-width="2"/>`;
  }

  // Strings, string names & muted X marks (cleanly separated!)
  for (let s = 0; s < nStr; s++) {
    const y = getStringY(s);
    const swBase = isBass ? 2.8 : 2.1;
    const swStep = (swBase - 1.0) / Math.max(1, nStr - 1);
    const sw = swBase - s * swStep;
    svg += `<line x1="${marginLeft}" y1="${y}" x2="${curX.toFixed(1)}" y2="${y}" stroke="${th.stringLine}" stroke-width="${sw.toFixed(2)}"/>`;
    const strLbl = formatNoteName(STRING_NAMES[s] || '', snap.notation);
    svg += `<text x="22" y="${y + 4.5}" text-anchor="middle" font-family="${monoFont}" font-size="${strLbl.length >= 3 ? 10.5 : 12.5}" font-weight="800" fill="${th.inkStrong}">${escapeXml(strLbl)}</text>`;
    if (mutedSet.has(s)) {
      const xPos = includesNut ? 46 : 44;
      svg += `<text x="${xPos}" y="${y + 5}" text-anchor="middle" font-family="${uiFont}" font-size="13" font-weight="800" fill="${th.mutedX}">✕</text>`;
    }
  }

  // Helper to render chromatic notes for every unoccupied fret (0..22) using the active tuning MIDI
  const normRootPc = ((rootPc % 12) + 12) % 12;
  const ACCIDENTAL_PCS = new Set([1, 3, 6, 8, 10]);
  const renderChromaticOverlay = (occupied: Set<string>) => {
    const r = chromaticMapMode
      ? fretRange === '0-22'
        ? 13.8
        : 14.8
      : fretRange === '0-22'
      ? 12.6
      : 13.4;
    const isDimBg = !chromaticMapMode;

    for (let s = 0; s < nStr; s++) {
      const openMidi = STRING_OPEN_MIDI[s];
      if (!Number.isFinite(openMidi)) continue;
      const cy = getStringY(s);
      for (let f = startFret; f <= endFret; f++) {
        if (occupied.has(`${s}-${f}`)) continue;
        const cx = getFretCenterX(f);
        if (cx === null) continue;
        const midi = openMidi + f;
        const pc = ((midi % 12) + 12) % 12;
        const isRoot = pc === normRootPc;
        const isAcc = ACCIDENTAL_PCS.has(pc);
        const noteLbl = formatPitchClass(pc, useFlats, snap.notation);
        const colors = chromaticMapMode
          ? isRoot
            ? { fill: th.rootFill, stroke: th.rootStroke, textFill: '#ffffff' }
            : isAcc
            ? oledMode
              ? { fill: '#1e293b', stroke: '#475569', textFill: '#cbd5e1' }
              : { fill: '#e7e5e4', stroke: '#a8a29e', textFill: '#44403c' }
            : oledMode
            ? { fill: '#0f172a', stroke: '#94a3b8', textFill: '#f8fafc' }
            : { fill: '#ffffff', stroke: '#334155', textFill: '#0f172a' }
          : oledMode
          ? { fill: '#0f172a', stroke: '#334155', textFill: '#94a3b8' }
          : { fill: '#f1f5f9', stroke: '#cbd5e1', textFill: '#475569' };

        svg += `<g opacity="${isDimBg ? '0.86' : '1'}">`;
        svg += drawInteractiveNoteCircle(
          cx,
          cy,
          r,
          '',
          noteLbl,
          colors,
          'note',
          { midi, string: s, fret: f },
          chromaticMapMode ? (isRoot ? 2 : 1.35) : 1.0
        );
        svg += `</g>`;
      }
    }
  };

  // Pure Chromatic Map mode (used for comparing all tunings side by side / stacked)
  if (chromaticMapMode) {
    renderChromaticOverlay(new Set<string>());
    svg += `</svg>`;
    return svg;
  }

  // Chord / Progression shapes
  if (hasShapes && chordShapes) {
    // Optionally paint all remaining chromatic notes behind chord shapes
    if (showAllNotes) {
      const occupied = new Set<string>();
      chordShapes.forEach((sh) => {
        sh.notes.forEach((n) => {
          if (n.fret >= startFret && n.fret <= endFret) {
            occupied.add(`${n.string}-${n.fret}`);
          }
        });
      });
      renderChromaticOverlay(occupied);
    }

    // Voice-leading arrows between consecutive chords (always visible even when adjacent)
    if (showVoiceLeading && chordShapes.length > 1) {
      for (let i = 0; i < chordShapes.length - 1; i++) {
        const a = chordShapes[i];
        const b = chordShapes[i + 1];
        const aNotes = a.notes.filter((n) => getFretCenterX(n.fret) !== null);
        const bNotes = b.notes.filter((n) => getFretCenterX(n.fret) !== null);
        if (!aNotes.length || !bNotes.length) continue;

        const aRoot = aNotes.find((n) => n.isRoot) || aNotes[0];
        const bRoot = bNotes.find((n) => n.isRoot) || bNotes[0];
        const ax = getFretCenterX(aRoot.fret);
        const bx = getFretCenterX(bRoot.fret);
        if (ax === null || bx === null) continue;

        const y1 = getStringY(aRoot.string);
        const y2 = getStringY(bRoot.string);
        const dx = bx - ax;
        if (Math.abs(dx) > 10 || Math.abs(y2 - y1) > 10) {
          const x1 = ax + (dx >= 0 ? 16 : -16);
          const x2 = bx - (dx >= 0 ? 16 : -16);
          const mx = (x1 + x2) / 2;
          const lift = Math.max(22, Math.min(44, Math.abs(dx) * 0.14));
          const my = Math.min(y1, y2) - lift;
          svg += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#${markerId})" opacity="0.82"/>`;
        }
      }
    }

    chordShapes.forEach((sh) => {
      const sortedNotes = [...sh.notes]
        .filter((n) => getFretCenterX(n.fret) !== null)
        .sort((a, b) => a.string - b.string);
      if (!sortedNotes.length) return;

      // Barre capsule
      if (sh.barreFret !== null && sh.barreStrings && sh.barreStrings.length >= 2) {
        const bx = getFretCenterX(sh.barreFret);
        if (bx !== null) {
          const minS = Math.min(...sh.barreStrings);
          const maxS = Math.max(...sh.barreStrings);
          const yTop = getStringY(maxS) - 14;
          const yBot = getStringY(minS) + 14;
          svg += `<rect x="${(bx - 13).toFixed(1)}" y="${yTop.toFixed(1)}" width="26" height="${(yBot - yTop).toFixed(1)}" rx="13" fill="${sh.color}" fill-opacity="0.28" stroke="${sh.color}" stroke-width="2"/>`;
        }
      }

      // Connecting shape polyline
      if (showShapeLines && sortedNotes.length >= 2) {
        const pts = sortedNotes
          .map((n) => `${(getFretCenterX(n.fret) as number).toFixed(1)},${getStringY(n.string).toFixed(1)}`)
          .join(' ');
        svg += `<polyline points="${pts}" fill="none" stroke="${sh.color}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.86"/>`;
      }

      // Note circles
      sortedNotes.forEach((n) => {
        const cx = getFretCenterX(n.fret);
        if (cx === null) return;
        const cy = getStringY(n.string);
        const hlColors = getNotePillColors(n.deg, n.isRoot);
        const hasIntervalHl = !n.isRoot && hlColors.fill !== th.pillBg;
        const fill = n.isRoot ? sh.badgeBg : hasIntervalHl ? hlColors.fill : th.pillBg;
        const stroke = n.isRoot ? sh.border : hasIntervalHl ? hlColors.stroke : sh.color;
        const textFill = n.isRoot || hasIntervalHl ? '#ffffff' : th.pillText;

        svg += drawInteractiveNoteCircle(
          cx,
          cy,
          noteR,
          n.deg,
          n.note,
          { fill, stroke, textFill },
          displayMode,
          { midi: n.midi, string: n.string, fret: n.fret },
          1.95
        );
      });
    });

    svg += `</svg>`;
    return svg;
  }

  // Scale / Arpeggio / Exact Voicing mode
  const notesToDraw = exactNotes
    ? exactNotes
        .filter((n) => n.fret >= startFret && n.fret <= endFret)
        .map((n) => ({ ...n, inFocus: true }))
    : getWindowNotes(tones, startFret, endFret, rootPc).map((n) => ({
        ...n,
        inFocus: !highlightWin || (n.fret >= highlightWin[0] && n.fret <= highlightWin[1]),
      }));

  // Draw unoccupied chromatic notes first so active scale/voicing notes sit cleanly on top
  if (showAllNotes) {
    const occupied = new Set<string>();
    notesToDraw.forEach((n) => {
      if (n.inFocus || showOutsideDimmed) {
        occupied.add(`${n.string}-${n.fret}`);
      }
    });
    renderChromaticOverlay(occupied);
  }

  notesToDraw.forEach((n) => {
    if (!n.inFocus && !showOutsideDimmed) return;
    const cx = getFretCenterX(n.fret);
    if (cx === null) return;
    const cy = getStringY(n.string);
    const colors = getNotePillColors(n.deg, n.isRoot);
    svg += `<g opacity="${n.inFocus ? '1' : showAllNotes ? '0.52' : '0.24'}">`;
    svg += drawInteractiveNoteCircle(
      cx,
      cy,
      noteR,
      n.deg,
      n.note,
      colors,
      displayMode,
      { midi: n.midi, string: n.string, fret: n.fret },
      1.85
    );
    svg += `</g>`;
  });

  // Position Brackets (odd top, even bottom)
  if (positionBrackets && positionBrackets.length) {
    positionBrackets.forEach((pb) => {
      const [wsRaw, weRaw] = pb.win;
      if (weRaw < startFret || wsRaw > endFret) return;
      const ws = Math.max(startFret, wsRaw);
      const we = Math.min(endFret, weRaw);
      const x1 = (ws === 0 && includesNut ? marginLeft - 42 : fretLineX[ws - 1] ?? marginLeft) + 3;
      const x2 = (fretLineX[we] ?? curX) - 3;
      if (x2 <= x1 + 10) return;
      const midX = (x1 + x2) / 2;
      const isTop = pb.formNum % 2 === 1;
      const badgeLabel = pb.label || String(pb.formNum);
      const bw = Math.max(24, badgeLabel.length * 7.5 + 10);

      if (isTop) {
        const yLine = marginTop - 16;
        svg += `<polyline points="${x1.toFixed(1)},${marginTop - 5} ${x1.toFixed(1)},${yLine} ${x2.toFixed(1)},${yLine} ${x2.toFixed(1)},${marginTop - 5}" fill="none" stroke="${th.accent}" stroke-width="1.5"/>`;
        svg += `<rect x="${(midX - bw / 2).toFixed(1)}" y="${yLine - 9}" width="${bw.toFixed(1)}" height="17" rx="4" fill="${th.neckBg}" stroke="${th.accent}" stroke-width="1.3"/>`;
        svg += `<text x="${midX.toFixed(1)}" y="${yLine + 3.5}" text-anchor="middle" font-family="${monoFont}" font-size="11" font-weight="800" fill="${th.accent}">${escapeXml(badgeLabel)}</text>`;
      } else {
        const yLine = marginTop + neckH + 49;
        svg += `<polyline points="${x1.toFixed(1)},${marginTop + neckH + 37} ${x1.toFixed(1)},${yLine} ${x2.toFixed(1)},${yLine} ${x2.toFixed(1)},${marginTop + neckH + 37}" fill="none" stroke="${th.muted}" stroke-width="1.5"/>`;
        svg += `<rect x="${(midX - bw / 2).toFixed(1)}" y="${yLine - 8}" width="${bw.toFixed(1)}" height="17" rx="4" fill="${th.neckBg}" stroke="${th.muted}" stroke-width="1.3"/>`;
        svg += `<text x="${midX.toFixed(1)}" y="${yLine + 4.5}" text-anchor="middle" font-family="${monoFont}" font-size="11" font-weight="800" fill="${th.ink}">${escapeXml(badgeLabel)}</text>`;
      }
    });
  }

  svg += `</svg>`;
  return svg;
}

/**
 * Fixed 61-key full Piano SVG renderer with clamped 2-tier chord badges & clickable keys.
 */
export function renderFixedPianoKeyboardSVG(opts: {
  startMidi?: number;
  endMidi?: number;
  activeNotes?: PianoNote[];
  highlightRange?: [number, number] | null;
  chordShapes?: PianoChordShape[] | null;
  showShapeLines?: boolean;
  showVoiceLeading?: boolean;
  displayMode?: NoteDisplayMode;
  showAllNotes?: boolean;
  preferFlats?: boolean;
}): string {
  const {
    startMidi = 36,
    endMidi = 96,
    activeNotes = [],
    highlightRange = null,
    chordShapes = null,
    showShapeLines = true,
    showVoiceLeading = true,
    displayMode = 'both',
    showAllNotes = false,
    preferFlats = true,
  } = opts;

  const snap = getEngineSnapshot();
  const oledMode = snap.oledMode;
  const th = getSvgTheme();

  const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
  const uiFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const monoFont = "'JetBrains Mono', ui-monospace, monospace";
  const whiteFill = oledMode ? '#cbd5e1' : '#ffffff';
  const whiteStroke = oledMode ? '#475569' : '#334155';
  const blackFill = oledMode ? '#090d16' : '#0f172a';
  const blackStroke = oledMode ? '#475569' : '#020617';

  const whiteW = 36;
  const whiteH = 156;
  const blackW = 26;
  const blackH = 95;
  const circleR = 13.8;
  const marginLeft = 16;
  const marginRight = 16;
  const hasShapes = !!(chordShapes && chordShapes.length > 0);
  const marginTop = hasShapes ? 62 : 28;
  const marginBottom = 28;

  type KeyGeom = { midi: number; pc: number; isBlack: boolean; x: number; cx: number; cy: number };
  const whiteKeys: KeyGeom[] = [];
  const blackKeys: KeyGeom[] = [];
  const keyGeom = new Map<number, KeyGeom>();
  let whiteIdx = 0;

  for (let m = startMidi; m <= endMidi; m++) {
    const pc = ((m % 12) + 12) % 12;
    if (!BLACK_PCS.has(pc)) {
      const x = marginLeft + whiteIdx * whiteW;
      const g: KeyGeom = { midi: m, pc, isBlack: false, x, cx: x + whiteW / 2, cy: marginTop + whiteH - circleR - 8 };
      whiteKeys.push(g);
      keyGeom.set(m, g);
      whiteIdx++;
    } else {
      const x = marginLeft + whiteIdx * whiteW - blackW / 2;
      const g: KeyGeom = { midi: m, pc, isBlack: true, x, cx: x + blackW / 2, cy: marginTop + blackH - circleR - 6 };
      blackKeys.push(g);
      keyGeom.set(m, g);
    }
  }

  const width = marginLeft + whiteIdx * whiteW + marginRight;
  const height = marginTop + whiteH + marginBottom;

  let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" class="select-none">`;
  svg += `<defs>
    <marker id="pianoFixedVlArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${th.accent}"/>
    </marker>
  </defs>`;

  if (!hasShapes && highlightRange) {
    const g1 = keyGeom.get(highlightRange[0]);
    const g2 = keyGeom.get(highlightRange[1]);
    if (g1 && g2) {
      const rx = g1.x - 2;
      const rxEnd = g2.x + (g2.isBlack ? blackW : whiteW) + 2;
      svg += `<rect x="${rx}" y="${marginTop - 20}" width="${rxEnd - rx}" height="${whiteH + 24}" rx="6" fill="${th.hlWinFill}" fill-opacity="0.22" stroke="${th.hlWinStroke}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      svg += `<text x="${(rx + rxEnd) / 2}" y="${marginTop - 6}" text-anchor="middle" font-family="${uiFont}" font-size="11.5" font-weight="800" fill="${th.accent}">Octava Central (${formatNoteRange('C4–C5', snap.notation)})</text>`;
    }
  }

  const occupiedPianoMidis = new Set<number>();
  if (hasShapes && chordShapes) {
    chordShapes.forEach((sh) => sh.notes.forEach((n) => occupiedPianoMidis.add(n.midi)));
  } else {
    activeNotes.forEach((n) => occupiedPianoMidis.add(n.midi));
  }

  whiteKeys.forEach((k) => {
    svg += `<rect data-midi="${k.midi}" class="fb-note-hit" style="cursor:pointer;" x="${k.x}" y="${marginTop}" width="${whiteW}" height="${whiteH}" rx="4" fill="${whiteFill}" stroke="${whiteStroke}" stroke-width="1.2"/>`;
    if (showAllNotes && !occupiedPianoMidis.has(k.midi)) {
      const lbl = formatPitchClass(k.pc, preferFlats, snap.notation);
      const fs = lbl.length >= 3 ? 9 : 10.5;
      svg += `<text data-midi="${k.midi}" x="${k.cx}" y="${marginTop + whiteH - 12}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${fs}" font-weight="700" fill="${oledMode ? '#334155' : '#64748b'}" pointer-events="none">${escapeXml(lbl)}</text>`;
    }
    if (k.pc === 0) {
      const oct = Math.floor(k.midi / 12) - 1;
      const cNote = formatNoteName(`C${oct}`, snap.notation);
      const lbl = oct === 4 ? `${cNote} (Central)` : cNote;
      svg += `<text x="${k.cx}" y="${marginTop + whiteH + 18}" text-anchor="middle" font-family="${monoFont}" font-size="${oct === 4 ? 11.5 : 10.5}" font-weight="${oct === 4 ? 800 : 700}" fill="${oct === 4 ? th.accent : th.muted}">${lbl}</text>`;
    }
  });

  blackKeys.forEach((k) => {
    svg += `<rect data-midi="${k.midi}" class="fb-note-hit" style="cursor:pointer;" x="${k.x}" y="${marginTop}" width="${blackW}" height="${blackH}" rx="3.5" fill="${blackFill}" stroke="${blackStroke}" stroke-width="1.2"/>`;
    if (showAllNotes && !occupiedPianoMidis.has(k.midi)) {
      const lbl = formatPitchClass(k.pc, preferFlats, snap.notation);
      const fs = lbl.length >= 4 ? 6.8 : lbl.length >= 3 ? 7.6 : 8.5;
      svg += `<text data-midi="${k.midi}" x="${k.cx}" y="${marginTop + blackH - 12}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${fs}" font-weight="700" fill="#cbd5e1" pointer-events="none">${escapeXml(lbl)}</text>`;
    }
  });

  if (hasShapes && chordShapes) {
    const placed: { x1: number; x2: number; tier: number }[] = [];
    chordShapes.forEach((sh) => {
      const valid = sh.notes.filter((n) => keyGeom.has(n.midi));
      if (!valid.length) return;
      const xs = valid.map((n) => (keyGeom.get(n.midi) as KeyGeom).cx);
      const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
      const badgeW = Math.max(92, Math.min(190, sh.label.length * 7.2 + 22));
      const bx = Math.max(12, Math.min(width - badgeW - 12, midX - badgeW / 2));
      const bx2 = bx + badgeW;
      const collides = placed.some((b) => b.tier === 0 && !(bx2 + 6 < b.x1 || bx - 6 > b.x2));
      const tier = collides ? 1 : 0;
      placed.push({ x1: bx, x2: bx2, tier });
      const by = tier === 0 ? marginTop - 32 : marginTop - 56;
      svg += `<rect x="${bx.toFixed(1)}" y="${by}" width="${badgeW.toFixed(1)}" height="20" rx="6" fill="${sh.badgeBg}"/>`;
      svg += `<text x="${(bx + badgeW / 2).toFixed(1)}" y="${by + 13.5}" text-anchor="middle" font-family="${uiFont}" font-size="11" font-weight="700" fill="#ffffff">${escapeXml(sh.label)}</text>`;
    });

    if (showVoiceLeading && chordShapes.length > 1) {
      for (let i = 0; i < chordShapes.length - 1; i++) {
        const aNotes = chordShapes[i].notes.filter((n) => keyGeom.has(n.midi));
        const bNotes = chordShapes[i + 1].notes.filter((n) => keyGeom.has(n.midi));
        if (!aNotes.length || !bNotes.length) continue;
        const gA = keyGeom.get(aNotes[aNotes.length - 1].midi) as KeyGeom;
        const gB = keyGeom.get(bNotes[0].midi) as KeyGeom;
        const x1 = gA.cx + 10;
        const x2 = gB.cx - 10;
        const y = marginTop + 14;
        if (Math.abs(x2 - x1) > 10) {
          const mx = (x1 + x2) / 2;
          svg += `<path d="M ${x1} ${y} Q ${mx} ${y - 16} ${x2} ${y}" fill="none" stroke="${th.accent}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#pianoFixedVlArrow)" opacity="0.88"/>`;
        }
      }
    }

    chordShapes.forEach((sh) => {
      const sorted = [...sh.notes].filter((n) => keyGeom.has(n.midi)).sort((a, b) => a.midi - b.midi);
      if (showShapeLines && sorted.length >= 2) {
        const pts = sorted
          .map((n) => {
            const g = keyGeom.get(n.midi) as KeyGeom;
            return `${g.cx},${g.cy}`;
          })
          .join(' ');
        svg += `<polyline points="${pts}" fill="none" stroke="${sh.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>`;
      }

      sorted.forEach((n) => {
        const g = keyGeom.get(n.midi) as KeyGeom;
        const hlColors = getNotePillColors(n.deg, n.isRoot);
        const hasIntervalHl = !n.isRoot && hlColors.fill !== th.pillBg;
        const fill = n.isRoot ? sh.badgeBg : hasIntervalHl ? hlColors.fill : th.pillBg;
        const stroke = n.isRoot ? sh.border : hasIntervalHl ? hlColors.stroke : sh.color;
        const textFill = n.isRoot || hasIntervalHl ? '#ffffff' : th.pillText;
        svg += drawInteractiveNoteCircle(g.cx, g.cy, circleR, n.deg, n.note, { fill, stroke, textFill }, displayMode, { midi: n.midi }, 1.9);
      });
    });

    svg += `</svg>`;
    return svg;
  }

  activeNotes.forEach((n) => {
    const g = keyGeom.get(n.midi);
    if (!g) return;
    const inFocus = !highlightRange || (n.midi >= highlightRange[0] && n.midi <= highlightRange[1]);
    const colors = getNotePillColors(n.deg, n.isRoot);
    svg += `<g opacity="${inFocus ? '1' : '0.26'}">`;
    svg += drawInteractiveNoteCircle(g.cx, g.cy, circleR, n.deg, n.note, colors, displayMode, { midi: n.midi }, 1.85);
    svg += `</g>`;
  });

  svg += `</svg>`;
  return svg;
}

export interface VerticalFretboardNote {
  string: number; // 0 = lowest string (e.g. low E), nStr - 1 = highest string (e.g. high e)
  fret: number; // 0..22
  midi: number;
  label: string;
  subLabel?: string;
  variant?: 'primary' | 'confirm' | 'secondary';
}

const VERT_MARGIN_TOP = 44;
const VERT_MARGIN_BOTTOM = 26;
const VERT_BASE_STEP = 52;
const VERT_MIN_STEP = 36;
const VERT_DECAY = 0.72;

function computeVerticalFretLines(): { fretLineY: Record<number, number>; totalHeight: number } {
  const fretLineY: Record<number, number> = {};
  let curY = VERT_MARGIN_TOP;
  fretLineY[0] = curY;
  for (let f = 1; f <= 22; f++) {
    curY += Math.max(VERT_MIN_STEP, VERT_BASE_STEP - f * VERT_DECAY);
    fretLineY[f] = curY;
  }
  return { fretLineY, totalHeight: curY + VERT_MARGIN_BOTTOM };
}

/**
 * Returns a normalized 0..1 vertical ratio for any fret 0..22 on the vertical neck.
 */
export function getVerticalFretYRatio(fret: number): number {
  const clamped = Math.max(0, Math.min(22, Math.round(fret)));
  const { fretLineY, totalHeight } = computeVerticalFretLines();
  const y =
    clamped === 0
      ? VERT_MARGIN_TOP - 21
      : ((fretLineY[clamped - 1] ?? VERT_MARGIN_TOP) + (fretLineY[clamped] ?? totalHeight)) / 2;
  return Math.max(0, Math.min(1, y / totalHeight));
}

/**
 * Returns exact horizontal percentages (0..100) for each vertical string column
 * so a sticky HTML string header aligns identically with the SVG strings at any width.
 */
export function getVerticalFretboardHeaderLayout(numStrings: number): {
  totalWidth: number;
  stringXPercents: number[];
} {
  const nStr = Math.max(4, numStrings);
  const stringGap = nStr === 4 ? 58 : nStr === 5 ? 50 : 46;
  const boardOverhang = 18;
  const marginLeft = 52;
  const marginRight = 24;
  const boardW = (nStr - 1) * stringGap + boardOverhang * 2;
  const totalWidth = marginLeft + boardW + marginRight;
  const stringXPercents: number[] = [];
  for (let s = 0; s < nStr; s++) {
    const x = marginLeft + boardOverhang + s * stringGap;
    stringXPercents.push((x / totalWidth) * 100);
  }
  return { totalWidth, stringXPercents };
}

/**
 * Vertical full-neck (0-22 frets) SVG renderer for the Pitch Trainer.
 * Reuses the exact same visual language, theme tokens, inlays, graduated string
 * gauges, nut bar, and interactive note circles as renderFixedHorizontalFretboardSVG.
 */
export function renderFixedVerticalFretboardSVG(opts: {
  stringNames: string[];
  isBass?: boolean;
  oledMode?: boolean;
  notes: VerticalFretboardNote[];
  enabledStrings?: number[];
  highlightString?: number | null;
  activeFretRange?: FretRangeMode;
}): string {
  const {
    stringNames,
    isBass = false,
    oledMode: oledOverride,
    notes,
    enabledStrings,
    highlightString = null,
    activeFretRange = '0-22',
  } = opts;

  const snap = getEngineSnapshot();
  const oledMode = oledOverride !== undefined ? oledOverride : snap.oledMode;
  const th = getSvgTheme();

  const nStr = Math.max(4, stringNames.length);
  const stringGap = nStr === 4 ? 58 : nStr === 5 ? 50 : 46;
  const boardOverhang = 18;
  const marginLeft = 52;
  const marginRight = 24;
  const stringsSpanW = (nStr - 1) * stringGap;
  const boardLeft = marginLeft;
  const boardW = stringsSpanW + boardOverhang * 2;
  const boardRight = boardLeft + boardW;
  const width = boardRight + marginRight;

  const { fretLineY, totalHeight } = computeVerticalFretLines();
  const boardTop = VERT_MARGIN_TOP;
  const boardBottom = fretLineY[22];
  const boardH = boardBottom - boardTop;

  const uiFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const monoFont = "'JetBrains Mono', ui-monospace, monospace";
  const noteR = 15;

  const enabledSet = enabledStrings ? new Set(enabledStrings) : null;

  const getStringX = (s: number): number => boardLeft + boardOverhang + s * stringGap;
  const getFretCenterY = (f: number): number | null => {
    if (f === 0) return VERT_MARGIN_TOP - 23;
    if (f < 1 || f > 22) return null;
    const yT = fretLineY[f - 1];
    const yB = fretLineY[f];
    if (yT === undefined || yB === undefined) return null;
    return (yT + yB) / 2;
  };

  let svg = `<svg viewBox="0 0 ${width.toFixed(0)} ${totalHeight.toFixed(0)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diapasón vertical completo de 22 trastes" class="select-none block w-full h-auto">`;

  // Fretboard wood surface (exact theme tokens as horizontal fretboard)
  svg += `<rect x="${boardLeft.toFixed(1)}" y="${boardTop.toFixed(1)}" width="${boardW.toFixed(1)}" height="${boardH.toFixed(1)}" rx="5" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="1.2"/>`;

  // Highlighted target string lane (when targeting a single specific string)
  if (highlightString !== null && highlightString >= 0 && highlightString < nStr) {
    const sx = getStringX(highlightString);
    const laneW = Math.min(stringGap - 6, 36);
    svg += `<rect x="${(sx - laneW / 2).toFixed(1)}" y="${(boardTop - 38).toFixed(1)}" width="${laneW.toFixed(1)}" height="${(boardH + 42).toFixed(1)}" rx="8" fill="${th.hlWinFill}" fill-opacity="${oledMode ? '0.2' : '0.16'}" stroke="${th.hlWinStroke}" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  }

  // Fretboard inlays (exact same positions 3, 5, 7, 9, double 12, 15, 17, 19, 21)
  const singleDots = [3, 5, 7, 9, 15, 17, 19, 21];
  const boardCenterX = boardLeft + boardW / 2;
  singleDots.forEach((f) => {
    const cy = getFretCenterY(f);
    if (cy !== null) {
      svg += `<circle cx="${boardCenterX.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="${th.dotLight}"/>`;
    }
  });
  const cy12 = getFretCenterY(12);
  if (cy12 !== null) {
    svg += `<circle cx="${(boardLeft + boardW * 0.28).toFixed(1)}" cy="${cy12.toFixed(1)}" r="6" fill="${th.dot12}"/>`;
    svg += `<circle cx="${(boardLeft + boardW * 0.72).toFixed(1)}" cy="${cy12.toFixed(1)}" r="6" fill="${th.dot12}"/>`;
  }

  // Horizontal fret wires & left fret numbers (0..22)
  const cy0 = getFretCenterY(0);
  if (cy0 !== null) {
    svg += `<text x="24" y="${(cy0 + 4.5).toFixed(1)}" text-anchor="middle" font-family="${monoFont}" font-size="11" font-weight="700" fill="${th.muted}">0</text>`;
  }

  for (let f = 1; f <= 22; f++) {
    const y = fretLineY[f];
    svg += `<line x1="${boardLeft.toFixed(1)}" y1="${y.toFixed(1)}" x2="${boardRight.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${th.fretLine}" stroke-width="${f === 12 ? '1.8' : '1.25'}"/>`;
    const isDot = singleDots.includes(f) || f === 12;
    const fy = getFretCenterY(f);
    if (fy !== null) {
      const inRange =
        activeFretRange === '0-22' ||
        (activeFretRange === '0-12' && f <= 12) ||
        (activeFretRange === '12-22' && f >= 12);
      svg += `<text x="24" y="${(fy + 4.5).toFixed(1)}" text-anchor="middle" font-family="${monoFont}" font-size="${isDot ? 12.5 : 11}" font-weight="${isDot ? 800 : 600}" fill="${isDot ? th.inkStrong : th.muted}" opacity="${inRange ? '1' : '0.42'}">${f}</text>`;
    }
  }

  // Thick nut bar at fret 0
  svg += `<line x1="${(boardLeft - 1).toFixed(1)}" y1="${boardTop.toFixed(1)}" x2="${(boardRight + 1).toFixed(1)}" y2="${boardTop.toFixed(1)}" stroke="${th.nut}" stroke-width="6" stroke-linecap="square"/>`;

  // Vertical strings (graduated gauge, thickest on left s=0, thinnest on right s=nStr-1)
  for (let s = 0; s < nStr; s++) {
    const x = getStringX(s);
    const swBase = isBass ? 3.0 : 2.3;
    const swStep = (swBase - 1.05) / Math.max(1, nStr - 1);
    const sw = swBase - s * swStep;
    const isEnabled = !enabledSet || enabledSet.has(s);
    svg += `<line x1="${x.toFixed(1)}" y1="${boardTop.toFixed(1)}" x2="${x.toFixed(1)}" y2="${boardBottom.toFixed(1)}" stroke="${th.stringLine}" stroke-width="${sw.toFixed(2)}" opacity="${isEnabled ? '1' : '0.28'}"/>`;
  }

  // Subtle out-of-range veil (keeps full 0-22 neck always visible while showing active practice zone)
  if (activeFretRange === '0-12') {
    const yStart = fretLineY[12];
    svg += `<rect x="${boardLeft.toFixed(1)}" y="${yStart.toFixed(1)}" width="${boardW.toFixed(1)}" height="${(boardBottom - yStart).toFixed(1)}" fill="${oledMode ? '#04060b' : '#f8f7f4'}" fill-opacity="${oledMode ? '0.48' : '0.42'}" pointer-events="none"/>`;
  } else if (activeFretRange === '12-22') {
    const yEnd = fretLineY[11];
    svg += `<rect x="${boardLeft.toFixed(1)}" y="${(boardTop - 38).toFixed(1)}" width="${boardW.toFixed(1)}" height="${(yEnd - (boardTop - 38)).toFixed(1)}" fill="${oledMode ? '#04060b' : '#f8f7f4'}" fill-opacity="${oledMode ? '0.48' : '0.42'}" pointer-events="none"/>`;
  }

  // Draw secondary notes first so primary/confirm target circles always render on top
  const orderedNotes = [...notes].sort((a, b) => {
    const prio = (v?: string) => (v === 'secondary' ? 0 : 1);
    return prio(a.variant) - prio(b.variant);
  });

  orderedNotes.forEach((n) => {
    if (n.string < 0 || n.string >= nStr) return;
    const cy = getFretCenterY(n.fret);
    if (cy === null) return;
    const cx = getStringX(n.string);

    const isSecondary = n.variant === 'secondary';
    const isConfirm = n.variant === 'confirm';

    const colors = isSecondary
      ? {
          fill: th.pillBg,
          stroke: th.pillStroke,
          textFill: th.pillText,
        }
      : isConfirm
      ? {
          fill: oledMode ? '#059669' : '#047857',
          stroke: oledMode ? '#6ee7b7' : '#065f46',
          textFill: '#ffffff',
        }
      : {
          fill: th.rootBg || th.rootFill,
          stroke: th.rootStroke,
          textFill: '#ffffff',
        };

    // Subtle outer halo ring for primary/confirm note so the guitarist spots it instantly
    if (!isSecondary) {
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(noteR + 4.5).toFixed(1)}" fill="none" stroke="${colors.fill}" stroke-width="2" stroke-opacity="0.35"/>`;
    }

    const mode: NoteDisplayMode = n.subLabel ? 'both' : 'note';
    svg += `<g opacity="${isSecondary ? '0.74' : '1'}">`;
    svg += drawInteractiveNoteCircle(
      cx,
      cy,
      isSecondary ? noteR - 1.5 : noteR,
      n.subLabel || '',
      n.label,
      colors,
      mode,
      { midi: n.midi, string: n.string, fret: n.fret },
      isSecondary ? 1.7 : 2.2
    );
    svg += `</g>`;
  });

  // Tiny subtle bottom footer note inside SVG indicating fret 22 end
  svg += `<text x="${boardCenterX.toFixed(1)}" y="${(boardBottom + 18).toFixed(1)}" text-anchor="middle" font-family="${uiFont}" font-size="10.5" font-weight="600" fill="${th.muted}">Fin del diapasón · Traste 22</text>`;
  svg += `</svg>`;
  return svg;
}

