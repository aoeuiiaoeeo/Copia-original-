// Auto-extracted from verified source workbook with 100% data fidelity
import {
  getHarmonicaKeyOption,
  getHarmonicaPositionInfo,
  renderHarmonicaDiagramSVG,
  formatHarmonicaGuideHTML,
} from './harmonicaEngine';
import {
  formatChordSymbol,
  formatNoteName,
  formatNoteRange,
  formatPitchClass,
  parseAnyNoteName,
} from '../utils/musicNotation';
import { COCHRANE_EXTRA_CHAPTERS } from '../data/cochraneExtraChapters';
import {
  PETRUCCI_INTRO_P6_7_RAW,
  PETRUCCI_INTRO_P8_RAW,
  PETRUCCI_INTRO_P9_10_RAW,
  PETRUCCI_INTRO_P11_13_RAW,
  PETRUCCI_EJ16_CHORUS1_RAW,
  PETRUCCI_EJ16_CHORUS2_RAW,
  PETRUCCI_EJ16_CHORUS3_RAW,
  PETRUCCI_EJ34A_ARPEGGIOS_RAW,
  PETRUCCI_EJ35_RHY1_RAW,
  PETRUCCI_EJ35_RHY2_RAW,
  PETRUCCI_EJ35_SOLO_P1_RAW,
  PETRUCCI_EJ35_SOLO_P2_RAW,
  OLVERA_COMB1_RAW,
  OLVERA_COMB2_RAW,
  OLVERA_COMB3_RAW,
  OLVERA_COMB4_RAW,
} from '../data/part5LongPieces';
/* =========================================================================
       1. CONSTANTES MUSICALES, 7 AFINACIONES Y ESTADO GLOBAL
       ========================================================================= */
    const TUNINGS = [
      { id: 'standard',   name: 'Standard',       strings: ['E', 'A', 'D', 'G', 'B', 'e'],    midi: [40, 45, 50, 55, 59, 64] },
      { id: 'drop_d',     name: 'Drop D',         strings: ['D', 'A', 'D', 'G', 'B', 'e'],    midi: [38, 45, 50, 55, 59, 64] },
      { id: 'half_down',  name: 'Half-Step Down', strings: ['Eb','Ab','Db','Gb','Bb','eb'],   midi: [39, 44, 49, 54, 58, 63] },
      { id: 'd_standard', name: 'D Standard',     strings: ['D', 'G', 'C', 'F', 'A', 'd'],    midi: [38, 43, 48, 53, 57, 62] },
      { id: 'drop_c',     name: 'Drop C',         strings: ['C', 'G', 'C', 'F', 'A', 'd'],    midi: [36, 43, 48, 53, 57, 62] },
      { id: 'open_d',     name: 'Open D',         strings: ['D', 'A', 'D', 'F#','A', 'd'],    midi: [38, 45, 50, 54, 57, 62] },
      { id: 'open_g',     name: 'Open G',         strings: ['D', 'G', 'D', 'G', 'B', 'd'],    midi: [38, 43, 50, 55, 59, 62] }
    ];

    const BASS_TUNINGS = [
      // 4 Cuerdas
      { id: 'bass4_standard',  name: 'Standard 4c',    stringsCount: 4, strings: ['E', 'A', 'D', 'G'],           midi: [28, 33, 38, 43] },
      { id: 'bass4_drop_d',    name: 'Drop D (4c)',    stringsCount: 4, strings: ['D', 'A', 'D', 'G'],           midi: [26, 33, 38, 43] },
      { id: 'bass4_half_down', name: 'Half-Step (4c)', stringsCount: 4, strings: ['Eb','Ab','Db','Gb'],          midi: [27, 32, 37, 42] },
      { id: 'bass4_d_standard',name: 'D Standard (4c)',stringsCount: 4, strings: ['D', 'G', 'C', 'F'],           midi: [26, 31, 36, 41] },
      { id: 'bass4_bead',      name: 'BEAD (4c)',      stringsCount: 4, strings: ['B', 'E', 'A', 'D'],           midi: [23, 28, 33, 38] },
      // 5 Cuerdas
      { id: 'bass5_standard',  name: 'Standard 5c',    stringsCount: 5, strings: ['B', 'E', 'A', 'D', 'G'],      midi: [23, 28, 33, 38, 43] },
      { id: 'bass5_drop_a',    name: 'Drop A (5c)',    stringsCount: 5, strings: ['A', 'E', 'A', 'D', 'G'],      midi: [21, 28, 33, 38, 43] },
      { id: 'bass5_half_down', name: 'Half-Step (5c)', stringsCount: 5, strings: ['Bb','Eb','Ab','Db','Gb'],     midi: [22, 27, 32, 37, 42] },
      { id: 'bass5_tenor',     name: 'Tenor EADGC',    stringsCount: 5, strings: ['E', 'A', 'D', 'G', 'C'],      midi: [28, 33, 38, 43, 48] },
      // 6 Cuerdas
      { id: 'bass6_standard',  name: 'Standard 6c',    stringsCount: 6, strings: ['B', 'E', 'A', 'D', 'G', 'C'], midi: [23, 28, 33, 38, 43, 48] },
      { id: 'bass6_half_down', name: 'Half-Step (6c)', stringsCount: 6, strings: ['Bb','Eb','Ab','Db','Gb','B'], midi: [22, 27, 32, 37, 42, 47] },
      { id: 'bass6_drop_a',    name: 'Drop A (6c)',    stringsCount: 6, strings: ['A', 'E', 'A', 'D', 'G', 'C'], midi: [21, 28, 33, 38, 43, 48] }
    ];

    const LATARSKI_KEYS = [
      { pc: 0,  sym: 'C',  name: 'Do (C)',        preferFlats: true  },
      { pc: 1,  sym: 'Db', name: 'Reb (Db / C#)', preferFlats: true  },
      { pc: 2,  sym: 'D',  name: 'Re (D)',        preferFlats: false },
      { pc: 3,  sym: 'Eb', name: 'Mib (Eb)',      preferFlats: true  },
      { pc: 4,  sym: 'E',  name: 'Mi (E)',        preferFlats: false },
      { pc: 5,  sym: 'F',  name: 'Fa (F)',        preferFlats: true  },
      { pc: 6,  sym: 'F#', name: 'Fa# (F# / Gb)', preferFlats: false },
      { pc: 7,  sym: 'G',  name: 'Sol (G)',       preferFlats: false },
      { pc: 8,  sym: 'Ab', name: 'Lab (Ab)',      preferFlats: true  },
      { pc: 9,  sym: 'A',  name: 'La (A)',        preferFlats: false },
      { pc: 10, sym: 'Bb', name: 'Sib (Bb)',      preferFlats: true  },
      { pc: 11, sym: 'B',  name: 'Si (B)',        preferFlats: false }
    ];

    const NOTE_SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const NOTE_FLATS  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
    const NOTE_TO_PC = {
      C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5,
      F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11, 'B#': 0
    };

    let currentTuningId = 'standard';
    let currentBassStrings = 4; // 4 | 5 | 6
    let STRING_NAMES = [...TUNINGS[0].strings];
    let STRING_OPEN_MIDI = [...TUNINGS[0].midi];

    let currentInstrument = 'guitar'; // 'guitar' | 'bass' | 'piano' | 'harmonica'
    let pianoOctaves = 2;             // 2 | 3 (para fichas en Parte I, II y III)
    let currentHarmonicaKeyPc = 0;    // Armónica diatónica 10 celdas (0 = Do / C por defecto)
    let activePart = 1;               // 1: Crespo, 2: Latarski, 3: Acordes, 4: Diapasón / Teclado Completo
    let viewMode = 'all';             // 'all' | 'single'
    let currentCrespoKeyPc = 0;       // Do (C)
    let currentLatarskiKeyPc = 0;     // Do (C)
    let currentChordsKeyPc = 0;       // Do (C)
    let currentScalePatternsKeyPc = 0;// Do (C)
    let currentCochraneKeyPc = 0;     // Do (C)
    let oledMode = false;
    let showL20Answers = false;
    let currentNotation = 'anglo';

    const currentSectionByPart = {
      1: 'sec-cover',
      2: 'sec-latarski-cover',
      3: 'sec-chords-cover',
      4: 'sec-fretboard-explorer',
      5: 'sec-tech-cover',
      6: 'sec-warmup-cover',
      7: 'sec-scales-cover',
      8: 'sec-cochrane-cover',
      9: 'sec-embellish-cover'
    };

    const highlightIntervals = {
      third: false,
      fifth: false,
      seventh: false
    };

    function allStringIndices() {
      return Array.from({ length: STRING_OPEN_MIDI.length }, (_, i) => i);
    }

    function getTuningsForInstrument(inst = currentInstrument, bassStrCount = currentBassStrings) {
      if (inst === 'bass') {
        const list = BASS_TUNINGS.filter(t => t.stringsCount === bassStrCount);
        return list.length ? list : BASS_TUNINGS.filter(t => t.stringsCount === 4);
      }
      return TUNINGS;
    }

    function getActiveTuningObj() {
      return [...TUNINGS, ...BASS_TUNINGS].find(x => x.id === currentTuningId)
        || (currentInstrument === 'bass' ? getTuningsForInstrument('bass', currentBassStrings)[0] : TUNINGS[0]);
    }

    function applyTuning(tuningId) {
      const all = [...TUNINGS, ...BASS_TUNINGS];
      const fallback = currentInstrument === 'bass'
        ? (BASS_TUNINGS.find(x => x.stringsCount === currentBassStrings) || BASS_TUNINGS[0])
        : TUNINGS[0];
      const t = all.find(x => x.id === tuningId) || fallback;
      currentTuningId = t.id;
      if (t.stringsCount) currentBassStrings = t.stringsCount;
      STRING_NAMES = [...t.strings];
      STRING_OPEN_MIDI = [...t.midi];
    }

    function pcToNote(pc, preferFlats = true) {
      return formatPitchClass(pc, preferFlats, currentNotation);
    }

    function fmtStrName(name) {
      return formatNoteName(name || '', currentNotation);
    }

    function toRoman(n) {
      if (n <= 0) return '0';
      const map = [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      let rem = n, out = '';
      for (const [v, s] of map) {
        while (rem >= v) { out += s; rem -= v; }
      }
      return out;
    }

    function getSvgTheme() {
      if (oledMode) {
        return {
          neckBg: '#0b1120',
          neckBorder: '#334155',
          nut: '#f8fafc',
          fretLine: '#334155',
          stringLine: '#64748b',
          ink: '#e2e8f0',
          inkStrong: '#ffffff',
          muted: '#94a3b8',
          mutedX: '#f87171',
          accent: '#f59e0b',
          pillBg: '#0f172a',
          pillStroke: '#94a3b8',
          pillText: '#f8fafc',
          rootFill: '#dc2626',
          rootBg: '#dc2626',
          rootStroke: '#fca5a5',
          dotLight: '#1e293b',
          dot12: '#334155',
          hlWinFill: '#f59e0b',
          hlWinOpacity: '0.14',
          hlWinStroke: '#f59e0b',
          staffLine: '#475569',
          staffInk: '#f8fafc',
          staffAccent: '#fbbf24'
        };
      }
      return {
        neckBg: '#ffffff',
        neckBorder: '#cbd5e1',
        nut: '#0f172a',
        fretLine: '#94a3b8',
        stringLine: '#64748b',
        ink: '#0f172a',
        inkStrong: '#020617',
        muted: '#64748b',
        mutedX: '#dc2626',
        accent: '#b45309',
        pillBg: '#ffffff',
        pillStroke: '#334155',
        pillText: '#0f172a',
        rootFill: '#dc2626',
        rootBg: '#dc2626',
        rootStroke: '#991b1b',
        dotLight: '#e2e8f0',
        dot12: '#cbd5e1',
        hlWinFill: '#fef3c7',
        hlWinOpacity: '0.65',
        hlWinStroke: '#d97706',
        staffLine: '#64748b',
        staffInk: '#0f172a',
        staffAccent: '#b45309'
      };
    }

    function getIntervalCategory(deg) {
      if (!deg) return 'other';
      const d = String(deg).trim();
      if (d === '1' || d === 'T') return 'root';
      if (d === '3' || d === 'b3' || d === '#2') return 'third';
      if (d === '5' || d === 'b5' || d === '#5') return 'fifth';
      if (d === '7' || d === 'b7' || d === 'bb7' || d === 'maj7') return 'seventh';
      return 'other';
    }

    function getNotePillColors(deg, isRoot) {
      const th = getSvgTheme();
      if (isRoot) {
        return { fill: th.rootFill, stroke: th.rootStroke, textFill: '#ffffff' };
      }
      const cat = getIntervalCategory(deg);
      if (cat === 'third' && highlightIntervals.third) {
        return { fill: '#2563eb', stroke: '#1d4ed8', textFill: '#ffffff' };
      }
      if (cat === 'fifth' && highlightIntervals.fifth) {
        return { fill: '#059669', stroke: '#047857', textFill: '#ffffff' };
      }
      if (cat === 'seventh' && highlightIntervals.seventh) {
        return { fill: '#7c3aed', stroke: '#6d28d9', textFill: '#ffffff' };
      }
      return { fill: th.pillBg, stroke: th.pillStroke, textFill: th.pillText };
    }

    /* =========================================================================
       2. UTILIDADES DE TRANSPOSICIÓN Y VENTANAS DE 5 FÓRMULAS
       ========================================================================= */
    function buildTransposedTones(pairs, rootPc, preferFlats = true) {
      return pairs.map(([semi, deg]) => {
        const pc = ((rootPc + semi) % 12 + 12) % 12;
        return { semi, deg, pc, note: pcToNote(pc, preferFlats) };
      });
    }

    function transposeCrespoTones(tones, rootPc) {
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      return tones.map(t => {
        const pc = ((rootPc + t.semi) % 12 + 12) % 12;
        return {
          semi: t.semi,
          deg: t.deg,
          pc,
          note: rootPc === 0 ? formatNoteName(t.note, currentNotation) : pcToNote(pc, keyObj.preferFlats)
        };
      });
    }

    function transposeCrespoChordLabel(chordStr, keySym) {
      const raw = !chordStr ? keySym : chordStr.replace(/\bC(?![a-z])/g, keySym);
      return formatChordSymbol(raw, currentNotation);
    }

    function transposeChordText(str, keyPc, preferFlats = true) {
      if (!str) return str;
      const shift = ((Number(keyPc || 0) % 12) + 12) % 12;
      if (shift === 0 && currentNotation === 'anglo') return str;
      return String(str).replace(
        /(?<![A-Za-zÀ-ÿ])([A-G])(#|b)?(?=(?:maj|min|dim|aug|sus|add|alt|m(?![a-zà-ÿ])|ø|°|\+|Δ|\d|\/|\s|$|\)|-|,|·|–|—))/g,
        (match, letter, acc = '') => {
          const basePc = NOTE_TO_PC[letter + acc];
          if (basePc === undefined) return match;
          return pcToNote((basePc + shift) % 12, preferFlats);
        }
      );
    }

    function transposeBarsForKey(bars, keyObj) {
      if (!bars || !keyObj) return bars;
      if (keyObj.pc === 0 && currentNotation === 'anglo') return bars;
      return bars.map(b => ({
        ...b,
        chord: b.chord ? transposeChordText(b.chord, keyObj.pc, keyObj.preferFlats) : b.chord,
        scale: b.scale ? transposeChordText(b.scale, keyObj.pc, keyObj.preferFlats) : b.scale
      }));
    }

    function getCrespoWindowsForKey(rootPc) {
      // Base C en afinación estándar: [2,6], [4,8], [7,11], [9,13], [12,16]
      const base = [2, 4, 7, 9, 12];
      // Ajuste por afinación usando la cuerda A como referencia estable (45 en guitarra, 33 en bajo)
      let tuningDelta;
      if (currentInstrument === 'bass') {
        const refIdx = STRING_OPEN_MIDI.length >= 5 && STRING_OPEN_MIDI[0] <= 25 ? 2 : 1;
        tuningDelta = ((33 - (STRING_OPEN_MIDI[refIdx] ?? 33)) % 12 + 12) % 12;
      } else {
        tuningDelta = 45 - STRING_OPEN_MIDI[1];
      }
      const shift = rootPc + tuningDelta;
      const wins = base.map(s => {
        let start = s + shift;
        while (start < 1) start += 12;
        while (start > 15) start -= 12;
        return [start, start + 4];
      });
      wins.sort((a, b) => a[0] - b[0]);
      return wins;
    }

    function getWindowNotes(tones, startFret, endFret, rootPc) {
      const byPc = new Map();
      tones.forEach(t => {
        if (!byPc.has(t.pc)) byPc.set(t.pc, t);
      });
      const list = [];
      const nStr = STRING_OPEN_MIDI.length;
      for (let s = 0; s < nStr; s++) {
        for (let f = startFret; f <= endFret; f++) {
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          if (byPc.has(pc)) {
            const info = byPc.get(pc);
            list.push({
              string: s,
              fret: f,
              midi,
              pc,
              deg: info.deg,
              note: info.note,
              isRoot: pc === rootPc
            });
          }
        }
      }
      return list;
    }

    /* =========================================================================
       2B. MOTOR DE FÓRMULAS (TONO/SEMITONO + NOTAS), AUDIO UNIVERSAL Y BARRA SONGSTERR
       ========================================================================= */
    function semiToSpanishStep(diff) {
      if (diff === 1) return 'S';
      if (diff === 2) return 'T';
      if (diff === 3) return '1½T';
      if (diff === 4) return '2T';
      if (diff === 5) return '2½T';
      if (diff === 6) return '3T';
      if (diff === 7) return '3½T';
      if (diff === 8) return '4T';
      if (diff === 9) return '4½T';
      if (diff === 10) return '5T';
      if (diff === 11) return '5½T';
      return `${diff}st`;
    }

    function formatStepStructure(tones, isScale = true) {
      if (!Array.isArray(tones) || tones.length < 2) return '';
      if (isScale) {
        const semis = Array.from(new Set(tones.map(t => ((t.semi % 12) + 12) % 12))).sort((a, b) => a - b);
        if (semis.length < 2) return '';
        const steps = [];
        for (let i = 0; i < semis.length - 1; i++) {
          steps.push(semiToSpanishStep(semis[i + 1] - semis[i]));
        }
        const closeDiff = (12 - semis[semis.length - 1]) + semis[0];
        if (closeDiff > 0) steps.push(semiToSpanishStep(closeDiff));
        return steps.join(' – ');
      }
      // Acordes y arpegios: distancias consecutivas entre notas apiladas
      const rawSemis = tones.map(t => Number(t.semi)).filter(n => Number.isFinite(n));
      const ordered = [];
      let prev = -1;
      rawSemis.forEach(s => {
        let val = s;
        while (val <= prev) val += 12;
        ordered.push(val);
        prev = val;
      });
      if (ordered.length < 2) return '';
      const steps = [];
      for (let i = 0; i < ordered.length - 1; i++) {
        steps.push(semiToSpanishStep(ordered[i + 1] - ordered[i]));
      }
      return steps.join(' – ');
    }

    function buildTonesPlayMidis(tones, rootPc, mode = 'scale') {
      if (!Array.isArray(tones) || !tones.length) return [];
      const pc = ((Number(rootPc) % 12) + 12) % 12;
      let rootBase;
      if (currentInstrument === 'bass') {
        rootBase = pc >= 4 ? 24 + pc : 36 + pc; // E1 (28) .. D#2 (39)
      } else if (currentInstrument === 'piano' || currentInstrument === 'harmonica') {
        rootBase = 60 + pc; // C4 (60) .. B4 (71)
      } else {
        rootBase = pc >= 4 ? 36 + pc : 48 + pc; // E2 (40) .. D#3 (51)
      }
      const midis = [];
      let prev = -1;
      tones.forEach(t => {
        const s = Number(t.semi);
        if (!Number.isFinite(s)) return;
        let m = rootBase + s;
        if (mode !== 'chord') {
          while (prev >= 0 && m <= prev) m += 12;
        } else {
          while (prev >= 0 && m <= prev) m += 12;
        }
        midis.push(m);
        prev = m;
      });
      if ((mode === 'scale' || mode === 'arpeggio') && midis.length > 0) {
        const oct = rootBase + 12;
        if (oct > midis[midis.length - 1]) {
          midis.push(oct);
        } else if (midis.length >= 2 && (midis[midis.length - 1] - midis[0]) < 12) {
          midis.push(midis[0] + 12);
        }
      }
      return midis;
    }

    function parseChordSymToMidis(sym) {
      if (!sym || typeof sym !== 'string') return [];
      const cleaned = sym.trim().split('/')[0].trim();
      const m = cleaned.match(/^([A-G])([#b]?)(.*)$/);
      if (!m) return [];
      const pc = NOTE_TO_PC[m[1] + (m[2] || '')];
      if (pc === undefined) return [];
      const q = (m[3] || '').trim();
      let semis = [0, 4, 7];
      if (/^5$/.test(q)) semis = [0, 7, 12];
      else if (/^(m|min|-)\s*(maj7|Δ|\^7)/i.test(q)) semis = [0, 3, 7, 11];
      else if (/^(m7b5|ø|min7b5|-7b5)/i.test(q)) semis = [0, 3, 6, 10];
      else if (/^(dim7|°7|o7)/i.test(q)) semis = [0, 3, 6, 9];
      else if (/^(dim|°|o)/i.test(q)) semis = [0, 3, 6];
      else if (/^(maj7|Δ|M7).*(#5|5\+|aug)/i.test(q)) semis = [0, 4, 8, 11];
      else if (/^(aug|\+)/i.test(q)) semis = [0, 4, 8];
      else if (/^(m|min|-)(9|11|13)/i.test(q)) semis = [0, 3, 7, 10, 14];
      else if (/^(m|min|-)(7)/i.test(q)) semis = [0, 3, 7, 10];
      else if (/^(m|min|-)(6)/i.test(q)) semis = [0, 3, 7, 9];
      else if (/^(m|min|-)/i.test(q)) semis = [0, 3, 7];
      else if (/^(maj9|Δ9|M9)/i.test(q)) semis = [0, 4, 7, 11, 14];
      else if (/^(maj7|Δ|M7)/i.test(q)) semis = [0, 4, 7, 11];
      else if (/sus2/i.test(q)) semis = [0, 2, 7];
      else if (/7sus4|sus7/i.test(q)) semis = [0, 5, 7, 10];
      else if (/sus4|sus/i.test(q)) semis = [0, 5, 7];
      else if (/7alt|7#9|7b9/i.test(q)) semis = [0, 4, 10, 15];
      else if (/7#5|7\+/i.test(q)) semis = [0, 4, 8, 10];
      else if (/7b5/i.test(q)) semis = [0, 4, 6, 10];
      else if (/^6/.test(q)) semis = [0, 4, 7, 9];
      else if (/^9|^11|^13/.test(q)) semis = [0, 4, 7, 10, 14];
      else if (/^7/.test(q)) semis = [0, 4, 7, 10];
      else if (/add9/i.test(q)) semis = [0, 4, 7, 14];
      return buildTonesPlayMidis(semis.map(s => ({ semi: s })), pc, 'chord');
    }

    function buildAudioBtnHTML({ midis, mode = 'scale', label = 'Escuchar', compact = false }) {
      if (!midis || !midis.length) return '';
      const isProg = Array.isArray(midis[0]);
      const midisAttr = isProg
        ? midis.filter(ch => ch && ch.length).map(ch => ch.join(',')).join(';')
        : midis.join(',');
      if (!midisAttr) return '';
      const pad = compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
      return `<button type="button" data-play-audio="1" data-play-mode="${mode}" data-play-midis="${midisAttr}"
        class="no-print inline-flex items-center gap-1 ${pad} rounded-lg font-bold bg-amber-700 hover:bg-amber-600 text-white transition cursor-pointer shrink-0"
        title="Escuchar en ${currentInstrument === 'piano' ? 'Piano' : (currentInstrument === 'harmonica' ? 'Armónica' : (currentInstrument === 'bass' ? 'Bajo' : 'Guitarra'))}">
        <span>▶</span><span>${label}</span>
      </button>`;
    }

    function buildFormulaTheoryStripHTML(tones, opts = {}) {
      if (!Array.isArray(tones) || !tones.length) return '';
      const isScale = opts.isScale !== false;
      const keyName = opts.keyName ? formatNoteName(String(opts.keyName), currentNotation) : '';
      const label = opts.label || '';
      const extraRightHtml = opts.extraRightHtml || '';
      const degStr = tones.map(t => t.deg).join(' – ');
      const stepStr = formatStepStructure(tones, isScale);
      const notesStr = tones.map(t => t.note).join(' · ');
      return `
        <div class="formula-theory-strip bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-tab">
            ${label ? `<span class="font-sans text-[11px] font-bold text-amber-800">${label}</span>` : ''}
            <span><strong class="font-sans text-slate-500 font-semibold text-[11px] mr-1">Fórmula:</strong><span class="font-semibold text-amber-900">${degStr}</span></span>
            ${stepStr ? `<span><strong class="font-sans text-slate-500 font-semibold text-[11px] mr-1">Estructura:</strong><span class="font-semibold text-slate-700">${stepStr}</span></span>` : ''}
            <span><strong class="font-sans text-slate-500 font-semibold text-[11px] mr-1">Notas${keyName ? ` (${keyName})` : ''}:</strong><span class="font-bold text-slate-900">${notesStr}</span></span>
          </div>
          ${extraRightHtml ? `<div class="no-print flex flex-wrap items-center gap-1.5">${extraRightHtml}</div>` : ''}
        </div>
      `;
    }

    function buildSongsterrTabBarHTML(syncKey, defaultBpm, opts = {}) {
      const bpm = Number(defaultBpm) || 96;
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';
      const playLabel = opts.playLabel || (isHarmonica ? 'Escuchar Armónica' : (isPiano ? 'Escuchar Secuencia' : 'Escuchar TAB'));
      return `
        <div class="no-print songsterr-bar inline-flex flex-wrap items-center gap-1.5" data-tab-bar="${syncKey}">
          <button type="button" data-tab-play-key="${syncKey}" data-tab-bpm="${bpm}"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white transition whitespace-nowrap cursor-pointer"
            title="Reproducir ejercicio estilo Songsterr con audio e indicador en vivo">
            <span>▶</span><span>${playLabel}</span>
          </button>
          <div class="inline-flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden text-[11px] font-mono-tab font-bold" title="Velocidad de reproducción">
            <button type="button" data-tab-speed="0.5" data-tab-target="${syncKey}" class="px-2 py-1 text-stone-600 hover:bg-slate-100 transition cursor-pointer">0.5×</button>
            <button type="button" data-tab-speed="0.75" data-tab-target="${syncKey}" class="px-2 py-1 text-stone-600 hover:bg-slate-100 border-x border-slate-200 transition cursor-pointer">0.75×</button>
            <button type="button" data-tab-speed="1" data-tab-target="${syncKey}" class="px-2 py-1 bg-amber-600 text-white transition cursor-pointer">1×</button>
          </div>
          <button type="button" data-tab-loop="1" data-tab-target="${syncKey}"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-amber-400 bg-amber-100 text-amber-900 transition whitespace-nowrap cursor-pointer"
            title="Repetir en bucle">↻ Loop</button>
          <button type="button" data-tab-click="0" data-tab-target="${syncKey}"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-stone-300 bg-white text-stone-600 hover:border-amber-500 transition whitespace-nowrap cursor-pointer"
            title="Activar / desactivar clic de pulso">♩ Click</button>
          <button type="button" data-load-metro-bpm="${bpm}" data-metro-sync-key="${syncKey}" data-metro-auto="1"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tab font-semibold border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 transition whitespace-nowrap cursor-pointer ${activeSyncState.key === syncKey ? 'metro-synced-btn' : ''}"
            title="Cargar tempo en el metrónomo flotante">
            ⏱ ${bpm} BPM
          </button>
        </div>
      `;
    }

    /* =========================================================================
       3. MOTOR DE NOTACIÓN MUSICAL EN PENTAGRAMA SVG
       ========================================================================= */
    const DIATONIC_MAP = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

    function parseNoteName(noteStr) {
      return parseAnyNoteName(noteStr);
    }

    // Convierte MIDI (sonido real de guitarra) a paso diatónico en clave de Sol escrita (1 octava arriba)
    // E4 (línea inferior del pentagrama) = paso 30 (4*7 + 2)
    function midiAndNameToStaffStep(midi, noteName) {
      const writtenMidi = midi + 12;
      const { letter, acc } = parseNoteName(noteName);
      const basePc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter] ?? 0;
      const accOff = acc === '#' ? 1 : (acc === 'b' ? -1 : 0);
      const oct = Math.round((writtenMidi - (basePc + accOff)) / 12) - 1;
      const step = oct * 7 + DIATONIC_MAP[letter];
      return { step, acc };
    }

    function drawTrebleClef(x, yTop, staffGap, color) {
      // Clave de Sol estilizada y legible usando símbolo Unicode musical con ajuste preciso
      const yBase = yTop + staffGap * 3.35;
      return `<text x="${x}" y="${yBase}" font-family="'Crimson Pro', Georgia, serif" font-size="${staffGap * 5.2}" fill="${color}" style="user-select:none;">&#119070;</text>`;
    }

    function drawBassClef(x, yTop, staffGap, color) {
      // Clave de Fa (Bass Clef) para bajo eléctrico (sonido 1 octava abajo)
      const yBase = yTop + staffGap * 3.15;
      return `<text x="${x}" y="${yBase}" font-family="'Crimson Pro', Georgia, serif" font-size="${staffGap * 4.35}" fill="${color}" style="user-select:none;">&#119074;</text>`;
    }

    function renderStructureStaffSVG(tones, chordLabel, chordDegsSet, rootPc) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const isBass = currentInstrument === 'bass';
      const staffGap = 9;
      const marginLeft = 14;
      const yTop = 30;
      const yBottom = yTop + 4 * staffGap; // E4=30 en Clave de Sol · G2=18 en Clave de Fa
      const bottomStep = isBass ? 18 : 30;
      const ledgerLow = isBass ? 16 : 28;
      const ledgerHigh = isBass ? 28 : 40;
      const stepToY = (step) => yBottom - (step - bottomStep) * (staffGap / 2);

      const nCount = tones.length;
      const noteStepX = Math.max(54, Math.min(76, 620 / Math.max(1, nCount)));
      const width = Math.max(460, 92 + nCount * noteStepX + 30);
      const height = 104;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      // Cifrado arriba a la izquierda
      const displayStaffChord = formatChordSymbol(String(chordLabel || ''), currentNotation);
      svg += `<text x="${marginLeft + 4}" y="16" font-family="${serifFont}" font-size="13" font-weight="800" fill="${th.staffAccent}">${displayStaffChord}</text>`;

      // 5 líneas del pentagrama
      for (let i = 0; i < 5; i++) {
        const y = yTop + i * staffGap;
        svg += `<line x1="${marginLeft}" y1="${y}" x2="${width - 14}" y2="${y}" stroke="${th.staffLine}" stroke-width="1"/>`;
      }

      // Barra inicial y doble barra final
      svg += `<line x1="${marginLeft}" y1="${yTop}" x2="${marginLeft}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="1.5"/>`;
      svg += `<line x1="${width - 19}" y1="${yTop}" x2="${width - 19}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="1"/>`;
      svg += `<line x1="${width - 14}" y1="${yTop}" x2="${width - 14}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="2.6"/>`;

      svg += isBass
        ? drawBassClef(marginLeft + 4, yTop, staffGap, th.staffInk)
        : drawTrebleClef(marginLeft + 4, yTop, staffGap, th.staffInk);

      // Notas ordenadas desde C4 escrita (MIDI real 48) en guitarra/piano o C3 escrita (MIDI real 36 -> C2 real) en bajo
      const baseMidi = (isBass ? 24 : 48) + rootPc;
      tones.forEach((t, idx) => {
        const cx = 78 + idx * noteStepX;
        const midi = baseMidi + t.semi;
        const { step, acc } = midiAndNameToStaffStep(midi, t.note);
        const cy = stepToY(step);
        const isRoot = t.semi === 0;
        const isChordTone = isRoot || (chordDegsSet && chordDegsSet.has(t.deg));

        // Líneas adicionales
        if (step <= ledgerLow) {
          for (let ls = ledgerLow; ls >= step; ls -= 2) {
            const ly = stepToY(ls);
            svg += `<line x1="${cx - 10}" y1="${ly}" x2="${cx + 10}" y2="${ly}" stroke="${th.staffLine}" stroke-width="1"/>`;
          }
        }
        if (step >= ledgerHigh) {
          for (let ls = ledgerHigh; ls <= step; ls += 2) {
            const ly = stepToY(ls);
            svg += `<line x1="${cx - 10}" y1="${ly}" x2="${cx + 10}" y2="${ly}" stroke="${th.staffLine}" stroke-width="1"/>`;
          }
        }

        // Alteración
        if (acc) {
          const sym = acc === '#' ? '♯' : '♭';
          svg += `<text x="${cx - 13}" y="${cy + 4}" font-family="${serifFont}" font-size="13" font-weight="700" fill="${isRoot ? th.staffAccent : th.staffInk}">${sym}</text>`;
        }

        // Cabeza de nota: blanca para notas del acorde, negra para tensiones
        if (isChordTone) {
          svg += `<ellipse cx="${cx}" cy="${cy}" rx="6.2" ry="4.4" transform="rotate(-14 ${cx} ${cy})" fill="${isRoot ? th.staffAccent : th.neckBg}" stroke="${isRoot ? th.staffAccent : th.staffInk}" stroke-width="1.8"/>`;
        } else {
          svg += `<ellipse cx="${cx}" cy="${cy}" rx="5.8" ry="4.2" transform="rotate(-14 ${cx} ${cy})" fill="${th.staffInk}"/>`;
        }

        // Etiqueta grado·nota debajo
        svg += `<text x="${cx}" y="${height - 10}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="${isRoot ? 800 : 600}" fill="${isRoot ? th.staffAccent : th.muted}">${t.deg}·${t.note}</text>`;
      });

      svg += `</svg>`;
      return svg;
    }

    function renderExerciseStaffSVG(events, opts = {}) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const isBass = currentInstrument === 'bass';
      const groupSize = opts.triplet ? 3 : 4;
      const measureSize = opts.triplet ? 6 : 8;
      const slice = events.slice(0, Math.min(events.length, 24));

      const barStartX = 40;
      const startX = 86;
      const stepX = 42;
      const staffGap = 9;
      const yTop = 36;
      const yBottom = yTop + 4 * staffGap;
      const bottomStep = isBass ? 18 : 30;
      const midStep = isBass ? 22 : 34;
      const ledgerLow = isBass ? 16 : 28;
      const ledgerHigh = isBass ? 28 : 40;
      const stepToY = (step) => yBottom - (step - bottomStep) * (staffGap / 2);

      const width = Math.max(540, startX + Math.max(0, slice.length - 1) * stepX + 46);
      const height = 112;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      // 5 líneas del pentagrama
      for (let i = 0; i < 5; i++) {
        const y = yTop + i * staffGap;
        svg += `<line x1="${barStartX}" y1="${y}" x2="${width - 16}" y2="${y}" stroke="${th.staffLine}" stroke-width="1"/>`;
      }

      // Barra inicial y doble barra final
      svg += `<line x1="${barStartX}" y1="${yTop}" x2="${barStartX}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="1.6"/>`;
      svg += `<line x1="${width - 20}" y1="${yTop}" x2="${width - 20}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="1.1"/>`;
      svg += `<line x1="${width - 16}" y1="${yTop}" x2="${width - 16}" y2="${yBottom}" stroke="${th.staffInk}" stroke-width="2.6"/>`;

      // Clave de Sol o Clave de Fa
      svg += isBass
        ? drawBassClef(barStartX + 3, yTop, staffGap, th.staffInk)
        : drawTrebleClef(barStartX + 3, yTop, staffGap, th.staffInk);

      // Barras divisorias de compás sincronizadas con renderTabSVG
      for (let m = measureSize; m < slice.length; m += measureSize) {
        const barX = (startX + (m - 1) * stepX + startX + m * stepX) / 2;
        svg += `<line x1="${barX}" y1="${yTop}" x2="${barX}" y2="${yBottom}" stroke="${th.staffLine}" stroke-width="1.2"/>`;
      }

      // Calcular coordenadas de cada evento (respetando silencios)
      const pts = slice.map((ev, i) => {
        const cx = startX + i * stepX;
        if (ev.isRest) {
          return { cx, cy: yTop + 2 * staffGap, step: midStep, acc: '', isRoot: false, isRest: true };
        }
        const { step, acc } = midiAndNameToStaffStep(ev.midi, ev.note);
        const cy = stepToY(step);
        return { cx, cy, step, acc, isRoot: ev.isRoot, isRest: false };
      });

      // Plicas y barras de corcheas / tresillos (solo sobre notas reales)
      for (let g = 0; g < pts.length; g += groupSize) {
        const gEnd = Math.min(pts.length - 1, g + groupSize - 1);
        const grp = pts.slice(g, gEnd + 1).filter(p => !p.isRest);
        if (!grp.length) continue;

        const avgStep = grp.reduce((s, p) => s + p.step, 0) / grp.length;
        const stemsUp = avgStep < midStep;

        let beamY = stemsUp
          ? Math.min(...grp.map(p => p.cy)) - 24
          : Math.max(...grp.map(p => p.cy)) + 24;
        beamY = Math.max(12, Math.min(height - 14, beamY));

        grp.forEach(p => {
          const sx = stemsUp ? p.cx + 4.8 : p.cx - 4.8;
          svg += `<line x1="${sx}" y1="${p.cy}" x2="${sx}" y2="${beamY}" stroke="${th.staffInk}" stroke-width="1.25"/>`;
        });

        if (grp.length > 1) {
          const x1 = stemsUp ? grp[0].cx + 4.8 : grp[0].cx - 4.8;
          const x2 = stemsUp ? grp[grp.length - 1].cx + 4.8 : grp[grp.length - 1].cx - 4.8;
          svg += `<line x1="${x1 - 0.6}" y1="${beamY}" x2="${x2 + 0.6}" y2="${beamY}" stroke="${th.staffInk}" stroke-width="3.2" stroke-linecap="square"/>`;
          if (opts.triplet && grp.length === 3) {
            const tx = (x1 + x2) / 2;
            const ty = stemsUp ? beamY - 5 : beamY + 12;
            svg += `<text x="${tx}" y="${ty}" text-anchor="middle" font-family="${uiFont}" font-size="10.5" font-weight="800" fill="${th.muted}">3</text>`;
          }
        }
      }

      // Silencios, líneas adicionales, alteraciones y cabezas de nota
      pts.forEach(p => {
        if (p.isRest) {
          svg += `<rect x="${p.cx - 6}" y="${p.cy - 3}" width="12" height="6" rx="1" fill="${th.staffInk}"/>`;
          return;
        }
        if (p.step <= ledgerLow) {
          for (let ls = ledgerLow; ls >= p.step; ls -= 2) {
            const ly = stepToY(ls);
            svg += `<line x1="${p.cx - 9}" y1="${ly}" x2="${p.cx + 9}" y2="${ly}" stroke="${th.staffLine}" stroke-width="1"/>`;
          }
        }
        if (p.step >= ledgerHigh) {
          for (let ls = ledgerHigh; ls <= p.step; ls += 2) {
            const ly = stepToY(ls);
            svg += `<line x1="${p.cx - 9}" y1="${ly}" x2="${p.cx + 9}" y2="${ly}" stroke="${th.staffLine}" stroke-width="1"/>`;
          }
        }
        if (p.acc) {
          const sym = p.acc === '#' ? '♯' : '♭';
          svg += `<text x="${p.cx - 12}" y="${p.cy + 4}" font-family="${serifFont}" font-size="12.5" font-weight="700" fill="${p.isRoot ? th.staffAccent : th.staffInk}">${sym}</text>`;
        }
        svg += `<ellipse cx="${p.cx}" cy="${p.cy}" rx="5.3" ry="3.9" transform="rotate(-14 ${p.cx} ${p.cy})" fill="${p.isRoot ? th.staffAccent : th.staffInk}"/>`;
      });


      svg += `</svg>`;
      return svg;
    }

    function renderRhythmStaffSVG(bars, caption = '') {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const monoFont = "'JetBrains Mono', monospace";
      const staffGap = 8.5;
      const marginLeft = 14;
      const yTop = 44;
      const yBot = yTop + 4 * staffGap;
      const barW = bars.length <= 4 ? 175 : 108;
      const clefZone = 68;
      const width = Math.max(620, marginLeft + clefZone + bars.length * barW + 24);
      const height = 104;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      if (caption) {
        svg += `<text x="${marginLeft + 2}" y="14" font-family="${serifFont}" font-size="11.5" font-style="italic" fill="${th.muted}">${caption}</text>`;
      }

      // 5 líneas
      for (let i = 0; i < 5; i++) {
        const y = yTop + i * staffGap;
        svg += `<line x1="${marginLeft}" y1="${y}" x2="${width - 14}" y2="${y}" stroke="${th.staffLine}" stroke-width="1"/>`;
      }

      // Clave de Sol / Clave de Fa y compás C
      svg += currentInstrument === 'bass'
        ? drawBassClef(marginLeft + 4, yTop, staffGap, th.staffInk)
        : drawTrebleClef(marginLeft + 4, yTop, staffGap, th.staffInk);
      svg += `<text x="${marginLeft + 40}" y="${yTop + staffGap * 2.8}" font-family="${serifFont}" font-size="22" font-weight="800" fill="${th.staffInk}">C</text>`;

      // Barra de repetición izquierda |:
      const startBarsX = marginLeft + clefZone;
      svg += `<line x1="${startBarsX}" y1="${yTop}" x2="${startBarsX}" y2="${yBot}" stroke="${th.staffInk}" stroke-width="2.8"/>`;
      svg += `<line x1="${startBarsX + 4.5}" y1="${yTop}" x2="${startBarsX + 4.5}" y2="${yBot}" stroke="${th.staffInk}" stroke-width="1.1"/>`;
      svg += `<circle cx="${startBarsX + 9}" cy="${yTop + staffGap * 1.5}" r="1.8" fill="${th.staffInk}"/>`;
      svg += `<circle cx="${startBarsX + 9}" cy="${yTop + staffGap * 2.5}" r="1.8" fill="${th.staffInk}"/>`;

      // Compases
      bars.forEach((b, idx) => {
        const bx = startBarsX + idx * barW;
        const midX = bx + barW / 2;

        if (idx > 0) {
          svg += `<line x1="${bx}" y1="${yTop}" x2="${bx}" y2="${yBot}" stroke="${th.staffLine}" stroke-width="1.2"/>`;
        }

        if (b.chord) {
          svg += `<text x="${bx + 12}" y="${yTop - 10}" font-family="${monoFont}" font-size="12" font-weight="700" fill="${th.staffAccent}">${b.chord}</text>`;
        }

        if (b.repeat) {
          // Signo de repetición de compás %
          svg += `<line x1="${midX - 7}" y1="${yBot - 6}" x2="${midX + 7}" y2="${yTop + 6}" stroke="${th.staffInk}" stroke-width="2.2" stroke-linecap="round"/>`;
          svg += `<circle cx="${midX - 6}" cy="${yTop + 10}" r="2.2" fill="${th.staffInk}"/>`;
          svg += `<circle cx="${midX + 6}" cy="${yBot - 10}" r="2.2" fill="${th.staffInk}"/>`;
        } else {
          // 4 barras diagonales rítmicas (////)
          const pad = idx === 0 ? 18 : 14;
          const usable = barW - pad - 12;
          for (let s = 0; s < 4; s++) {
            const sx = bx + pad + (s + 0.5) * (usable / 4);
            svg += `<line x1="${sx - 4}" y1="${yTop + staffGap * 3.1}" x2="${sx + 4}" y2="${yTop + staffGap * 0.9}" stroke="${th.staffInk}" stroke-width="2.3" stroke-linecap="round"/>`;
          }
        }

        if (b.scale) {
          svg += `<text x="${midX}" y="${yBot + 18}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-style="italic" font-weight="600" fill="${th.muted}">${b.scale}</text>`;
        }
      });

      // Barra de repetición derecha :|
      const endBarsX = startBarsX + bars.length * barW;
      svg += `<circle cx="${endBarsX - 9}" cy="${yTop + staffGap * 1.5}" r="1.8" fill="${th.staffInk}"/>`;
      svg += `<circle cx="${endBarsX - 9}" cy="${yTop + staffGap * 2.5}" r="1.8" fill="${th.staffInk}"/>`;
      svg += `<line x1="${endBarsX - 4.5}" y1="${yTop}" x2="${endBarsX - 4.5}" y2="${yBot}" stroke="${th.staffInk}" stroke-width="1.1"/>`;
      svg += `<line x1="${endBarsX}" y1="${yTop}" x2="${endBarsX}" y2="${yBot}" stroke="${th.staffInk}" stroke-width="2.8"/>`;

      svg += `</svg>`;
      return svg;
    }

    /* =========================================================================
       4. MOTOR VECTORIAL DE DIAGRAMAS DE MÁSTIL (CÍRCULOS PERFECTOS CENTRADOS)
       ========================================================================= */
    function renderNoteCircleSVG(cx, cy, r, deg, note, colors, strokeW = 1.75) {
      const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const degStr = String(deg || '');
      const noteStr = formatNoteName(String(note || ''), currentNotation);
      const degFs = degStr.length >= 3 ? (r * 0.52) : (r * 0.62);
      const noteFs = noteStr.length >= 4 ? (r * 0.40) : (noteStr.length >= 3 ? (r * 0.46) : (noteStr.length >= 2 ? (r * 0.54) : (r * 0.60)));

      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="${strokeW}"/>`
        + `<text x="${cx}" y="${(cy - r * 0.34).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${degFs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${degStr}</text>`
        + `<text x="${cx}" y="${(cy + r * 0.36).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${noteFs.toFixed(1)}" font-weight="700" fill="${colors.textFill}">${noteStr}</text>`;
    }

    function renderFretboardSVG(tones, startFret, endFret, rootPc) {
      const th = getSvgTheme();
      const serifFont = "Georgia, 'Times New Roman', serif";
      const nStr = STRING_OPEN_MIDI.length;
      const isBass = currentInstrument === 'bass';
      const fretCount = Math.max(4, endFret - startFret + 1);
      const stringGap = nStr <= 4 ? 46 : (nStr === 5 ? 42 : 39);
      const fretHeight = 52;
      const marginLeft = 54;
      const marginRight = 24;
      const marginTop = 34;
      const marginBottom = 18;

      const neckW = Math.max(1, nStr - 1) * stringGap;
      const neckH = fretCount * fretHeight;
      const width = marginLeft + neckW + marginRight;
      const height = marginTop + neckH + marginBottom;

      const notesList = getWindowNotes(tones, startFret, endFret, rootPc);

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      // Nombres de cuerdas arriba
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sLbl = fmtStrName(STRING_NAMES[s]);
        svg += `<text x="${x}" y="16" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 11 : 13}" font-weight="700" fill="${th.inkStrong}">${sLbl}</text>`;
      }

      // Barra superior (cejuela o inicio de posición)
      svg += `<line x1="${marginLeft - 1}" y1="${marginTop}" x2="${marginLeft + neckW + 1}" y2="${marginTop}" stroke="${th.nut}" stroke-width="${startFret <= 1 ? 5 : 3}" stroke-linecap="square"/>`;

      // Trastes horizontales y numeración
      for (let i = 0; i <= fretCount; i++) {
        const y = marginTop + i * fretHeight;
        if (i > 0) {
          svg += `<line x1="${marginLeft}" y1="${y}" x2="${marginLeft + neckW}" y2="${y}" stroke="${th.fretLine}" stroke-width="1.2"/>`;
        }
        if (i < fretCount) {
          const fretNum = startFret + i;
          const cy = y + fretHeight / 2;
          svg += `<text x="${marginLeft - 34}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="${serifFont}" font-size="13.5" font-weight="700" fill="${th.muted}">${fretNum}</text>`;
        }
      }

      // Cuerdas verticales
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sw = isBass ? (2.6 - s * 0.25) : (1.9 - s * 0.18);
        svg += `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + neckH}" stroke="${th.stringLine}" stroke-width="${Math.max(1.0, sw).toFixed(2)}"/>`;
      }

      // Círculos de notas (clicables para audio)
      notesList.forEach(n => {
        if (n.string < 0 || n.string >= nStr) return;
        const cx = marginLeft + n.string * stringGap;
        const cy = marginTop + (n.fret - startFret + 0.5) * fretHeight;
        const colors = getNotePillColors(n.deg, n.isRoot);
        const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);
        svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, cy, 16.5, n.deg, n.note, colors, 1.8)}</g>`;
      });

      svg += `</svg>`;
      return svg;
    }

    function renderLatarskiDiagramSVG({ notesList, startFret, endFret, mutedStrings = [] }) {
      const th = getSvgTheme();
      const serifFont = "Georgia, 'Times New Roman', serif";
      const nStr = STRING_OPEN_MIDI.length;
      const isBass = currentInstrument === 'bass';
      const fretCount = Math.max(4, endFret - startFret + 1);
      const stringGap = nStr <= 4 ? 46 : (nStr === 5 ? 42 : 39);
      const fretHeight = 52;
      const marginLeft = 54;
      const marginRight = 24;
      const marginTop = 38;
      const marginBottom = 18;

      const neckW = Math.max(1, nStr - 1) * stringGap;
      const neckH = fretCount * fretHeight;
      const width = marginLeft + neckW + marginRight;
      const height = marginTop + neckH + marginBottom;
      const mutedSet = new Set(mutedStrings);

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      // Nombres de cuerdas + X muteadas
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sLbl = fmtStrName(STRING_NAMES[s]);
        svg += `<text x="${x}" y="13" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 11 : 13}" font-weight="700" fill="${th.inkStrong}">${sLbl}</text>`;
        if (mutedSet.has(s)) {
          svg += `<text x="${x}" y="31" text-anchor="middle" font-family="${serifFont}" font-size="13.5" font-weight="800" fill="${th.mutedX}">X</text>`;
        }
      }

      // Barra superior
      svg += `<line x1="${marginLeft - 1}" y1="${marginTop}" x2="${marginLeft + neckW + 1}" y2="${marginTop}" stroke="${th.nut}" stroke-width="${startFret <= 1 ? 5 : 3}" stroke-linecap="square"/>`;

      // Trastes horizontales y numeración
      for (let i = 0; i <= fretCount; i++) {
        const y = marginTop + i * fretHeight;
        if (i > 0) {
          svg += `<line x1="${marginLeft}" y1="${y}" x2="${marginLeft + neckW}" y2="${y}" stroke="${th.fretLine}" stroke-width="1.2"/>`;
        }
        if (i < fretCount) {
          const fretNum = startFret + i;
          const cy = y + fretHeight / 2;
          svg += `<text x="${marginLeft - 34}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="${serifFont}" font-size="13.5" font-weight="700" fill="${th.muted}">${fretNum}</text>`;
        }
      }

      // Cuerdas verticales
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sw = isBass ? (2.6 - s * 0.25) : (1.9 - s * 0.18);
        svg += `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + neckH}" stroke="${th.stringLine}" stroke-width="${Math.max(1.0, sw).toFixed(2)}"/>`;
      }

      // Círculos de notas (clicables para audio)
      notesList.forEach(n => {
        if (n.string < 0 || n.string >= nStr) return;
        if (n.fret < startFret || n.fret > endFret) return;
        const cx = marginLeft + n.string * stringGap;
        const cy = marginTop + (n.fret - startFret + 0.5) * fretHeight;
        const colors = getNotePillColors(n.deg, n.isRoot);
        const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);
        svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, cy, 16.5, n.deg, n.note, colors, 1.8)}</g>`;
      });

      svg += `</svg>`;
      return svg;
    }

    function renderChordBoxSVG({ notesList, startFret = 1, endFret = 5, mutedStrings = [], barreFret = null, barreStrings = [] }) {
      const th = getSvgTheme();
      const serifFont = "Georgia, 'Times New Roman', serif";
      const nStr = STRING_OPEN_MIDI.length;
      const isBass = currentInstrument === 'bass';
      const safeStart = Math.max(1, startFret);
      const safeEnd = Math.max(safeStart + 3, endFret);
      const fretCount = safeEnd - safeStart + 1;
      const validNotes = notesList.filter(n => n.string >= 0 && n.string < nStr);
      const hasOpenNotes = safeStart === 1 && validNotes.some(n => n.fret === 0);

      const stringGap = nStr <= 4 ? 46 : (nStr === 5 ? 42 : 39);
      const fretHeight = 50;
      const marginLeft = 54;
      const marginRight = 24;
      const marginTop = hasOpenNotes ? 58 : 38;
      const marginBottom = 18;

      const neckW = Math.max(1, nStr - 1) * stringGap;
      const neckH = fretCount * fretHeight;
      const width = marginLeft + neckW + marginRight;
      const height = marginTop + neckH + marginBottom;
      const mutedSet = new Set(mutedStrings);

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;

      // Nombres de cuerdas + X muteadas
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sLbl = fmtStrName(STRING_NAMES[s]);
        svg += `<text x="${x}" y="13" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 11 : 13}" font-weight="700" fill="${th.inkStrong}">${sLbl}</text>`;
        if (mutedSet.has(s)) {
          svg += `<text x="${x}" y="${hasOpenNotes ? 38 : 31}" text-anchor="middle" font-family="${serifFont}" font-size="13.5" font-weight="800" fill="${th.mutedX}">X</text>`;
        }
      }

      if (hasOpenNotes) {
        svg += `<text x="${marginLeft - 34}" y="35" text-anchor="middle" dominant-baseline="central" font-family="${serifFont}" font-size="12.5" font-weight="700" fill="${th.muted}">0</text>`;
      }

      // Cejuela / barra superior
      svg += `<line x1="${marginLeft - 1}" y1="${marginTop}" x2="${marginLeft + neckW + 1}" y2="${marginTop}" stroke="${th.nut}" stroke-width="${safeStart <= 1 ? 5 : 3}" stroke-linecap="square"/>`;

      // Trastes y numeración
      for (let i = 0; i <= fretCount; i++) {
        const y = marginTop + i * fretHeight;
        if (i > 0) {
          svg += `<line x1="${marginLeft}" y1="${y}" x2="${marginLeft + neckW}" y2="${y}" stroke="${th.fretLine}" stroke-width="1.2"/>`;
        }
        if (i < fretCount) {
          const fretNum = safeStart + i;
          const cy = y + fretHeight / 2;
          svg += `<text x="${marginLeft - 34}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="${serifFont}" font-size="13.5" font-weight="700" fill="${th.muted}">${fretNum}</text>`;
        }
      }

      // Cuerdas verticales
      for (let s = 0; s < nStr; s++) {
        const x = marginLeft + s * stringGap;
        const sw = isBass ? (2.6 - s * 0.25) : (1.9 - s * 0.18);
        svg += `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + neckH}" stroke="${th.stringLine}" stroke-width="${Math.max(1.0, sw).toFixed(2)}"/>`;
      }

      // Indicador visual de cejilla (barra)
      const validBarreStrings = (barreStrings || []).filter(s => s >= 0 && s < nStr);
      if (barreFret !== null && barreFret >= safeStart && barreFret <= safeEnd && validBarreStrings.length >= 2) {
        const minS = Math.min(...validBarreStrings);
        const maxS = Math.max(...validBarreStrings);
        const x1 = marginLeft + minS * stringGap - 15;
        const x2 = marginLeft + maxS * stringGap + 15;
        const cy = marginTop + (barreFret - safeStart + 0.5) * fretHeight;
        svg += `<rect x="${x1}" y="${cy - 13}" width="${x2 - x1}" height="26" rx="13" fill="${th.accent}" fill-opacity="${oledMode ? '0.28' : '0.18'}" stroke="${th.accent}" stroke-width="1.8"/>`;
      }

      // Círculos de notas (cuerda abierta arriba de la cejuela + trastes pisados · clicables para audio)
      validNotes.forEach(n => {
        const cx = marginLeft + n.string * stringGap;
        const colors = getNotePillColors(n.deg, n.isRoot);
        const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);
        if (n.fret === 0 && safeStart === 1) {
          svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, 35, 15.5, n.deg, n.note, colors, 1.75)}</g>`;
        } else if (n.fret >= safeStart && n.fret <= safeEnd) {
          const cy = marginTop + (n.fret - safeStart + 0.5) * fretHeight;
          svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, cy, 16, n.deg, n.note, colors, 1.75)}</g>`;
        }
      });

      svg += `</svg>`;
      return svg;
    }

    /* =========================================================================
       4B. MOTOR VECTORIAL DE TECLADOS DE PIANO SVG (CÍRCULOS PERFECTOS)
       ========================================================================= */
    const BLACK_KEY_PCS = new Set([1, 3, 6, 8, 10]);

    function renderPianoKeyboardSVG({
      startMidi = 48,
      endMidi = 72,
      activeNotes = [],
      highlightRange = null,
      chordShapes = null,
      showShapeLines = true,
      showVoiceLeading = true,
      isFull61 = false
    }) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const whiteFill = oledMode ? '#cbd5e1' : '#ffffff';
      const whiteStroke = oledMode ? '#475569' : '#334155';
      const blackFill = oledMode ? '#090d16' : '#0f172a';
      const blackStroke = oledMode ? '#475569' : '#020617';

      const whiteW = isFull61 ? 36 : 44;
      const whiteH = isFull61 ? 154 : 158;
      const blackW = isFull61 ? 26 : 31;
      const blackH = isFull61 ? 94 : 96;
      const circleR = isFull61 ? 14.2 : 16.2;
      const marginLeft = 14;
      const marginRight = 14;
      const marginTop = (chordShapes && chordShapes.length) ? 42 : 24;
      const marginBottom = 26;

      // Mapear cada tecla MIDI a sus coordenadas X
      const whiteKeys = [];
      const blackKeys = [];
      const keyGeom = new Map();
      let whiteIdx = 0;

      for (let m = startMidi; m <= endMidi; m++) {
        const pc = ((m % 12) + 12) % 12;
        if (!BLACK_KEY_PCS.has(pc)) {
          const x = marginLeft + whiteIdx * whiteW;
          const geom = { midi: m, pc, isBlack: false, x, cx: x + whiteW / 2, cy: marginTop + whiteH - circleR - 8 };
          whiteKeys.push(geom);
          keyGeom.set(m, geom);
          whiteIdx++;
        } else {
          const x = marginLeft + whiteIdx * whiteW - blackW / 2;
          const geom = { midi: m, pc, isBlack: true, x, cx: x + blackW / 2, cy: marginTop + blackH - circleR - 6 };
          blackKeys.push(geom);
          keyGeom.set(m, geom);
        }
      }

      const width = marginLeft + whiteIdx * whiteW + marginRight;
      const height = marginTop + whiteH + marginBottom;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;
      svg += `<defs>
        <marker id="pianoVlArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${th.muted}"/>
        </marker>
      </defs>`;

      // Franja de enfoque opcional (ej. Octava Central C4–C5)
      if (!chordShapes && highlightRange) {
        const [hStart, hEnd] = highlightRange;
        const g1 = keyGeom.get(hStart);
        const g2 = keyGeom.get(hEnd);
        if (g1 && g2) {
          const rx = g1.x - 2;
          const rxEnd = g2.x + (g2.isBlack ? blackW : whiteW) + 2;
          svg += `<rect x="${rx}" y="${marginTop - 18}" width="${rxEnd - rx}" height="${whiteH + 22}" rx="6" fill="${th.hlWinFill}" fill-opacity="0.22" stroke="${th.hlWinStroke}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
          svg += `<text x="${(rx + rxEnd) / 2}" y="${marginTop - 5}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="800" fill="${th.accent}">Octava Central (${formatNoteRange('C4–C5', currentNotation)})</text>`;
        }
      }

      // 1. Dibujar teclas blancas (clicables)
      whiteKeys.forEach(k => {
        svg += `<rect data-midi="${k.midi}" style="cursor:pointer;" x="${k.x}" y="${marginTop}" width="${whiteW}" height="${whiteH}" rx="4" fill="${whiteFill}" stroke="${whiteStroke}" stroke-width="1.2"/>`;
        if (k.pc === 0) {
          const oct = Math.floor(k.midi / 12) - 1;
          const cLbl = formatNoteName(`C${oct}`, currentNotation);
          const lbl = oct === 4 && isFull61 ? `${cLbl} (Central)` : cLbl;
          svg += `<text x="${k.cx}" y="${marginTop + whiteH + 17}" text-anchor="middle" font-family="${serifFont}" font-size="${oct === 4 ? 12 : 11}" font-weight="${oct === 4 ? 800 : 700}" fill="${oct === 4 ? th.accent : th.muted}">${lbl}</text>`;
        }
      });

      // 2. Dibujar teclas negras (clicables)
      blackKeys.forEach(k => {
        svg += `<rect data-midi="${k.midi}" style="cursor:pointer;" x="${k.x}" y="${marginTop}" width="${blackW}" height="${blackH}" rx="3.5" fill="${blackFill}" stroke="${blackStroke}" stroke-width="1.2"/>`;
      });

      // 3. Modo Acordes / Progresiones con líneas automáticas
      if (chordShapes && chordShapes.length) {
        // Badges superiores de cada acorde
        chordShapes.forEach(sh => {
          const valid = sh.notes.filter(n => keyGeom.has(n.midi));
          if (!valid.length) return;
          const xs = valid.map(n => keyGeom.get(n.midi).cx);
          const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
          svg += `<rect x="${midX - 58}" y="${marginTop - 32}" width="116" height="20" rx="10" fill="${sh.badgeBg}"/>`;
          svg += `<text x="${midX}" y="${marginTop - 18}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="700" fill="#ffffff">${sh.label}</text>`;
        });

        // Flechas discontinuas de Voice Leading entre acordes consecutivos
        if (showVoiceLeading && chordShapes.length > 1) {
          for (let i = 0; i < chordShapes.length - 1; i++) {
            const aNotes = chordShapes[i].notes.filter(n => keyGeom.has(n.midi));
            const bNotes = chordShapes[i + 1].notes.filter(n => keyGeom.has(n.midi));
            if (!aNotes.length || !bNotes.length) continue;
            const gA = keyGeom.get(aNotes[aNotes.length - 1].midi);
            const gB = keyGeom.get(bNotes[0].midi);
            const x1 = gA.cx + 12, y1 = marginTop + 14;
            const x2 = gB.cx - 12, y2 = marginTop + 14;
            if (x2 > x1 + 8) {
              const mx = (x1 + x2) / 2;
              svg += `<path d="M ${x1} ${y1} Q ${mx} ${y1 - 14} ${x2} ${y2}" fill="none" stroke="${th.muted}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#pianoVlArrow)" opacity="0.9"/>`;
            }
          }
        }

        // Polilíneas de forma + círculos de notas
        chordShapes.forEach(sh => {
          const sorted = [...sh.notes].filter(n => keyGeom.has(n.midi)).sort((a, b) => a.midi - b.midi);
          if (showShapeLines && sorted.length >= 2) {
            const pts = sorted.map(n => {
              const g = keyGeom.get(n.midi);
              return `${g.cx},${g.cy}`;
            }).join(' ');
            svg += `<polyline points="${pts}" fill="none" stroke="${sh.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
          }

          sorted.forEach(n => {
            const g = keyGeom.get(n.midi);
            const hlColors = getNotePillColors(n.deg, n.isRoot);
            const hasIntervalHl = !n.isRoot && hlColors.fill !== th.pillBg;
            const fill = n.isRoot ? sh.badgeBg : (hasIntervalHl ? hlColors.fill : th.pillBg);
            const stroke = n.isRoot ? sh.border : (hasIntervalHl ? hlColors.stroke : sh.color);
            const textFill = (n.isRoot || hasIntervalHl) ? '#ffffff' : th.pillText;
            svg += `<g class="fb-note-hit" data-midi="${n.midi}" style="cursor:pointer;">${renderNoteCircleSVG(g.cx, g.cy, circleR, n.deg, n.note, { fill, stroke, textFill }, 1.9)}</g>`;
          });
        });

        svg += `</svg>`;
        return svg;
      }

            // 4. Modo Escalas / Arpegios / Inversiones
      activeNotes.forEach(n => {
        const g = keyGeom.get(n.midi);
        if (!g) return;
        const inFocus = !highlightRange || (n.midi >= highlightRange[0] && n.midi <= highlightRange[1]);
        const colors = getNotePillColors(n.deg, n.isRoot);
        svg += `<g class="fb-note-hit" data-piano-midi="${n.midi}" data-midi="${n.midi}" style="cursor:pointer;" opacity="${inFocus ? '1' : '0.26'}">`;
        svg += renderNoteCircleSVG(g.cx, g.cy, circleR, n.deg, n.note, colors, 1.85);
        svg += `</g>`;
      });


      svg += `</svg>`;
      return svg;
    }

    function getPianoScaleNotesInRange(tones, rootPc, startMidi, endMidi) {
      const byPc = new Map();
      tones.forEach(t => { if (!byPc.has(t.pc)) byPc.set(t.pc, t); });
      const res = [];
      for (let m = startMidi; m <= endMidi; m++) {
        const pc = ((m % 12) + 12) % 12;
        if (byPc.has(pc)) {
          const info = byPc.get(pc);
          res.push({ midi: m, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
        }
      }
      return res;
    }

    function buildPianoInversionNotes(tones, rootPc, invIdx = 0, baseMidi = 60, style = 'closed') {
      const n = tones.length;
      if (!n) return [];
      const ordered = [];
      const baseRoot = baseMidi + rootPc;

      // Construir posición cerrada desde la inversión invIdx
      const startI = ((invIdx % n) + n) % n;
      let prevMidi = -1;
      for (let i = 0; i < n; i++) {
        const t = tones[(startI + i) % n];
        let m = baseRoot + t.semi;
        while (prevMidi >= 0 && m <= prevMidi) m += 12;
        ordered.push({ midi: m, pc: t.pc, deg: t.deg, note: t.note, isRoot: t.pc === rootPc });
        prevMidi = m;
      }

      if (style === 'spread' && ordered.length >= 3) {
        // Voicing abierto: subir la 2.ª nota una octava
        ordered[1] = { ...ordered[1], midi: ordered[1].midi + 12 };
        ordered.sort((a, b) => a.midi - b.midi);
      } else if (style === 'drop2' && ordered.length >= 4) {
        // Drop-2 Jazz: bajar la penúltima nota más aguda una octava
        const idxDrop = ordered.length - 2;
        ordered[idxDrop] = { ...ordered[idxDrop], midi: ordered[idxDrop].midi - 12 };
        ordered.sort((a, b) => a.midi - b.midi);
      } else if (style === 'triads' && ordered.length > 3) {
        return ordered.slice(0, 3);
      }

      return ordered;
    }

            function formatPianoGuide(events) {
      const rows = [];
      for (let i = 0; i < events.length; i += 8) {
        const slice = events.slice(i, i + 8);
        const cells = slice.map((ev, offset) => {
          const idx = i + offset;
          let label = '';
          if (ev.isRest) {
            label = 'R';
          } else if (ev.chord && ev.chord.length) {
            const notesTxt = ev.chord.map(n => n.note).join('-');
            label = ev.tech ? `${ev.tech} (${notesTxt})` : `[${notesTxt}]`;
          } else {
            label = ev.deg ? `${ev.deg}·${ev.note}` : ev.note;
            if (ev.tech) label += `(${ev.tech})`;
          }
          const dur = Number(ev.durBeats) > 0 ? Number(ev.durBeats) : 0.5;
          const isRest = ev.isRest ? '1' : '0';
          const midis = ev.isRest
            ? ''
            : (ev.chord ? ev.chord : [ev]).map(n => n.midi).filter(m => typeof m === 'number').join(',');
          const techAttr = ev.tech ? ` data-tech="${String(ev.tech).replace(/"/g, '')}"` : '';
          return `<span class="piano-step" style="cursor:pointer;" data-col-idx="${idx}" data-dur-beats="${dur}" data-is-rest="${isRest}" data-midis="${midis}"${techAttr}>${label}</span>`;
        });
        rows.push(`<div>${cells.join(' <span class="opacity-50">→</span> ')}</div>`);
      }
      return rows.join('');
    }


    function renderPianoExerciseKeyboard(events) {
      const midiMap = new Map();
      events.forEach(ev => {
        const list = ev.chord ? ev.chord : [ev];
        list.forEach(n => {
          if (!midiMap.has(n.midi)) {
            midiMap.set(n.midi, { midi: n.midi, pc: n.pc, deg: n.deg || '', note: n.note, isRoot: !!n.isRoot });
          }
        });
      });
      const notes = Array.from(midiMap.values());
      if (!notes.length) return '';
      const minM = Math.min(...notes.map(n => n.midi));
      const maxM = Math.max(...notes.map(n => n.midi));
      const startM = Math.max(36, Math.floor(minM / 12) * 12);
      const endM = Math.min(96, Math.max(startM + 24, Math.ceil((maxM + 1) / 12) * 12));
      return `<div class="piano-wrap mb-2">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: notes })}</div>`;
    }

    function renderHarmonicaExerciseBoard(events, rootPc = currentCrespoKeyPc) {
      const pcMap = new Map();
      events.forEach(ev => {
        if (ev.isRest) return;
        const list = ev.chord ? ev.chord : [ev];
        list.forEach(n => {
          const pc = ((Number(n.pc) % 12) + 12) % 12;
          if (!Number.isFinite(pc) || pcMap.has(pc)) return;
          pcMap.set(pc, {
            pc,
            deg: n.deg || (n.isRoot ? '1' : ''),
            note: n.note || pcToNote(pc, true),
            semi: ((pc - rootPc) % 12 + 12) % 12,
          });
        });
      });
      const tones = Array.from(pcMap.values());
      if (!tones.length) return '';
      return `<div class="piano-wrap mb-2">${renderHarmonicaDiagramSVG({
        harmonicaKeyPc: currentHarmonicaKeyPc,
        tones,
        rootPc,
        dark: oledMode,
        compact: true,
        highlightIntervals,
      })}</div>`;
    }

    function renderExerciseChordDiagrams(events, isPiano) {
      const isHarmonica = currentInstrument === 'harmonica';
      const chordCols = events.filter(ev => ev.chord && ev.chord.length >= 2);
      if (!chordCols.length) return '';

      const cards = chordCols.map((ev, idx) => {
        const notes = ev.chord;
        const label = ev.tech || `Acorde ${idx + 1}`;
        const noteNames = notes.map(n => n.note).join(' · ');

        if (isHarmonica) {
          const tones = notes.map((n, ni) => ({
            pc: ((Number(n.pc) % 12) + 12) % 12,
            deg: n.deg || (ni === 0 ? '1' : ''),
            note: n.note,
            semi: ni === 0 ? 0 : (((n.pc - notes[0].pc) % 12) + 12) % 12,
          }));
          return `
            <div class="diagram-box">
              <div class="text-sm font-extrabold text-slate-900 font-mono-tab">${label}</div>
              <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${noteNames}</div>
              <div class="piano-wrap">${renderHarmonicaDiagramSVG({
                harmonicaKeyPc: currentHarmonicaKeyPc,
                tones,
                rootPc: tones[0]?.pc ?? 0,
                dark: oledMode,
                compact: true,
                highlightIntervals,
              })}</div>
            </div>
          `;
        }

        if (isPiano) {
          const minM = Math.min(...notes.map(n => n.midi));
          const maxM = Math.max(...notes.map(n => n.midi));
          const startM = Math.max(36, Math.floor(minM / 12) * 12);
          const endM = Math.min(96, Math.max(startM + 24, Math.ceil((maxM + 1) / 12) * 12));
          const active = notes.map((n, ni) => ({ midi: n.midi, pc: n.pc, deg: n.deg || (ni === 0 ? 'B' : ''), note: n.note, isRoot: ni === 0 }));
          return `
            <div class="diagram-box">
              <div class="text-sm font-extrabold text-slate-900 font-mono-tab">${label}</div>
              <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${noteNames}</div>
              <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: active })}</div>
            </div>
          `;
        }

        const usedStrings = new Set(notes.map(n => n.string));
        const mutedStrings = allStringIndices().filter(s => !usedStrings.has(s));
        const nonZeroFrets = notes.map(n => n.fret).filter(f => f > 0);
        const minF = nonZeroFrets.length ? Math.min(...nonZeroFrets) : 1;
        const maxF = nonZeroFrets.length ? Math.max(...nonZeroFrets) : 4;
        const startFret = minF <= 2 && notes.some(n => n.fret === 0) ? 1 : Math.max(1, minF);
        const endFret = Math.max(startFret + 3, maxF);
        const boxNotes = notes.map((n, ni) => ({ ...n, deg: n.deg || (ni === 0 ? 'B' : ''), isRoot: ni === 0 }));

        return `
          <div class="diagram-box">
            <div class="text-sm font-extrabold text-slate-900 font-mono-tab">${label}</div>
            <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${noteNames}</div>
            ${renderChordBoxSVG({ notesList: boxNotes, startFret, endFret, mutedStrings })}
          </div>
        `;
      }).join('');

      return `
        <div class="mb-3 avoid-break">
          <div class="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-2">Diagramas de Acordes (${isHarmonica ? 'Armónica' : (isPiano ? 'Piano' : 'Mástil')})</div>
          <div class="${(isPiano || isHarmonica) ? 'chords-grid-2' : 'chords-grid-4'}">${cards}</div>
        </div>
      `;
    }


    function getPianoScaleFingeringHint(tonesLen) {
      if (tonesLen === 7) return 'Digitación sugerida Mano Derecha (MD): 1 – 2 – 3 – (pase pulgar) 1 – 2 – 3 – 4 – 5';
      if (tonesLen === 5) return 'Digitación sugerida Mano Derecha (MD): 1 – 2 – 3 – 1 – 2 – (5)';
      if (tonesLen === 6) return 'Digitación sugerida Mano Derecha (MD): 1 – 2 – 3 – 1 – 2 – 3 – (5)';
      if (tonesLen === 8) return 'Digitación sugerida Mano Derecha (MD): 1 – 2 – 3 – 4 – 1 – 2 – 3 – 4';
      return 'Digitación sugerida Mano Derecha (MD): 1 – 2 – 3 – 5 (adaptar en teclas negras)';
    }

    /* =========================================================================
       5. GENERADOR DE TABLATURAS VECTORIALES SVG (ESTILO GUITAR PRO / SONGSTERR)
       ========================================================================= */
        function renderTabSVG(events, opts = {}) {
      const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const tabBg = oledMode ? '#0b0f17' : '#ffffff';
      const lineCol = oledMode ? '#475569' : '#94a3b8';
      const barCol = oledMode ? '#64748b' : '#64748b';
      const labelCol = oledMode ? '#94a3b8' : '#475569';
      const numCol = oledMode ? '#f8fafc' : '#0f172a';
      const beamCol = oledMode ? '#cbd5e1' : '#334155';
      const rootCol = oledMode ? '#fbbf24' : '#b45309';

      const groupSize = opts.triplet ? 3 : 4;
      const measureSize = opts.triplet ? 6 : 8;
      const perRow = opts.triplet ? 12 : 16;
      const maxNotes = opts.fullLength ? events.length : Math.min(events.length, 24);
      const allNotes = events.slice(0, maxNotes);

      const chunks = [];
      for (let i = 0; i < allNotes.length; i += perRow) {
        chunks.push(allNotes.slice(i, i + perRow));
      }
      if (!chunks.length) return '';

      let globalMeasure = 1;
      const nStr = STRING_NAMES.length;
      return chunks.map((slice, chunkIdx) => {
        const isLast = chunkIdx === chunks.length - 1;
        const marginLeft = 18;
        const barStartX = 40;
        const startX = 86;
        const stepX = 42;
        const stringGap = 20;
        const yTop = 56;
        const yBot = yTop + Math.max(1, nStr - 1) * stringGap;
        const stemTop = yBot + 10;
        const beamY = yBot + 32;
        const hasTuplet = opts.triplet || slice.some(e => e.tupletLabel);
        const pickY = hasTuplet ? beamY + 26 : beamY + 16;
        const width = Math.max(540, startX + Math.max(0, slice.length - 1) * stepX + 46);
        const height = yBot + (hasTuplet ? 72 : 60);

        let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" style="margin-bottom:${isLast ? 0 : 10}px;">`;

        for (let row = 0; row < nStr; row++) {
          const y = yTop + row * stringGap;
          const strName = fmtStrName(STRING_NAMES[(nStr - 1) - row]);
          svg += `<text x="${marginLeft + 6}" y="${y + 4.5}" text-anchor="middle" font-family="${uiFont}" font-size="${strName.length >= 3 ? 9.5 : 11.5}" font-weight="700" fill="${labelCol}">${strName}</text>`;
          svg += `<line x1="${barStartX}" y1="${y}" x2="${width - 16}" y2="${y}" stroke="${lineCol}" stroke-width="1.15"/>`;
        }

        // Corchetes de Palm Mute (P.M.) sobre tramos contiguos
        let pmStart = -1;
        const flushPm = (endIdx) => {
          if (pmStart < 0) return;
          const x1 = startX + pmStart * stepX - 10;
          const x2 = startX + endIdx * stepX + 10;
          const yPm = yTop - 22;
          svg += `<text x="${x1 + 2}" y="${yPm - 3}" font-family="${uiFont}" font-size="10" font-weight="800" fill="${labelCol}">P.M.</text>`;
          svg += `<polyline points="${x1},${yPm + 6} ${x1},${yPm} ${x2},${yPm} ${x2},${yPm + 6}" fill="none" stroke="${labelCol}" stroke-width="1.2"/>`;
          pmStart = -1;
        };
        slice.forEach((ev, i) => {
          if (ev.pm && pmStart < 0) pmStart = i;
          else if (!ev.pm && pmStart >= 0) { flushPm(i - 1); }
        });
        if (pmStart >= 0) flushPm(slice.length - 1);

        svg += `<line x1="${barStartX}" y1="${yTop}" x2="${barStartX}" y2="${yBot}" stroke="${barCol}" stroke-width="1.8"/>`;
        if (isLast) {
          svg += `<line x1="${width - 20}" y1="${yTop}" x2="${width - 20}" y2="${yBot}" stroke="${barCol}" stroke-width="1.2"/>`;
          svg += `<line x1="${width - 16}" y1="${yTop}" x2="${width - 16}" y2="${yBot}" stroke="${barCol}" stroke-width="2.8"/>`;
        } else {
          svg += `<line x1="${width - 16}" y1="${yTop}" x2="${width - 16}" y2="${yBot}" stroke="${barCol}" stroke-width="1.4"/>`;
        }

        if (chunkIdx === 0) {
          const tsSize = nStr <= 4 ? 21 : 25;
          const tsY1 = yTop + (yBot - yTop) * 0.42;
          const tsY2 = yTop + (yBot - yTop) * 0.86;
          svg += `<text x="${barStartX + 18}" y="${tsY1.toFixed(1)}" text-anchor="middle" font-family="${uiFont}" font-size="${tsSize}" font-weight="800" fill="${labelCol}">4</text>`;
          svg += `<text x="${barStartX + 18}" y="${tsY2.toFixed(1)}" text-anchor="middle" font-family="${uiFont}" font-size="${tsSize}" font-weight="800" fill="${labelCol}">4</text>`;
        }

        svg += `<text x="${barStartX + 2}" y="${yTop - 9}" font-family="${uiFont}" font-size="11.5" font-weight="700" fill="${labelCol}">${globalMeasure}</text>`;
        globalMeasure++;

        for (let m = measureSize; m < slice.length; m += measureSize) {
          const barX = (startX + (m - 1) * stepX + startX + m * stepX) / 2;
          svg += `<line x1="${barX}" y1="${yTop}" x2="${barX}" y2="${yBot}" stroke="${barCol}" stroke-width="1.4"/>`;
          svg += `<text x="${barX + 4}" y="${yTop - 9}" font-family="${uiFont}" font-size="11.5" font-weight="700" fill="${labelCol}">${globalMeasure}</text>`;
          globalMeasure++;
        }

        for (let g = 0; g < slice.length; g += groupSize) {
          const gEnd = Math.min(slice.length - 1, g + groupSize - 1);
          for (let i = g; i <= gEnd; i++) {
            const cx = startX + i * stepX;
            svg += `<line x1="${cx}" y1="${stemTop}" x2="${cx}" y2="${beamY}" stroke="${beamCol}" stroke-width="1.5"/>`;
          }
          if (gEnd > g) {
            const x1 = startX + g * stepX;
            const x2 = startX + gEnd * stepX;
            svg += `<line x1="${x1 - 0.75}" y1="${beamY}" x2="${x2 + 0.75}" y2="${beamY}" stroke="${beamCol}" stroke-width="3.4" stroke-linecap="square"/>`;
            const grpTuplet = slice[g].tupletLabel || (opts.triplet && (gEnd - g + 1) === 3 ? '3' : '');
            if (grpTuplet) {
              svg += `<text x="${(x1 + x2) / 2}" y="${beamY + 14}" text-anchor="middle" font-family="${uiFont}" font-size="11.5" font-weight="800" fill="${labelCol}">${grpTuplet}</text>`;
            }
          }
        }

        slice.forEach((ev, i) => {
          const globalIdx = chunkIdx * perRow + i;
          const cx = startX + i * stepX;
          const notesInCol = ev.chord ? ev.chord : [ev];

          const durBeats = Number(ev.durBeats) > 0 ? Number(ev.durBeats) : (opts.triplet ? (1 / 3) : 0.5);
          const isRest = ev.isRest ? '1' : '0';
          const midisAttr = ev.isRest
            ? ''
            : notesInCol.map(n => n.midi).filter(m => typeof m === 'number').join(',');

          const pmAttr = ev.pm ? ' data-pm="1"' : '';
          const techAttr = ev.tech ? ` data-tech="${String(ev.tech).replace(/"/g, '')}"` : '';
          const firstBend = notesInCol.find(n => n.bend)?.bend || '';
          const bendAttr = firstBend ? ` data-bend="${String(firstBend).replace(/"/g, '')}"` : '';
          const accAttr = (ev.accent || ev.tech === '>') ? ' data-accent="1"' : '';

          svg += `<g class="tab-col" style="cursor:pointer;" data-col-idx="${globalIdx}" data-dur-beats="${durBeats}" data-is-rest="${isRest}" data-midis="${midisAttr}"${pmAttr}${techAttr}${bendAttr}${accAttr}>`;
          svg += `<line class="tab-playhead" x1="${cx}" y1="${yTop - 10}" x2="${cx}" y2="${yBot + 10}" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>`;

          if (ev.isRest) {
            const cyRest = (yTop + yBot) / 2;
            svg += `<rect x="${cx - 12}" y="${cyRest - 10}" width="24" height="20" rx="4" fill="${tabBg}" stroke="${lineCol}" stroke-width="1"/>`;
            svg += `<text x="${cx}" y="${cyRest}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="11" font-weight="800" fill="${labelCol}">R</text>`;
          } else {
            notesInCol.forEach(n => {
              if (n.string < 0 || n.string >= nStr) return;
              const row = (nStr - 1) - n.string;
              const cy = yTop + row * stringGap;
              const rawFret = String(n.fret);
              const fretStr = n.ghost ? `(${rawFret})` : rawFret;
              const maskW = (rawFret.length >= 2 ? 25 : 16) + (n.ghost ? 8 : 0);

              let textFill = numCol;
              if (n.isRoot) {
                textFill = rootCol;
              } else {
                const cat = getIntervalCategory(n.deg);
                if (cat === 'third' && highlightIntervals.third) textFill = oledMode ? '#60a5fa' : '#1d4ed8';
                else if (cat === 'fifth' && highlightIntervals.fifth) textFill = oledMode ? '#34d399' : '#047857';
                else if (cat === 'seventh' && highlightIntervals.seventh) textFill = oledMode ? '#a78bfa' : '#6d28d9';
              }

              svg += `<rect x="${cx - maskW / 2}" y="${cy - 9}" width="${maskW}" height="18" rx="3" fill="${tabBg}"/>`;
              svg += `<rect class="tab-beat-hl" x="${cx - maskW / 2 - 3}" y="${cy - 11}" width="${maskW + 6}" height="22" rx="6" fill="#d97706"/>`;
              svg += `<text class="tab-fret-num" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${n.ghost ? 14 : 17}" font-weight="800" fill="${textFill}">${fretStr}</text>`;

              if (n.vib || n.wideVib) {
                svg += `<text x="${cx + maskW / 2 + 8}" y="${cy - 2}" text-anchor="middle" font-family="${uiFont}" font-size="${n.wideVib ? 15 : 13}" font-weight="800" fill="${rootCol}">${n.wideVib ? '〰' : '~'}</text>`;
              }

              if (n.bend) {
                const xEnd = Math.min(width - 22, cx + stepX * 0.65);
                const yPeak = Math.max(8, cy - 22);
                svg += `<path d="M ${cx + 7} ${cy - 6} Q ${cx + 14} ${yPeak} ${xEnd} ${yPeak}" fill="none" stroke="${rootCol}" stroke-width="1.4"/>`;
                svg += `<text x="${xEnd}" y="${yPeak - 3}" text-anchor="middle" font-family="${uiFont}" font-size="9.5" font-weight="800" fill="${rootCol}">${n.bend}</text>`;
              }

              // Hammer-on ('legato') y Pull-off ('pull') - ambos conectan desde i - 1 hacia i
              if ((n.slideIn === 'legato' || n.slideIn === 'pull') && i > 0) {
                const prevEv = slice[i - 1];
                const prevNotes = prevEv.chord ? prevEv.chord : [prevEv];
                const prevSameStr = prevNotes.find(nn => nn.string === n.string);
                if (prevSameStr) {
                  const prevRow = (nStr - 1) - prevSameStr.string;
                  const prevCy = yTop + prevRow * stringGap;
                  const prevCx = startX + (i - 1) * stepX;
                  const ctrlX = (prevCx + cx) / 2;
                  const ctrlY = Math.min(prevCy, cy) - 14;
                  svg += `<path d="M ${prevCx + 8} ${prevCy} Q ${ctrlX} ${ctrlY} ${cx - 8} ${cy}" fill="none" stroke="${lineCol}" stroke-width="1.5" stroke-linecap="round"/>`;
                }
              }

              // Slide legato entre notas consecutivas
              if (ev.slide === 'legato' && i < slice.length - 1) {
                const nextEv = slice[i + 1];
                const nextNotes = nextEv.chord ? nextEv.chord : [nextEv];
                const nextSameStr = nextNotes.find(nn => nn.string === n.string) || nextNotes[0];
                if (nextSameStr && nextSameStr.string >= 0 && nextSameStr.string < nStr) {
                  const nextRow = (nStr - 1) - nextSameStr.string;
                  const nextCy = yTop + nextRow * stringGap;
                  const nextCx = startX + (i + 1) * stepX;
                  const ctrlX = (cx + nextCx) / 2;
                  const ctrlY = Math.min(cy, nextCy) - 14;
                  svg += `<path d="M ${cx + 8} ${cy} Q ${ctrlX} ${ctrlY} ${nextCx - 8} ${nextCy}" fill="none" stroke="${lineCol}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 2"/>`;
                }
              }

              // Pull-off (slideOut: 'legato')
              if (n.slideOut === 'legato' && i < slice.length - 1) {
                const nextEv = slice[i + 1];
                const nextNotes = nextEv.chord ? nextEv.chord : [nextEv];
                const nextSameStr = nextNotes.find(nn => nn.string === n.string);
                if (nextSameStr) {
                  const nextRow = (nStr - 1) - nextSameStr.string;
                  const nextCy = yTop + nextRow * stringGap;
                  const nextCx = startX + (i + 1) * stepX;
                  const ctrlX = (cx + nextCx) / 2;
                  const ctrlY = Math.max(cy, nextCy) + 14;
                  svg += `<path d="M ${cx + 8} ${cy} Q ${ctrlX} ${ctrlY} ${nextCx - 8} ${nextCy}" fill="none" stroke="${lineCol}" stroke-width="1.5" stroke-linecap="round"/>`;
                }
              }

              // SlideIn/SlideOut genéricos (no legato)
              if (n.slideIn && n.slideIn !== 'legato' && n.slideIn !== 'pull') {
                svg += `<line x1="${cx - 18}" y1="${cy + 5}" x2="${cx - maskW / 2 - 2}" y2="${cy - 3}" stroke="${lineCol}" stroke-width="1.35"/>`;
              }
              if (n.slideOut && n.slideOut !== 'legato') {
                svg += `<line x1="${cx + maskW / 2 + 2}" y1="${cy - 3}" x2="${cx + 18}" y2="${cy + 5}" stroke="${lineCol}" stroke-width="1.35"/>`;
              }
            });
          }

          if (ev.octaveShift) {
            svg += `<text x="${cx}" y="${yTop - 32}" text-anchor="middle" font-family="${uiFont}" font-size="10" font-weight="800" fill="${labelCol}">${ev.octaveShift}</text>`;
          }
          if (ev.whammy) {
            svg += `<text x="${cx}" y="${yTop - 20}" text-anchor="middle" font-family="${uiFont}" font-size="9.5" font-weight="700" fill="${rootCol}">${ev.whammy}</text>`;
          }
          const harm = notesInCol.find(n => n.harmonic);
          if (harm) {
            svg += `<text x="${cx}" y="${yTop - 11}" text-anchor="middle" font-family="${uiFont}" font-size="9.5" font-weight="700" fill="${labelCol}">${harm.harmonic}</text>`;
          }
          if (ev.tech) {
            svg += `<text x="${cx}" y="${yTop - 8}" text-anchor="middle" font-family="${uiFont}" font-size="10.5" font-weight="800" fill="${rootCol}">${ev.tech}</text>`;
          }
          if (ev.pick) {
            svg += `<text x="${cx}" y="${pickY}" text-anchor="middle" font-family="${uiFont}" font-size="10.5" font-weight="800" fill="${labelCol}">${ev.pick}</text>`;
          }

          svg += `</g>`;
        });


        svg += `</svg>`;
        return svg;
      }).join('');
    }



    function getFormula1PositionData(tones, rootPc) {
      const win = getCrespoWindowsForKey(rootPc)[0];
      const all = getWindowNotes(tones, win[0], win[1], rootPc)
        .sort((a, b) => a.midi - b.midi || a.string - b.string);
      // Quitar duplicados de misma altura MIDI prefiriendo la cuerda más grave en la posición
      const unique = [];
      all.forEach(n => {
        if (!unique.length || unique[unique.length - 1].midi !== n.midi) {
          unique.push(n);
        }
      });
      const firstRootIdx = unique.findIndex(n => n.isRoot);
      const safeRootIdx = firstRootIdx >= 0 ? firstRootIdx : 0;
      return { unique, firstRootIdx: safeRootIdx };
    }

    function buildExerciseSuite(item, rootPc, lesson = null) {
      const tones = transposeCrespoTones(item.tones, rootPc);
      const { unique, firstRootIdx } = getFormula1PositionData(tones, rootPc);
      const ascFromRoot = unique.slice(firstRootIdx);

      // Encontrar la segunda aparición de la tónica (octava aguda) en Fórmula 1 para 1b)
      const secondRootIdxRel = unique.slice(firstRootIdx + 1).findIndex(n => n.isRoot);
      const secondRootIdx = secondRootIdxRel >= 0
        ? firstRootIdx + 1 + secondRootIdxRel
        : Math.min(unique.length - 1, firstRootIdx + tones.length);

      // 1a. Grado Conjunto desde Tónica grave
      const topIdx = Math.min(unique.length - 1, firstRootIdx + tones.length);
      const gradoConjuntoA = [];
      for (let i = firstRootIdx; i <= topIdx; i++) gradoConjuntoA.push(unique[i]);
      for (let i = topIdx - 1; i >= 0; i--) gradoConjuntoA.push(unique[i]);
      for (let i = 1; i <= firstRootIdx; i++) gradoConjuntoA.push(unique[i]);

      // 1b. Grado Conjunto desde Tónica aguda (octava)
      const gradoConjuntoB = [];
      for (let i = secondRootIdx; i < unique.length; i++) gradoConjuntoB.push(unique[i]);
      for (let i = unique.length - 2; i >= 0; i--) gradoConjuntoB.push(unique[i]);
      for (let i = 1; i <= secondRootIdx; i++) gradoConjuntoB.push(unique[i]);

      const exercises = [];

      // 1a. Grado Conjunto (Tónica grave)
      exercises.push({
        title: '1a. Por Grado Conjunto — Desde Tónica Grave (Corcheas · ♩ = 120 a 160)',
        desc: 'Partiendo desde la tónica grave en Fórmula 1, ascender hasta el tope, descender hasta la nota más grave de la posición (6.ª cuerda) y resolver en la tónica.',
        events: gradoConjuntoA.slice(0, 24),
        triplet: false
      });

      // 1b. Grado Conjunto (Tónica aguda)
      exercises.push({
        title: '1b. Por Grado Conjunto — Desde Tónica Aguda (Corcheas · ♩ = 120 a 160)',
        desc: 'Partiendo desde la tónica en su octava superior dentro de la Fórmula 1, completar el registro agudo, descender hasta la 6.ª cuerda y regresar a la tónica aguda.',
        events: gradoConjuntoB.slice(0, 24),
        triplet: false
      });

      // Helper para enlaces cromáticos en Fórmula 1 (+0, +1, +2, +1 semitonos)
      const buildChromaticLinkEvents = (targetItem) => {
        const win1 = getCrespoWindowsForKey(rootPc)[0];
        const chromSpecs = [
          { shift: 0, asc: true },
          { shift: 1, asc: true },
          { shift: 2, asc: false },
          { shift: 1, asc: false }
        ];
        const chromEvents = [];
        chromSpecs.forEach(sp => {
          const shiftedPc = ((rootPc + sp.shift) % 12 + 12) % 12;
          const shiftedTones = transposeCrespoTones(targetItem.tones, shiftedPc);
          const pts = getWindowNotes(shiftedTones, win1[0] + sp.shift, win1[1] + sp.shift, shiftedPc)
            .sort((a, b) => a.midi - b.midi || a.string - b.string);
          const uniq = [];
          pts.forEach(n => {
            if (!uniq.length || uniq[uniq.length - 1].midi !== n.midi) uniq.push(n);
          });
          const rIdx = Math.max(0, uniq.findIndex(n => n.isRoot));
          const slice = uniq.slice(rIdx, rIdx + 6);
          if (!sp.asc) slice.reverse();
          chromEvents.push(...slice);
        });
        return chromEvents.slice(0, 24);
      };

      // Helper para intervalos por ruptura (4 direcciones: Ej. a ↑↑, Ej. b ↑↓, Ej. c ↓↑, Ej. d ↓↓)
      const buildIntervalPermutations = (src, step) => {
        const pairs = [];
        for (let i = 0; i < src.length - step; i++) pairs.push([src[i], src[i + step]]);
        const out = [];
        // Ej. a (↑↑): ascendente directo
        pairs.slice(0, 4).forEach(([a, b]) => out.push(a, b));
        // Ej. b (↑↓): alterna ascendente y descendente
        pairs.slice(0, 4).forEach(([a, b], idx) => (idx % 2 === 0 ? out.push(a, b) : out.push(b, a)));
        // Ej. c (↓↑): alterna descendente y ascendente
        pairs.slice(0, 4).forEach(([a, b], idx) => (idx % 2 === 0 ? out.push(b, a) : out.push(a, b)));
        // Ej. d (↓↓): descendente invertido
        pairs.slice(0, 4).reverse().forEach(([a, b]) => out.push(b, a));
        return out.slice(0, 24);
      };

      if (item.kind === 'arpeggio' || item.kind === 'triad') {
        // 2. Enlace por Grado Conjunto Cromático (Lecciones de arpegios y tríadas)
        if (!lesson || [2, 3, 4, 6, 7, 12, 17].includes(lesson.num)) {
          exercises.push({
            title: '2. Por Grado Conjunto Cromático (Fórmula 1 · ♩ = 120 a 160)',
            desc: 'Ascender cromáticamente desde la tónica manteniendo la Fórmula 1 (+1, +2 semitonos) y descender regresando por nota vecina a través de la 7.ª o nota guía.',
            events: buildChromaticLinkEvents(item),
            triplet: false
          });
        }

        // 3a. Patrón 1 en Tresillos (ascendente y descendente)
        const src = unique.length >= 4 ? unique : ascFromRoot;
        const pat1 = [];
        for (let i = 0; i < Math.min(src.length - 2, 4); i++) {
          pat1.push(src[i], src[i + 1], src[i + 2]);
        }
        for (let i = Math.min(src.length - 1, 5); i >= 2 && pat1.length < 24; i--) {
          pat1.push(src[i], src[i - 1], src[i - 2]);
        }
        exercises.push({
          title: '3a. Patrones o Secuencias — Patrón 1 (Tresillos · ♩ = 80 a 120)',
          desc: 'Secuencia ascendente y descendente por grupos de tres notas cubriendo la Fórmula 1.',
          events: pat1.slice(0, 24),
          triplet: true
        });

        // 3b. Patrón 2 (alternado / saltos)
        const pat2 = [];
        if (item.kind === 'triad') {
          for (let i = 0; i < Math.min(src.length - 2, 6); i++) pat2.push(src[i], src[i + 2]);
          for (let i = Math.min(src.length - 1, 6); i >= 2 && pat2.length < 24; i--) pat2.push(src[i], src[i - 2]);
          exercises.push({
            title: '3b. Patrones o Secuencias — Patrón 2 por Saltos (Corcheas · ♩ = 120 a 160)',
            desc: 'Saltos de terceras de arpegio (nota sí, nota no) ascendiendo y descendiendo sobre la Fórmula 1.',
            events: pat2.slice(0, 24),
            triplet: false
          });
        } else {
          for (let i = 0; i < Math.min(src.length - 2, 4); i++) {
            pat2.push(src[i], src[i + 2], src[i + 1]);
          }
          for (let i = Math.min(src.length - 1, 5); i >= 2 && pat2.length < 24; i--) {
            pat2.push(src[i], src[i - 2], src[i - 1]);
          }
          exercises.push({
            title: '3b. Patrones o Secuencias — Patrón 2 Alternado (Tresillos · ♩ = 80 a 120)',
            desc: 'Variante melódica quebrada (1–3–2 ascendente y descendente) en tresillos sobre las 5 fórmulas.',
            events: pat2.slice(0, 24),
            triplet: true
          });
        }
      } else {
        // 2a. Patrón 1: grupos de 4 notas (1-2-3-4 ascendente y descendente)
        const pat1 = [];
        for (let i = 0; i < Math.min(unique.length - 3, 4); i++) {
          pat1.push(unique[i], unique[i + 1], unique[i + 2], unique[i + 3]);
        }
        for (let i = Math.min(unique.length - 1, 7); i >= 3 && pat1.length < 24; i--) {
          pat1.push(unique[i], unique[i - 1], unique[i - 2], unique[i - 3]);
        }
        exercises.push({
          title: '2a. Patrones o Secuencias — Patrón 1 (Grupos de 4 · ♩ = 120 a 160)',
          desc: 'Avanzar y descender por grupos de cuatro notas diatónicas consecutivas (1-2-3-4) en corcheas sobre cada fórmula.',
          events: pat1.slice(0, 24),
          triplet: false
        });

        // 2b. Patrón 2: grupos de 4 con retorno (1-2-3-1 ascendente y descendente)
        const pat2 = [];
        for (let i = 0; i < Math.min(unique.length - 2, 4); i++) {
          pat2.push(unique[i], unique[i + 1], unique[i + 2], unique[i]);
        }
        for (let i = Math.min(unique.length - 1, 7); i >= 2 && pat2.length < 24; i--) {
          pat2.push(unique[i], unique[i - 1], unique[i - 2], unique[i]);
        }
        exercises.push({
          title: '2b. Patrones o Secuencias — Patrón 2 (Motivo 1-2-3-1 · ♩ = 120 a 160)',
          desc: 'Segunda variante de secuencia (tres notas consecutivas + retorno a la nota de partida) ascendiendo y descendiendo.',
          events: pat2.slice(0, 24),
          triplet: false
        });

        // 3a. Ruptura por Terceras (Ej. a ↑↑ · Ej. b ↑↓ · Ej. c ↓↑ · Ej. d ↓↓)
        exercises.push({
          title: '3a. Ruptura con Intervalos — Terceras (Ej. a ↑↑ · b ↑↓ · c ↓↑ · d ↓↓ · ♩ = 120 a 160)',
          desc: 'Las cuatro combinaciones direccionales de terceras (asc-asc, asc-desc, desc-asc, desc-desc) sobre toda la Fórmula 1.',
          events: buildIntervalPermutations(ascFromRoot, 2),
          triplet: false
        });

        // 3b. Ruptura por Cuartas (Ej. a–d)
        if (ascFromRoot.length >= 5) {
          exercises.push({
            title: '3b. Ruptura con Intervalos — Cuartas (Ej. a ↑↑ · b ↑↓ · c ↓↑ · d ↓↓ · ♩ = 120 a 160)',
            desc: 'Practicar al igual que las terceras en las cuatro combinaciones direccionales (↑↑ · ↑↓ · ↓↑ · ↓↓).',
            events: buildIntervalPermutations(ascFromRoot, 3),
            triplet: false
          });
        }

        // 3c. Ruptura por Sextas (Ej. a–d)
        if (ascFromRoot.length >= 7) {
          exercises.push({
            title: '3c. Ruptura con Intervalos — Sextas (Ej. a ↑↑ · b ↑↓ · c ↓↑ · d ↓↓ · ♩ = 120 a 160)',
            desc: 'Practicar saltos de sexta diatónica en las cuatro permutaciones direccionales (↑↑ · ↑↓ · ↓↑ · ↓↓).',
            events: buildIntervalPermutations(ascFromRoot, 5),
            triplet: false
          });
        }

        // 4. Con Tríadas Diatónicas (Ej. a ↑↑ · b ↑↓ · c ↓↑ · d ↓↓ · Tresillos · ♩ = 80 a 120)
        if (ascFromRoot.length >= 6) {
          const triadGroups = [];
          for (let i = 0; i < Math.min(ascFromRoot.length - 4, 4); i++) {
            triadGroups.push([ascFromRoot[i], ascFromRoot[i + 2], ascFromRoot[i + 4]]);
          }
          const triadsAll = [];
          // Ej. a (↑↑)
          triadGroups.slice(0, 2).forEach(([a, b, c]) => triadsAll.push(a, b, c));
          // Ej. b (↑↓)
          if (triadGroups.length >= 2) {
            triadsAll.push(triadGroups[0][0], triadGroups[0][1], triadGroups[0][2], triadGroups[1][2], triadGroups[1][1], triadGroups[1][0]);
          }
          // Ej. c (↓↑)
          if (triadGroups.length >= 2) {
            triadsAll.push(triadGroups[0][2], triadGroups[0][1], triadGroups[0][0], triadGroups[1][0], triadGroups[1][1], triadGroups[1][2]);
          }
          // Ej. d (↓↓)
          triadGroups.slice(0, 2).reverse().forEach(([a, b, c]) => triadsAll.push(c, b, a));

          exercises.push({
            title: '4. Con Tríadas Diatónicas — Ej. a ↑↑ · b ↑↓ · c ↓↑ · d ↓↓ (Tresillos · ♩ = 80 a 120)',
            desc: 'Arpegiar las tríadas internas de la escala en tresillos con las cuatro combinaciones direccionales (Ej. a, b, c y d) sobre las 5 fórmulas.',
            events: triadsAll.slice(0, 24),
            triplet: true
          });
        }

        // En Lección 17 (Arpegio Disminuido + Escala Disminuida), agregar enlace cromático del arpegio
        if (lesson && lesson.num === 17 && lesson.items[0] && lesson.items[0].kind === 'arpeggio') {
          exercises.push({
            title: 'Enlace Cromático — Arpegio Disminuido °7 (Fórmula 1 · ♩ = 120 a 160)',
            desc: 'Enlace cromático del arpegio disminuido (simétrico cada 3 trastes) complementando los ejercicios de la escala disminuida.',
            events: buildChromaticLinkEvents(lesson.items[0]),
            triplet: false
          });
        }
      }

      return exercises;
    }

    /* =========================================================================
       6. DATOS COMPLETOS — PARTE I: NÉSTOR CRESPO (20 LECCIONES + 55 TRACKS)
       ========================================================================= */
    const T = (semi, deg, note) => ({ semi, deg, note });

    const CRESPO_LESSONS = [
      {
        num: 1,
        title: 'Escala Mayor Diatónica y Escala Menor Antigua',
        quote: '«Es mejor que aprender mucho, el aprender cosas buenas.» — José Hernández',
        items: [
          {
            name: 'Escala Mayor Diatónica (Jónica)',
            chord: 'CΔ',
            kind: 'scale',
            chordDegs: ['1','3','5','7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(5,'4','F'), T(7,'5','G'), T(9,'6','A'), T(11,'7','B')]
          },
          {
            name: 'Escala Menor Antigua (Eólica)',
            chord: 'Cm7',
            kind: 'scale',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(8,'b6','Ab'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 01–04',
        appBars: [
          { chord: 'CΔ / Cm7' }, { repeat: true },
          { chord: 'EbΔ / Ebm7' }, { repeat: true },
          { chord: 'DΔ / Dm7' }, { repeat: true },
          { chord: 'DbΔ / Dbm7' }, { repeat: true }
        ]
      },
      {
        num: 2,
        title: 'Arpegios Mayor con 7.ª Mayor (Δ) y Dominante (7)',
        quote: '«Se debe tener confianza en uno mismo y esa confianza debe estar basada en la realidad.» — Bobby Fischer',
        items: [
          {
            name: 'Arpegio Mayor con Séptima Mayor',
            chord: 'Cmaj7 (CΔ)',
            kind: 'arpeggio',
            chordDegs: ['1','3','5','7'],
            tones: [T(0,'1','C'), T(4,'3','E'), T(7,'5','G'), T(11,'7','B')]
          },
          {
            name: 'Arpegio Dominante (Mayor con 7.ª Menor)',
            chord: 'C7',
            kind: 'arpeggio',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(4,'3','E'), T(7,'5','G'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 01–02 y 05–06',
        appBars: [
          { chord: 'CΔ / C7' }, { repeat: true },
          { chord: 'EbΔ / Eb7' }, { repeat: true },
          { chord: 'DΔ / D7' }, { repeat: true },
          { chord: 'DbΔ / Db7' }, { repeat: true }
        ]
      },
      {
        num: 3,
        title: 'Arpegios Menor con 7.ª Menor (m7) y Semidisminuido (ø)',
        quote: '«Un hombre sabio vive actuando y no pensando en actuar.» — Carlos Castaneda',
        items: [
          {
            name: 'Arpegio Menor con Séptima Menor',
            chord: 'Cm7',
            kind: 'arpeggio',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(7,'5','G'), T(10,'b7','Bb')]
          },
          {
            name: 'Arpegio Semidisminuido',
            chord: 'Cm7(b5) / Cø',
            kind: 'arpeggio',
            chordDegs: ['1','b3','b5','b7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(6,'b5','Gb'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 03–04 y 07–08',
        appBars: [
          { chord: 'Cm7 / Cø' }, { repeat: true },
          { chord: 'Ebm7 / Ebø' }, { repeat: true },
          { chord: 'Dm7 / Dø' }, { repeat: true },
          { chord: 'Dbm7 / Dbø' }, { repeat: true }
        ]
      },
      {
        num: 4,
        title: 'Escala Pentatónica Mayor y Pentatónica Menor',
        quote: '«No se puede ser artista si no se ha perdido algo.» — Alejandro Dolina',
        items: [
          {
            name: 'Escala Pentatónica Mayor',
            chord: 'C',
            kind: 'scale',
            chordDegs: ['1','3','5'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(7,'5','G'), T(9,'6','A')]
          },
          {
            name: 'Escala Pentatónica Menor',
            chord: 'Cm7',
            kind: 'scale',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 19–20 y 03–04',
        appBars: [
          { chord: 'C / Cm7' }, { repeat: true },
          { chord: 'Eb / Ebm7' }, { repeat: true },
          { chord: 'D / Dm7' }, { repeat: true },
          { chord: 'Db / Dbm7' }, { repeat: true }
        ]
      },
      {
        num: 5,
        title: 'Pentatónica de Blues y Escala de Blues',
        quote: '«El destino es el que baraja las cartas, pero nosotros somos los que jugamos.» — W. Shakespeare',
        items: [
          {
            name: 'Escala Pentatónica de Blues (con 5.ª disminuida)',
            chord: 'C7 / Cm7',
            kind: 'scale',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(5,'4','F'), T(6,'b5','Gb'), T(7,'5','G'), T(10,'b7','Bb')]
          },
          {
            name: 'Escala de Blues (3.ª menor y mayor)',
            chord: 'C7',
            kind: 'scale',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(4,'3','E'), T(5,'4','F'), T(6,'b5','Gb'), T(7,'5','G'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 05–06, 27–28 y 55 (Blues en F)',
        appBars: [
          { chord: 'Cm7', scale: 'Pent. Blues C' },
          { chord: 'Eb7', scale: 'Pent. Blues C' },
          { chord: 'Dø',  scale: 'Pent. Blues C' },
          { chord: 'G7',  scale: 'Pent. Blues C' }
        ],
        extraAppRows: [
          {
            caption: 'Blues en F · Track 55 (12 compases · Escala de Blues y Arpegios)',
            bars: [
              { chord: 'F7' }, { chord: 'Bb7' }, { chord: 'F7' }, { chord: 'Cm7   F7' }
            ]
          },
          {
            bars: [
              { chord: 'Bb7' }, { chord: 'B°7' }, { chord: 'F7' }, { chord: 'D7' }
            ]
          },
          {
            bars: [
              { chord: 'Gm7' }, { chord: 'C7' }, { chord: 'F7   Ab7' }, { chord: 'Gm7   C7' }
            ]
          }
        ]
      },
      {
        num: 6,
        title: 'Tríada Mayor y Tríada Menor',
        quote: '«Todos somos aficionados. La vida es tan corta que no da para más.» — Charles Chaplin',
        items: [
          {
            name: 'Tríada Mayor',
            chord: 'C',
            kind: 'triad',
            chordDegs: ['1','3','5'],
            tones: [T(0,'1','C'), T(4,'3','E'), T(7,'5','G')]
          },
          {
            name: 'Tríada Menor',
            chord: 'Cm',
            kind: 'triad',
            chordDegs: ['1','b3','5'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(7,'5','G')]
          }
        ],
        appTracks: 'Tracks 19–22',
        appBars: [
          { chord: 'C / Cm' }, { repeat: true },
          { chord: 'Eb / Ebm' }, { repeat: true },
          { chord: 'D / Dm' }, { repeat: true },
          { chord: 'Db / Dbm' }, { repeat: true }
        ]
      },
      {
        num: 7,
        title: 'Tríada Aumentada y Tríada Disminuida',
        quote: '«Sin desviarse de la norma, el progreso es imposible.» — Frank Zappa',
        items: [
          {
            name: 'Tríada Aumentada',
            chord: 'Caug (C+)',
            kind: 'triad',
            chordDegs: ['1','3','#5'],
            tones: [T(0,'1','C'), T(4,'3','E'), T(8,'#5','G#')]
          },
          {
            name: 'Tríada Disminuida',
            chord: 'Cdim (C°)',
            kind: 'triad',
            chordDegs: ['1','b3','b5'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(6,'b5','Gb')]
          }
        ],
        appTracks: 'Tracks 23–26',
        appBars: [
          { chord: 'C+ / C°' }, { repeat: true },
          { chord: 'Eb+ / Eb°' }, { repeat: true },
          { chord: 'D+ / D°' }, { repeat: true },
          { chord: 'Db+ / Db°' }, { repeat: true }
        ]
      },
      {
        num: 8,
        title: 'Escala Dórica y Escala Mixolidia',
        quote: '«Soy un revolucionario, el dinero no significa nada para mí.» — Frédéric Chopin',
        items: [
          {
            name: 'Escala Dórica',
            chord: 'Cm7',
            kind: 'scale',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(9,'6','A'), T(10,'b7','Bb')]
          },
          {
            name: 'Escala Mixolidia',
            chord: 'C7 / Csus4',
            kind: 'scale',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(5,'4','F'), T(7,'5','G'), T(9,'6','A'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 03–06 y 15–16',
        appBars: [
          { chord: 'Cm7 / C7' }, { repeat: true },
          { chord: 'Ebm7 / Eb7' }, { repeat: true },
          { chord: 'Dm7 / D7' }, { repeat: true },
          { chord: 'Dbm7 / Db7' }, { repeat: true }
        ]
      },
      {
        num: 9,
        title: 'Escala Lidia y Escala Frigia',
        quote: '«En mis principios no entra causar males sino cortarlos.» — Manuel Belgrano',
        items: [
          {
            name: 'Escala Lidia',
            chord: 'CΔ',
            kind: 'scale',
            chordDegs: ['1','3','5','7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(6,'#4','F#'), T(7,'5','G'), T(9,'6','A'), T(11,'7','B')]
          },
          {
            name: 'Escala Frigia',
            chord: 'Cm7',
            kind: 'scale',
            chordDegs: ['1','b3','5','b7'],
            tones: [T(0,'1','C'), T(1,'b2','Db'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(8,'b6','Ab'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 01–04',
        appBars: [
          { chord: 'CΔ / Cm7' }, { repeat: true },
          { chord: 'EbΔ / Ebm7' }, { repeat: true },
          { chord: 'DΔ / Dm7' }, { repeat: true },
          { chord: 'DbΔ / Dbm7' }, { repeat: true }
        ]
      },
      {
        num: 10,
        title: 'Escala Locria y Cuadro Resumen de Modos Griegos',
        quote: '«Sospecho de mí cuando llamo mucho la atención, me distrae de mi oficio.» — Dino Saluzzi',
        items: [
          {
            name: 'Escala Locria',
            chord: 'Cm7(b5) / Cø',
            kind: 'scale',
            chordDegs: ['1','b3','b5','b7'],
            tones: [T(0,'1','C'), T(1,'b2','Db'), T(3,'b3','Eb'), T(5,'4','F'), T(6,'b5','Gb'), T(8,'b6','Ab'), T(10,'b7','Bb')]
          }
        ],
        extraTable: 'modes',
        appTracks: 'Tracks 07–08',
        appBars: [
          { chord: 'Cø' }, { repeat: true },
          { chord: 'Ebø' }, { repeat: true },
          { chord: 'Dø' }, { repeat: true },
          { chord: 'Dbø' }, { repeat: true }
        ]
      },
      {
        num: 11,
        title: 'Escala Menor Armónica y Escala Menor Melódica',
        quote: '«Entre la realidad y la fantasía construyo un sobrenatural reinado.» — Rubén Blades',
        items: [
          {
            name: 'Escala Menor Armónica',
            chord: 'Cm/maj7 (CmΔ)',
            kind: 'scale',
            chordDegs: ['1','b3','5','7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(8,'b6','Ab'), T(11,'7','B')]
          },
          {
            name: 'Escala Menor Melódica (Jazz)',
            chord: 'Cm/maj7 (CmΔ)',
            kind: 'scale',
            chordDegs: ['1','b3','5','7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(9,'6','A'), T(11,'7','B')]
          }
        ],
        appTracks: 'Tracks 11–12',
        appBars: [
          { chord: 'CmΔ' }, { repeat: true },
          { chord: 'EbmΔ' }, { repeat: true },
          { chord: 'DmΔ' }, { repeat: true },
          { chord: 'DbmΔ' }, { repeat: true }
        ]
      },
      {
        num: 12,
        title: 'Arpegios Δ(5+) y Menor con 7.ª Mayor (mΔ)',
        quote: '«El arte, cuando es bueno, es siempre entretenimiento.» — Bertolt Brecht',
        items: [
          {
            name: 'Arpegio Séptima Mayor con 5.ª Aumentada',
            chord: 'Cmaj7(5+) / CΔ(5+)',
            kind: 'arpeggio',
            chordDegs: ['1','3','#5','7'],
            tones: [T(0,'1','C'), T(4,'3','E'), T(8,'#5','G#'), T(11,'7','B')]
          },
          {
            name: 'Arpegio Menor con Séptima Mayor',
            chord: 'Cm/maj7 (CmΔ)',
            kind: 'arpeggio',
            chordDegs: ['1','b3','5','7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(7,'5','G'), T(11,'7','B')]
          }
        ],
        appTracks: 'Tracks 11–14',
        appBars: [
          { chord: 'CΔ(5+) / CmΔ' }, { repeat: true },
          { chord: 'EbΔ(5+) / EbmΔ' }, { repeat: true },
          { chord: 'DΔ(5+) / DmΔ' }, { repeat: true },
          { chord: 'DbΔ(5+) / DbmΔ' }, { repeat: true }
        ]
      },
      {
        num: 13,
        title: 'Escala Lidia b7 (Modo IV de la Menor Melódica)',
        quote: '«Lo que te hace sentir bien no puede causarte ningún daño.» — Janis Joplin',
        items: [
          {
            name: 'Escala Lidia b7',
            chord: 'C7 (#11)',
            kind: 'scale',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(6,'#4','F#'), T(7,'5','G'), T(9,'6','A'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 05–06 y 29–32',
        appBars: [
          { chord: 'CΔ',  scale: 'Jónica' },
          { chord: 'Eb7', scale: 'Lidia b7' },
          { chord: 'Dm7', scale: 'Dórica' },
          { chord: 'Db7', scale: 'Lidia b7' }
        ]
      },
      {
        num: 14,
        title: 'Escala Alterada o Superlocria (Modo VII de la Menor Melódica)',
        quote: '«El hombre nunca sabe de lo que es capaz hasta que lo intenta.» — Charles Dickens',
        items: [
          {
            name: 'Escala Alterada (Superlocria)',
            chord: 'C7(alt)',
            kind: 'scale',
            chordDegs: ['1','3','b7'],
            tones: [T(0,'1','C'), T(1,'b9','Db'), T(3,'#9','D#'), T(4,'3','E'), T(6,'#11','F#'), T(8,'b13','Ab'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 05–06 y 33–36',
        appBars: [
          { chord: 'Dø',  scale: 'Locria' },
          { chord: 'G7',  scale: 'Alterada' },
          { chord: 'CmΔ', scale: 'M. Melódica' },
          { chord: 'Eb7', scale: 'Lidia b7' }
        ]
      },
      {
        num: 15,
        title: 'Escala Dórica b2 y Escala Lidia Aumentada',
        quote: '«Sólo porque algo no resulte como fue previsto, no quiere decir que sea inútil el esfuerzo.» — Thomas Alva Edison',
        items: [
          {
            name: 'Escala Dórica b2',
            chord: 'C7sus4(b9)',
            kind: 'scale',
            chordDegs: ['1','4','5','b7'],
            tones: [T(0,'1','C'), T(1,'b2','Db'), T(3,'b3','Eb'), T(5,'4','F'), T(7,'5','G'), T(9,'6','A'), T(10,'b7','Bb')]
          },
          {
            name: 'Escala Lidia Aumentada',
            chord: 'CΔ(5+)',
            kind: 'scale',
            chordDegs: ['1','3','#5','7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(6,'#4','F#'), T(8,'#5','G#'), T(9,'6','A'), T(11,'7','B')]
          }
        ],
        appTracks: 'Tracks 13–14, 17–18 y 37–40',
        appBars: [
          { chord: 'Dm7',       scale: 'Dórica' },
          { chord: 'Gsus4(b9)', scale: 'Dórica b2' },
          { chord: 'CΔ',        scale: 'Jónica' },
          { chord: 'A7(alt)',   scale: 'Alterada' }
        ],
        extraAppRows: [
          {
            caption: 'Progresión Track 39 (Lidia Aumentada sobre CΔ(5+))',
            bars: [
              { chord: 'Dm7',     scale: 'Dórica' },
              { chord: 'G7(alt)', scale: 'Alterada' },
              { chord: 'CΔ(5+)',  scale: 'Lidia Aum.' },
              { chord: 'CΔ',      scale: 'Jónica' }
            ]
          }
        ]
      },
      {
        num: 16,
        title: 'Escala Mixolidia b6 y Escala Locria #2',
        quote: '«El que quiere interesar a los demás tiene que provocarlos.» — Salvador Dalí',
        items: [
          {
            name: 'Escala Mixolidia b6',
            chord: 'C7(b13)',
            kind: 'scale',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(5,'4','F'), T(7,'5','G'), T(8,'b6','Ab'), T(10,'b7','Bb')]
          },
          {
            name: 'Escala Locria #2',
            chord: 'Cm7(b5) / Cø',
            kind: 'scale',
            chordDegs: ['1','b3','b5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(6,'b5','Gb'), T(8,'b6','Ab'), T(10,'b7','Bb')]
          }
        ],
        appTracks: 'Tracks 05–08 y 41–44',
        appBars: [
          { chord: 'Dø',  scale: 'Locria #2' },
          { chord: 'G7',  scale: 'Dórica b2' },
          { chord: 'CΔ',  scale: 'Jónica' },
          { chord: 'Eb7', scale: 'Lidia b7' }
        ]
      },
      {
        num: 17,
        title: 'Arpegio Disminuido y Escala Simétrica Disminuida',
        quote: '«Quien de verdad sabe de qué habla, no encuentra razones para levantar la voz.» — Leonardo Da Vinci',
        items: [
          {
            name: 'Arpegio Disminuido',
            chord: 'Cdim7 (C°7)',
            kind: 'arpeggio',
            chordDegs: ['1','b3','b5','bb7'],
            tones: [T(0,'1','C'), T(3,'b3','Eb'), T(6,'b5','Gb'), T(9,'bb7','A')]
          },
          {
            name: 'Escala Simétrica Disminuida (Tono – Semitono)',
            chord: 'C°7',
            kind: 'scale',
            chordDegs: ['1','b3','b5','bb7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(5,'4','F'), T(6,'b5','Gb'), T(8,'b6','Ab'), T(9,'bb7','A'), T(11,'7','B')]
          }
        ],
        appTracks: 'Tracks 09–10 y 45–48',
        appBars: [
          { chord: 'CΔ',   scale: 'Jónica' },
          { chord: 'Eb°7', scale: 'Disminuida' },
          { chord: 'Dm7',  scale: 'Dórica' },
          { chord: 'Db7',  scale: 'Lidia b7' }
        ]
      },
      {
        num: 18,
        title: 'Escala Dominante Disminuida y Cuadro de Escalas Simétricas',
        quote: '«Imitar, asimilar, innovar.» — Clark Terry',
        items: [
          {
            name: 'Escala Dominante Disminuida (Semitono – Tono)',
            chord: 'C7(b9/#9/#11/13)',
            kind: 'scale',
            chordDegs: ['1','3','5','b7'],
            tones: [T(0,'1','C'), T(1,'b9','Db'), T(3,'#9','D#'), T(4,'3','E'), T(6,'#11','F#'), T(7,'5','G'), T(9,'13','A'), T(10,'b7','Bb')]
          }
        ],
        extraTable: 'symmetric',
        appTracks: 'Tracks 05–06 y 49–52',
        appBars: [
          { chord: 'Dm7', scale: 'Dórica' },
          { chord: 'G7',  scale: 'Dism. Dom.' },
          { chord: 'CΔ',  scale: 'Jónica' },
          { chord: 'A7',  scale: 'Alterada' }
        ]
      },
      {
        num: 19,
        title: 'Escala Tonal y Escala Tonal Aumentada',
        quote: '«Mi futuro comienza cuando me levanto cada mañana... Cada día busco algo creativo para hacer con mi vida.» — Miles Davis',
        items: [
          {
            name: 'Escala Simétrica Tonal (Tonos Enteros)',
            chord: 'C7(5+)',
            kind: 'scale',
            chordDegs: ['1','3','#5','b7'],
            tones: [T(0,'1','C'), T(2,'2','D'), T(4,'3','E'), T(6,'#4','F#'), T(8,'#5','G#'), T(10,'b7','Bb')]
          },
          {
            name: 'Escala Simétrica Tonal Aumentada (2.ª aum. – ½)',
            chord: 'CΔ',
            kind: 'scale',
            chordDegs: ['1','3','5','7'],
            tones: [T(0,'1','C'), T(3,'#9','D#'), T(4,'3','E'), T(7,'5','G'), T(8,'#5','G#'), T(11,'7','B')]
          }
        ],
        appTracks: 'Tracks 05–06 y 53–54',
        appBars: [
          { chord: 'CΔ',     scale: 'Jónica' },
          { chord: 'G7(5+)', scale: 'Tonal' },
          { chord: 'CΔ',     scale: 'Jónica' },
          { chord: 'G7(5+)', scale: 'Tonal' }
        ]
      }
    ];
    const CRESPO_EXTRA_APP_ROWS = {
      1: [{ caption: 'Aplicación Ej. b · Track 2-4', bars: [{ chord: 'GΔ / Gm7' }, { repeat: true }, { chord: 'BbΔ / Bbm7' }, { repeat: true }, { chord: 'AΔ / Am7' }, { repeat: true }, { chord: 'AbΔ / Abm7' }, { repeat: true }] }],
      2: [{ caption: 'Aplicación Ej. b · Track 2-6', bars: [{ chord: 'GΔ / G7' }, { repeat: true }, { chord: 'BbΔ / Bb7' }, { repeat: true }, { chord: 'AΔ / A7' }, { repeat: true }, { chord: 'AbΔ / Ab7' }, { repeat: true }] }],
      3: [{ caption: 'Aplicación Ej. b · Track 4-8', bars: [{ chord: 'Gm7 / Gø' }, { repeat: true }, { chord: 'Bbm7 / Bbø' }, { repeat: true }, { chord: 'Am7 / Aø' }, { repeat: true }, { chord: 'Abm7 / Abø' }, { repeat: true }] }],
      4: [{ caption: 'Aplicación Ej. b · Track 20-4', bars: [{ chord: 'G / Gm7' }, { repeat: true }, { chord: 'Bb / Bbm7' }, { repeat: true }, { chord: 'A / Am7' }, { repeat: true }, { chord: 'Ab / Abm7' }, { repeat: true }] }],
      5: [
        { caption: 'Aplicación Ej. a · Track 5-3', bars: [{ chord: 'C7 / Cm7' }, { repeat: true }, { chord: 'Eb7 / Ebm7' }, { repeat: true }, { chord: 'D7 / Dm7' }, { repeat: true }, { chord: 'Db7 / Dbm7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6-4', bars: [{ chord: 'G7 / Gm7' }, { repeat: true }, { chord: 'Bb7 / Bbm7' }, { repeat: true }, { chord: 'A7 / Am7' }, { repeat: true }, { chord: 'Ab7 / Abm7' }, { repeat: true }] },
        { caption: 'Progresión Ej. d · Track 28 (Pentatónica de Blues de A)', bars: [{ chord: 'Am7', scale: 'Pent. Blues A' }, { chord: 'C7', scale: 'Pent. Blues A' }, { chord: 'Bø', scale: 'Pent. Blues A' }, { chord: 'E7', scale: 'Pent. Blues A' }] }
      ],
      6: [{ caption: 'Aplicación Ej. b · Track 20-22', bars: [{ chord: 'G / Gm' }, { repeat: true }, { chord: 'Bb / Bbm' }, { repeat: true }, { chord: 'A / Am' }, { repeat: true }, { chord: 'Ab / Abm' }, { repeat: true }] }],
      7: [{ caption: 'Aplicación Ej. b · Track 24-26', bars: [{ chord: 'G+ / G°' }, { repeat: true }, { chord: 'Bb+ / Bb°' }, { repeat: true }, { chord: 'A+ / A°' }, { repeat: true }, { chord: 'Ab+ / Ab°' }, { repeat: true }] }],
      8: [{ caption: 'Aplicación Ej. b · Track 4-6-16', bars: [{ chord: 'Gm7 / G7 / Gsus4' }, { repeat: true }, { chord: 'Bbm7 / Bb7 / Bbsus4' }, { repeat: true }, { chord: 'Am7 / A7 / Asus4' }, { repeat: true }, { chord: 'Abm7 / Ab7 / Absus4' }, { repeat: true }] }],
      9: [{ caption: 'Aplicación Ej. b · Track 2-4', bars: [{ chord: 'GΔ / Gm7' }, { repeat: true }, { chord: 'BbΔ / Bbm7' }, { repeat: true }, { chord: 'AΔ / Am7' }, { repeat: true }, { chord: 'AbΔ / Abm7' }, { repeat: true }] }],
      10: [{ caption: 'Aplicación Ej. b · Track 8', bars: [{ chord: 'Gø' }, { repeat: true }, { chord: 'Bbø' }, { repeat: true }, { chord: 'Aø' }, { repeat: true }, { chord: 'Abø' }, { repeat: true }] }],
      11: [{ caption: 'Aplicación Ej. b · Track 12', bars: [{ chord: 'GmΔ' }, { repeat: true }, { chord: 'BbmΔ' }, { repeat: true }, { chord: 'AmΔ' }, { repeat: true }, { chord: 'AbmΔ' }, { repeat: true }] }],
      12: [{ caption: 'Aplicación Ej. b · Track 14-12', bars: [{ chord: 'GΔ(5+) / GmΔ' }, { repeat: true }, { chord: 'BbΔ(5+) / BbmΔ' }, { repeat: true }, { chord: 'AΔ(5+) / AmΔ' }, { repeat: true }, { chord: 'AbΔ(5+) / AbmΔ' }, { repeat: true }] }],
      13: [
        { caption: 'Aplicación Ej. a · Track 5', bars: [{ chord: 'C7' }, { repeat: true }, { chord: 'Eb7' }, { repeat: true }, { chord: 'D7' }, { repeat: true }, { chord: 'Db7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6', bars: [{ chord: 'G7' }, { repeat: true }, { chord: 'Bb7' }, { repeat: true }, { chord: 'A7' }, { repeat: true }, { chord: 'Ab7' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 30', bars: [{ chord: 'GΔ', scale: 'Jónica' }, { chord: 'Bb7', scale: 'Lidia b7' }, { chord: 'Am7', scale: 'Dórica' }, { chord: 'Ab7', scale: 'Lidia b7' }] },
        { caption: 'Progresión Ej. c · Track 31', bars: [{ chord: 'CΔ', scale: 'Jónica' }, { chord: 'F7', scale: 'Lidia b7' }, { repeat: true }, { repeat: true }] },
        { caption: 'Progresión Ej. d · Track 32', bars: [{ chord: 'GΔ', scale: 'Jónica' }, { chord: 'C7', scale: 'Lidia b7' }, { repeat: true }, { repeat: true }] }
      ],
      14: [
        { caption: 'Aplicación Ej. a · Track 5', bars: [{ chord: 'C7' }, { repeat: true }, { chord: 'Eb7' }, { repeat: true }, { chord: 'D7' }, { repeat: true }, { chord: 'Db7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6', bars: [{ chord: 'G7' }, { repeat: true }, { chord: 'Bb7' }, { repeat: true }, { chord: 'A7' }, { repeat: true }, { chord: 'Ab7' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 34', bars: [{ chord: 'Aø', scale: 'Locria' }, { chord: 'D7', scale: 'Alterada' }, { chord: 'GmΔ', scale: 'M. Melódica' }, { chord: 'Bb7', scale: 'Mixolidia' }] },
        { caption: 'Progresión Ej. c · Track 35', bars: [{ chord: 'CΔ', scale: 'Jónica' }, { chord: 'A7', scale: 'Lidia b7' }, { chord: 'Dm7', scale: 'Dórica' }, { chord: 'Db7', scale: 'Lidia b7' }] },
        { caption: 'Progresión Ej. d · Track 36', bars: [{ chord: 'CΔ', scale: 'Jónica' }, { chord: 'B7', scale: 'Alterada' }, { chord: 'E7', scale: 'Alterada' }, { chord: 'FΔ', scale: 'Lidia' }] }
      ],
      15: [
        { caption: 'Aplicación Ej. a · Track 17-13', bars: [{ chord: 'Csus4(b9)-CΔ(5+)' }, { repeat: true }, { chord: 'Ebsus4(b9)-EbΔ(5+)' }, { repeat: true }, { chord: 'Dsus4(b9)-DΔ(5+)' }, { repeat: true }, { chord: 'Dbsus4(b9)-DbΔ(5+)' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 18-14', bars: [{ chord: 'Gsus4(b9)-GΔ(5+)' }, { repeat: true }, { chord: 'Bbsus4(b9)-BbΔ(5+)' }, { repeat: true }, { chord: 'Asus4(b9)-AΔ(5+)' }, { repeat: true }, { chord: 'Absus4(b9)-AbΔ(5+)' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 38', bars: [{ chord: 'Am7', scale: 'Dórica' }, { chord: 'Dsus4(b9)', scale: 'Dórica b2' }, { chord: 'GΔ', scale: 'Jónica' }, { chord: 'E7(alt)', scale: 'Alterada' }] },
        { caption: 'Progresión Ej. d · Track 40', bars: [{ chord: 'Am7', scale: 'Dórica' }, { chord: 'D7(alt)', scale: 'Alterada' }, { chord: 'GΔ(5+)', scale: 'Lidia Aum.' }, { chord: 'GΔ', scale: 'Jónica' }] }
      ],
      16: [
        { caption: 'Aplicación Ej. a · Track 5-7', bars: [{ chord: 'C7 - Cø' }, { repeat: true }, { chord: 'Eb7 - Ebø' }, { repeat: true }, { chord: 'D7 - Dø' }, { repeat: true }, { chord: 'Db7 - Dbø' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6-8', bars: [{ chord: 'G7 - Gø' }, { repeat: true }, { chord: 'Bb7 - Bbø' }, { repeat: true }, { chord: 'A7 - Aø' }, { repeat: true }, { chord: 'Ab7 - Abø' }, { repeat: true }] },
        { caption: 'Progresión Ej. a · Track 41', bars: [{ chord: 'Dm7', scale: 'Dórica' }, { chord: 'Db7', scale: 'Lidia b7' }, { chord: 'CΔ', scale: 'Jónica' }, { chord: 'A7', scale: 'Mixolidia b6' }] },
        { caption: 'Progresión Ej. b · Track 42', bars: [{ chord: 'Am7', scale: 'Dórica' }, { chord: 'Ab7', scale: 'Lidia b7' }, { chord: 'GΔ', scale: 'Jónica' }, { chord: 'E7', scale: 'Mixolidia b6' }] },
        { caption: 'Progresión Ej. d · Track 44 (Relativa de Cm melódica)', bars: [{ chord: 'Aø', scale: 'Locria #2' }, { chord: 'D7', scale: 'Dórica b2' }, { chord: 'GΔ', scale: 'Jónica' }, { chord: 'Bb7', scale: 'Lidia b7' }] }
      ],
      17: [
        { caption: 'Aplicación Ej. a · Track 9', bars: [{ chord: 'C°7' }, { repeat: true }, { chord: 'Eb°7' }, { repeat: true }, { chord: 'D°7' }, { repeat: true }, { chord: 'Db°7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 10', bars: [{ chord: 'G°7' }, { repeat: true }, { chord: 'Bb°7' }, { repeat: true }, { chord: 'A°7' }, { repeat: true }, { chord: 'Ab°7' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 46', bars: [{ chord: 'GΔ', scale: 'Jónica' }, { chord: 'Bb°7', scale: 'Disminuida' }, { chord: 'Am7', scale: 'Dórica' }, { chord: 'Ab7', scale: 'Lidia b7' }] },
        { caption: 'Progresión Ej. c · Track 47', bars: [{ chord: 'Dm7', scale: 'Dórica' }, { chord: 'G7', scale: 'Mixolidia' }, { chord: 'C°7', scale: 'Disminuida' }, { chord: 'CΔ', scale: 'Jónica' }] },
        { caption: 'Progresión Ej. d · Track 48', bars: [{ chord: 'Am7', scale: 'Dórica' }, { chord: 'D7', scale: 'Mixolidia' }, { chord: 'G°7', scale: 'Disminuida' }, { chord: 'GΔ', scale: 'Jónica' }] }
      ],
      18: [
        { caption: 'Aplicación Ej. a · Track 5', bars: [{ chord: 'C7' }, { repeat: true }, { chord: 'Eb7' }, { repeat: true }, { chord: 'D7' }, { repeat: true }, { chord: 'Db7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6', bars: [{ chord: 'G7' }, { repeat: true }, { chord: 'Bb7' }, { repeat: true }, { chord: 'A7' }, { repeat: true }, { chord: 'Ab7' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 50', bars: [{ chord: 'Am7', scale: 'Dórica' }, { chord: 'D7', scale: 'Dism. Dom.' }, { chord: 'GΔ', scale: 'Jónica' }, { chord: 'E7', scale: 'Alterada' }] },
        { caption: 'Progresión Ej. c · Track 51 (Estático)', bars: [{ chord: 'G7', scale: 'Dism. Dom.' }, { repeat: true }, { repeat: true }, { repeat: true }] },
        { caption: 'Progresión Ej. c2 · Track 51 (3 compases c/u)', bars: [{ chord: 'E7 (3)', scale: 'Dism. Dom.' }, { chord: 'A7 (3)', scale: 'Dism. Dom.' }, { chord: 'D7 (3)', scale: 'Dism. Dom.' }, { chord: 'G7 (3)', scale: 'Dism. Dom.' }] }
      ],
      19: [
        { caption: 'Aplicación Ej. a · Track 5', bars: [{ chord: 'C7' }, { repeat: true }, { chord: 'Eb7' }, { repeat: true }, { chord: 'D7' }, { repeat: true }, { chord: 'Db7' }, { repeat: true }] },
        { caption: 'Aplicación Ej. b · Track 6', bars: [{ chord: 'G7' }, { repeat: true }, { chord: 'Bb7' }, { repeat: true }, { chord: 'A7' }, { repeat: true }, { chord: 'Ab7' }, { repeat: true }] },
        { caption: 'Progresión Ej. b · Track 54', bars: [{ chord: 'GΔ', scale: 'Jónica' }, { chord: 'D7(5+)', scale: 'Tonal' }, { chord: 'GΔ', scale: 'Jónica' }, { chord: 'D7(5+)', scale: 'Tonal' }] },
        { caption: 'Progresión Ej. c · Track 33 (Con Tonal sobre V7)', bars: [{ chord: 'Dø', scale: 'Locria' }, { chord: 'G7', scale: 'Tonal' }, { chord: 'CmΔ', scale: 'M. Melódica' }, { chord: 'Eb7', scale: 'Lidia b7' }] },
        { caption: 'Progresión Ej. d · Track 34 (Con Tonal sobre V7)', bars: [{ chord: 'Aø', scale: 'Locria' }, { chord: 'D7', scale: 'Tonal' }, { chord: 'GmΔ', scale: 'M. Melódica' }, { chord: 'Bb7', scale: 'Lidia b7' }] }
      ]
    };

    const CRESPO_FLAT_ITEMS = [];
    CRESPO_LESSONS.forEach(l => {
      l.items.forEach(it => {
        CRESPO_FLAT_ITEMS.push({ ...it, lessonNum: l.num, lessonTitle: l.title });
      });
    });

const L20_MASTER_ROWS = [
      { sp: 'maj7 (Δ)',    scale: 'Jónica',                            gr: 'T · 9 · 3 · 11 · 5 · 6 · 7' },
      { sp: 'maj7 (Δ)',    scale: 'Lidia',                             gr: 'T · 9 · 3 · #11 · 5 · 6 · 7' },
      { sp: 'maj7 (Δ)',    scale: 'Pentatónica Mayor',                 gr: 'T · 9 · 3 · 5 · 6' },
      { sp: 'maj7 (Δ)',    scale: 'Pentatónica Blues (con 5 agregada)',gr: 'T · b3 · 11 · b5/5 · b7' },
      { sp: 'maj7 (Δ)',    scale: 'Escala de Blues',                   gr: 'T · b3/3 · 11 · b5/5 · b7' },
      { sp: 'Δ(5+)',       scale: 'Lidia Aumentada',                   gr: 'T · 9 · 3 · #11 · #5 · 6 · 7' },
      { sp: '7',           scale: 'Mixolidia',                         gr: 'T · 9 · 3 · 11 · 5 · 13 · b7' },
      { sp: '7',           scale: 'Mixolidia b6',                      gr: 'T · 9 · 3 · 11 · 5 · b13 · b7' },
      { sp: '7',           scale: 'Lidia b7',                          gr: 'T · 9 · 3 · #11 · 5 · 13 · b7' },
      { sp: '7',           scale: 'Alterada',                          gr: 'T · b9/9+ · 3 · #11 · b13 · b7' },
      { sp: '7',           scale: 'Dism. Dominante',                   gr: 'T · b9/9+ · 3 · #11 · 5 · 13 · b7' },
      { sp: '7',           scale: 'Dórica b2',                         gr: 'T · b9/9+ · 11 · 5 · 13 · b7' },
      { sp: '7',           scale: 'Tonal',                             gr: 'T · 9 · 3 · #11 · #5 · b7' },
      { sp: '7',           scale: 'Pentatónica Mayor',                 gr: 'T · 9 · 3 · 5 · 6' },
      { sp: '7',           scale: 'Pentatónica Blues',                 gr: 'T · b3 · 11 · b5/5 · b7' },
      { sp: '7',           scale: 'Escala de Blues',                   gr: 'T · b3/3 · 11 · b5/5 · b7' },
      { sp: 'sus4',        scale: 'Mixolidia',                         gr: 'T · 9 · 3 · 11 · 5 · 13 · b7' },
      { sp: 'sus4',        scale: 'Dórica b2',                         gr: 'T · b9/9+ · 11 · 5 · 13 · b7' },
      { sp: 'm7',          scale: 'Eólica',                            gr: 'T · 9 · b3 · 11 · 5 · b6 · b7' },
      { sp: 'm7',          scale: 'Dórica',                            gr: 'T · 9 · b3 · 11 · 5 · 6 · b7' },
      { sp: 'm7',          scale: 'Frigia',                            gr: 'T · b9 · b3 · 11 · 5 · b6 · b7' },
      { sp: 'm7',          scale: 'Pentatónica Menor',                 gr: 'T · b3 · 11 · 5 · b7' },
      { sp: 'm/maj7 (mΔ)', scale: 'Armónica',                          gr: 'T · 9 · b3 · 11 · 5 · b6 · 7' },
      { sp: 'm/maj7 (mΔ)', scale: 'Melódica o de Jazz',                gr: 'T · 9 · b3 · 11 · 5 · 6 · 7' },
      { sp: 'm7(b5) / ø',  scale: 'Locria',                            gr: 'T · b9 · b3 · 11 · b5 · b13 · b7' },
      { sp: 'm7(b5) / ø',  scale: 'Locria #2',                         gr: 'T · 9 · b3 · 11 · b5 · b13 · b7' },
      { sp: '°7',          scale: 'Disminuida',                        gr: 'T · 9 · b3 · 11 · b5 · b13 · bb7/7' }
    ];

    const TRACKS_STATIC = [
      ['01','Δ','CΔ | EbΔ | DΔ | DbΔ'], ['02','Δ','GΔ | BbΔ | AΔ | AbΔ'],
      ['03','m7','Cm7 | Ebm7 | Dm7 | Dbm7'], ['04','m7','Gm7 | Bbm7 | Am7 | Abm7'],
      ['05','7','C7 | Eb7 | D7 | Db7'], ['06','7','G7 | Bb7 | A7 | Ab7'],
      ['07','ø','Cø | Ebø | Dø | Dbø'], ['08','ø','Gø | Bbø | Aø | Abø'],
      ['09','°7','C°7 | Eb°7 | D°7 | Db°7'], ['10','°7','G°7 | Bb°7 | A°7 | Ab°7'],
      ['11','mΔ','CmΔ | EbmΔ | DmΔ | DbmΔ'], ['12','mΔ','GmΔ | BbmΔ | AmΔ | AbmΔ'],
      ['13','Δ(5+)','CΔ(5+) | EbΔ(5+) | DΔ(5+) | DbΔ(5+)'], ['14','Δ(5+)','GΔ(5+) | BbΔ(5+) | AΔ(5+) | AbΔ(5+)'],
      ['15','7sus4','C7sus4 | Eb7sus4 | D7sus4 | Db7sus4'], ['16','7sus4','G7sus4 | Bb7sus4 | A7sus4 | Ab7sus4'],
      ['17','7sus4(b9)','C7sus4(b9) | Eb7sus4(b9) | D7sus4(b9) | Db7sus4(b9)'], ['18','7sus4(b9)','G7sus4(b9) | Bb7sus4(b9) | A7sus4(b9) | Ab7sus4(b9)'],
      ['19','Mayor','C | Eb | D | Db'], ['20','Mayor','G | Bb | A | Ab'],
      ['21','Menor','Cm | Ebm | Dm | Dbm'], ['22','Menor','Gm | Bbm | Am | Abm'],
      ['23','Aum.','C+ | Eb+ | D+ | Db+'], ['24','Aum.','G+ | Bb+ | A+ | Ab+'],
      ['25','Dism.','C° | Eb° | D° | Db°'], ['26','Dism.','G° | Bb° | A° | Ab°']
    ];

    const TRACKS_PROG = [
      ['27','Cm7 | Eb7 | Dø | G7'], ['28','Am7 | C7 | Bbø | E7'],
      ['29','CΔ | Eb7 | Dm7 | Db7'], ['30','GΔ | Bb7 | Am7 | Ab7'],
      ['31','CΔ | F7 | CΔ | F7'], ['32','GΔ | C7 | GΔ | C7'],
      ['33','Dø | G7 | CmΔ | Eb7'], ['34','Aø | D7 | GmΔ | Bb7'],
      ['35','CΔ | A7 | Dm7 | Db7'], ['36','CΔ | B7 | E7 | FΔ'],
      ['37','Dm7 | G7sus4(b9) | CΔ | A7'], ['38','Am7 | D7sus4(b9) | GΔ | E7'],
      ['39','Dm7 | G7 | CΔ(5+) | CΔ'], ['40','Am7 | D7 | GΔ(5+) | GΔ'],
      ['41','Dm7 | Db7 | CΔ | A7'], ['42','Am7 | Ab7 | GΔ | E7'],
      ['43','Dø | G7 | CΔ | Eb7'], ['44','Aø | D7 | GΔ | Bb7'],
      ['45','CΔ | Eb°7 | Dm7 | Db7'], ['46','GΔ | Bb°7 | Am7 | Ab7'],
      ['47','Dm7 | G7 | C°7 | CΔ'], ['48','Am7 | D7 | G°7 | GΔ'],
      ['49','Dm7 | G7 | CΔ | A7'], ['50','Am7 | D7 | GΔ | E7'],
      ['51','E7 | A7 | D7 | G7'], ['52','C7 | F7 | Bb7 | Eb7'],
      ['53','CΔ | G7(5+) | CΔ | G7(5+)'], ['54','GΔ | D7(5+) | GΔ | D7(5+)'],
      ['55','Blues en F (12 compases)']
    ];

    /* =========================================================================
       7. DATOS COMPLETOS — PARTE II: DON LATARSKI (37 FICHAS, PÁGS. 10–46)
       ========================================================================= */
        const LATARSKI_SCALES = {
      'Ionian':        [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']],
      'Lydian':        [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']],
      'Lydian-aug':    [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[9,'6'],[11,'7']],
      'Dorian':        [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']],
      'Melodic Min.':  [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']],
      'Locrian':       [[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']],
      'Mixolydian':    [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']],
      'Lydian b7':     [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
      'Mixolydian b6': [[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']],
      'Super Locrian': [[0,'1'],[1,'b2'],[3,'b3'],[4,'3'],[6,'b5'],[8,'#5'],[10,'b7']],
      'Dim. h/w':      [[0,'1'],[1,'b2'],[3,'b3'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
      'Dim. w/h':      [[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[9,'6'],[11,'7']],
      'Blues':         [[0,'1'],[3,'b3'],[5,'4'],[6,'#4'],[7,'5'],[10,'b7']],
      'Whole Tone':    [[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[10,'b7']]
    };

    const LATARSKI_CHORDS = [
      // Mayor (8)
      { page:10, family:'Mayor', name:'Major Triad',        sym:'',        scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5']] },
      { page:11, family:'Mayor', name:'Major 6th',          sym:'6',       scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5'],[9,'6']] },
      { page:12, family:'Mayor', name:'Major 7th',          sym:'maj7',    scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5'],[11,'7']] },
      { page:13, family:'Mayor', name:'Major 6/9',          sym:'6/9',     scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5'],[9,'6'],[2,'9']] },
      { page:14, family:'Mayor', name:'Major 7b5 (Maj7#11)',sym:'maj7b5',  scale:'Lydian',        arp:[[0,'1'],[4,'3'],[6,'b5'],[11,'7']] },
      { page:15, family:'Mayor', name:'Major 7#5',          sym:'maj7#5',  scale:'Lydian-aug',    arp:[[0,'1'],[4,'3'],[8,'#5'],[11,'7']] },
      { page:16, family:'Mayor', name:'Major add 9',        sym:'add9',    scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5'],[2,'9']] },
      { page:17, family:'Mayor', name:'Major 9th',          sym:'maj9',    scale:'Ionian',        arp:[[0,'1'],[4,'3'],[7,'5'],[11,'7'],[2,'9']] },
      // Menor (9)
      { page:18, family:'Menor', name:'Minor Triad',        sym:'m',       scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5']] },
      { page:19, family:'Menor', name:'Minor 6th',          sym:'m6',      scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[9,'6']] },
      { page:20, family:'Menor', name:'Minor 6/9',          sym:'m6/9',    scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[9,'6'],[2,'9']] },
      { page:21, family:'Menor', name:'Minor 7th',          sym:'m7',      scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7']] },
      { page:22, family:'Menor', name:'Minor #7 (m/maj7)',  sym:'m(maj7)', scale:'Melodic Min.',  arp:[[0,'1'],[3,'b3'],[7,'5'],[11,'7']] },
      { page:23, family:'Menor', name:'Minor 7b5 (Half-Dim)',sym:'m7b5',   scale:'Locrian',       arp:[[0,'1'],[3,'b3'],[6,'b5'],[10,'b7']] },
      { page:24, family:'Menor', name:'Minor (add 9)',      sym:'m(add9)', scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[2,'9']] },
      { page:25, family:'Menor', name:'Minor 9th',          sym:'m9',      scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9']] },
      { page:26, family:'Menor', name:'Minor 11th',         sym:'m11',     scale:'Dorian',        arp:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[5,'11']] },
      // Dominante (15)
      { page:27, family:'Dominante', name:'Dominant 7th',       sym:'7',       scale:'Mixolydian',    arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7']] },
      { page:28, family:'Dominante', name:'Dominant 7b5 (7#11)',sym:'7#11',    scale:'Super Locrian', arp:[[0,'1'],[4,'3'],[6,'#4'],[10,'b7']] },
      { page:29, family:'Dominante', name:'Dominant 7b9',       sym:'7b9',     scale:'Dim. h/w',      arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9']] },
      { page:30, family:'Dominante', name:'Dominant 7#9',       sym:'7#9',     scale:'Blues',         arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9']] },
      { page:31, family:'Dominante', name:'Dominant 7b5b9',     sym:'7b5b9',   scale:'Super Locrian', arp:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[1,'b9']] },
      { page:32, family:'Dominante', name:'Dominant 7#5#9',     sym:'7#5#9',   scale:'Super Locrian', arp:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[3,'#9']] },
      { page:33, family:'Dominante', name:'Dominant 7#5b9',     sym:'7#5b9',   scale:'Super Locrian', arp:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[1,'b9']] },
      { page:34, family:'Dominante', name:'Dominant 7b5#9',     sym:'7b5#9',   scale:'Super Locrian', arp:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[3,'#9']] },
      { page:35, family:'Dominante', name:'Dominant 9th',       sym:'9',       scale:'Mixolydian',    arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9']] },
      { page:36, family:'Dominante', name:'Dominant 9b5 (9#11)',sym:'9b5',     scale:'Lydian b7',     arp:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[2,'9']] },
      { page:37, family:'Dominante', name:'Dominant 9#5 (Aug9)',sym:'9#5',     scale:'Mixolydian b6', arp:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[2,'9']] },
      { page:38, family:'Dominante', name:'Dominant 13th',      sym:'13',      scale:'Mixolydian', arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']] },
      { page:39, family:'Dominante', name:'Dominant 13b5 (13#11)',sym:'13b5',  scale:'Lydian b7',  arp:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[9,'13']] },
      { page:40, family:'Dominante', name:'Dominant 13b9',      sym:'13b9',    scale:'Dim. h/w',   arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9'],[9,'13']] },
      { page:41, family:'Dominante', name:'Dominant 13#9',      sym:'13#9',    scale:'Dim. h/w',   arp:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9'],[6,'#11'],[9,'13']] },
      // Suspendidos / Si métricos (5)
      { page:42, family:'Suspendidos / Simétricos', name:'Suspended 7th',   sym:'7sus4', scale:'Mixolydian', arp:[[0,'1'],[5,'4'],[7,'5'],[10,'b7']] },
      { page:43, family:'Suspendidos / Simétricos', name:'Suspended 9th',   sym:'9sus4', scale:'Mixolydian', arp:[[0,'1'],[5,'4'],[7,'5'],[10,'b7'],[2,'9']] },
      { page:44, family:'Suspendidos / Simétricos', name:'Augmented Triad', sym:'aug',   scale:'Whole Tone', arp:[[0,'1'],[4,'3'],[8,'#5']] },
      { page:45, family:'Suspendidos / Simétricos', name:'Augmented 7th',   sym:'7#5',   scale:'Whole Tone', arp:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7']] },
     { page:46, family:'Suspendidos / Simétricos', name:'Diminished 7th',  sym:'°7',    scale:'Dim. w/h',   arp:[[0,'1'],[3,'b3'],[6,'b5'],[9,'6']] }
    ];

   function getLatarskiFiveForms(rootPc) {
      // Orden exacto de Don Latarski (E -> D -> C -> A -> G) sin reordenar por traste
      const nStr = STRING_OPEN_MIDI.length;
      let tuningDelta;
      if (currentInstrument === 'bass') {
        const eIdx = nStr >= 5 && STRING_OPEN_MIDI[0] <= 25 ? 1 : 0;
        tuningDelta = ((28 - (STRING_OPEN_MIDI[eIdx] ?? 28)) % 12 + 12) % 12;
      } else {
        tuningDelta = 40 - STRING_OPEN_MIDI[0]; // Referencia 6.ª cuerda (E = 40)
      }
      let r6 = (rootPc - 4 + 12) % 12 + tuningDelta; // Traste tónica en cuerda E (E=0, G=3, C=8)
      if (r6 <= 0) r6 += 12;

      const specs = [
        { formNum: 1, offset: -1, bassString: 0 }, // E-shape
        { formNum: 2, offset:  1, bassString: 2 }, // D-shape
        { formNum: 3, offset:  3, bassString: 1 }, // C-shape
        { formNum: 4, offset:  6, bassString: 1 }, // A-shape
        { formNum: 5, offset:  8, bassString: 0 }  // G-shape
      ];

      return specs.map(sp => {
        let s = r6 + sp.offset;
        while (s < 1) s += 12;
        while (s > 16) s -= 12;
        return { formNum: sp.formNum, win: [s, s + 4], bassString: Math.min(sp.bassString, Math.max(0, nStr - 2)) };
      });
    }
// Plantillas exactas del libro (offsets 0..4 respecto a la ventana [sf, sf+4], null = cuerda muteada X)
   const LATARSKI_EXACT_VOICINGS = {
      // --- TANDA 1 REVISADA (Págs. 10–19) ---
      10: [[1,3,3,2,1,1], [null,null,1,3,4,3], [null,4,3,1,2,1], [null,1,3,3,3,1], [4,3,1,1,1,null]], // Major Triad
      11: [[1,null,0,2,1,null], [null,null,1,3,1,3], [null,4,3,3,2,null], [null,1,3,0,3,null], [4,3,3,1,1,1]], // Major 6th
      12: [[1,null,2,2,1,null], [null,null,1,3,3,3], [null,4,3,1,1,1], [null,1,3,2,3,1], [4,null,1,1,1,3]], // Major 7th
      13: [[1,null,3,2,3,3], [null,null,1,0,1,1], [null,4,3,3,4,4], [null,1,5,5,3,1], [4,3,3,3,4,4]], // Major 6/9
      14: [[1,null,2,2,0,0], [null,null,1,2,3,3], [null,4,3,0,1,null], [null,1,2,2,3,null], [4,3,0,0,null,null]], // Major 7b5
      15: [[1,null,2,2,2,null], [null,null,1,4,3,3], [null,4,3,2,1,1], [null,1,null,2,3,2], [4,3,2,null,1,null]], // Major 7#5
      16: [[1,3,5,2,1,1], [null,null,1,3,4,1], [null,4,1,1,2,1], [null,1,3,5,3,1], [4,3,1,3,1,null]], // Major add 9
      17: [[1,0,2,0,1,0], [null,null,1,0,3,1], [null,4,1,1,1,1], [null,1,3,2,1,1], [4,null,5,3,1,null]], // Major 9th
      18: [[1,3,3,1,1,1], [null,null,1,3,4,2], [null,4,2,1,2,null], [null,1,3,3,2,1], [4,2,1,1,4,null]], // Minor Triad
      19: [[1,3,3,1,3,1], [null,null,1,3,1,2], [null,4,2,3,2,4], [null,1,null,3,2,3], [4,null,3,4,4,4]], // Minor 6th

     // --- TANDA 2 REVISADA (Págs. 20–35) ---
      20: [[1,null,3,1,3,3], [null,null,1,3,1,1], [null,4,2,3,4,null], [null,1,3,3,1,3], [4,1,1,4,4,1]], // Minor 6/9
      21: [[1,3,1,1,4,1], [null,null,1,3,2,2], [null,4,2,4,5,null], [null,1,3,1,2,1], [4,null,4,4,4,4]], // Minor 7th
      22: [[1,3,2,1,1,4], [null,null,1,3,3,2], [null,4,2,1,1,null], [null,1,3,2,2,1], [4,null,null,4,4,3]], // Minor #7th
      23: [[1,2,1,1,4,1], [null,null,1,2,2,2], [null,4,2,4,2,3], [null,1,2,1,2,null], [4,null,4,4,3,null]], // Minor 7b5
      24: [[1,3,3,1,1,3], [null,null,1,3,4,1], [null,4,2,1,4,null], [null,1,3,5,2,1], [4,2,1,3,null,null]], // Minor add 9
      25: [[1,3,1,1,1,3], [null,null,1,3,2,1], [null,4,2,4,4,null], [null,1,3,1,1,4], [4,null,4,3,0,null]], // Minor 9th
      26: [[1,1,1,1,1,1], [null,null,1,1,2,2], [null,4,null,4,5,2], [null,1,1,1,2,1], [4,2,4,4,2,2]], // Minor 11th
      27: [[1,3,1,2,1,1], [null,null,1,3,2,3], [null,4,3,4,2,null], [null,1,3,1,3,1], [4,3,4,1,1,null]], // Dominant 7th
      28: [[1,2,1,2,4,null], [null,null,1,2,2,3], [null,4,3,0,0,null], [null,1,2,1,3,null], [4,null,4,5,3,null]], // Dominant 7#11
      29: [[1,null,1,2,1,2], [null,null,1,0,2,0], [null,4,3,4,3,null], [null,1,null,4,3,4], [4,null,4,2,1,null]], // Dominant 7b9
      30: [[1,3,1,2,4,4], [null,null,1,0,2,2], [null,4,3,4,0,0], [null,1,0,1,2,null], [4,3,4,4,4,null]], // Dominant 7#9
      31: [[1,null,4,4,4,null], [null,null,1,2,2,0], [null,4,3,4,3,3], [null,1,null,4,3,4], [4,null,4,5,3,5]], // Dominant 7b5b9
      32: [[1,null,1,2,2,4], [null,null,5,4,2,2], [null,4,3,2,0,0], [null,1,0,1,2,2], [4,3,4,4,5,null]], // Dominant 7#5#9
      33: [[1,null,1,2,2,2], [null,null,1,4,5,3], [null,4,3,4,3,5], [null,1,4,4,3,null], [4,3,2,2,5,2]], // Dominant 7#5b9
      34: [[1,2,1,4,4,4], [null,null,1,2,2,2], [null,4,3,4,5,3], [null,1,2,1,2,null], [4,3,4,4,3,null]], // Dominant 7b5#9
      35: [[1,3,1,2,1,3], [null,null,1,0,2,1], [null,4,null,4,4,1], [null,1,0,1,1,1], [4,null,4,3,1,null]], // Dominant 9th

    // --- TANDA 3 REVISADA (Págs. 36–46) ---
      36: [[1,2,1,2,null,3], [null,null,1,2,2,1], [null,4,3,4,4,3], [null,1,2,1,1,null], [4,3,4,3,3,null]], // Dominant 9b5
      37: [[1,null,1,2,2,3], [null,null,1,4,2,1], [null,4,3,4,4,5], [null,1,4,1,1,null], [4,null,2,3,5,2]], // Dominant 9#5
      38: [[1,3,1,2,3,1], [null,4,1,1,1,3], [null,4,3,3,0,null], [null,1,0,1,1,3], [4,null,4,3,1,1]], // Dominant 13th
      39: [[1,2,1,2,3,null], [null,4,1,2,1,3], [null,4,null,3,0,3], [null,1,2,1,3,3], [4,null,4,1,3,1]], // Dominant 13b5
      40: [[1,null,1,2,3,2], [null,4,2,3,1,null], [null,4,3,3,3,null], [null,1,0,1,0,3], [4,null,4,2,1,1]], // Dominant 13b9
      41: [[1,null,1,2,3,4], [null,4,4,3,1,null], [null,4,3,3,0,0], [null,1,2,1,2,3], [4,null,4,4,1,1]], // Dominant 13#9
      42: [[1,3,1,3,1,1], [null,null,1,3,2,4], [null,4,4,4,2,null], [null,1,3,1,4,1], [4,null,4,1,2,null]], // Suspended 7th
      43: [[1,3,1,3,1,3], [null,null,1,3,2,1], [null,4,null,4,4,2], [null,1,1,1,1,1], [4,null,4,3,2,2]], // Suspended 9th
      44: [[1,null,3,2,2,null], [null,null,1,4,4,3], [null,4,3,2,2,null], [null,1,null,3,3,2], [4,3,2,1,1,null]], // Augmented Triad
      45: [[1,null,1,2,2,null], [null,null,1,4,2,3], [null,4,3,2,0,null], [null,1,4,1,3,null], [4,3,2,1,1,null]], // Augmented 7th
      46: [[1,2,3,1,3,null], [null,null,1,2,1,2], [null,4,5,3,5,null], [null,1,2,null,2,3], [4,null,3,4,3,null]]  // Diminished 7th
    };

    const STD_OPEN_MIDI = [40, 45, 50, 55, 59, 64];

    function buildExactLatarskiVoicing(page, formIdx, sf, arpTones, rootPc) {
      if (currentInstrument === 'bass' || STRING_OPEN_MIDI.length !== 6) return null;
      const shapes = LATARSKI_EXACT_VOICINGS[page];
      if (!shapes || !shapes[formIdx]) return null;
      const tpl = shapes[formIdx];
      const byPc = new Map(arpTones.map(t => [t.pc, t]));
      const notesList = [];
      const mutedStrings = [];

      for (let s = 0; s < 6; s++) {
        const off = tpl[s];
        if (off === null || off === undefined) {
          mutedStrings.push(s);
          continue;
        }
        const f = sf + off + (STD_OPEN_MIDI[s] - STRING_OPEN_MIDI[s]);
        const midi = STRING_OPEN_MIDI[s] + f;
        const pc = ((midi % 12) + 12) % 12;
        const info = byPc.get(pc);
        if (!info) continue;
        notesList.push({
          string: s, fret: f, midi, pc,
          deg: info.deg, note: info.note, isRoot: pc === rootPc
        });
      }
      return { notesList, mutedStrings };
    }

    function buildChordVoicing(arpTones, startFret, endFret, rootPc, prefBassString = 0, extraMuted = []) {
      const nStr = STRING_OPEN_MIDI.length;
      const byPc = new Map(arpTones.map(t => [t.pc, t]));
      let bassStr = -1;
      const searchOrder = [Math.min(prefBassString, nStr - 1), 0, 1, 2]
        .filter(s => s >= 0 && s < nStr)
        .filter((v, i, a) => a.indexOf(v) === i);
      for (const s of searchOrder) {
        for (let f = startFret; f <= endFret; f++) {
          const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
          if (pc === rootPc) { bassStr = s; break; }
        }
        if (bassStr >= 0) break;
      }
      if (bassStr < 0) bassStr = 0;

      const notesList = [];
      const mutedSet = new Set();
      for (let s = 0; s < bassStr; s++) mutedSet.add(s);
      extraMuted.forEach(s => { if (s !== bassStr && s >= 0 && s < nStr) mutedSet.add(s); });

      const usedPcs = new Set();

      for (let s = bassStr; s < nStr; s++) {
        if (mutedSet.has(s)) continue;

        const cands = [];
        for (let f = startFret; f <= endFret; f++) {
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          if (byPc.has(pc)) {
            const info = byPc.get(pc);
            cands.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
          }
        }
        if (!cands.length) {
          mutedSet.add(s);
          continue;
        }

        let pick = null;
        if (s === bassStr) {
          pick = cands.find(c => c.isRoot) || cands[0];
        } else if (s === bassStr + 1) {
          // En la cuerda inmediata al bajo (ej. 5.ª en forma E), preferir 5.ª antes que 3.ª para mantener el voicing de cejilla del libro
          pick = cands.find(c => !usedPcs.has(c.pc) && (c.deg === '5' || c.deg === 'b5' || c.deg === '#5'))
            || cands.find(c => !usedPcs.has(c.pc))
            || cands[0];
        } else {
          pick = cands.find(c => !usedPcs.has(c.pc)) || cands[0];
        }
        notesList.push(pick);
        usedPcs.add(pick.pc);
      }

      const mutedStrings = Array.from(mutedSet).sort((a, b) => a - b);
      return { notesList, mutedStrings };
    }

    /* =========================================================================
       8. RENDERIZADO PARTE I (NÉSTOR CRESPO) Y PARTE II (DON LATARSKI)
       ========================================================================= */
    function renderExtraTable(type, keyObj = LATARSKI_KEYS[0]) {
      const kPc = keyObj ? keyObj.pc : 0;
      const pFlats = keyObj ? keyObj.preferFlats : true;
      const kName = keyObj ? keyObj.name : 'Do (C)';

      if (type === 'modes') {
        const baseRows = [
          ['Jónica','I','Cmaj7','C Mayor','1 3 5 7','9 11 6','11J (F)'],
          ['Dórica','II','Cm7','Bb Mayor','1 b3 5 b7','9 11 6','6M (A)'],
          ['Frigia','III','Cm7','Ab Mayor','1 b3 5 b7','b9 11 b6','b9 (Db)'],
          ['Lidia','IV','Cmaj7','G Mayor','1 3 5 7','9 #11 6','#11 (F#)'],
          ['Mixolidia','V','C7','F Mayor','1 3 5 b7','9 11 13','b7 (Bb)'],
          ['Eólica','VI','Cm7','Eb Mayor','1 b3 5 b7','9 11 b6','b6 (Ab)'],
          ['Locria','VII','Cø','Db Mayor','1 b3 b5 b7','b9 11 b13','b5 (Gb)']
        ];
        const rows = kPc === 0 ? baseRows : baseRows.map(r => [
          r[0],
          r[1],
          transposeChordText(r[2], kPc, pFlats),
          transposeChordText(r[3], kPc, pFlats),
          r[4],
          r[5],
          transposeChordText(r[6], kPc, pFlats)
        ]);
        return `
          <div class="mt-6 avoid-break">
            <h4 class="text-sm font-bold uppercase tracking-wider text-amber-800 mb-2">Cuadro Resumen — 7 Modos Griegos (${kName})</h4>
            <div class="overflow-x-auto">
              <table class="w-full text-xs border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100 text-slate-800">
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Escala</th>
                    <th class="border border-slate-200 px-2 py-2">Grado</th>
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Acorde</th>
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Relativo Mayor</th>
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Notas Acorde</th>
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Tensiones</th>
                    <th class="border border-slate-200 px-2.5 py-2 text-left">Nota Caract.</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(r => `<tr>${r.map((c,i) => `<td class="border border-slate-200 px-2.5 py-1.5 ${i===0?'font-bold':''}">${c}</td>`).join('')}</tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }
      if (type === 'symmetric') {
        const baseRows = [
          ['Cromática','½ – ½','C C# D D# E F F# G G# A A# B'],
          ['Disminuida','Tono – ½','C D Eb F Gb Ab A B'],
          ['Dominante Disminuida','½ – Tono','C Db D# E F# G A Bb'],
          ['Tonal','Tono – Tono','C D E F# G# A#'],
          ['Tonal Aumentada','2.ª aum. – ½','C D# E G G# B']
        ];
        const rows = kPc === 0 ? baseRows : baseRows.map(r => [
          r[0],
          r[1],
          transposeChordText(r[2], kPc, pFlats)
        ]);
        return `
          <div class="mt-6 avoid-break">
            <h4 class="text-sm font-bold uppercase tracking-wider text-amber-800 mb-2">Cuadro Resumen — Escalas Simétricas (${kName})</h4>
            <div class="overflow-x-auto">
              <table class="w-full text-xs border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100 text-slate-800">
                    <th class="border border-slate-200 px-3 py-2 text-left">Escala</th>
                    <th class="border border-slate-200 px-3 py-2 text-left">Estructura</th>
                    <th class="border border-slate-200 px-3 py-2 text-left">Grados en ${kName}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(r => `<tr><td class="border border-slate-200 px-3 py-1.5 font-bold">${r[0]}</td><td class="border border-slate-200 px-3 py-1.5">${r[1]}</td><td class="border border-slate-200 px-3 py-1.5 font-mono-tab">${r[2]}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }
      return '';
    }

    function renderAllLessons() {
      const root = document.getElementById('crespoLessonsRoot');
      if (!root) return;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCrespoKeyPc) || LATARSKI_KEYS[0];
      const wins = getCrespoWindowsForKey(keyObj.pc);

      const isHarmonica = currentInstrument === 'harmonica';
      const harpKeyObj = getHarmonicaKeyOption(currentHarmonicaKeyPc);
      const harpPos = getHarmonicaPositionInfo(currentHarmonicaKeyPc, keyObj.pc);

      const subEl = document.getElementById('crespoCoverSubtitle');
      if (subEl) {
        const instLbl = currentInstrument === 'piano'
          ? 'Adaptación para Piano'
          : (isHarmonica
            ? `Adaptación para Armónica en ${harpKeyObj.label} (${harpPos.label})`
            : (currentInstrument === 'bass' ? `Adaptación para Bajo (${STRING_OPEN_MIDI.length} Cuerdas)` : 'Edición Completa Adaptada'));
        subEl.innerHTML = `Basado en la obra original de <strong>Néstor Crespo</strong> — ${instLbl} en <strong>${keyObj.name}</strong>`;
      }
      const noteEl = document.getElementById('crespoStudyNote');
      if (noteEl) {
        noteEl.innerHTML = currentInstrument === 'piano'
          ? `<strong>Cómo estudiar este cuaderno en Piano:</strong> Todos los teclados, pentagramas y secuencias están adaptados a la tonalidad de <strong>${keyObj.name}</strong>. Practica cada escala con metrónomo cuidando el pase del pulgar, y domina todas las inversiones de los arpegios y tríadas enlazando por nota común o vecina.`
          : (isHarmonica
            ? `<strong>Cómo estudiar este cuaderno en Armónica (${harpKeyObj.label}):</strong> Todos los diagramas de 10 celdas, pentagramas y ejercicios indican soplar hacia afuera (<strong>↑</strong>), aspirar hacia adentro (<strong>↓</strong>) y bendings (<strong>'</strong>) adaptados a la tonalidad de <strong>${keyObj.name}</strong> (${harpPos.label}).`
            : `<strong>Cómo estudiar este cuaderno:</strong> Todos los diagramas, pentagramas y tablaturas están adaptados a la tonalidad de <strong>${keyObj.name}</strong>. Practica cada ejercicio primero en la <strong>Fórmula 1</strong> con metrónomo (respetando los rangos de BPM indicados) y luego transpórtalo a las cuatro fórmulas restantes, enlazando siempre por nota común o vecina.`);
      }

      let html = '';

      CRESPO_LESSONS.forEach(lesson => {
        const itemsHtml = lesson.items.map(item => {
          const tones = transposeCrespoTones(item.tones, keyObj.pc);
          const chordLabel = transposeCrespoChordLabel(item.chord, keyObj.sym);
          const staffSvg = renderStructureStaffSVG(tones, chordLabel, new Set(item.chordDegs), keyObj.pc);

          let visualsHtml = '';
          let rightBadge = `5 Fórmulas en ${keyObj.name}`;

          if (isHarmonica) {
            rightBadge = `Armónica en ${harpKeyObj.sym} · ${harpPos.label} (${keyObj.name})`;
            visualsHtml = `
              <div class="piano-wrap mb-2 avoid-break">${renderHarmonicaDiagramSVG({
                harmonicaKeyPc: currentHarmonicaKeyPc,
                tones,
                rootPc: keyObj.pc,
                dark: oledMode,
                highlightIntervals,
              })}</div>
              <p class="text-xs text-slate-600 text-center italic">↑ Soplar (hacia afuera) · ↓ Aspirar (hacia adentro) · ' / '' / ''' = Bending · ° = Overblow</p>
            `;
          } else if (currentInstrument === 'piano') {
            const startM = 48; // C3
            const endM = startM + pianoOctaves * 12;
            const activeScaleNotes = getPianoScaleNotesInRange(tones, keyObj.pc, startM, endM);
            rightBadge = `Teclado (${pianoOctaves} Octavas) en ${keyObj.name}`;

            if (item.kind === 'arpeggio' || item.kind === 'triad') {
              const invNames = ['Fundamental', '1.ª Inversión', '2.ª Inversión', '3.ª Inversión'];
              const invCount = Math.min(tones.length, 4);
              const invCards = [];
              for (let iv = 0; iv < invCount; iv++) {
                const invNotes = buildPianoInversionNotes(tones, keyObj.pc, iv, 48, 'closed');
                const minM = Math.min(...invNotes.map(x => x.midi));
                const maxM = Math.max(...invNotes.map(x => x.midi));
                const sM = Math.max(36, Math.floor(minM / 12) * 12);
                const eM = Math.max(sM + 24, Math.ceil((maxM + 1) / 12) * 12);
                invCards.push(`
                  <div class="diagram-box">
                    <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">${invNames[iv]} (${invNotes.map(x => `${x.deg}·${x.note}`).join(' – ')})</div>
                    <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: sM, endMidi: eM, activeNotes: invNotes })}</div>
                  </div>
                `);
              }
              visualsHtml = `
                <div class="piano-wrap mb-4 avoid-break">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: activeScaleNotes })}</div>
                <div class="piano-inversions-grid">${invCards.join('')}</div>
              `;
            } else {
              visualsHtml = `
                <div class="piano-wrap mb-2 avoid-break">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: activeScaleNotes })}</div>
                <p class="text-xs text-slate-600 text-center italic">${getPianoScaleFingeringHint(tones.length)}</p>
              `;
            }
          } else {
            const formulasHtml = wins.map((w, idx) => `
              <div class="diagram-box">
                <div class="text-sm font-bold text-slate-900">Fórmula ${idx + 1} <span class="font-normal text-slate-500">(Tr. ${w[0]}–${w[1]} · ${toRoman(w[0])})</span></div>
                ${renderFretboardSVG(tones, w[0], w[1], keyObj.pc)}
              </div>
            `).join('');
            visualsHtml = `<div class="formulas-grid">${formulasHtml}</div>`;
          }

          const isScaleItem = item.kind !== 'arpeggio' && item.kind !== 'triad';
          const itemAudioBtns = isScaleItem
            ? buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala' })
            : `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`;
          const theoryStrip = buildFormulaTheoryStripHTML(tones, {
            isScale: isScaleItem,
            keyName: keyObj.sym,
            label: isScaleItem ? 'Escala' : (item.kind === 'triad' ? 'Tríada' : 'Arpegio'),
            extraRightHtml: itemAudioBtns
          });

          return `
            <div class="mb-7 last:mb-0">
              <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2 mb-3">
                <h4 class="text-xl font-bold text-slate-900">${item.name} <span class="text-amber-700 font-mono-tab text-base ml-1">${chordLabel}</span></h4>
                <span class="text-xs font-semibold text-slate-500">${rightBadge}</span>
              </div>
              ${theoryStrip}
              <div class="staff-container mb-3 avoid-break">${staffSvg}</div>
              ${visualsHtml}
            </div>
          `;
        }).join('');

        // Ejercicios basados en el primer elemento (o la escala en L17 que combina arpegio + escala)
        const exItem = (lesson.num === 17 && lesson.items[1]) ? lesson.items[1] : lesson.items[0];
        const exSuite = buildExerciseSuite(exItem, keyObj.pc, lesson);
                const exHtml = exSuite.map((ex, exIdx) => {
          const bpmMatch = ex.title.match(/(\d+)\s*a\s*(\d+)/);
          const defaultBpm = bpmMatch ? Number(bpmMatch[1]) : (ex.triplet ? 90 : 120);
          const syncKey = `crespo-l${lesson.num}-ex${exIdx}`;
          const pianoBoard = currentInstrument === 'piano'
            ? renderPianoExerciseKeyboard(ex.events)
            : (isHarmonica ? renderHarmonicaExerciseBoard(ex.events, keyObj.pc) : '');

          return `
            <div class="mb-4 last:mb-0 avoid-break" data-sync-scope="${syncKey}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div class="text-sm font-bold text-slate-900">${ex.title}</div>
                ${buildSongsterrTabBarHTML(syncKey, defaultBpm)}
              </div>
              <p class="text-xs text-slate-600 mb-2">${ex.desc}</p>
              ${pianoBoard}
              <div class="staff-container mb-1.5">${renderExerciseStaffSVG(ex.events, { triplet: ex.triplet })}</div>
              ${isHarmonica
                ? `<div class="piano-guide-block"><strong class="text-amber-800">Tablatura en Armónica (${harpKeyObj.label} · ↑ Soplar / ↓ Aspirar):</strong>\n${formatHarmonicaGuideHTML(ex.events, currentHarmonicaKeyPc)}</div>`
                : (currentInstrument === 'piano'
                  ? `<div class="piano-guide-block"><strong class="text-amber-800">Secuencia en Piano (Grado·Nota):</strong>\n${formatPianoGuide(ex.events)}</div>`
                  : `<div class="tab-svg-wrap">${renderTabSVG(ex.events, { triplet: ex.triplet })}</div>`)}
            </div>
          `;
        }).join('');


        const appBarsTransposed = transposeBarsForKey(lesson.appBars, keyObj);
        const appProgMidis = (appBarsTransposed || []).map(b => parseChordSymToMidis(b.chord)).filter(arr => arr.length > 0);
        const appStaff = renderRhythmStaffSVG(
          appBarsTransposed,
          `Aplicación / Progresión (${keyObj.name}) · ${lesson.appTracks} · Blancas, Negras y Corcheas (♩ = 120 a 160)`
        );

        html += `
          <section id="sec-lesson-${lesson.num}" class="lesson-card" data-part="1">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Lección ${lesson.num} de 20</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${lesson.title}</h3>
              <p class="text-sm italic text-slate-600 mt-1">${lesson.quote}</p>
            </div>

            ${itemsHtml}
            ${lesson.extraTable ? renderExtraTable(lesson.extraTable, keyObj) : ''}

            <div class="mt-7 pt-5 border-t border-slate-200">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 class="text-lg font-extrabold text-slate-900">Ejercicio ${lesson.num} — Técnica (${isHarmonica ? `Pentagrama + Celdas Armónica ${harpKeyObj.sym}` : (currentInstrument === 'piano' ? 'Pentagrama + Guía Pianística' : 'Pentagrama + TAB en Fórmula 1')})</h4>
                <div class="flex flex-wrap items-center gap-1.5">
                  ${isHarmonica
                    ? `<span class="text-xs font-semibold font-mono-tab text-slate-700 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-full">Armónica ${harpKeyObj.label} · ${harpPos.label}</span>`
                    : (currentInstrument !== 'piano' ? `<span class="text-xs font-semibold font-mono-tab text-slate-700 bg-slate-100 border border-slate-300 px-2.5 py-0.5 rounded-full">${getActiveTuningObj().name}: ${STRING_NAMES.join(' ')}</span>` : '')}
                  <span class="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">Tonalidad: ${keyObj.name}</span>
                </div>
              </div>
              ${exHtml}

              <div class="mt-5 pt-4 border-t border-slate-200 avoid-break">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div class="text-sm font-bold text-slate-900">Aplicación y Enlaces por Nota Común / Vecina</div>
                  ${appProgMidis.length ? buildAudioBtnHTML({ midis: appProgMidis, mode: 'progression', label: 'Escuchar Progresión', compact: true }) : ''}
                </div>
                <div class="staff-container">${appStaff}</div>
                ${[...(lesson.extraAppRows || []), ...(CRESPO_EXTRA_APP_ROWS[lesson.num] || [])].map(row => {
                  const rowBars = transposeBarsForKey(row.bars, keyObj);
                  const rowMidis = (rowBars || []).map(b => parseChordSymToMidis(b.chord)).filter(arr => arr.length > 0);
                  return `
                    <div class="mt-2">
                      ${rowMidis.length ? `<div class="no-print flex justify-end mb-1">${buildAudioBtnHTML({ midis: rowMidis, mode: 'progression', label: 'Escuchar Enlace', compact: true })}</div>` : ''}
                      <div class="staff-container">${renderRhythmStaffSVG(rowBars, row.caption || '')}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </section>
        `;
      });

      // Lección 20: Cuadro Maestro + Autoevaluación
      html += `
        <section id="sec-lesson-20" class="lesson-card" data-part="1">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Lección 20 de 20</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Cuadro Maestro: Estructura de Escalas y Autoevaluación</h3>
              <p class="text-sm italic text-slate-600 mt-1">«Yo no imparto enseñanza al que no se esfuerza sinceramente en aprender.» — Confucio</p>
            </div>
            <button id="toggleAnswersBtn" type="button" class="no-print px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-600 text-white transition">
              ${showL20Answers ? 'Ocultar Respuestas (Modo Autoevaluación)' : 'Mostrar Respuestas (Modo Referencia)'}
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-sm border-collapse border border-slate-200">
              <thead>
                <tr class="bg-slate-100 text-slate-800">
                  <th class="border border-slate-200 px-3 py-2 text-left">Especie</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Escala</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Grados (Estructura)</th>
                </tr>
              </thead>
              <tbody>
                ${L20_MASTER_ROWS.map(r => `
                  <tr>
                    <td class="border border-slate-200 px-3 py-1.5 font-mono-tab font-bold text-amber-800">${r.sp}</td>
                    <td class="border border-slate-200 px-3 py-1.5 font-semibold">${r.scale}</td>
                    <td class="border border-slate-200 px-3 py-1.5 font-mono-tab text-xs">${showL20Answers ? r.gr : '<span class="text-slate-400 italic">____________________________________</span>'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;

      // Apéndice: 55 Tracks de Audio
      html += `
        <section id="sec-appendix" class="lesson-card" data-part="1">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-5">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Apéndice · Pistas de Acompañamiento</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Listado Completo de los 55 Tracks de Audio</h3>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 class="text-sm font-bold uppercase tracking-wider text-amber-800 mb-2">Acordes de Séptima (01–18) y Tríadas (19–26)</h4>
              <table class="w-full text-xs border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100">
                    <th class="border border-slate-200 px-2 py-1.5">Pista</th>
                    <th class="border border-slate-200 px-2 py-1.5 text-left">Especie</th>
                    <th class="border border-slate-200 px-2 py-1.5 text-left">Acordes</th>
                  </tr>
                </thead>
                <tbody>
                  ${TRACKS_STATIC.map(t => `<tr><td class="border border-slate-200 px-2 py-1 text-center font-bold">${t[0]}</td><td class="border border-slate-200 px-2 py-1 font-mono-tab">${t[1]}</td><td class="border border-slate-200 px-2 py-1 font-mono-tab">${t[2]}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
            <div>
              <h4 class="text-sm font-bold uppercase tracking-wider text-amber-800 mb-2">Progresiones Armónicas (27–55)</h4>
              <table class="w-full text-xs border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100">
                    <th class="border border-slate-200 px-2 py-1.5">Pista</th>
                    <th class="border border-slate-200 px-2 py-1.5 text-left">Progresión</th>
                  </tr>
                </thead>
                <tbody>
                  ${TRACKS_PROG.map(t => `<tr><td class="border border-slate-200 px-2 py-1 text-center font-bold">${t[0]}</td><td class="border border-slate-200 px-2 py-1 font-mono-tab">${t[1]}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;

      root.innerHTML = html;
      applyViewModeVisibility();
    }

    function renderLatarskiBook() {
      const idxGrid = document.getElementById('latarskiIndexGrid');
      const root = document.getElementById('latarskiChordsRoot');
      if (!idxGrid || !root) return;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentLatarskiKeyPc) || LATARSKI_KEYS[0];
      const families = ['Mayor', 'Menor', 'Dominante', 'Suspendidos / Simétricos'];

      idxGrid.innerHTML = families.map(fam => {
        const items = LATARSKI_CHORDS.filter(c => c.family === fam);
        return `
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2.5">${fam} (${items.length})</h3>
            <div class="flex flex-wrap gap-1.5">
              ${items.map(c => `
                <button type="button" data-jump-id="sec-latarski-${c.page}" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-amber-600 text-xs transition">
                  <strong class="font-mono-tab text-slate-900">${keyObj.sym}${c.sym}</strong> <span class="text-slate-500">· p.${c.page}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      const forms = getLatarskiFiveForms(keyObj.pc);

      root.innerHTML = LATARSKI_CHORDS.map(c => {
        const arpTones = buildTransposedTones(c.arp, keyObj.pc, keyObj.preferFlats);
        const scalePairs = LATARSKI_SCALES[c.scale] || LATARSKI_SCALES['Ionian'];
        const scaleTones = buildTransposedTones(scalePairs, keyObj.pc, keyObj.preferFlats);
        const fullSym = `${keyObj.sym}${c.sym}`;
        const staffSvg = renderStructureStaffSVG(scaleTones, `${fullSym} · ${c.scale}`, new Set(arpTones.map(t => t.deg)), keyObj.pc);

        let rowsHtml = '';

        if (currentInstrument === 'harmonica') {
          rowsHtml = `
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 avoid-break">
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">1. Arpegio / Acorde (${fullSym})</div>
                <div class="piano-wrap">${renderHarmonicaDiagramSVG({
                  harmonicaKeyPc: currentHarmonicaKeyPc,
                  tones: arpTones,
                  rootPc: keyObj.pc,
                  dark: oledMode,
                  highlightIntervals,
                })}</div>
              </div>
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">2. Escala / Modo (${c.scale})</div>
                <div class="piano-wrap">${renderHarmonicaDiagramSVG({
                  harmonicaKeyPc: currentHarmonicaKeyPc,
                  tones: scaleTones,
                  rootPc: keyObj.pc,
                  dark: oledMode,
                  highlightIntervals,
                })}</div>
              </div>
            </div>
          `;
        } else if (currentInstrument === 'piano') {
          const startM = 48;
          const endM = startM + pianoOctaves * 12;
          const invConfigs = [
            { label: 'Fundamental', inv: 0, style: 'closed' },
            { label: '1.ª Inversión', inv: 1, style: 'closed' },
            { label: '2.ª Inversión', inv: 2, style: 'closed' },
            { label: arpTones.length >= 4 ? '3.ª Inversión / Drop-2' : 'Voicing Abierto (Spread)', inv: arpTones.length >= 4 ? 3 : 0, style: arpTones.length >= 4 ? 'drop2' : 'spread' }
          ];
          const arpKeyboardNotes = getPianoScaleNotesInRange(arpTones, keyObj.pc, startM, endM);
          const scaleKeyboardNotes = getPianoScaleNotesInRange(scaleTones, keyObj.pc, startM, endM);

          rowsHtml = invConfigs.map((cfg, idx) => {
            const chordNotes = buildPianoInversionNotes(arpTones, keyObj.pc, cfg.inv, 48, cfg.style);
            return `
              <div class="py-4 border-b border-dashed border-slate-300 last:border-b-0 avoid-break space-y-3">
                <div class="text-sm font-extrabold text-amber-800">Disposición ${idx + 1}: ${cfg.label}</div>
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div class="diagram-box">
                    <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">1. Voicing de Acorde (${fullSym})</div>
                    <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: chordNotes })}</div>
                  </div>
                  <div class="diagram-box">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">2. Arpegio</div>
                    <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: arpKeyboardNotes })}</div>
                  </div>
                  <div class="diagram-box">
                    <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">3. Escala / Modo (${c.scale})</div>
                    <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes: scaleKeyboardNotes })}</div>
                  </div>
                </div>
              </div>
            `;
          }).join('');
        } else {
          rowsHtml = forms.map(fm => {
            const [sf, ef] = fm.win;
            const exactBuilt = buildExactLatarskiVoicing(c.page, fm.formNum - 1, sf, arpTones, keyObj.pc);
            const { notesList: chordNotes, mutedStrings } = exactBuilt || buildChordVoicing(arpTones, sf, ef, keyObj.pc, fm.bassString);
            const arpNotes = getWindowNotes(arpTones, sf, ef, keyObj.pc);
            const scaleNotes = getWindowNotes(scaleTones, sf, ef, keyObj.pc);

            return `
              <div class="latarski-row">
                <div class="diagram-box">
                  <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">Forma ${fm.formNum} · Acorde (Tr. ${sf}–${ef})</div>
                  ${renderLatarskiDiagramSVG({
                    notesList: chordNotes,
                    startFret: chordNotes.length ? Math.min(sf, ...chordNotes.map(n => n.fret)) : sf,
                    endFret: chordNotes.length ? Math.max(ef, ...chordNotes.map(n => n.fret)) : ef,
                    mutedStrings
                  })}
                </div>
                <div class="diagram-box">
                  <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Forma ${fm.formNum} · Arpegio</div>
                  ${renderLatarskiDiagramSVG({ notesList: arpNotes, startFret: sf, endFret: ef })}
                </div>
                <div class="diagram-box">
                  <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">Forma ${fm.formNum} · Escala (${c.scale})</div>
                  ${renderLatarskiDiagramSVG({ notesList: scaleNotes, startFret: sf, endFret: ef })}
                </div>
              </div>
            `;
          }).join('');
        }

        const latArpStrip = buildFormulaTheoryStripHTML(arpTones, {
          isScale: false,
          keyName: keyObj.sym,
          label: `Acorde / Arpegio (${fullSym})`,
          extraRightHtml: `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(arpTones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(arpTones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`
        });
        const latScaleStrip = buildFormulaTheoryStripHTML(scaleTones, {
          isScale: true,
          keyName: keyObj.sym,
          label: `Escala (${c.scale})`,
          extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(scaleTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
        });

        return `
          <section id="sec-latarski-${c.page}" class="lesson-card" data-part="2">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Don Latarski · Página ${c.page} · ${c.family}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${c.name} <span class="font-mono-tab text-amber-700 text-xl ml-1">${fullSym}</span></h3>
              </div>
              <div class="text-xs font-semibold text-slate-600">Escala / Modo: <strong class="text-slate-900">${c.scale}</strong></div>
            </div>

            ${latArpStrip}
            ${latScaleStrip}
            <div class="staff-container mb-4 avoid-break">${staffSvg}</div>
            <div class="no-print flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="text-xs text-slate-500">Sincroniza el metrónomo con el arpegio/escala de ${fullSym}</span>
              <button type="button" data-load-metro-bpm="96" data-metro-sync-key="latarski-p${c.page}" data-metro-auto="1"
                class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition ${activeSyncState.key === `latarski-p${c.page}` ? 'metro-synced-btn' : ''}">
                ⏱ Cargar 96 BPM
              </button>
            </div>
            <div>${rowsHtml}</div>
          </section>
        `;
      }).join('');

      applyViewModeVisibility();
    }

    /* =========================================================================
       8B. PARTE III: BIBLIOTECA DE ACORDES (FACHORDS & 150 ESSENTIAL CHORDS)
       ========================================================================= */
    const CHORD_LIBRARY_CATALOG = [
      // Mayor (13)
      { id: 'maj',       family: 'Mayor', name: 'Mayor',               sym: '',          formula: '1 · 3 · 5',                    tones: [[0,'1'],[4,'3'],[7,'5']] },
      { id: '6',         family: 'Mayor', name: 'Mayor 6.ª',           sym: '6',         formula: '1 · 3 · 5 · 6',                tones: [[0,'1'],[4,'3'],[7,'5'],[9,'6']] },
      { id: '6/9',       family: 'Mayor', name: 'Mayor 6/9',           sym: '6/9',       formula: '1 · 3 · 5 · 6 · 9',            tones: [[0,'1'],[4,'3'],[7,'5'],[9,'6'],[2,'9']] },
      { id: '6#11',      family: 'Mayor', name: 'Mayor 6 (#11)',       sym: '6(#11)',    formula: '1 · 3 · 5 · 6 · #11',          tones: [[0,'1'],[4,'3'],[7,'5'],[9,'6'],[6,'#11']] },
      { id: 'add9',      family: 'Mayor', name: 'Mayor add9',          sym: 'add9',      formula: '1 · 3 · 5 · 9',                tones: [[0,'1'],[4,'3'],[7,'5'],[2,'9']] },
      { id: 'maj7',      family: 'Mayor', name: 'Mayor 7.ª (Maj7)',    sym: 'maj7',      formula: '1 · 3 · 5 · 7',                tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7']] },
      { id: 'maj9',      family: 'Mayor', name: 'Mayor 9.ª (Maj9)',    sym: 'maj9',      formula: '1 · 3 · 5 · 7 · 9',            tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7'],[2,'9']] },
      { id: 'maj11',     family: 'Mayor', name: 'Mayor 11.ª (Maj11)',  sym: 'maj11',     formula: '1 · 3 · 5 · 7 · 11',           tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7'],[5,'11']] },
      { id: 'maj13',     family: 'Mayor', name: 'Mayor 13.ª (Maj13)',  sym: 'maj13',     formula: '1 · 3 · 5 · 7 · 13',           tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7'],[9,'13']] },
      { id: 'maj13add9', family: 'Mayor', name: 'Maj13add9',           sym: 'maj13add9', formula: '1 · 3 · 5 · 7 · 9 · 13',       tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7'],[2,'9'],[9,'13']] },
      { id: 'maj7#11',   family: 'Mayor', name: 'Maj7#11',             sym: 'maj7#11',   formula: '1 · 3 · 7 · #11',              tones: [[0,'1'],[4,'3'],[11,'7'],[6,'#11']] },
      { id: 'maj9#11',   family: 'Mayor', name: 'Maj9#11',             sym: 'maj9#11',   formula: '1 · 3 · 7 · 9 · #11',          tones: [[0,'1'],[4,'3'],[11,'7'],[2,'9'],[6,'#11']] },
      { id: 'maj13#11',  family: 'Mayor', name: 'Maj13#11',            sym: 'maj13#11',  formula: '1 · 3 · 7 · #11 · 13',         tones: [[0,'1'],[4,'3'],[11,'7'],[6,'#11'],[9,'13']] },

      // Menor (14)
      { id: 'min',       family: 'Menor', name: 'Menor',               sym: 'm',           formula: '1 · b3 · 5',                   tones: [[0,'1'],[3,'b3'],[7,'5']] },
      { id: 'm6',        family: 'Menor', name: 'Menor 6.ª',           sym: 'm6',          formula: '1 · b3 · 5 · 6',               tones: [[0,'1'],[3,'b3'],[7,'5'],[9,'6']] },
      { id: 'm6/9',      family: 'Menor', name: 'Menor 6/9',           sym: 'm6/9',        formula: '1 · b3 · 5 · 6 · 9',           tones: [[0,'1'],[3,'b3'],[7,'5'],[9,'6'],[2,'9']] },
      { id: 'madd9',     family: 'Menor', name: 'Menor add9',          sym: 'm(add9)',     formula: '1 · b3 · 5 · 9',               tones: [[0,'1'],[3,'b3'],[7,'5'],[2,'9']] },
      { id: 'madd9/11',  family: 'Menor', name: 'Menor add9/11',       sym: 'm(add9/11)',  formula: '1 · b3 · 5 · 9 · 11',          tones: [[0,'1'],[3,'b3'],[7,'5'],[2,'9'],[5,'11']] },
      { id: 'm7',        family: 'Menor', name: 'Menor 7.ª (m7)',      sym: 'm7',          formula: '1 · b3 · 5 · b7',              tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7']] },
      { id: 'm7#5',      family: 'Menor', name: 'Menor 7#5',           sym: 'm7#5',        formula: '1 · b3 · #5 · b7',             tones: [[0,'1'],[3,'b3'],[8,'#5'],[10,'b7']] },
      { id: 'm9',        family: 'Menor', name: 'Menor 9.ª (m9)',      sym: 'm9',          formula: '1 · b3 · 5 · b7 · 9',          tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9']] },
      { id: 'm9add11',   family: 'Menor', name: 'Menor 9add11',        sym: 'm9add11',     formula: '1 · b3 · 5 · b7 · 9 · 11',     tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11']] },
      { id: 'm11',       family: 'Menor', name: 'Menor 11.ª (m11)',    sym: 'm11',         formula: '1 · b3 · 5 · b7 · 11',         tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[5,'11']] },
      { id: 'm13',       family: 'Menor', name: 'Menor 13.ª (m13)',    sym: 'm13',         formula: '1 · b3 · 5 · b7 · 13',         tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[9,'13']] },
      { id: 'm13add9',   family: 'Menor', name: 'Menor 13add9',        sym: 'm13add9',     formula: '1 · b3 · 5 · b7 · 9 · 13',     tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9'],[9,'13']] },
      { id: 'mmaj7',     family: 'Menor', name: 'Menor Maj7',          sym: 'm(maj7)',     formula: '1 · b3 · 5 · 7',               tones: [[0,'1'],[3,'b3'],[7,'5'],[11,'7']] },
      { id: 'mmaj9',     family: 'Menor', name: 'Menor Maj9',          sym: 'm(maj9)',     formula: '1 · b3 · 5 · 7 · 9',           tones: [[0,'1'],[3,'b3'],[7,'5'],[11,'7'],[2,'9']] },

      // Dominante (21)
      { id: '7',         family: 'Dominante', name: 'Dominante 7.ª',       sym: '7',         formula: '1 · 3 · 5 · b7',               tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7']] },
      { id: '9',         family: 'Dominante', name: 'Dominante 9.ª',       sym: '9',         formula: '1 · 3 · 5 · b7 · 9',           tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9']] },
      { id: '11',        family: 'Dominante', name: 'Dominante 11.ª',      sym: '11',        formula: '1 · 5 · b7 · 11',              tones: [[0,'1'],[7,'5'],[10,'b7'],[5,'11']] },
      { id: '11b5',      family: 'Dominante', name: 'Dominante 11b5',      sym: '11b5',      formula: '1 · 11 · b5 · b7',             tones: [[0,'1'],[5,'11'],[6,'b5'],[10,'b7']] },
      { id: '13',        family: 'Dominante', name: 'Dominante 13.ª',      sym: '13',        formula: '1 · 3 · 5 · b7 · 13',          tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[9,'13']] },
      { id: '13add9',    family: 'Dominante', name: 'Dominante 13add9',    sym: '13add9',    formula: '1 · 3 · 5 · b7 · 9 · 13',      tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[9,'13']] },
      { id: '7b5',       family: 'Dominante', name: 'Dominante 7b5',       sym: '7b5',       formula: '1 · 3 · b5 · b7',              tones: [[0,'1'],[4,'3'],[6,'b5'],[10,'b7']] },
      { id: '9b5',       family: 'Dominante', name: 'Dominante 9b5',       sym: '9b5',       formula: '1 · 3 · b5 · b7 · 9',          tones: [[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[2,'9']] },
      { id: '13b5',      family: 'Dominante', name: 'Dominante 13b5',      sym: '13b5',      formula: '1 · 3 · b5 · b7 · 13',         tones: [[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[9,'13']] },
      { id: '7b9',       family: 'Dominante', name: 'Dominante 7(b9)',     sym: '7(b9)',     formula: '1 · 3 · 5 · b7 · b9',          tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9']] },
      { id: '7#9',       family: 'Dominante', name: 'Dominante 7#9',       sym: '7#9',       formula: '1 · 3 · 5 · b7 · #9',          tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9']] },
      { id: '7b9b5',     family: 'Dominante', name: 'Dominante 7b9b5',     sym: '7b9b5',     formula: '1 · 3 · b5 · b7 · b9',         tones: [[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[1,'b9']] },
      { id: '7#9b5',     family: 'Dominante', name: 'Dominante 7#9b5',     sym: '7#9b5',     formula: '1 · 3 · b5 · b7 · #9',         tones: [[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[3,'#9']] },
      { id: '7b13',      family: 'Dominante', name: 'Dominante 7(b13)',    sym: '7(b13)',    formula: '1 · 3 · 5 · b7 · b13',         tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[8,'b13']] },
      { id: '7#11',      family: 'Dominante', name: 'Dominante 7(#11)',    sym: '7(#11)',    formula: '1 · 3 · 5 · b7 · #11',         tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[6,'#11']] },
      { id: '9#11',      family: 'Dominante', name: 'Dominante 9(#11)',    sym: '9(#11)',    formula: '1 · 3 · 5 · b7 · 9 · #11',     tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[6,'#11']] },
      { id: '13b9',      family: 'Dominante', name: 'Dominante 13(b9)',    sym: '13(b9)',    formula: '1 · 3 · 5 · b7 · b9 · 13',     tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9'],[9,'13']] },
      { id: '13#9',      family: 'Dominante', name: 'Dominante 13(#9)',    sym: '13(#9)',    formula: '1 · 3 · 5 · b7 · #9 · 13',     tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9'],[9,'13']] },
      { id: '13#11',     family: 'Dominante', name: 'Dominante 13(#11)',   sym: '13(#11)',   formula: '1 · 3 · 5 · b7 · 9 · #11 · 13',tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[6,'#11'],[9,'13']] },
      { id: '7#5#9',     family: 'Dominante', name: 'Dominante 7(#5/#9)',  sym: '7#5#9',     formula: '1 · 3 · #5 · b7 · #9',         tones: [[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[3,'#9']] },
      { id: '7#5b9',     family: 'Dominante', name: 'Dominante 7(#5/b9)',  sym: '7#5b9',     formula: '1 · 3 · #5 · b7 · b9',         tones: [[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[1,'b9']] },

      // Disminuido (6)
      { id: 'dim',       family: 'Disminuido', name: 'Disminuido',            sym: 'dim',  formula: '1 · b3 · b5',          tones: [[0,'1'],[3,'b3'],[6,'b5']] },
      { id: 'dim7',      family: 'Disminuido', name: 'Disminuido 7.ª (°7)',   sym: '°7',   formula: '1 · b3 · b5 · bb7',    tones: [[0,'1'],[3,'b3'],[6,'b5'],[9,'bb7']] },
      { id: 'dim9',      family: 'Disminuido', name: 'Disminuido 9.ª',        sym: 'dim9', formula: '1 · b3 · b5 · bb7 · 9',tones: [[0,'1'],[3,'b3'],[6,'b5'],[9,'bb7'],[2,'9']] },
      { id: 'dim11',     family: 'Disminuido', name: 'Disminuido 11.ª',       sym: 'dim11',formula: '1 · b5 · bb7 · 11',    tones: [[0,'1'],[6,'b5'],[9,'bb7'],[5,'11']] },
      { id: 'm7b5',      family: 'Disminuido', name: 'Semidisminuido (m7b5)', sym: 'm7b5', formula: '1 · b3 · b5 · b7',     tones: [[0,'1'],[3,'b3'],[6,'b5'],[10,'b7']] },
      { id: 'm9b5',      family: 'Disminuido', name: 'Menor 9b5',             sym: 'm9b5', formula: '1 · b3 · b5 · b7 · 9', tones: [[0,'1'],[3,'b3'],[6,'b5'],[10,'b7'],[2,'9']] },

      // Aumentado (6)
      { id: 'aug',       family: 'Aumentado', name: 'Aumentado',            sym: 'aug',    formula: '1 · 3 · #5',                    tones: [[0,'1'],[4,'3'],[8,'#5']] },
      { id: '7#5',       family: 'Aumentado', name: 'Dominante 7#5',        sym: '7#5',    formula: '1 · 3 · #5 · b7',               tones: [[0,'1'],[4,'3'],[8,'#5'],[10,'b7']] },
      { id: '9#5',       family: 'Aumentado', name: 'Dominante 9#5',        sym: '9#5',    formula: '1 · 3 · #5 · b7 · 9',           tones: [[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[2,'9']] },
      { id: '13#5',      family: 'Aumentado', name: 'Dominante 13#5',       sym: '13#5',   formula: '1 · 3 · #5 · b7 · 9 · 13',      tones: [[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[2,'9'],[9,'13']] },
      { id: 'aug#11',    family: 'Aumentado', name: 'Aumentado #11',        sym: '+(#11)', formula: '1 · 3 · #5 · #11',              tones: [[0,'1'],[4,'3'],[8,'#5'],[6,'#11']] },
      { id: 'maj7#5',    family: 'Aumentado', name: 'Mayor 7#5',            sym: 'maj7#5', formula: '1 · 3 · #5 · 7',                tones: [[0,'1'],[4,'3'],[8,'#5'],[11,'7']] },

      // Suspendidos / Power (7)
      { id: '5',          family: 'Suspendidos / Power', name: 'Power Chord (no 3rd)', sym: '5',          formula: '1 · 5',               tones: [[0,'1'],[7,'5']] },
      { id: 'sus2',       family: 'Suspendidos / Power', name: 'Suspendido 2',         sym: 'sus2',       formula: '1 · 2 · 5',           tones: [[0,'1'],[2,'2'],[7,'5']] },
      { id: 'sus4',       family: 'Suspendidos / Power', name: 'Suspendido 4',         sym: 'sus4',       formula: '1 · 4 · 5',           tones: [[0,'1'],[5,'4'],[7,'5']] },
      { id: '7sus4',      family: 'Suspendidos / Power', name: 'Dominante 7sus4',      sym: '7sus4',      formula: '1 · 4 · 5 · b7',      tones: [[0,'1'],[5,'4'],[7,'5'],[10,'b7']] },
      { id: '9sus4',      family: 'Suspendidos / Power', name: 'Dominante 9sus4',      sym: '9sus4',      formula: '1 · 4 · 5 · b7 · 9',  tones: [[0,'1'],[5,'4'],[7,'5'],[10,'b7'],[2,'9']] },
      { id: '13sus4',     family: 'Suspendidos / Power', name: 'Dominante 13sus4',     sym: '13sus4',     formula: '1 · 4 · 5 · b7 · 13', tones: [[0,'1'],[5,'4'],[7,'5'],[10,'b7'],[9,'13']] },
      { id: '13add9sus4', family: 'Suspendidos / Power', name: '13add9sus4',           sym: '13add9sus4', formula: '1 · 5 · b7 · 9 · 13', tones: [[0,'1'],[7,'5'],[10,'b7'],[2,'9'],[9,'13']] }
    ];

    const OPEN_CHORDS_GROUPS = [
      {
        title: 'Acordes Abiertos Mayores',
        chords: [
          { pc: 4, typeId: 'maj' }, { pc: 9, typeId: 'maj' }, { pc: 2, typeId: 'maj' },
          { pc: 0, typeId: 'maj' }, { pc: 7, typeId: 'maj' }, { pc: 5, typeId: 'maj' }
        ]
      },
      {
        title: 'Acordes Abiertos Menores',
        chords: [
          { pc: 4, typeId: 'min' }, { pc: 9, typeId: 'min' }, { pc: 2, typeId: 'min' },
          { pc: 0, typeId: 'min' }, { pc: 11, typeId: 'min' }
        ]
      },
      {
        title: 'Dominantes 7.ª y Menores 7.ª Abiertos',
        chords: [
          { pc: 4, typeId: '7', shapeKey: '4_7', tag: '(1)' },
          { pc: 4, typeId: '7', shapeKey: '4_7_v2', tag: '(2)' },
          { pc: 2, typeId: '7' },
          { pc: 9, typeId: '7', shapeKey: '9_7', tag: '(1)' },
          { pc: 9, typeId: '7', shapeKey: '9_7_v2', tag: '(2)' },
          { pc: 0, typeId: '7' }, { pc: 7, typeId: '7' }, { pc: 5, typeId: '7' }, { pc: 11, typeId: '7' },
          { pc: 4, typeId: 'm7', shapeKey: '4_m7', tag: '(1)' },
          { pc: 4, typeId: 'm7', shapeKey: '4_m7_v2', tag: '(2)' },
          { pc: 2, typeId: 'm7' },
          { pc: 9, typeId: 'm7', shapeKey: '9_m7', tag: '(1)' },
          { pc: 9, typeId: 'm7', shapeKey: '9_m7_v2', tag: '(2)' }
        ]
      },
      {
        title: 'Mayores 7.ª, Suspendidos (sus2 / sus4) y Add9 Abiertos',
        chords: [
          { pc: 4, typeId: 'maj7' }, { pc: 9, typeId: 'maj7' }, { pc: 2, typeId: 'maj7' },
          { pc: 0, typeId: 'maj7' }, { pc: 7, typeId: 'maj7' }, { pc: 5, typeId: 'maj7' },
          { pc: 9, typeId: 'sus2' }, { pc: 2, typeId: 'sus2' }, { pc: 0, typeId: 'sus2' },
          { pc: 7, typeId: 'sus2' }, { pc: 5, typeId: 'sus2' },
          { pc: 4, typeId: 'sus4' }, { pc: 9, typeId: 'sus4' }, { pc: 2, typeId: 'sus4' },
          { pc: 0, typeId: 'sus4' }, { pc: 7, typeId: 'sus4' }, { pc: 5, typeId: 'sus4' },
          { pc: 9, typeId: 'add9' }, { pc: 0, typeId: 'add9' }, { pc: 4, typeId: 'add9' }, { pc: 7, typeId: 'add9' }
        ]
      }
    ];

    // Plantillas exactas de acordes abiertos (FaChords págs. 5–8 + 150 Essential Chords págs. 4–10)
    const OPEN_CHORD_SHAPES = {
      '0_maj':  { frets: [null, 3, 2, 0, 1, 0] },
      '2_maj':  { frets: [null, null, 0, 2, 3, 2] },
      '4_maj':  { frets: [0, 2, 2, 1, 0, 0] },
      '5_maj':  { frets: [null, null, 3, 2, 1, 1], barre: [1, [4, 5]] },
      '7_maj':  { frets: [3, 2, 0, 0, 0, 3] },
      '9_maj':  { frets: [null, 0, 2, 2, 2, 0] },

      '0_min':  { frets: [null, 3, 1, 0, 1, null] },
      '2_min':  { frets: [null, null, 0, 2, 3, 1] },
      '4_min':  { frets: [0, 2, 2, 0, 0, 0] },
      '9_min':  { frets: [null, 0, 2, 2, 1, 0] },
      '11_min': { frets: [null, null, 4, 4, 3, 2] },

      '0_7':    { frets: [null, 3, 2, 3, 1, 0] },
      '2_7':    { frets: [null, null, 0, 2, 1, 2] },
      '4_7':     { frets: [0, 2, 0, 1, 0, 0] },
      '4_7_v2':  { frets: [0, 2, 2, 1, 3, 0] },
      '5_7':     { frets: [null, null, 3, 2, 4, 1] },
      '7_7':     { frets: [3, 2, 0, 0, 0, 1] },
      '9_7':     { frets: [null, 0, 2, 0, 2, 0] },
      '9_7_v2':  { frets: [null, 0, 2, 2, 2, 3] },
      '11_7':    { frets: [null, 2, 1, 2, 0, 2] },

      '2_m7':    { frets: [null, null, 0, 2, 1, 1], barre: [1, [4, 5]] },
      '4_m7':    { frets: [0, 2, 0, 0, 0, 0] },
      '4_m7_v2': { frets: [0, 2, 2, 0, 3, 0] },
      '9_m7':    { frets: [null, 0, 2, 0, 1, 0] },
      '9_m7_v2': { frets: [null, 0, 2, 2, 1, 3] },

      '0_maj7': { frets: [null, 3, 2, 0, 0, 0] },
      '2_maj7': { frets: [null, null, 0, 2, 2, 2], barre: [2, [3, 5]] },
      '4_maj7': { frets: [0, 2, 1, 1, 0, 0] },
      '5_maj7': { frets: [null, null, 3, 2, 1, 0] },
      '7_maj7': { frets: [3, 2, 0, 0, 0, 2] },
      '9_maj7': { frets: [null, 0, 2, 1, 2, 0] },

      '0_sus2': { frets: [null, 3, 0, 0, 1, null] },
      '2_sus2': { frets: [null, null, 0, 2, 3, 0] },
      '5_sus2': { frets: [null, null, 3, 0, 1, 1], barre: [1, [4, 5]] },
      '7_sus2': { frets: [3, null, 0, 2, 3, 3] },
      '9_sus2': { frets: [null, 0, 2, 2, 0, 0] },

      '0_sus4': { frets: [null, 3, 3, 0, 1, 1], barre: [1, [4, 5]] },
      '2_sus4': { frets: [null, null, 0, 2, 3, 3] },
      '4_sus4': { frets: [0, 2, 2, 2, 0, 0] },
      '5_sus4': { frets: [null, null, 3, 3, 1, 1], barre: [1, [4, 5]] },
      '7_sus4': { frets: [3, null, 0, 0, 1, 3] },
      '9_sus4': { frets: [null, 0, 2, 2, 3, 0] },

      '0_add9': { frets: [null, 3, 2, 0, 3, 3] },
      '4_add9': { frets: [0, 2, 4, 1, 0, 0] },
      '7_add9': { frets: [3, null, 0, 2, 0, null] },
      '9_add9': { frets: [null, 0, 2, 4, 2, 0] },

      '0_6':    { frets: [null, 3, 2, 2, 1, 0] }
    };

    const MOVABLE_E_A_TYPES = [
      'maj', 'min', '7', 'm7', 'maj7', '6', 'm6', '9', 'm9', 'maj9',
      '11', 'm11', '13', 'm13', 'maj13', 'add9', 'madd9', 'mmaj7',
      'sus4', '7sus4', '9sus4', 'sus2', 'm7b5', 'dim', 'dim7',
      'aug', 'maj7#5', '7#5', '7b5', '9b5', '9#5', '7b9', '7#9',
      '7b13', '7#11', '9#11', '7#5#9', '7#5b9', '5'
    ];

    // Plantillas móviles exactas (Forma E = raíz en 6.ª, Forma A = raíz en 5.ª)
    // Basado en FaChords (págs. 9–14, 19–23) y The 150 Essential Chords (págs. 11–33)
    const MOVABLE_SHAPES = {
      maj:    { e: { offs: [0, 2, 2, 1, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 2, 2, 0], barreOff: 0 },   galBass: 1 },
      '6':    { e: { offs: [0, null, 2, 1, 2, 0], barreOff: 0 },   a: { offs: [null, 0, 2, 2, 2, 2], barreOff: 2 },   galBass: 1 },
      '6/9':  { e: { offs: [0, -1, -1, -1, 0, 0] },                a: { offs: [null, 0, -1, -1, 0, 0] },              galBass: 1 },
      '6#11': { e: { offs: [0, -1, -3, -3, -1, -3] },              a: { offs: [null, 0, -1, -1, -2, -1] },            galBass: 0 },
      add9:   { e: { offs: [0, 2, 2, 1, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -1, 2, 0, 0] },               galBass: 1 },
      maj7:   { e: { offs: [0, null, 1, 1, 0, null] },             a: { offs: [null, 0, 2, 1, 2, 0], barreOff: 0 },   galBass: 1 },
      maj9:   { e: { offs: [0, null, 1, 1, 0, 2] },                a: { offs: [null, 0, -1, 1, 0, null] },            galBass: 1 },
      maj13:  { e: { offs: [0, null, 1, 1, 2, 2] },                a: { offs: [null, 0, null, 1, 2, 2] },             galBass: 0 },

      min:    { e: { offs: [0, 2, 2, 0, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 2, 1, 0], barreOff: 0 },   galBass: 1 },
      m6:     { e: { offs: [0, 2, 2, 0, 2, 0], barreOff: 0 },      a: { offs: [null, 0, 2, null, 1, 2] },             galBass: 1 },
      'm6/9': { e: { offs: [0, null, -1, 0, 2, 0] },               a: { offs: [null, 0, -2, -1, 0, 0] },              galBass: 1 },
      madd9:  { e: { offs: [null, null, 2, 0, 0, 2], barreOff: 0 },a: { offs: [null, 0, -2, 2, 0, 0] },               galBass: 0 },
      m7:     { e: { offs: [0, 2, 0, 0, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 0, 1, 0], barreOff: 0 },   galBass: 1 },
      m9:     { e: { offs: [0, 2, 0, 0, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -2, 0, 0, null] },            galBass: 1 },
      m11:    { e: { offs: [0, 0, 0, 0, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -2, 0, 0, -2], barreOff: -2 }, galBass: 1 },  
      m13:    { e: { offs: [0, 2, 0, 0, 2, 2], barreOff: 0 },      a: { offs: [null, 0, null, 0, 1, 2] },             galBass: 0 },
      mmaj7:  { e: { offs: [0, 2, 1, 0, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 1, 1, 0], barreOff: 0 },   galBass: 1 },
      mmaj9:  { e: { offs: [0, 2, 1, 0, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -2, 1, 0, null] },            galBass: 1 },

      '7':    { e: { offs: [0, 2, 0, 1, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 0, 2, 0], barreOff: 0 },   galBass: 1 },
      '9':    { e: { offs: [0, 2, 0, 1, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -1, 0, 0, null] },            galBass: 1 },
      '11':   { e: { offs: [0, null, 0, 2, 0, 0], barreOff: 0 },   a: { offs: [null, 0, 0, 0, 0, 0], barreOff: 0 },   galBass: 1 },
      '13':   { e: { offs: [0, null, 0, 1, 2, 0], barreOff: 0 },   a: { offs: [null, 0, -1, 0, 0, 2] },               galBass: 1 },
      '7b5':  { e: { offs: [0, null, 0, 1, -1, null] },            a: { offs: [null, 0, 1, 0, 2, null] },             galBass: 1 },
      '9b5':  { e: { offs: [0, -1, 0, -1, -1, 0], barreOff: -1 },  a: { offs: [null, 0, -1, 0, 0, -1] },              galBass: 0 },
      '7b9':  { e: { offs: [0, null, 0, 1, 0, 1], barreOff: 0 },   a: { offs: [null, 0, -1, 0, -1, null] },           galBass: 1 },
      '7#9':  { e: { offs: [0, null, 0, 1, 0, 3], barreOff: 0 },   a: { offs: [null, 0, -1, 0, 1, null] },            galBass: 1 },
      '7b13': { e: { offs: [0, null, 0, 1, 1, null], barreOff: 0 },a: { offs: [null, 0, 2, 0, 2, 1], barreOff: 0 },   galBass: 1 },
      '7#11': { e: { offs: [0, null, 0, 1, -1, null] },            a: { offs: [null, 0, 1, 0, 2, 0], barreOff: 0 },   galBass: 0 },
      '9#11': { e: { offs: [0, 1, 0, 1, 0, 2], barreOff: 0 },      a: { offs: [null, 0, -1, 0, 0, -1] },              galBass: 0 },
      '13b9': { e: { offs: [0, null, 0, 1, 2, 1] },                a: { offs: [null, 0, -1, 0, -1, 2] },              galBass: 0 },
      '13#9': { e: { offs: [0, -1, 0, 0, 2, null] },               a: { offs: [null, 0, -1, 0, 1, 2] },               galBass: 0 },
      '13#11':{ e: { offs: [0, 1, 0, 1, 2, 2], barreOff: 0 },      a: { offs: [null, 0, 1, 0, 2, 2] },                galBass: 0 },
      '7#5#9':{ e: { offs: [0, null, 0, 1, 1, 3] },                a: { offs: [null, 0, -1, 0, 1, 1], barreOff: 1 },   galBass: 1 },
      '7#5b9':{ e: { offs: [0, null, 0, 1, 1, 1] },                a: { offs: [null, 0, -1, 0, -1, 1], barreOff: -1 }, galBass: 1 },

      dim:    { e: { offs: [0, 1, 2, 0, null, null], barreOff: 0 },a: { offs: [null, 0, 1, 2, 1, null] },             galBass: 1 },
      dim7:   { e: { offs: [0, null, -1, 0, -1, null] },           a: { offs: [null, 0, 1, -1, 1, null] },            galBass: 1 },
      m7b5:   { e: { offs: [0, null, 0, 0, -1, null] },            a: { offs: [null, 0, 1, 0, 1, null] },             galBass: 1 },
      m9b5:   { e: { offs: [0, null, 0, 0, -1, 2] },               a: { offs: [null, 0, -2, 0, 0, -1] },              galBass: 1 },

      aug:    { e: { offs: [0, 3, 2, 1, 1, null], barreOff: 1 },   a: { offs: [null, 0, -1, -2, -2, null], barreOff: -2 }, galBass: 1 },
      '7#5':  { e: { offs: [0, null, 0, 1, 1, null], barreOff: 0 },a: { offs: [null, 0, 3, 0, 2, 1], barreOff: 0 },   galBass: 1 },
      '9#5':  { e: { offs: [0, null, 0, 1, 1, 2] },                a: { offs: [null, 0, -1, 0, 0, 1] },               galBass: 1 },
      '13#5': { e: { offs: [0, 3, 0, 1, 2, 0], barreOff: 0 },      a: { offs: [null, 0, 3, 0, 2, 2] },                galBass: 0 },
      'aug#11':{ e:{ offs: [0, 1, 2, 1, 1, null], barreOff: 1 },   a: { offs: [null, 0, 1, null, 2, 1] },             galBass: 1 },
      'maj7#5': { e: { offs: [0, null, 1, 1, 1, null], barreOff: 1 },a: { offs: [null, 0, null, 1, 2, 1] },             galBass: 1 },

      '5':    { e: { offs: [0, 2, 2, null, null, null] },          a: { offs: [null, 0, 2, 2, null, null] },          galBass: 1 },
      sus2:   { e: { offs: [0, 2, 4, 4, null, null] },             a: { offs: [null, 0, 2, 2, 0, 0], barreOff: 0 },   galBass: 1 },
      sus4:   { e: { offs: [0, 2, 2, 2, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 2, 3, 0], barreOff: 0 },   galBass: 1 },
      '7sus4':{ e: { offs: [0, 2, 0, 2, 0, 0], barreOff: 0 },      a: { offs: [null, 0, 2, 0, 3, 0], barreOff: 0 },   galBass: 1 },
      '9sus4':{ e: { offs: [0, 2, 0, 2, 0, 2], barreOff: 0 },      a: { offs: [null, 0, 0, 0, 0, 0], barreOff: 0 },   galBass: 0 }
    };

    function buildPowerChordVoicings(tones, rootPc, targetCenterFret = null) {
      const nStr = STRING_OPEN_MIDI.length;
      const fifthPc = (rootPc + 7) % 12;
      const results = [];
      const bassCandidates = [0, 1, 2].filter(b => b + 1 < nStr);
      bassCandidates.forEach(bassStr => {
        for (let f = 0; f <= 15; f++) {
          const pc = ((STRING_OPEN_MIDI[bassStr] + f) % 12 + 12) % 12;
          if (pc !== rootPc) continue;
          const notes = [{
            string: bassStr, fret: f, midi: STRING_OPEN_MIDI[bassStr] + f,
            pc: rootPc, deg: '1', note: tones[0].note, isRoot: true
          }];
          const s1 = bassStr + 1;
          for (let f1 = Math.max(0, f - 1); f1 <= f + 4; f1++) {
            const pc1 = ((STRING_OPEN_MIDI[s1] + f1) % 12 + 12) % 12;
            if (pc1 === fifthPc) {
              notes.push({
                string: s1, fret: f1, midi: STRING_OPEN_MIDI[s1] + f1,
                pc: fifthPc, deg: '5', note: tones[1].note, isRoot: false
              });
              break;
            }
          }
          if (bassStr + 2 < nStr) {
            const s2 = bassStr + 2;
            for (let f2 = Math.max(0, f - 1); f2 <= f + 4; f2++) {
              const pc2 = ((STRING_OPEN_MIDI[s2] + f2) % 12 + 12) % 12;
              if (pc2 === rootPc) {
                notes.push({
                  string: s2, fret: f2, midi: STRING_OPEN_MIDI[s2] + f2,
                  pc: rootPc, deg: '1', note: tones[0].note, isRoot: true
                });
                break;
              }
            }
          }
          if (notes.length >= 2) {
            const usedStr = new Set(notes.map(n => n.string));
            const fr = notes.map(n => n.fret);
            const minF = Math.min(...fr), maxF = Math.max(...fr);
            results.push({
              notes,
              mutedStrings: allStringIndices().filter(s => !usedStr.has(s)),
              minF, maxF, center: (minF + maxF) / 2,
              startFret: Math.max(1, minF),
              endFret: Math.max(Math.max(1, minF) + 3, maxF),
              invName: `Power ${nStr - bassStr}.ª (Tr. ${f})`,
              barreFret: null, barreStrings: []
            });
          }
        }
      });

      results.sort((a, b) => a.center - b.center);
      if (targetCenterFret !== null) {
        if (!results.length) return [];
        let best = results[0], bestD = Math.abs(results[0].center - targetCenterFret);
        results.forEach(v => {
          const d = Math.abs(v.center - targetCenterFret);
          if (d < bestD) { best = v; bestD = d; }
        });
        return [best];
      }
      const spaced = [];
      results.forEach(v => {
        if (!spaced.length || v.minF > spaced[spaced.length - 1].maxF + 1) spaced.push(v);
      });
      return spaced.slice(0, 3);
    }

    function buildMovableShapeVoicing(tones, rootPc, bassStr = 0, chordId = null) {
      const nStr = STRING_OPEN_MIDI.length;
      const effBassStr = Math.min(bassStr, Math.max(0, nStr - 2));
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const byPc = new Map(tones.map(t => [t.pc, t]));

      const entry = (currentInstrument === 'guitar' && nStr === 6 && chordId) ? MOVABLE_SHAPES[chordId] : null;
      const tpl = entry ? (effBassStr === 0 ? entry.e : entry.a) : null;

      if (tpl && tpl.offs) {
        const refStr = effBassStr === 0 ? 0 : 1;
        const validOffs = tpl.offs.filter(o => o !== null && o !== undefined);
        const minOff = validOffs.length ? Math.min(...validOffs) : 0;
        let rStd = ((rootPc - (STD_OPEN_MIDI[refStr] % 12)) + 12) % 12;
        while (rStd + minOff < 1) rStd += 12;

        const notes = [], mutedStrings = [];
        let valid = true;
        for (let s = 0; s < 6; s++) {
          const off = tpl.offs[s];
          if (off === null || off === undefined) {
            mutedStrings.push(s);
            continue;
          }
          const f = rStd + off + (STD_OPEN_MIDI[s] - STRING_OPEN_MIDI[s]);
          if (f < 0) { valid = false; break; }
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          const info = byPc.get(pc) || { deg: String((pc - rootPc + 12) % 12), note: pcToNote(pc, keyObj.preferFlats) };
          notes.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
        }

        if (valid && notes.length >= 2) {
          const fr = notes.map(n => n.fret);
          const minF = Math.min(...fr), maxF = Math.max(...fr);
          const startFret = Math.max(1, minF);
          const endFret = Math.max(startFret + 3, maxF);
          let barreFret = null, barreStrings = [];
          if (tpl.barreOff !== undefined && tpl.barreOff !== null) {
            const bf = rStd + tpl.barreOff + (STD_OPEN_MIDI[refStr] - STRING_OPEN_MIDI[refStr]);
            const bs = notes.filter(n => n.fret === bf).map(n => n.string);
            if (bs.length >= 2) {
              barreFret = bf;
              barreStrings = bs;
            }
          }
          return { notes, mutedStrings, minF, maxF, startFret, endFret, barreFret, barreStrings };
        }
      }

      if (tones.length === 2 && tones[1].deg === '5') {
        const pvs = buildPowerChordVoicings(tones, rootPc, null).filter(v => v.notes[0].string === effBassStr);
        if (pvs.length) return pvs[0];
      }

      let barreFret = 1;
      for (let f = 1; f <= 12; f++) {
        const pc = ((STRING_OPEN_MIDI[effBassStr] + f) % 12 + 12) % 12;
        if (pc === rootPc) { barreFret = f; break; }
      }

      const notes = [], mutedStrings = [], usedPcs = new Set();
      for (let s = 0; s < effBassStr; s++) mutedStrings.push(s);

      for (let s = effBassStr; s < nStr; s++) {
        const cands = [];
        for (let f = barreFret; f <= Math.min(20, barreFret + 3); f++) {
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          if (byPc.has(pc)) {
            const info = byPc.get(pc);
            cands.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
          }
        }
        if (!cands.length) { mutedStrings.push(s); continue; }
        const pick = (s === effBassStr)
          ? (cands.find(c => c.fret === barreFret && c.isRoot) || cands[0])
          : (cands.find(c => !usedPcs.has(c.pc)) || cands.find(c => c.fret === barreFret) || cands[0]);
        notes.push(pick);
        usedPcs.add(pick.pc);
      }

      const barreStrings = notes.filter(n => n.fret === barreFret).map(n => n.string);
      const fr = notes.map(n => n.fret);
      const minF = fr.length ? Math.min(...fr) : barreFret;
      const maxF = fr.length ? Math.max(...fr) : barreFret + 3;
      const startFret = Math.max(1, minF);
      return {
        notes, mutedStrings, minF, maxF,
        startFret,
        endFret: Math.max(startFret + 3, maxF),
        barreFret: barreStrings.length >= 2 ? barreFret : null,
        barreStrings
      };
    }

    const chordsBookState = {
      familyFilter: 'all',
      search: ''
    };
    let chordsObserver = null;

    function buildThreeNoteVoicingsForKey(typeId, rootPc) {
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const degMap = {
        maj7: { thirdSemi: 4, thirdDeg: '3',  sevSemi: 11, sevDeg: '7' },
        '7':  { thirdSemi: 4, thirdDeg: '3',  sevSemi: 10, sevDeg: 'b7' },
        m7:   { thirdSemi: 3, thirdDeg: 'b3', sevSemi: 10, sevDeg: 'b7' },
        '6':  { thirdSemi: 4, thirdDeg: '3',  sevSemi: 9,  sevDeg: '6' }
      }[typeId] || { thirdSemi: 4, thirdDeg: '3', sevSemi: 11, sevDeg: '7' };

      const rootNote = pcToNote(rootPc, keyObj.preferFlats);
      const thirdNote = pcToNote((rootPc + degMap.thirdSemi) % 12, keyObj.preferFlats);
      const sevNote = pcToNote((rootPc + degMap.sevSemi) % 12, keyObj.preferFlats);

      // Las 6 disposiciones exactas de Three-Note Voicings del libro (págs. 22, 37, 52, 67, 82, 97, 112...)
      const nStr = STRING_OPEN_MIDI.length;
      const templates = [
        { bass: 1, strs: [1, 2, 3], order: ['R', '3', '7'] },
        { bass: 1, strs: [1, 3, 4], order: ['R', '7', '3'] },
        { bass: 3, strs: [3, 4, 5], order: ['R', '3', '7'] },
        { bass: 0, strs: [0, 1, 2], order: ['R', '3', '7'] },
        { bass: 0, strs: [0, 2, 3], order: ['R', '7', '3'] },
        { bass: 2, strs: [2, 3, 4], order: ['R', '3', '7'] }
      ].filter(tpl => tpl.strs.every(s => s < nStr));

      const results = [];
      templates.forEach(tpl => {
        const baseCandidates = [];
        for (let f = 0; f <= 14; f++) {
          if (((STRING_OPEN_MIDI[tpl.bass] + f) % 12 + 12) % 12 === rootPc) {
            baseCandidates.push(f);
          }
        }
        baseCandidates.forEach(rf => {
          const roles = tpl.order;
          const notes = [];
          let valid = true;
          tpl.strs.forEach((s, idx) => {
            const role = roles[idx];
            const targetSemi = role === 'R' ? 0 : (role === '3' ? degMap.thirdSemi : degMap.sevSemi);
            const targetPc = (rootPc + targetSemi) % 12;
            let bestFret = -1;
            for (let df = -3; df <= 4; df++) {
              const cf = rf + df;
              if (cf < 0 || cf > 16) continue;
              if (((STRING_OPEN_MIDI[s] + cf) % 12 + 12) % 12 === targetPc) {
                bestFret = cf;
                break;
              }
            }
            if (bestFret < 0) { valid = false; return; }
            notes.push({
              string: s,
              fret: bestFret,
              midi: STRING_OPEN_MIDI[s] + bestFret,
              pc: targetPc,
              deg: role === 'R' ? 'R' : (role === '3' ? degMap.thirdDeg : degMap.sevDeg),
              note: role === 'R' ? rootNote : (role === '3' ? thirdNote : sevNote),
              isRoot: role === 'R'
            });
          });
          if (!valid) return;
          const nz = notes.map(n => n.fret).filter(f => f > 0);
          const span = nz.length ? (Math.max(...nz) - Math.min(...nz)) : 0;
          if (span > 4) return;
          const minF = nz.length ? Math.min(...nz) : 0;
          const maxF = nz.length ? Math.max(...nz) : 4;
          const usedSet = new Set(tpl.strs);
          results.push({
            notes,
            mutedStrings: allStringIndices().filter(s => !usedSet.has(s)),
            startFret: notes.some(n => n.fret === 0) && maxF <= 4 ? 1 : Math.max(1, minF),
            endFret: Math.max((notes.some(n => n.fret === 0) && maxF <= 4 ? 1 : Math.max(1, minF)) + 3, maxF),
            minF,
            label: `${roles.map(r => r === 'R' ? 'R' : (r === '3' ? degMap.thirdDeg : degMap.sevDeg)).join(' · ')} (Tr. ${rf})`,
            barreFret: null,
            barreStrings: []
          });
        });
      });

      const uniq = [];
      const seen = new Set();
      results.sort((a, b) => a.minF - b.minF || a.notes[0].string - b.notes[0].string);
      results.forEach(r => {
        const sig = r.notes.map(n => `${n.string}:${n.fret}`).join(',');
        if (!seen.has(sig)) {
          seen.add(sig);
          uniq.push(r);
        }
      });
      return uniq.slice(0, 7);
    }

    function findChordBibleVoicings(tones, rootPc, chordId) {
      const byPc = new Map(tones.map(t => [t.pc, t]));
      const reqPcs = tones
        .filter((t, i) => i === 0 || tones.length <= 4 || t.semi !== 7)
        .map(t => t.pc);

      const candidates = [];
      const seenSig = new Set();

      const pushVoicing = (notes, scoreBoost = 0) => {
        if (!notes || notes.length < Math.min(2, tones.length)) return;
        const sorted = [...notes].sort((a, b) => a.string - b.string);
        const sig = sorted.map(n => `${n.string}:${n.fret}`).join(',');
        if (seenSig.has(sig)) return;

        const nz = sorted.map(n => n.fret).filter(f => f > 0);
        const minNZ = nz.length ? Math.min(...nz) : 0;
        const maxNZ = nz.length ? Math.max(...nz) : 0;
        if (maxNZ - minNZ > 4) return;

        // Verificar que sea físicamente tocable por una mano (máx. 4 dedos + posible cejilla en minNZ)
        if (nz.length > 4) {
          const aboveMin = nz.filter(f => f > minNZ).length;
          if (aboveMin > 3) return;
        }

        const pcs = new Set(sorted.map(n => n.pc));
        const missingReq = reqPcs.filter(p => !pcs.has(p)).length;
        if (missingReq > 0 && !(tones.length === 4 && missingReq === 1 && tones.some(t => t.semi === 7 && !pcs.has(t.pc)))) {
          return;
        }

        seenSig.add(sig);
        const usedStr = new Set(sorted.map(n => n.string));
        const mutedStrings = allStringIndices().filter(s => !usedStr.has(s));
        const hasOpen = sorted.some(n => n.fret === 0);
        const startFret = hasOpen && maxNZ <= 4 ? 1 : Math.max(1, minNZ);
        const endFret = Math.max(startFret + 3, maxNZ);

        let barreFret = null, barreStrings = [];
        if (nz.length >= 4) {
          const atMin = sorted.filter(n => n.fret === minNZ);
          if (atMin.length >= 2 && (nz.filter(f => f > minNZ).length <= 3) && startFret > 0) {
            const minS = Math.min(...atMin.map(n => n.string));
            const maxS = Math.max(...atMin.map(n => n.string));
            const blocked = sorted.some(n => n.string > minS && n.string < maxS && n.fret < minNZ);
            if (!blocked) {
              barreFret = minNZ;
              barreStrings = atMin.map(n => n.string);
            }
          }
        }

        const span = maxNZ - minNZ;
        const score = scoreBoost
          + (sorted[0].isRoot ? 25 : 0)
          + sorted.length * 6
          - span * 5
          - (missingReq * 20)
          + (hasOpen ? 8 : 0);

        candidates.push({
          notes: sorted,
          mutedStrings,
          startFret,
          endFret,
          minNZ,
          barreFret,
          barreStrings,
          score
        });
      };

      const nStr = STRING_OPEN_MIDI.length;
      // 1. Incluir formas curadas abiertas y móviles (Forma E y A) en guitarra de 6 cuerdas
      if (currentInstrument === 'guitar' && nStr === 6) {
        if (OPEN_CHORD_SHAPES[`${rootPc}_${chordId}`]) {
          const ov = buildOpenVoicing(tones, rootPc, chordId);
          pushVoicing(ov.notes, 45);
        }
        [0, 1].forEach(bs => {
          if (MOVABLE_SHAPES[chordId]) {
            const mv = buildMovableShapeVoicing(tones, rootPc, bs, chordId);
            pushVoicing(mv.notes, 35);
          }
        });
      }

      // 2. Búsqueda ergonómica a lo largo de los trastes 0..15
      const rawTplByBass = {
        0: [[0,1,2,3,4,5], [0,1,2,3,4], [0,2,3,4,5], [0,2,3,4], [0,1,2,3], [0,1,2], [0,2,3]],
        1: [[1,2,3,4,5], [1,2,3,4], [1,3,4,5], [1,2,3]],
        2: [[2,3,4,5], [2,3,4]],
        3: [[3,4,5]]
      };
      const maxBassStr = Math.min(3, Math.max(0, nStr - 2));

      for (let bassStr = 0; bassStr <= maxBassStr; bassStr++) {
        const tpls = (rawTplByBass[bassStr] || []).filter(tpl => tpl.every(s => s < nStr));
        for (let bassFret = 0; bassFret <= 14; bassFret++) {
          const bPc = ((STRING_OPEN_MIDI[bassStr] + bassFret) % 12 + 12) % 12;
          if (bPc !== rootPc) continue;

          const rootObj = {
            string: bassStr,
            fret: bassFret,
            midi: STRING_OPEN_MIDI[bassStr] + bassFret,
            pc: rootPc,
            deg: tones[0].deg,
            note: tones[0].note,
            isRoot: true
          };

          const windows = [];
          if (bassFret <= 3) windows.push([0, 4]);
          windows.push([Math.max(1, bassFret), Math.min(17, bassFret + 3)]);
          if (bassFret >= 2) windows.push([Math.max(1, bassFret - 2), Math.min(17, bassFret + 2)]);

          tpls.forEach(tpl => {
            if (tpl.length < Math.min(3, reqPcs.length)) return;
            windows.forEach(([ws, we]) => {
              const strChoices = tpl.slice(1).map(s => {
                const list = [];
                for (let f = ws; f <= we; f++) {
                  const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
                  if (byPc.has(pc)) {
                    const info = byPc.get(pc);
                    list.push({
                      string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f,
                      pc, deg: info.deg, note: info.note, isRoot: pc === rootPc
                    });
                  }
                }
                return list;
              });

              if (strChoices.some(c => !c.length)) return;

              let bestLocal = null;
              let bestLocalScore = -999;

              const dfs = (idx, acc, usedPcs) => {
                if (idx === strChoices.length) {
                  const miss = reqPcs.filter(p => !usedPcs.has(p)).length;
                  if (miss > 0) return;
                  const nz = acc.map(n => n.fret).filter(f => f > 0);
                  const minF = nz.length ? Math.min(...nz) : 0;
                  const maxF = nz.length ? Math.max(...nz) : 0;
                  if (maxF - minF > 3) return;
                  if (nz.length > 4 && nz.filter(f => f > minF).length > 3) return;

                  const sc = usedPcs.size * 10 - (maxF - minF) * 4;
                  if (sc > bestLocalScore) {
                    bestLocalScore = sc;
                    bestLocal = [...acc];
                  }
                  return;
                }
                const choices = [...strChoices[idx]].sort((a, b) => {
                  const aNew = usedPcs.has(a.pc) ? 1 : 0;
                  const bNew = usedPcs.has(b.pc) ? 1 : 0;
                  return aNew - bNew || a.fret - b.fret;
                });
                for (let k = 0; k < Math.min(2, choices.length); k++) {
                  const ch = choices[k];
                  acc.push(ch);
                  const nextSet = new Set(usedPcs);
                  nextSet.add(ch.pc);
                  dfs(idx + 1, acc, nextSet);
                  acc.pop();
                }
              };

              dfs(0, [rootObj], new Set([rootPc]));
              if (bestLocal) pushVoicing(bestLocal, 0);
            });
          });
        }
      }

      // Seleccionar los mejores y espaciarlos ordenados de traste grave a agudo (máx. 10 por especie)
      candidates.sort((a, b) => a.startFret - b.startFret || b.score - a.score);
      const picked = [];
      candidates.forEach(c => {
        const tooCloseSameBass = picked.some(p =>
          p.notes[0].string === c.notes[0].string && Math.abs(p.startFret - c.startFret) <= 1 && picked.length >= 6
        );
        if (!tooCloseSameBass) picked.push(c);
      });

      const finalSlice = (picked.length ? picked : candidates).slice(0, 10);
      // Numerar los 3 voicings más ergonómicos como ★ 1, ★ 2, ★ 3 (estilo Buck Brown)
      const byScore = [...finalSlice].sort((a, b) => b.score - a.score);
      byScore.slice(0, 3).forEach((v, idx) => { v.starRank = idx + 1; });

      return finalSlice;
    }

    function hydrateChordBibleNode(node) {
      if (!node || node.dataset.hydrated === '1') return;
      const chordId = node.dataset.bibleChordId;
      const keyPc = parseInt(node.dataset.bibleKeyPc, 10) || 0;
      const keyObj = LATARSKI_KEYS.find(k => k.pc === keyPc) || LATARSKI_KEYS[0];
      const cObj = getChordBuilderObj(chordId);
      const tones = buildTransposedTones(cObj.tones, keyObj.pc, keyObj.preferFlats);
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';

      if (isHarmonica) {
        node.innerHTML = `<div class="diagram-box">
          <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">Mapa de Notas en Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label})</div>
          <div class="piano-wrap">${renderHarmonicaDiagramSVG({
            harmonicaKeyPc: currentHarmonicaKeyPc,
            tones,
            rootPc: keyObj.pc,
            dark: oledMode,
            highlightIntervals,
          })}</div>
        </div>`;
      } else if (isPiano) {
        const invNames = ['Pos. Fundamental', '1.ª Inversión', '2.ª Inversión', 'Voicing Abierto (Spread)'];
        const styles = ['closed', 'closed', 'closed', 'spread'];
        const count = Math.min(4, Math.max(3, tones.length));
        node.innerHTML = `<div class="chords-grid-2">${Array.from({ length: count }, (_, i) => {
          const notes = buildPianoInversionNotes(tones, keyObj.pc, i >= 3 ? 0 : i, 48, styles[i]);
          return `
            <div class="diagram-box">
              <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">${invNames[i]}</div>
              <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: notes })}</div>
            </div>
          `;
        }).join('')}</div>`;
      } else {
        const voicings = findChordBibleVoicings(tones, keyObj.pc, chordId);
        node.innerHTML = `<div class="chords-grid-4">${voicings.map((v, i) => `
          <div class="diagram-box">
            <div class="text-xs font-bold text-slate-700 mb-0.5 flex items-center justify-center gap-1.5">
              ${v.starRank ? `<span class="px-1.5 py-0.2 rounded bg-amber-700 text-white text-[10px] font-extrabold">★ ${v.starRank}</span>` : ''}
              <span>Pos. ${i + 1} · Tr. ${v.startFret}–${v.endFret}</span>
            </div>
            <div class="text-[10px] font-mono-tab text-slate-500 mb-1">${v.notes.map(n => n.deg === '1' ? 'R' : n.deg).join(' ')}</div>
            ${renderChordBoxSVG({
              notesList: v.notes,
              startFret: v.startFret,
              endFret: v.endFret,
              mutedStrings: v.mutedStrings,
              barreFret: v.barreFret,
              barreStrings: v.barreStrings
            })}
          </div>
        `).join('')}</div>`;
      }
      node.dataset.hydrated = '1';
    }

    function setupChordsBibleObserver() {
      if (chordsObserver) {
        chordsObserver.disconnect();
        chordsObserver = null;
      }
      const nodes = Array.from(document.querySelectorAll('#chordsBookRoot .chord-bible-body'));
      if (!nodes.length) return;
      if ('IntersectionObserver' in window) {
        chordsObserver = new IntersectionObserver(entries => {
          entries.forEach(en => {
            if (en.isIntersecting) {
              hydrateChordBibleNode(en.target);
              chordsObserver.unobserve(en.target);
            }
          });
        }, { rootMargin: '1100px 0px' });
        nodes.forEach(n => chordsObserver.observe(n));
      } else {
        nodes.slice(0, 12).forEach(hydrateChordBibleNode);
      }
    }


    function renderChordsBook() {
      const root = document.getElementById('chordsBookRoot');
      if (!root) return;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentChordsKeyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';
      const totalSpecies = CHORD_LIBRARY_CATALOG.length;

      const subEl = document.getElementById('chordsCoverSubtitle');
      if (subEl) {
        subEl.innerHTML = isHarmonica
          ? `Arpegios y acordes en <strong>Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label})</strong>, Three-Note Voicings, acordes diatónicos de <strong>${keyObj.name}</strong> y galería de ${totalSpecies} especies.`
          : (isPiano
            ? `Acordes fundamentales, inversiones, Three-Note Voicings, acordes diatónicos de <strong>${keyObj.name}</strong>, galería de ${totalSpecies} especies en Piano y guía de tensiones/superposición.`
            : `Acordes abiertos, cejillas móviles (E y A), <strong>Three-Note Voicings</strong>, Biblia de <strong>${totalSpecies} especies</strong> con todos sus voicings en el mástil (Tr. 0–16 en <strong>${keyObj.name}</strong>) y Tensiones/Superposición.`);
      }

      const renderMiniVisual = (tones, rootPc, mode = 'open', bassStr = 0, chordId = null, customShapeKey = null) => {
        if (isHarmonica) {
          return `<div class="piano-wrap">${renderHarmonicaDiagramSVG({
            harmonicaKeyPc: currentHarmonicaKeyPc,
            tones,
            rootPc,
            dark: oledMode,
            compact: true,
            highlightIntervals,
          })}</div>`;
        }
        if (isPiano) {
          const notes = buildPianoInversionNotes(tones, rootPc, bassStr === 1 ? 1 : 0, 48, 'closed');
          return `<div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: notes })}</div>`;
        }
        if (mode === 'open') {
          const v = buildOpenVoicing(tones, rootPc, chordId, customShapeKey);
          return renderChordBoxSVG({
            notesList: v.notes, startFret: 1, endFret: 5,
            mutedStrings: v.mutedStrings, barreFret: v.barreFret || null, barreStrings: v.barreStrings || []
          });
        }
        const v = buildMovableShapeVoicing(tones, rootPc, bassStr, chordId);
        return renderChordBoxSVG({
          notesList: v.notes, startFret: v.startFret, endFret: v.endFret,
          mutedStrings: v.mutedStrings, barreFret: v.barreFret, barreStrings: v.barreStrings
        });
      };

      // SECCIÓN 1: ACORDES ABIERTOS ESENCIALES (Transpuestos dinámicamente si cambia la tonalidad)
      const isBass = currentInstrument === 'bass';
      const openGroupsHtml = OPEN_CHORDS_GROUPS.map(grp => `
        <div class="mb-7 last:mb-0">
          <h4 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-1.5 mb-4">${grp.title}${keyObj.pc !== 0 ? ` <span class="text-xs font-mono-tab text-amber-700 ml-1">· transpuestos a ${keyObj.name}</span>` : ''}</h4>
          <div class="${(isPiano || isHarmonica) ? 'chords-grid-2' : 'chords-grid-4'}">
            ${grp.chords.map(item => {
              const targetPc = (item.pc + keyObj.pc) % 12;
              const kObj = LATARSKI_KEYS.find(k => k.pc === targetPc) || LATARSKI_KEYS[0];
              const cObj = getChordBuilderObj(item.typeId);
              const tones = buildTransposedTones(cObj.tones, kObj.pc, keyObj.pc === 0 ? kObj.preferFlats : keyObj.preferFlats);
              const sym = `${kObj.sym}${cObj.sym}`;
              const useOpenMode = keyObj.pc === 0 || (!isBass && !!OPEN_CHORD_SHAPES[`${kObj.pc}_${cObj.id}`]);
              const openShapeKey = keyObj.pc === 0 ? (item.shapeKey || null) : null;
              const stepStr = formatStepStructure(tones, false);
              return `
                <div class="diagram-box">
                  <div class="text-base font-extrabold text-slate-900">${sym}${item.tag ? ` <span class="text-amber-700 text-xs">${item.tag}</span>` : ''} <span class="text-xs font-normal text-slate-500">(${cObj.name})</span></div>
                  <div class="text-[11px] font-mono-tab text-amber-800">${tones.map(t => `${t.deg}·${t.note}`).join(' · ')}</div>
                  ${stepStr ? `<div class="text-[10px] font-mono-tab text-slate-500 mb-1">Dist.: ${stepStr}</div>` : ''}
                  ${renderMiniVisual(tones, kObj.pc, useOpenMode ? 'open' : 'movable', 0, cObj.id, openShapeKey)}
                  <div class="no-print mt-1 flex flex-wrap items-center justify-center gap-1.5">
                    ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, kObj.pc, 'chord'), mode: 'chord', label: 'Oír', compact: true })}
                    <button type="button" data-open-in-fb-chord="${cObj.id}" data-open-in-fb-key="${kObj.pc}" data-open-in-fb-style="${useOpenMode ? 'open' : 'barre'}"
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition">
                      Ver en ${isPiano ? 'Teclado' : 'Diapasón'} →
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `).join('');

      // SECCIÓN 2: FORMAS MÓVILES Y CEJILLAS (FORMA E EN 6.ª Y FORMA A EN 5.ª)
      const movableHtml = MOVABLE_E_A_TYPES.map(typeId => {
        const cObj = getChordBuilderObj(typeId);
        const tones = buildTransposedTones(cObj.tones, keyObj.pc, keyObj.preferFlats);
        const sym = `${keyObj.sym}${cObj.sym}`;
        const movStrip = buildFormulaTheoryStripHTML(tones, {
          isScale: false,
          keyName: keyObj.sym,
          label: sym,
          extraRightHtml: `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`
        });
        return `
          <div class="py-4 border-b border-dashed border-slate-300 last:border-b-0 avoid-break">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <h4 class="text-lg font-extrabold text-slate-900">${sym} <span class="text-sm font-semibold text-slate-600">— ${cObj.name}</span></h4>
              <button type="button" data-open-in-fb-chord="${cObj.id}" data-open-in-fb-key="${keyObj.pc}" data-open-in-fb-style="barre"
                class="no-print px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition">
                Ver en ${isPiano ? 'Teclado' : 'Diapasón'} →
              </button>
            </div>
            ${movStrip}
            <div class="chords-grid-2">
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">${isPiano ? 'Posición Fundamental' : (isBass ? `Posición Grave · Tónica en ${STRING_NAMES[0]}` : 'Forma E · Tónica en 6.ª Cuerda')}</div>
                ${renderMiniVisual(tones, keyObj.pc, 'movable', 0, cObj.id)}
              </div>
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">${isPiano ? '1.ª Inversión' : (isBass ? `Posición Media · Tónica en ${STRING_NAMES[1]}` : 'Forma A · Tónica en 5.ª Cuerda')}</div>
                ${renderMiniVisual(tones, keyObj.pc, 'movable', 1, cObj.id)}
              </div>
            </div>
          </div>
        `;
      }).join('');

      // SECCIÓN 3: THREE-NOTE VOICINGS (TNV · Buck Brown págs. 22, 37, 52, 67, 82, 97, 112...)
      const tnvSpecies = [
        { id: 'maj7', title: 'Maj7 (TNV)', formula: 'R · 3 · 7' },
        { id: '7',    title: '7 (TNV)',    formula: 'R · 3 · b7' },
        { id: 'm7',   title: 'min7 (TNV)', formula: 'R · b3 · b7' },
        { id: '6',    title: '6 (TNV)',    formula: 'R · 3 · 6' }
      ];
      const tnvHtml = tnvSpecies.map(sp => {
        const cObj = getChordBuilderObj(sp.id);
        const sym = `${keyObj.sym}${cObj.sym}`;
        const shellTones = buildTransposedTones(cObj.tones.filter(t => t[0] !== 7), keyObj.pc, keyObj.preferFlats);
        const tnvStrip = buildFormulaTheoryStripHTML(shellTones, {
          isScale: false,
          keyName: keyObj.sym,
          label: `TNV ${sym}`,
          extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(shellTones, keyObj.pc, 'chord'), mode: 'chord', label: 'Escuchar Shell', compact: true })
        });
        if (isHarmonica) {
          return `
            <div class="mb-6 last:mb-0 avoid-break">
              <h4 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-1 mb-2">${sym} — ${sp.title} <span class="text-xs font-mono-tab text-amber-800 ml-2">${sp.formula} (Shell Voicing sin 5.ª)</span></h4>
              ${tnvStrip}
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase text-amber-800 mb-1">Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label})</div>
                <div class="piano-wrap">${renderHarmonicaDiagramSVG({ harmonicaKeyPc: currentHarmonicaKeyPc, tones: shellTones, rootPc: keyObj.pc, dark: oledMode, highlightIntervals })}</div>
              </div>
            </div>
          `;
        }
        if (isPiano) {
          return `
            <div class="mb-6 last:mb-0 avoid-break">
              <h4 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-1 mb-2">${sym} — ${sp.title} <span class="text-xs font-mono-tab text-amber-800 ml-2">${sp.formula} (Shell Voicing sin 5.ª)</span></h4>
              ${tnvStrip}
              <div class="chords-grid-2">
                ${[0, 1].map(inv => `
                  <div class="diagram-box">
                    <div class="text-xs font-bold uppercase text-amber-800 mb-1">${inv === 0 ? 'Fundamental (R–3–7)' : 'Inversión (R–7–3)'}</div>
                    <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: buildPianoInversionNotes(shellTones, keyObj.pc, inv, 48, 'closed') })}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }
        const voicings = buildThreeNoteVoicingsForKey(sp.id, keyObj.pc);
        return `
          <div class="mb-7 last:mb-0 avoid-break">
            <h4 class="text-lg font-extrabold text-slate-900 border-b border-slate-200 pb-1.5 mb-2">${sym} — ${sp.title} <span class="text-xs font-mono-tab text-amber-800 ml-2">${sp.formula}</span></h4>
            ${tnvStrip}
            <div class="chords-grid-4">
              ${voicings.map((v, idx) => `
                <div class="diagram-box">
                  <div class="text-xs font-bold text-slate-700 mb-0.5">Pos. ${idx + 1} · ${v.label}</div>
                  ${renderChordBoxSVG({ notesList: v.notes, startFret: v.startFret, endFret: v.endFret, mutedStrings: v.mutedStrings })}
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      // SECCIÓN 4: ACORDES DE LA TONALIDAD (Mayor + Armonía Diatónica Menor Armónica pág. 324)
      const diatonicDegrees = [
        { roman: 'I',    semi: 0,  typeId: 'maj',  func: 'Tónica (Mayor)' },
        { roman: 'ii',   semi: 2,  typeId: 'min',  func: 'Subdominante (Menor)' },
        { roman: 'iii',  semi: 4,  typeId: 'min',  func: 'Mediante (Menor)' },
        { roman: 'IV',   semi: 5,  typeId: 'maj',  func: 'Subdominante (Mayor)' },
        { roman: 'V',    semi: 7,  typeId: 'maj',  func: 'Dominante (Mayor)' },
        { roman: 'vi',   semi: 9,  typeId: 'min',  func: 'Relativo Menor' },
        { roman: 'vii°', semi: 11, typeId: 'dim',  func: 'Sensible (Disminuido)' }
      ];
      const hmDiatonicDegrees = [
        { roman: 'i',    semi: 0,  typeId: 'min', func: 'Menor' },
        { roman: 'ii°',  semi: 2,  typeId: 'dim', func: 'Disminuido' },
        { roman: 'III+', semi: 3,  typeId: 'aug', func: 'Aumentado' },
        { roman: 'iv',   semi: 5,  typeId: 'min', func: 'Menor' },
        { roman: 'V',    semi: 7,  typeId: 'maj', func: 'Mayor (Dominante)' },
        { roman: 'VI',   semi: 8,  typeId: 'maj', func: 'Mayor' },
        { roman: 'vii°', semi: 11, typeId: 'dim', func: 'Disminuido' }
      ];
      const classicKeys = [
        { pc: 0, lbl: 'Do (C)' }, { pc: 7, lbl: 'Sol (G)' }, { pc: 2, lbl: 'Re (D)' },
        { pc: 9, lbl: 'La (A)' }, { pc: 4, lbl: 'Mi (E)' },  { pc: 5, lbl: 'Fa (F)' }
      ];
      const diatonicCardsHtml = diatonicDegrees.map(deg => {
        const chordPc = (keyObj.pc + deg.semi) % 12;
        const cKey = LATARSKI_KEYS.find(k => k.pc === chordPc) || LATARSKI_KEYS[0];
        const cObj = getChordBuilderObj(deg.typeId);
        const tones = buildTransposedTones(cObj.tones, chordPc, keyObj.preferFlats);
        const sym = `${cKey.sym}${cObj.sym}`;
        const preferOpen = [0, 2, 4, 7, 9].includes(chordPc) && deg.typeId !== 'dim';
        const stepStr = formatStepStructure(tones, false);
        return `
          <div class="diagram-box">
            <div class="text-base font-extrabold text-slate-900">${sym} <span class="text-amber-700 font-mono-tab">(${deg.roman})</span></div>
            <div class="text-[11px] text-slate-500">${deg.func} · ${tones.map(t => t.note).join('–')}</div>
            ${stepStr ? `<div class="text-[10px] font-mono-tab text-amber-800 mb-1">${cObj.formula} · ${stepStr}</div>` : ''}
            ${renderMiniVisual(tones, chordPc, preferOpen ? 'open' : 'movable', preferOpen ? 0 : (chordPc === 5 || chordPc === 6 ? 0 : 1), cObj.id)}
            <div class="no-print mt-1">${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, chordPc, 'chord'), mode: 'chord', label: 'Oír', compact: true })}</div>
          </div>
        `;
      }).join('');

      // SECCIÓN 5: BIBLIA COMPLETA DE VOICINGS EN TODO EL MÁSTIL (67 Especies)
      const families = ['Mayor', 'Menor', 'Dominante', 'Disminuido', 'Aumentado', 'Suspendidos / Power'];
      const q = chordsBookState.search.trim().toLowerCase();
      const filteredCatalog = CHORD_LIBRARY_CATALOG.filter(c => {
        if (chordsBookState.familyFilter !== 'all' && c.family !== chordsBookState.familyFilter) return false;
        if (!q) return true;
        return c.name.toLowerCase().includes(q) || c.sym.toLowerCase().includes(q) || c.formula.toLowerCase().includes(q);
      });

      const getScaleForChordId = (cid) => {
        if (['maj7#11', 'maj9#11', 'maj13#11', '6#11'].includes(cid)) return { id: 'sp-4', label: 'Lidia' };
        if (['maj', '6', '6/9', 'add9', 'maj7', 'maj9', 'maj11', 'maj13', 'maj13add9'].includes(cid)) return { id: 'sp-1', label: 'Jónica / Mayor' };
        if (['mmaj7', 'mmaj9'].includes(cid)) return { id: 'sp-8', label: 'Menor Armónica' };
        if (['m6', 'm6/9'].includes(cid)) return { id: 'sp-15', label: 'Menor Melódica' };
        if (['m7#5'].includes(cid)) return { id: 'sp-6', label: 'Eólica' };
        if (['min', 'madd9', 'madd9/11', 'm7', 'm9', 'm9add11', 'm11', 'm13', 'm13add9'].includes(cid)) return { id: 'sp-2', label: 'Dórica' };
        if (['7b9', '7b13', '13b9'].includes(cid)) return { id: 'sp-12', label: 'Mixolidia b9 b13' };
        if (['7#9', '7b9b5', '7#9b5', '7#5#9', '7#5b9', '13#9'].includes(cid)) return { id: 'sp-21', label: 'Alterada' };
        if (['7#11', '9#11', '13#11', '7b5', '9b5', '13b5', '11b5'].includes(cid)) return { id: 'sp-18', label: 'Lidia Dominante' };
        if (['7', '9', '11', '13', '13add9', '7sus4', '9sus4', '13sus4', '13add9sus4', 'sus4', 'sus2'].includes(cid)) return { id: 'sp-5', label: 'Mixolidia' };
        if (['m7b5', 'm9b5'].includes(cid)) return { id: 'sp-7', label: 'Locria' };
        if (['dim', 'dim7', 'dim9', 'dim11'].includes(cid)) return { id: 'sp-26', label: 'Disminuida W/H' };
        if (['maj7#5'].includes(cid)) return { id: 'sp-10', label: 'Jónica #5' };
        if (['aug', '7#5', '9#5', '13#5', 'aug#11'].includes(cid)) return { id: 'sp-28', label: 'Tonos Enteros' };
        if (cid === '5') return { id: 'sp-23', label: 'Pentatónica Menor' };
        return { id: 'sp-1', label: 'Mayor' };
      };

      const bibleCardsHtml = filteredCatalog.map(cObj => {
        const tones = buildTransposedTones(cObj.tones, keyObj.pc, keyObj.preferFlats);
        const sym = `${keyObj.sym}${cObj.sym}`;
        const recScale = getScaleForChordId(cObj.id);
        const bibleStrip = buildFormulaTheoryStripHTML(tones, {
          isScale: false,
          keyName: keyObj.sym,
          label: sym,
          extraRightHtml: `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`
        });
        return `
          <div id="chord-bible-${cObj.id}" class="scroll-mt-24 py-5 border-b border-dashed border-slate-300 last:border-b-0 avoid-break transition-colors">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-amber-700 mr-2">${cObj.family}</span>
                <span class="text-xl font-extrabold text-slate-900 font-mono-tab">${sym}</span>
                <span class="text-sm font-semibold text-slate-600 ml-1">— ${cObj.name}</span>
              </div>
              <div class="no-print flex flex-wrap items-center gap-1.5">
                <button type="button" data-open-scale-part7="${recScale.id}" data-open-scale-key="${keyObj.pc}"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-700 hover:bg-amber-800 text-white transition cursor-pointer"
                  title="Abrir escala ${keyObj.sym} ${recScale.label} en Parte VII (Scale Patterns)">
                  Escala ${recScale.label} (P.VII) →
                </button>
                <button type="button" data-open-in-fb-chord="${cObj.id}" data-open-in-fb-key="${keyObj.pc}" data-open-in-fb-style="${cObj.id === '5' ? 'barre' : (tones.length >= 4 ? 'seventh' : 'triads')}"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer">
                  Ver en ${isPiano ? 'Teclado' : 'Diapasón'} →
                </button>
              </div>
            </div>
            ${bibleStrip}
            <div class="chord-bible-body" data-bible-chord-id="${cObj.id}" data-bible-key-pc="${keyObj.pc}">
              <div class="text-xs text-slate-400 italic py-4">Cargando voicings a lo largo del mástil...</div>
            </div>
          </div>
        `;
      }).join('');

      // SECCIÓN 6: TENSIONES, SUPERPOSICIÓN Y ARMONÍA MELÓDICA (Págs. 325–331)
      const domPc = (keyObj.pc + 7) % 12;
      const domKey = LATARSKI_KEYS.find(k => k.pc === domPc) || LATARSKI_KEYS[0];
      const b3DomPc = (domPc + 8) % 12; // b6 del dominante (= Eb sobre G7alt)
      const b3DomKey = LATARSKI_KEYS.find(k => k.pc === b3DomPc) || LATARSKI_KEYS[0];

      const tensionFamilies = [
        { title: `Maj7 y Tensiones (${keyObj.sym}maj7)`, tones: [[0,'1'],[4,'3'],[7,'5'],[11,'7'],[2,'9'],[6,'#11'],[9,'13']], chordDegs: ['1','3','5','7'] },
        { title: `Dom7 y Tensiones (${keyObj.sym}7)`, tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']], chordDegs: ['1','3','5','b7'] },
        { title: `Altered Dom7 (${keyObj.sym}7alt)`, tones: [[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9'],[3,'#9'],[6,'#11'],[8,'b13']], chordDegs: ['1','3','5','b7'] },
        { title: `min7 y Tensiones (${keyObj.sym}m7)`, tones: [[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']], chordDegs: ['1','b3','5','b7'] }
      ];

      const melodicEx1 = buildTechEvents([
        { chord: [[1,7],[3,8]], durBeats: 0.5 }, { chord: [[1,11],[4,7]], durBeats: 0.5 },
        { chord: [[2,11],[5,7]], durBeats: 0.5 }, { chord: [[3,9],[5,9]], durBeats: 0.5 },
        { chord: [[3,9],[5,11]], durBeats: 0.5 }, { chord: [[3,13],[5,12]], durBeats: 0.5 },
        { chord: [[3,11],[5,11]], durBeats: 0.5 }, { chord: [[3,6],[5,7]], durBeats: 0.5 },
        { chord: [[3,8],[5,7]], durBeats: 4 }
      ], { transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });
      const bbLydianVamp = buildTechEvents([
        [0,6,'','Π',{durBeats:1}], { chord: [[2,7],[4,5]], durBeats: 1, tech: '7+#4' }, { chord: [[2,7],[4,5]], durBeats: 1 },
        [0,6,'','Π',{durBeats:1}], { chord: [[2,7],[3,7]], durBeats: 1, tech: '7+3' }, { chord: [[2,7],[3,7]], durBeats: 1 }
      ], { transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });

      // SECCIÓN 7: TABLA MAESTRA DE FÓRMULAS
      const tableRowsHtml = CHORD_LIBRARY_CATALOG.map(cObj => {
        const tones = buildTransposedTones(cObj.tones, keyObj.pc, keyObj.preferFlats);
        return `
          <tr>
            <td class="border border-slate-200 px-3 py-1.5 font-mono-tab font-bold text-amber-800">${keyObj.sym}${cObj.sym}</td>
            <td class="border border-slate-200 px-3 py-1.5 font-semibold">${cObj.name}</td>
            <td class="border border-slate-200 px-3 py-1.5 text-xs text-slate-600">${cObj.family}</td>
            <td class="border border-slate-200 px-3 py-1.5 font-mono-tab text-xs">${cObj.formula}</td>
            <td class="border border-slate-200 px-3 py-1.5 font-mono-tab text-xs font-bold">${tones.map(t => t.note).join(' · ')}</td>
          </tr>
        `;
      }).join('');

      root.innerHTML = `
        <section id="sec-chords-open" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-5">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 1 · FaChords &amp; Buck Brown</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Acordes Abiertos Esenciales (Open Chords)</h3>
            <p class="text-sm text-slate-600 mt-1">Posiciones fundamentales cerca de la cejuela adaptadas automáticamente a tu afinación activa (${isPiano ? 'Piano' : getActiveTuningObj().name})${keyObj.pc !== 0 ? ` · transpuestos a <strong>${keyObj.name}</strong>` : ''}.</p>
          </div>
          <div class="no-print flex flex-wrap items-center justify-between gap-2 mb-4">
            <span class="text-xs text-slate-500">Pulso base para acompañar acordes abiertos</span>
            <button type="button" data-load-metro-bpm="84" data-metro-sync-key="chords-open" data-metro-auto="1"
              class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition ${activeSyncState.key === 'chords-open' ? 'metro-synced-btn' : ''}">
              ⏱ Cargar 84 BPM
            </button>
          </div>
          ${openGroupsHtml}
        </section>

        <section id="sec-chords-movable" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 2 · Formas Móviles (E y A)</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Cejillas y Formas Móviles en ${keyObj.name}</h3>
            <p class="text-sm text-slate-600 mt-1">Una misma forma sin cuerdas al aire se desliza por todo el mástil: <strong>Forma E (6.ª cuerda)</strong> y <strong>Forma A (5.ª cuerda)</strong>.</p>
          </div>
          ${movableHtml}
        </section>

        <section id="sec-chords-tnv" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 3 · Ultimate Guitar Chord Bible (TNV)</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Three-Note Voicings (Shell Voicings) en ${keyObj.name}</h3>
            <p class="text-sm text-slate-600 mt-1">Los 4 tipos esenciales sin 5.ª (<code>Maj7</code>, <code>7</code>, <code>min7</code>, <code>6</code>) en sus 6–7 posiciones ascendentes por el diapasón (ideales para Jazz, Comping y Bossanova).</p>
          </div>
          ${tnvHtml}
        </section>

        <section id="sec-chords-inkey" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 4 · Diatonic Harmony (Pág. 324)</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Acordes Diatónicos de ${keyObj.name} Mayor y Menor Armónica</h3>
              <p class="text-sm text-slate-600 mt-1">Mayor: <strong>I, IV, V</strong> (M) · <strong>ii, iii, vi</strong> (m) · <strong>vii°</strong> (dism). Menor Armónica: <code>${hmDiatonicDegrees.map(d => `${pcToNote((keyObj.pc + d.semi) % 12, keyObj.preferFlats)}${getChordBuilderObj(d.typeId).sym} (${d.roman})`).join(' · ')}</code>.</p>
            </div>
            <div class="no-print flex flex-wrap items-center gap-1.5">
              <span class="text-xs font-bold text-slate-500 mr-1">Tonalidades clásicas:</span>
              ${classicKeys.map(ck => `
                <button type="button" data-chords-quick-key="${ck.pc}" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${ck.pc === keyObj.pc ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300 hover:border-amber-600'}">${ck.lbl}</button>
              `).join('')}
            </div>
          </div>
          <div class="${isPiano ? 'chords-grid-2' : 'chords-grid-4'}">${diatonicCardsHtml}</div>
        </section>

        <section id="sec-chords-gallery" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 5 · The Ultimate Guitar Chord Bible</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Biblia Completa: ${totalSpecies} Especies · Todos los Voicings en ${keyObj.name}</h3>
            <p class="text-sm text-slate-600 mt-1">Todas las posiciones tocables desde traste 0 al 16 (con insignia <strong>★ 1–3</strong> para las digitaciones más útiles y cómodas).</p>
          </div>

          <div class="no-print bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-1.5">
              <button type="button" data-chords-fam="all" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${chordsBookState.familyFilter === 'all' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300'}">Todas (${totalSpecies})</button>
              ${families.map(f => `<button type="button" data-chords-fam="${f}" class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${chordsBookState.familyFilter === f ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300'}">${f}</button>`).join('')}
            </div>
            <input id="chordsBibleSearch" type="text" value="${chordsBookState.search}" placeholder="Buscar especie (Maj13#11, 7b9b5, dim9...)" class="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white min-w-[220px]" />
          </div>

          <div>${bibleCardsHtml || '<p class="text-sm text-slate-500 italic">No hay especies que coincidan con el filtro.</p>'}</div>
        </section>

        <section id="sec-chords-tensions" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 6 · Apéndices Teóricos (Págs. 325–331)</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Tensiones de Acordes de 7.ª, Superposición y Armonía Melódica</h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            ${tensionFamilies.map(tf => {
              const tTones = buildTransposedTones(tf.tones, keyObj.pc, keyObj.preferFlats);
              return `
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 avoid-break">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div class="text-sm font-extrabold text-slate-900">${tf.title}</div>
                    ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Oír Tensiones', compact: true })}
                  </div>
                  <div class="text-[11px] font-mono-tab text-amber-800 mb-1.5">
                    <strong>Fórmula:</strong> ${tTones.map(t => t.deg).join(' – ')} · <strong>Notas:</strong> ${tTones.map(t => t.note).join(' – ')}
                  </div>
                  <div class="staff-container">${renderStructureStaffSVG(tTones, tf.title, new Set(tf.chordDegs), keyObj.pc)}</div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="bg-amber-50/70 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 mb-6 space-y-1.5">
            <div><strong>Superposición Diatónica (Pág. 326):</strong> Sobre el V7 de ${keyObj.name} (<strong>${domKey.sym}7</strong>), puedes arpegiar cualquiera de los otros 6 acordes diatónicos de ${keyObj.name} Mayor para resaltar tensiones (ej. <code>${pcToNote((keyObj.pc+2)%12,keyObj.preferFlats)}m7</code> = 5–b7–9–11 · <code>${pcToNote((keyObj.pc+9)%12,keyObj.preferFlats)}m7</code> = 9–11–13–R · <code>${pcToNote((keyObj.pc+11)%12,keyObj.preferFlats)}m7b5</code> = 3–5–b7–13).</div>
            <div><strong>Superposición No-Diatónica:</strong> Sobre <strong>${domKey.sym}7alt</strong>, superponer <strong>${b3DomKey.sym} Lidia Aumentada</strong> (a 6.ª menor / b13 del acorde) resalta <code>b13, b7, R, 9, 3, 11, 5</code>.</div>
          </div>

          <div class="mb-6 avoid-break" data-sync-scope="chords-melodic-harmony">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <h4 class="text-base font-extrabold text-slate-900">Armonía Melódica — ${keyObj.pc === 0 ? 'EMaj7' : transposeChordText('EMaj7', keyObj.pc, keyObj.preferFlats)} en Intervalos de 6.as y 7.as (Pág. 330)</h4>
              ${buildSongsterrTabBarHTML('chords-melodic-harmony', 84)}
            </div>
            <div class="staff-container mb-1.5">${renderExerciseStaffSVG(melodicEx1, { triplet: false })}</div>
            ${isHarmonica
              ? `<div class="piano-guide-block">${formatHarmonicaGuideHTML(melodicEx1, currentHarmonicaKeyPc)}</div>`
              : (isPiano
                ? `<div class="piano-guide-block">${formatPianoGuide(melodicEx1)}</div>`
                : `<div class="tab-svg-wrap">${renderTabSVG(melodicEx1, { triplet: false, fullLength: true })}</div>`)}
          </div>

          <div class="avoid-break" data-sync-scope="chords-bb-lydian-vamp">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <h4 class="text-base font-extrabold text-slate-900">Creating Vamps — ${keyObj.pc === 0 ? 'Bb' : pcToNote((10 + keyObj.pc) % 12, keyObj.preferFlats)} Lydian Vamp 3/4 (Pedal + 3, #4, 7 · Pág. 331)</h4>
              ${buildSongsterrTabBarHTML('chords-bb-lydian-vamp', 92)}
            </div>
            <div class="staff-container mb-1.5">${renderExerciseStaffSVG(bbLydianVamp, { triplet: true })}</div>
            ${isHarmonica
              ? `<div class="piano-guide-block">${formatHarmonicaGuideHTML(bbLydianVamp, currentHarmonicaKeyPc)}</div>`
              : (isPiano
                ? `<div class="piano-guide-block">${formatPianoGuide(bbLydianVamp)}</div>`
                : `<div class="tab-svg-wrap">${renderTabSVG(bbLydianVamp, { triplet: true, fullLength: true })}</div>`)}
          </div>
        </section>

        <section id="sec-chords-formulas" class="lesson-card" data-part="3">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Parte III · Sección 7 · Referencia Completa</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Tabla Maestra de las ${totalSpecies} Fórmulas de Acordes (${keyObj.name})</h3>
            <p class="text-xs text-slate-600 mt-1">Lectura de diagramas (Pág. 7): <code>R / 1</code> = Tónica · <code>X</code> = Cuerda muteada · Franja sombreada = Cejilla (Barre) · <code>aug</code> (+) = Aumentado · <code>dim</code> (°) = Disminuido · <code>sus</code> = Suspendido.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm border-collapse border border-slate-200">
              <thead>
                <tr class="bg-slate-100 text-slate-800">
                  <th class="border border-slate-200 px-3 py-2 text-left">Cifrado</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Nombre</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Familia</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Fórmula Interválica</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Notas en ${keyObj.name}</th>
                </tr>
              </thead>
              <tbody>${tableRowsHtml}</tbody>
            </table>
          </div>
        </section>
      `;

      const srch = document.getElementById('chordsBibleSearch');
      if (srch) {
        srch.addEventListener('input', e => {
          chordsBookState.search = e.target.value;
          const pos = e.target.selectionStart;
          renderChordsBook();
          const newInp = document.getElementById('chordsBibleSearch');
          if (newInp) { newInp.focus(); try { newInp.setSelectionRange(pos, pos); } catch (_) {} }
        });
      }

      applyViewModeVisibility();
      setupChordsBibleObserver();
    }
    /* =========================================================================
       8C. PARTE VII: SCALE PATTERNS (DON LATARSKI — 29 ESCALAS + APÉNDICE)
       ========================================================================= */
    const LATARSKI_SCALE_PATTERNS = [
      // Modos de la Escala Mayor (7)
      { id:'sp-1',  page:10, family:'Modos de la Escala Mayor', name:'Major / Ionian (#1)', formula:'1-2-3-4-5-6-7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']],
        alt:'Major scale', use:'Acordes mayores sin alteraciones: maj triads, maj6, maj7, maj6/9, maj9, maj6/7, maj add9 (función tónica).', example:'G Ionian sobre G, Gmaj7, Gmaj9.' },
      { id:'sp-2',  page:12, family:'Modos de la Escala Mayor', name:'Dorian (#2)', formula:'1-2-b3-4-5-6-b7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Ninguno', use:'Acordes menores con 6.ª mayor o sin alteraciones: m, m6, m6/9, m7, m9, m11, m13 (muy común como grado II).', example:'A Dorian sobre Am7, Am9, Am11.',
        note:'Los patrones de A Dórico son idénticos a los de G Jónico; la diferencia es el énfasis: orienta tu fraseo hacia la nueva tónica.' },
      { id:'sp-3',  page:14, family:'Modos de la Escala Mayor', name:'Phrygian (#3)', formula:'1-b2-b3-4-5-b6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']],
        alt:'Ninguno', use:'Acordes m7 (grado III en mayor) y sobre sus4, sus7 o tríada mayor como tónica para lograr sonoridad española/flamenca.', example:'B Phrygian sobre Bm7, Bsus4 o B.',
        note:'Los patrones de B Frigio son idénticos a los de A Dórico; orienta tu fraseo hacia la tónica del modo Frigio.' },
      { id:'sp-4',  page:16, family:'Modos de la Escala Mayor', name:'Lydian (#4)', formula:'1-2-3-#4-5-6-7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']],
        alt:'Ninguno', use:'Acordes maj7#4, maj7b5, maj7#11 y acordes mayores en función I o IV (muchos jazzistas la prefieren sobre Jónica).', example:'C Lydian sobre Cmaj7#11, Cmaj7#4.',
        note:'Los patrones de C Lidio son idénticos a los de B Frigio; la diferencia está en enfatizar la tónica del modo Lidio.' },
      { id:'sp-5',  page:18, family:'Modos de la Escala Mayor', name:'Mixolydian (#5)', formula:'1-2-3-4-5-6-b7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Ninguno', use:'Dominantes sin alteraciones (7, 9, 11, 13) y acordes sus4, sus7, sus9, sus13. Muy blusera.', example:'D Mixolydian sobre D7, D9, D7sus4.',
        note:'Los patrones de D Mixolidio son idénticos a los de C Lidio; orienta tu fraseo hacia la tónica dominante.' },
      { id:'sp-6',  page:20, family:'Modos de la Escala Mayor', name:'Aeolian (#6)', formula:'1-2-b3-4-5-b6-b7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']],
        alt:'Natural Minor', use:'Acordes menores tónicos (m, m7, m7#5, m9, m11). Evitar sobre acordes con 6.ª mayor (m6, m13).', example:'E Aeolian sobre Em, Em7, Em9, Em11.',
        note:'Los patrones de E Eólico son idénticos a los de D Mixolidio; enfatiza la tónica menor natural.' },
      { id:'sp-7',  page:22, family:'Modos de la Escala Mayor', name:'Locrian (#7)', formula:'1-b2-b3-4-b5-b6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']],
        alt:'Ninguno', use:'Acordes semidisminuidos m7b5 (grado VII en tonalidad mayor o grado II en menor).', example:'F# Locrian sobre F#m7b5.',
        note:'Los patrones de F# Locrio son idénticos a los de E Eólico; orienta tu fraseo hacia la tónica semidisminuida.' },

      // Modos de la Escala Menor Armónica (7)
      { id:'sp-8',  page:24, family:'Modos de la Menor Armónica', name:'Harmonic Minor #1', formula:'1-2-b3-4-5-b6-7', 
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[8,'b6'],[11,'7']],
        alt:'Ninguno', use:'Acordes menores tónicos: m, m(add9) y m(maj7). Evitar sobre min6, min6/9, min7, min9, min11 y min13 por choque de notas (aunque puede usarse donde iría Eólica).', example:'G Harmonic Minor sobre Gm, Gm(add9), Gm(maj7).' },
      { id:'sp-9',  page:26, family:'Modos de la Menor Armónica', name:'Harmonic Minor #2', formula:'1-b2-b3-4-b5-6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[6,'b5'],[9,'6'],[10,'b7']],
        alt:'Ninguno en libro (Locrian nat6)', use:'Acordes semidisminuidos (m7b5).', example:'A Harmonic Minor #2 sobre Am7b5.' },
      { id:'sp-10', page:28, family:'Modos de la Menor Armónica', name:'Harmonic Minor #3', formula:'1-2-3-4-#5-6-7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[5,'4'],[8,'#5'],[9,'6'],[11,'7']],
        alt:'Ionian #5', use:'Acordes maj7 con 5.ª aumentada (maj7#5) en arreglos de jazz contemporáneo.', example:'Bb Harmonic Minor #3 sobre Bbmaj7#5.' },
      { id:'sp-11', page:30, family:'Modos de la Menor Armónica', name:'Harmonic Minor #4', formula:'1-2-b3-#4-5-6-b7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Dorian #4', use:'Tríadas menores, m7b5 y dominantes (7, 7#9, 7b5, 7#11) por su similitud con la escala de Blues.', example:'C Harmonic Minor #4 sobre Cm7, C7#9, C7#11.' },
      { id:'sp-12', page:32, family:'Modos de la Menor Armónica', name:'Harmonic Minor #5', formula:'1-b2-3-4-5-b6-b7',
        tones:[[0,'1'],[1,'b2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']],
        alt:'Phrygian Dominant / Frigia Española', use:'Dominantes alterados con #5 y/o b9 (7b9, 7#5, 7b5b9) o para superponer tensión sobre dom7/9/13.', example:'D Harmonic Minor #5 sobre D7b9, D7#5.' },
      { id:'sp-13', page:34, family:'Modos de la Menor Armónica', name:'Harmonic Minor #6', formula:'1-#2-♮3-#4-5-6-7',
        tones:[[0,'1'],[3,'#2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[11,'7']],
        alt:'Lydian #2', use:'Acordes maj7#11, maj7#4 y maj7b5 buscando un giro bluesy por la presencia del #2 (= b3 / #9).', example:'Eb Harmonic Minor #6 sobre Eb, Ebmaj7#4, Ebmaj7b5, Ebmaj7#11.' },
      { id:'sp-14', page:36, family:'Modos de la Menor Armónica', name:'Harmonic Minor #7', formula:'1-b2-b3-b4-b5-b6-bb7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[4,'b4'],[6,'b5'],[8,'b6'],[9,'bb7']],
        alt:'Ultralocrian', use:'Tríadas disminuidas y acordes disminuidos 7.ª (dim7).', example:'F# Harmonic Minor #7 sobre F#dim y F#dim7.' },

      // Modos de la Escala Menor Melódica Ascendente (7)
      { id:'sp-15', page:38, family:'Modos de la Menor Melódica', name:'Melodic Minor #1', formula:'1-2-b3-4-5-6-7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']],
        alt:'Jazz Minor', use:'Acordes menores tónicos: m, m6, m6/9, m(add9), m9, m11, m(maj7). Alternativa moderna a Eólica.', example:'G Melodic Minor sobre Gm6, Gm(maj7).' },
      { id:'sp-16', page:40, family:'Modos de la Menor Melódica', name:'Melodic Minor #2', formula:'1-b2-b3-4-5-6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[5,'4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Dorian b2', use:'Acordes menores (m6, m7, m11) especialmente si contienen 9.ª bemol (b9) o sus4(b9).', example:'A Melodic Minor #2 sobre Am7(b9).' },
      { id:'sp-17', page:42, family:'Modos de la Menor Melódica', name:'Melodic Minor #3', formula:'1-2-3-#4-#5-6-7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[9,'6'],[11,'7']],
        alt:'Lydian-Augmented', use:'Acordes maj7#5, maj7#11, maj7b5 (la 5.ª aumentada destaca el color moderno).', example:'Bb Lydian-Augmented sobre Bbmaj7#5.' },
      { id:'sp-18', page:44, family:'Modos de la Menor Melódica', name:'Melodic Minor #4', formula:'1-2-3-#4-5-6-b7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Lydian Dominant / Lydian b7', use:'Muy popular en Jazz sobre dominantes con #11 o b5: dom7, dom9, dom13, dom7#11, dom7b5.', example:'C Lydian-Dominant sobre C7#11, C9b5.' },
      { id:'sp-19', page:46, family:'Modos de la Menor Melódica', name:'Melodic Minor #5', formula:'1-2-3-4-5-b6-b7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[8,'b6'],[10,'b7']],
        alt:'Mixolydian b6', use:'Acordes dominantes con #5 (= b13) o b6/b13.', example:'D Mixolydian b6 sobre D7b13, D9#5.' },
      { id:'sp-20', page:48, family:'Modos de la Menor Melódica', name:'Melodic Minor #6', formula:'1-2-b3-4-b5-b6-b7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[10,'b7']],
        alt:'Locrian #2', use:'Acordes semidisminuidos (m7b5 y m9b5). Sonido más suave que Locria natural.', example:'E Locrian #2 sobre Em7b5, Em9b5.' },
      { id:'sp-21', page:50, family:'Modos de la Menor Melódica', name:'Melodic Minor #7', formula:'1-b2-b3-b4-b5-b6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[4,'b4'],[6,'b5'],[8,'b6'],[10,'b7']],
        alt:'Super Locrian / Altered Scale', use:'Cualquier dominante alterado (#5, b5, #11, #9, b9).', example:'F# Altered sobre F#7alt, F#7b5b9, F#7#5#9.',
        note:'Las primeras 4 notas pueden verse como parte de una escala disminuida (H/W) y el resto como una escala tonal (Whole Tone).' },

      // Pentatónicas (2)
      { id:'sp-22', page:52, family:'Escalas Pentatónicas', name:'Major Pentatonic', formula:'1-2-3-5-6',
        tones:[[0,'1'],[2,'2'],[4,'3'],[7,'5'],[9,'6']],
        alt:'Ninguno', use:'Tríadas mayores, maj7, add9, maj9 y dominantes 7/9/13.', example:'G Major Pentatonic sobre G, Gmaj7, Cmaj9 (desde su 5.ª).',
        secondary: [
          ['maj9', 'Iniciar en la 5.ª del acorde'], ['maj13', 'Iniciar en la 9.ª del acorde'],
          ['min7', 'Iniciar en la 3.ª del acorde'], ['min9', 'Iniciar en la 7.ª del acorde'],
          ['min13', 'Iniciar en la 11.ª del acorde'], ['sus7', 'Iniciar en 4.ª o 7.ª del acorde'],
          ['dom7#9', 'Iniciar en #9 del acorde'], ['dom7#5#9', 'Iniciar en 4.ª aumentada sobre la tónica']
        ]
      },
      { id:'sp-23', page:54, family:'Escalas Pentatónicas', name:'Minor Pentatonic', formula:'1-b3-4-5-b7',
        tones:[[0,'1'],[3,'b3'],[5,'4'],[7,'5'],[10,'b7']],
        alt:'Rock Scale', use:'Acordes menores sin alteraciones, tríadas mayores, power chords (5) y dominantes alterados o no.', example:'E Minor Pentatonic sobre Em7, E5, E7.',
        secondary: [
          ['min7', 'Iniciar en la 5.ª del acorde'], ['min9', 'Iniciar en la 5.ª del acorde'],
          ['min11', 'Iniciar en 5.ª o 9.ª del acorde'], ['min6', 'Iniciar en la 9.ª del acorde']
        ]
      },

      // Escalas de Blues (2)
      { id:'sp-24', page:56, family:'Escalas de Blues', name:'Blues Type A (Major)', formula:'1-2-b3-♮3-5-6',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[4,'3'],[7,'5'],[9,'6']],
        alt:'Major Blues', use:'Cercana a la Pentatónica Mayor con la 3.ª menor como nota de paso blusera. Ideal sobre tríadas mayores, 6, 7, 9 y 13.', example:'G Blues Type A sobre G, G6, Gm6, G7, G9, G13.' },
      { id:'sp-25', page:58, family:'Escalas de Blues', name:'Blues Type B (Minor)', formula:'1-b3-4-#4-5-b7',
        tones:[[0,'1'],[3,'b3'],[5,'4'],[6,'#4'],[7,'5'],[10,'b7']],
        alt:'The Blues Scale', use:'La escala más usada en Pop, Rock y Jazz: power chords, tríadas mayores, acordes menores sin alterar y dominantes (alterados o no).', example:'E Blues Type B sobre E7, E9, Esus7, E13, E7b5, E7#9, E, Emaj6, Emaj7, Em, Em6, Em7, Em9 y Em11.' },

      // Simétricas y Cromática (4)
      { id:'sp-26', page:60, family:'Simétricas y Cromática', name:'Diminished W/H (Tono – Semitono)', formula:'1-2-b3-4-b5-b6-♮6-7',
        tones:[[0,'1'],[2,'2'],[3,'b3'],[5,'4'],[6,'b5'],[8,'b6'],[9,'6'],[11,'7']],
        alt:'Double Diminished Scale', use:'Acordes disminuidos 7.ª (dim7). Al ser simétrica de 8 notas, sirve para 4 acordes dim7.', example:'G Diminished W/H sobre Gdim7, Bbdim7, C#dim7, Edim7.',
        note:'Este patrón se repite cada 3 trastes (tercera menor). Además es una escala de 8 notas (la mayoría del libro tiene 7).' },
      { id:'sp-27', page:62, family:'Simétricas y Cromática', name:'Diminished H/W (Semitono – Tono)', formula:'1-b2-b3-♮3-#4-5-6-b7',
        tones:[[0,'1'],[1,'b2'],[3,'b3'],[4,'3'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
        alt:'Dominant Diminished', use:'Acordes dominantes con b9, #9, b5 y #11 (o superpuesta sobre dominantes sin alterar).', example:'A Diminished H/W sobre A7, A9, A13, A7b9, A7#9, A7b5, A7#11 y A7b5b9.',
        note:'Esta escala simétrica de 8 notas se repite exactamente cada 3 trastes.' },
      { id:'sp-28', page:64, family:'Simétricas y Cromática', name:'Whole Tone (Tonos Enteros)', formula:'1-2-3-#4-#5-b7',
        tones:[[0,'1'],[2,'2'],[4,'3'],[6,'#4'],[8,'#5'],[10,'b7']],
        alt:'Augmented Scale', use:'Escala simétrica de 6 notas (solo existen 2 transposiciones en toda la guitarra). Dominantes con #4, b5, #5 y #11.', example:'G Whole Tone sobre G7, G7b5, G7#5, G7#11, G9#11, G9b5, G9#5, G13b5, G13#11 y G13#5.' },
      { id:'sp-29', page:66, family:'Simétricas y Cromática', name:'Chromatic Scale (12 Notas)', formula:'1-b2-2-b3-3-4-b5-5-b6-6-b7-7',
        tones:[[0,'1'],[1,'b2'],[2,'2'],[3,'b3'],[4,'3'],[5,'4'],[6,'b5'],[7,'5'],[8,'b6'],[9,'6'],[10,'b7'],[11,'7']],
        alt:'Ninguno', use:'Calentamiento técnico, notas de paso/transición entre ideas o sobre acordes dim7 para inyectar cromatismo.', example:'Cromática ascendente/descendente en 4 notas por cuerda (Forma 1) y diagonal en 3 notas por cuerda (Forma 2).' }
    ];

    const LATARSKI_CHORD_SCALE_CHART = [
      ['maj triads, maj6, maj7, maj6/9, maj9, maj add9', '1. Major Pentatonic · 2. Maj Pentatonic sobre 2.ª · 3. Maj Pentatonic sobre 4.ª · 4. Maj Pentatonic sobre 5.ª · 5. Min Pentatonic sobre 3.ª · 6. Min Pentatonic sobre 7.ª · 7. Ionian · 8. Lydian · 9. Harmonic Minor #6 · 10. Blues (Type A y B)'],
      ['maj7b5, maj7#4, maj7#11', '1. Lydian · 2. Harmonic Minor #3 · 3. Harmonic Minor #6 · 4. Minor Pentatonic sobre 7.ª del acorde'],
      ['maj7#5', '1. Melodic Minor #3 (Lydian-Augmented) · 2. Harmonic Minor #3 · 3. Harmonic Minor #6'],
      ['suspended 2, sus4, sus7, sus9, sus13', '1. Ionian · 2. Minor Pentatonic sobre 2.ª · 3. Phrygian · 4. Mixolydian · 5. Harmonic Minor #5 · 6. Minor Pentatonic sobre tónica · 7. Blues (Type B)'],
      ['min triads, min7, min9, min add9', '1. Dorian · 2. Aeolian · 3. Min Pentatonic (tónica) · 4. Min Pentatonic sobre 5.ª · 5. Blues (Type B) · 6. Phrygian · 7. Harmonic Minor (tónica) · 8. Harmonic Minor #4 · 9. Melodic Minor (tónica) · 10. Melodic Minor #2 · 11. Maj Pentatonic sobre 3.ª · 12. Diminished W/H (tónica)'],
      ['min6, min6/9, min6/7, min13', '1. Dorian · 2. Minor Pentatonic (tónica) · 3. Minor Pentatonic sobre 2.ª · 4. Melodic Minor (tónica) · 5. Melodic Minor #2 · 6. Blues (Type B) · 7. Major Pentatonic sobre 4.ª'],
      ['min11', '1. Dorian · 2. Aeolian · 3. Minor Pentatonic (tónica) · 4. Minor Pentatonic sobre 5.ª · 5. Harmonic Minor (tónica) · 6. Blues (Type B)'],
      ['min#7 (m/maj7)', '1. Melodic Minor (tónica) · 2. Harmonic Minor (tónica) · 3. Whole Tone sobre 7.ª · 4. Harmonic Minor #4'],
      ['min7b5 (ø)', '1. Locrian · 2. Blues (Type B) · 3. Harmonic Minor #2 · 4. Harmonic Minor sobre 7.ª · 5. Melodic Minor sobre 3.ª · 6. Melodic Minor #6 (Locrian #2) · 7. Melodic Minor #7 · 8. Diminished W/H (tónica)'],
      ['min9b5', '1. Melodic Minor #6 (Locrian #2)'],
      ['dom7, dom9, dom13', '1. Mixolydian · 2. Major Pentatonic (tónica) · 3. Minor Pentatonic (tónica) · 4. Whole Tone (tónica) · 5. Diminished H/W (tónica) · 6. Blues (Type A y B)'],
      ['dom7b9(sus4)', '1. Phrygian · 2. Harmonic Minor #5 (Phrygian Dominant)'],
      ['dom7b5, dom7#4, dom7#11', '1. Whole Tone (tónica) · 2. Melodic Minor #4 (Lydian b7) · 3. Melodic Minor #7 (Altered) · 4. Harmonic Minor #5'],
      ['dom7#5, augmented 7, aug triad, dom9#5', '1. Whole Tone (tónica) · 2. Melodic Minor #5 (Mixolydian b6) · 3. Melodic Minor #7 (Altered) · 4. Melodic Minor #4'],
      ['dom7b9', '1. Diminished H/W (tónica) · 2. Chromatic · 3. Harmonic Minor (tónica) · 4. Harmonic Minor #5 · 5. Melodic Minor #7 (Altered)'],
      ['dom7#9', '1. Blues (Type B) · 2. Diminished H/W (tónica) · 3. Minor Pentatonic (tónica) · 4. Major Pentatonic sobre 3.ª · 5. Harmonic Minor #5 · 6. Melodic Minor #7 (Altered)'],
      ['dom7b9#9', '1. Diminished H/W (tónica) · 2. Harmonic Minor #7 · 3. Melodic Minor #7 (Altered)'],
      ['Altered (7b5b9, 7b5#9, 7#5b9, 9#5#9)', '1. Melodic Minor #7 (Super Locrian) · 2. Minor Pentatonic sobre b3 · 3. Major Pentatonic sobre #4 · 4. Chromatic'],
      ['suspended 4, sus7, sus9, sus11, sus13 (Dom. · p.71)', '1. Mixolydian · 2. Phrygian · 3. Minor Pentatonic sobre 2.ª · 4. Minor Pentatonic sobre 5.ª · 5. Major Pentatonic sobre 4.ª · 6. Major Pentatonic sobre 7.ª'],
      ['diminished triad, diminished 7', '1. Diminished W/H (tónica) · 2. Chromatic · 3. Harmonic Minor #7']
    ];
    const JORGE_FERNANDEZ_SCALES = [
      {
        id: 'jf-dim-pent-asc',
        name: 'Pentatónica Disminuida Ascendente',
        formula: '1 · b3 · b5 · b6 · 7',
        tones: [[0,'1'],[3,'b3'],[6,'b5'],[8,'b6'],[11,'7']],
        use: 'Sigue la lógica del arpegio disminuido desde el pentatonismo (ej. sobre VII°7 en modo menor).'
      },
      {
        id: 'jf-dim-pent-desc',
        name: 'Pentatónica Disminuida Descendente',
        formula: '1 · b2 · b3 · b5 · #5',
        tones: [[0,'1'],[1,'b2'],[3,'b3'],[6,'b5'],[8,'#5']],
        use: 'Variante descendente sobre acordes disminuidos de paso.'
      },
      {
        id: 'jf-eneafona',
        name: 'Escala Eneáfona (Félix Santos Guindel)',
        formula: '1 · 2 · #2 · 3 · 4 · #4 · 5 · 6 · b7',
        tones: [[0,'1'],[2,'2'],[3,'#2'],[4,'3'],[5,'4'],[6,'#4'],[7,'5'],[9,'6'],[10,'b7']],
        use: 'Pentatónica Mayor (1-2-3-5-6) enriquecida con notas de aproximación (#2/b3, 4, #4, b7) que resuelven hacia las notas estructurales.'
      }
    ];

    const ENEAFONA_RESOLUTIONS = [
      {
        title: '1. Resolución de b3 (b3 → 2 · eliminando la 3)',
        bpm: 80, triplet: true,
        raw: [
          { rest: true, durBeats: 2 },
          [2,2],[2,4],[3,2], [4,5],[4,4],[4,2], [3,4],[3,2],[2,3], [2,2],[1,5],[2,2], [2,4],[3,2,'','',{durBeats:1}]
        ]
      },
      {
        title: '2. Resolución de #2 (#2 → 3 · eliminando la 2)',
        bpm: 80, triplet: true,
        raw: [
          { rest: true, durBeats: 2 },
          [3,2],[4,1],[4,2], [3,2],[2,4],[2,2], [1,3],[1,4],[0,5], [0,5,'','',{durBeats:1}]
        ]
      },
      {
        title: '3. Resolución de 4 (4 → #2 → 3 · eliminando la 2)',
        bpm: 80, triplet: true,
        raw: [
          { rest: true, durBeats: 2 },
          [5,9],[5,10],[5,12], [5,8],[5,9],[4,10], [4,7],[4,5],[3,7], [3,5],[3,6],[2,7,'','',{durBeats:1}]
        ]
      },
      {
        title: '4. Resolución de #4 (3 → 4 → #4 → 5 y #2 → 3 · eliminando la 2)',
        bpm: 80, triplet: true,
        raw: [
          { rest: true, durBeats: 2 },
          [5,9],[5,10],[5,11],[5,12],[5,8],[5,9], [4,10],[4,7],[3,9],[3,6],[3,7],[3,8],[3,9],[3,5],[3,6],[2,7,'','',{durBeats:1}]
        ]
      },
      {
        title: '5. Resolución de b7 (b7 → 5 o b7 → 6 → 5 · sobre Blues o Maj7)',
        bpm: 80, triplet: true,
        raw: [
          { rest: true, durBeats: 2 },
          [4,5],[4,7],[4,8], [4,7],[4,5],[3,7], [3,5],[3,6],[2,7], [2,5],[2,4],[1,7], [1,4],[0,5,'','',{durBeats:1}]
        ]
      }
    ];

    /* =========================================================================
       8D. PARTE VIII: ENCICLOPEDIA RICH COCHRANE (ARPEGGIO & SCALE RESOURCES)
       ========================================================================= */
    const cochraneState = {
      chapterId: 'Cap. 4 · Escalas Comunes',
      groupId: 'c4-maj',
      modeIdx: 0,
      catalogChapterFilter: 'all',
      search: '',
      superArpId: 'maj7',
      superOffset: 5,
      cycleTab: 'parker'
    };

    const COCHRANE_DEG_NAMES = ['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'];
    const COCHRANE_INT_MAP = { 1:'s', 2:'t', 3:'mT', 4:'MT', 5:'Fo', 6:'Tr', 7:'Fi', 8:'m6', 9:'M6', 10:'m7', 11:'M7' };

    function parseDegToken(rawTok) {
      const norm = String(rawTok).trim().replace(/♯/g, '#').replace(/♭/g, 'b').replace(/^nat/, '♮');
      const m = norm.match(/^(bbb|bb|b|###|##|#|♮)?([1-7])$/);
      if (!m) return { semi: 0, deg: norm };
      const base = { '1':0, '2':2, '3':4, '4':5, '5':7, '6':9, '7':11 }[m[2]];
      const accMap = { 'bbb':-3, 'bb':-2, 'b':-1, '###':3, '##':2, '#':1, '♮':0 };
      const off = m[1] ? (accMap[m[1]] || 0) : 0;
      return { semi: ((base + off) % 12 + 12) % 12, deg: norm };
    }

    function parseCochraneDegrees(degStr) {
      return String(degStr).trim().split(/\s+/).filter(Boolean).map(parseDegToken);
    }

    function semisToBin(semis) {
      const bits = Array(12).fill('0');
      bits[0] = '1';
      semis.forEach(s => { bits[((s % 12) + 12) % 12] = '1'; });
      return bits.join('');
    }

    function binToSemis(bin) {
      const out = [];
      for (let i = 0; i < 12; i++) if (bin[i] === '1') out.push(i);
      return out;
    }

    function semisToCochraneDegStr(semis) {
      const set = new Set(semis);
      return semis.map(s => {
        if (s === 3 && set.has(4) && !set.has(2)) return '#2';
        if (s === 6 && !set.has(5) && (set.has(7) || set.has(4))) return '#4';
        if (s === 8 && !set.has(7) && set.has(9)) return '#5';
        if (s === 9 && !set.has(10) && !set.has(11) && set.has(8)) return 'bb7';
        return COCHRANE_DEG_NAMES[s];
      }).join(' ');
    }

    function semisToIntervalMap(semis) {
      if (semis.length <= 1) return '[12]';
      const diffs = [];
      for (let i = 0; i < semis.length; i++) {
        const next = i < semis.length - 1 ? semis[i + 1] : 12;
        const d = next - semis[i];
        diffs.push(COCHRANE_INT_MAP[d] || String(d));
      }
      return `[${diffs.join(', ')}]`;
    }

    function canonicalNecklace(bin) {
      let best = bin;
      for (let i = 1; i < 12; i++) {
        if (bin[i] === '1') {
          const rot = bin.slice(i) + bin.slice(0, i);
          if (rot > best) best = rot;
        }
      }
      return best;
    }

    function getCochraneCoscaleBin(bin) {
      const comp = bin.split('').map(b => b === '1' ? '0' : '1').join('');
      const idx = comp.indexOf('1');
      return idx < 0 ? bin : comp.slice(idx) + comp.slice(0, idx);
    }

    function getCochraneReflectionBin(bin) {
      const rev = bin.split('').reverse().join('');
      const idx = rev.indexOf('1');
      return idx < 0 ? bin : rev.slice(idx) + rev.slice(0, idx);
    }

    function getCochraneSpelling(semis) {
      const chordChecks = [
        { sym: 'Δ',   req: [0,4,7,11], clash: [3,10] },
        { sym: 'd',   req: [0,4,7,10], clash: [3,11] },
        { sym: 'm',   req: [0,3,7,10], clash: [4,11] },
        { sym: 'ø',   req: [0,3,6,10], clash: [4,7,11] },
        { sym: 'mΔ',  req: [0,3,7,11], clash: [4,10] },
        { sym: '°',   req: [0,3,6,9],  clash: [4,7,10,11] },
        { sym: '+',   req: [0,4,8,10], clash: [3,7,11] },
        { sym: 'db5', req: [0,4,6,10], clash: [3,7,11] }
      ];
      return semis.map(root => {
        const rel = new Set(semis.map(s => (s - root + 12) % 12));
        let exact = null, partial = null;
        for (const c of chordChecks) {
          if (c.req.every(r => rel.has(r))) { exact = c.sym; break; }
          const hits = c.req.filter(r => rel.has(r)).length;
          if (!partial && hits === 3 && !c.clash.some(cl => rel.has(cl))) partial = `[${c.sym}]`;
        }
        return `${COCHRANE_DEG_NAMES[root]}${exact || partial || ''}`;
      }).join('  ');
    }

    function getCochraneCagedWindows(rootPc) {
      let tuningDelta;
      if (currentInstrument === 'bass') {
        const nStr = STRING_OPEN_MIDI.length;
        const eIdx = nStr >= 5 && STRING_OPEN_MIDI[0] <= 25 ? 1 : 0;
        tuningDelta = (((28 - (STRING_OPEN_MIDI[eIdx] ?? 28)) % 12) + 12) % 12;
      } else {
        tuningDelta = 40 - STRING_OPEN_MIDI[0];
      }
      let r6 = (rootPc - 4 + 12) % 12 + tuningDelta;
      if (r6 <= 0) r6 += 12;
      const specs = [
        { shape: 'Forma C', offset: 3 },
        { shape: 'Forma A', offset: 6 },
        { shape: 'Forma G', offset: 8 },
        { shape: 'Forma E', offset: -1 },
        { shape: 'Forma D', offset: 1 }
      ];
      return specs.map(sp => {
        let s = r6 + sp.offset;
        while (s < 1) s += 12;
        while (s > 16) s -= 12;
        return { shape: sp.shape, win: [s, s + 4] };
      });
    }

    // Constructor para grupos cuyas rotaciones mantienen el orden cíclico de Mode 1
    function rotGroup(id, ch, name, note, baseDegs, modeNames, modeNotes = {}) {
      const semis = parseCochraneDegrees(baseDegs).map(x => x.semi);
      const modes = modeNames.map((mName, idx) => {
        if (idx === 0) return [mName, baseDegs, modeNotes[0] || ''];
        const r = semis[idx % semis.length];
        const rot = semis.map(s => (s - r + 12) % 12).sort((a, b) => a - b);
        return [mName, semisToCochraneDegStr(rot), modeNotes[idx] || ''];
      });
      return { id, ch, name, note, modes };
    }

    // Constructor compacto para variantes de Cap. 17–20 (Mode I..VI) y Cap. 14.5–15.10
    function symLabels(prefix, count) {
      const rom = ['I','II','III','IV','V','VI','VII','VIII'];
      return Array.from({ length: count }, (_, i) => `${prefix} ${rom[i]}`);
    }

    const COCHRANE_BOOK_GROUPS = [
      // ==================== CAPÍTULO 2: TRÍADAS CAGED (MARCO PARA ESCALAS) ====================
      { id:'c2-triads', ch:'Cap. 2 · Tríadas CAGED', name:'2.1 The Triad Arpeggios (Sistema CAGED)', note:'Marco fundamental de todo el libro: las 4 tríadas en las 5 posiciones CAGED (págs. 15–22). La forma D es redundante y sirve para consolidar.',
        modes:[
          ['Major Triad','1 3 5','Fórmula 1 3 5. Base de las 5 formas CAGED (C, A, G, E, D) cubriendo 16 trastes (págs. 17–18).'],
          ['Minor Triad','1 b3 5','Fórmula 1 b3 5. Superpuesta sobre un acorde mayor crea la tensión de blue note (b3 contra 3) típica de blues y jazz (pág. 19).'],
          ['Diminished Triad','1 b3 b5','Fórmula 1 b3 b5. Añade la 5.ª bemol (otra blue note) para líneas de blues, jazz y sobre acordes menores (pág. 20).'],
          ['Augmented Triad','1 3 #5','Fórmula 1 3 #5. Estructura simétrica [MT, MT, MT]: las notas de C+, E+ y G#+ son idénticas (págs. 20–21).']
        ]
      },

      // ==================== CAPÍTULO 3: ARPEGIOS DE SÉPTIMA (CAGED) ====================
      { id:'c3-7ths', ch:'Cap. 3 · Séptimas CAGED', name:'3.1 Adding the Seventh (5 Arpegios Básicos)', note:'Los 5 arpegios de séptima sobre el marco CAGED (págs. 24–26): Major 7 (Δ), Dominant 7, Minor 7, Half-Diminished (ø) y Diminished 7 (°).',
        modes:[
          ['Major Seventh (Δ)','1 3 5 7','Sobre cualquier acorde mayor con función tónica o subdominante (pág. 24).'],
          ['Dominant Seventh (7)','1 3 5 b7','Sobre acordes con función dominante o en contextos de blues/rock (pág. 25).'],
          ['Minor Seventh (m7)','1 b3 5 b7','La b7 puede añadirse a la tríada menor en prácticamente cualquier situación (pág. 25).'],
          ['Half-Diminished (ø)','1 b3 b5 b7','Tríada disminuida + b7. Frecuente en jazz y sobre dominantes (pág. 25).'],
          ['Diminished Seventh (°7)','1 b3 b5 bb7','Simétrico [mT, mT, mT, mT]. Más disonante que ø sobre dominantes (págs. 25–26).']
        ]
      },


      // ==================== CAPÍTULO 4: ESCALAS COMUNES ====================
      { id:'c4-pent', ch:'Cap. 4 · Escalas Comunes', name:'4.1 Common Pentatonic Group', note:'Grupo pentatónico base (págs. 42–44).',
        modes:[
          ['Common Major Pentatonic','1 2 3 5 6','Sonido folk/country mayor (Gong / Ryosen).'],
          ['Dorian Pentatonic','1 2 4 5 b7','Sobre acordes menores o dominantes sus.'],
          ['Phrygian Pentatonic','1 b3 4 b6 b7','Menor oscura (sin 2.ª ni 5.ª).'],
          ['Mixolydian Pentatonic','1 2 4 5 6','Ritusen japonesa / sobre dominantes y sus4.'],
          ['Common Minor Pentatonic','1 b3 4 5 b7','Escala base de rock y blues (Yo).']
        ]
      },
      { id:'c4-blues', ch:'Cap. 4 · Escalas Comunes', name:'4.2 Blues Scale Group', note:'Pentatónica menor con b5 añadida (págs. 44–45).',
        modes:[
          ['Blues Scale Mode I','1 b3 4 b5 5 b7','La escala de blues clásica sobre dominantes y menores.'],
          ['Blues Scale Mode II','1 2 #2 3 5 6','Blues mayor con #2 (= b3) como nota de paso.'],
          ['Blues Scale Mode III','1 b2 2 4 5 b7','Variante frigia/suspendida del grupo blues.'],
          ['Blues Scale Mode IV','1 b2 3 b5 6 7','Sonido alterado muy disonante.'],
          ['Blues Scale Mode V','1 b3 4 b6 b7 7','Menor con doble séptima (b7 y 7).']
        ]
      },
      { id:'c4-maj', ch:'Cap. 4 · Escalas Comunes', name:'4.3 Major Scale Group (Modos Griegos)', note:'Los 7 modos diatónicos de la escala mayor (págs. 45–49).',
        modes:[
          ['Ionian (Major)','1 2 3 4 5 6 7','Sobre acordes Δ / Mayor.'],
          ['Dorian','1 2 b3 4 5 6 b7','Estándar sobre m7; funciona en blues/rock sobre dom7.'],
          ['Phrygian','1 b2 b3 4 5 b6 b7','Carácter español; paso 1 del ciclo Parker.'],
          ['Lydian','1 2 3 #4 5 6 7','Sonido moderno sobre Δ (ej. Hog Heaven de Zappa).'],
          ['Mixolydian','1 2 3 4 5 6 b7','Modo básico sobre acordes dominantes 7.'],
          ['Aeolian (Natural Minor)','1 2 b3 4 5 b6 b7','Menor natural sobre m y m7.'],
          ['Locrian','1 b2 b3 4 b5 b6 b7','Natural sobre ø (m7b5) o alterada sobre dom7.']
        ]
      },
      { id:'c4-hm', ch:'Cap. 4 · Escalas Comunes', name:'4.4 Harmonic Minor Group', note:'Los 7 modos de la Menor Armónica (págs. 50–54). Superposiciones (p.51): Harm.Min→7° · Loc.♮6→b2+ · Aug→3d · Dor.#4→2d · Phryg.Maj→b2Δ · Lyd.#2→7d · SuperLoc.bb7→bb7d.',
        modes:[
          ['Harmonic Minor','1 2 b3 4 5 b6 7','Sobre mΔ, m o power chords; tensión pasajera sobre Δ.'],
          ['Locrian ♮6','1 b2 b3 4 b5 6 b7','Sobre ø (m7b5) o m7 / dom7 con b2.'],
          ['Augmented (Ionian #5)','1 2 3 4 #5 6 7','Sonoridad moderna sobre Δ o Δ#5.'],
          ['Dorian #4','1 2 b3 #4 5 6 b7','Con #4 como blue note sobre m7 y dom7.'],
          ['Phrygian Major (Phrygian Dom.)','1 b2 3 4 5 b6 b7','Flamenco y jazz (Olé de Coltrane, Caravan) sobre dom7.'],
          ['Lydian #2','1 #2 3 #4 5 6 7','Puente bluesy sobre Δ gracias al #2 (= b3).'],
          ['Super Locrian bb7 (Ultralocrian)','1 b2 b3 b4 b5 b6 bb7','Sobre °7 o dom7 alterado.']
        ]
      },
      { id:'c4-mm', ch:'Cap. 4 · Escalas Comunes', name:'4.5 Melodic Minor Group', note:'Los 7 modos de la Menor Melódica de Jazz (págs. 54–58). Superposiciones (p.55): Mel.Min→7ø · Dor.b2→b2+ · Lyd.Aug→3d · Lyd.Dom→2d · Mixo.b6→b7d · Half-Dim→b7d · SuperLoc→b5d.',
        modes:[
          ['Melodic Minor (Jazz Minor)','1 2 b3 4 5 6 7','Estándar jazzístico sobre m6 y mΔ.'],
          ['Dorian b2','1 b2 b3 4 5 6 b7','Funky/bluesy sobre m7 o 7sus4(b9).'],
          ['Lydian Augmented','1 2 3 #4 #5 6 7','Mike Stern / McCoy Tyner sobre Δ y Δ#5.'],
          ['Lydian Dominant (Overtone)','1 2 3 #4 5 6 b7','Sistema Lidio Cromático sobre 7(#11).'],
          ['Mixolydian b6','1 2 3 4 5 b6 b7','Color folk-blues con tensión sobre dom7.'],
          ['Half-Diminished (Locrian #2)','1 2 b3 4 b5 b6 b7','Alternativa suave a Locria sobre ø (m7b5).'],
          ['Super Locrian (Altered)','1 b2 b3 b4 b5 b6 b7','Escala alterada sobre 7alt y 7#9 (Hendrix).']
        ]
      },

      // ==================== CAPÍTULO 5: INTERVALOS ====================
      { id:'c5-int', ch:'Cap. 5 · Intervalos', name:'5.1–5.6 Intervalos dentro de la Octava', note:'Escalas de 2 notas y sus inversiones en CAGED (págs. 59–62).',
        modes:[
          ['Minor Second','1 b2','1 semitono (inv. Major 7th).'], ['Major Seventh','1 7','11 semitonos (inv. Minor 2nd).'],
          ['Major Second','1 2','2 semitonos (inv. Minor 7th).'], ['Minor Seventh','1 b7','10 semitonos (inv. Major 2nd).'],
          ['Minor Third','1 b3','3 semitonos (inv. Major 6th).'], ['Major Sixth','1 6','9 semitonos (inv. Minor 3rd).'],
          ['Major Third','1 3','4 semitonos (inv. Minor 6th).'], ['Minor Sixth','1 b6','8 semitonos (inv. Major 3rd).'],
          ['Perfect Fourth','1 4','5 semitonos (inv. Perfect 5th).'], ['Perfect Fifth','1 5','7 semitonos (inv. Perfect 4th).'],
          ['Diminished Fifth (Tritone)','1 b5','6 semitonos (simétrico).']
        ]
      },

      // ==================== CAPÍTULO 7: ESCALAS SIMÉTRICAS ====================
      { id:'c7-1', ch:'Cap. 7 · Simétricas', name:'7.1 Whole-Tone Scale', note:'Hexatónica simétrica de tonos enteros (pág. 70).',
        modes:[['Whole-Tone Scale','1 2 3 #4 #5 b7','Claude Debussy / Thelonious Monk; sobre dom7#5 / 7b5.']]
      },
      { id:'c7-2', ch:'Cap. 7 · Simétricas', name:'7.2 Whole-Half Scale Group', note:'Octatónica simétrica (págs. 71–72).',
        modes:[['Whole-Half Diminished','1 2 b3 4 b5 b6 6 7','Sobre °7, m y ø.'],['Half-Whole (Dominant Dim.)','1 b2 #2 3 #4 5 6 b7','Sobre dom7(b9/#9/#11/13).']]
      },
      { id:'c7-3', ch:'Cap. 7 · Simétricas', name:'7.3 4min + 7min Scale Group', note:'Subconjuntos hexatónicos simétricos (pág. 72).',
        modes:[['4min + 7min','1 2 4 b5 b6 7',''],['b3min + 6min','1 #2 3 b5 6 b7',''],['1min + b5min','1 b2 b3 #4 5 6','']]
      },
      { id:'c7-4', ch:'Cap. 7 · Simétricas', name:'7.4 2maj + #5maj Scale Group', note:'Sustitución tritonal simétrica (pág. 73).',
        modes:[['2maj + #5maj','1 2 b3 #4 #5 6',''],['1maj + b5maj','1 b2 3 #4 5 b7','Dos tríadas mayores a tritono.'],['4maj + 7maj','1 b3 4 b5 6 7','']]
      },
      { id:'c7-5', ch:'Cap. 7 · Simétricas', name:'7.5 1dom + b6maj Scale Group', note:'Escala Aumentada simétrica (págs. 73–74).',
        modes:[['1dom + b6maj (Augmented)','1 #2 3 5 b6 7','Jason Lyons para Giant Steps; clásica sobre Δ.'],['1aug + b2aug','1 b2 3 4 #5 6','Dos tríadas aumentadas a un semitono.']]
      },
      { id:'c7-6', ch:'Cap. 7 · Simétricas', name:'7.6 Tritone Chromatic Scale Group', note:'Dos bloques cromáticos a distancia de tritono (págs. 74–75).',
        modes:[['Tritone Chromatic I','1 b2 2 b5 5 b6',''],['Tritone Chromatic II','1 b2 4 #4 5 7',''],['Tritone Chromatic III','1 3 4 b5 b7 7','']]
      },
      { id:'c7-7', ch:'Cap. 7 · Simétricas', name:'7.7 1aug + b7maj + 7min Scale Group', note:'Octatónica simétrica de 4 modos (págs. 75–76).',
        modes:[['1aug + b7maj + 7min','1 2 3 4 b5 b6 b7 7',''],['1aug + 1ø + 2maj','1 2 #2 3 #4 #5 6 b7',''],['1maj + b2min + 2aug','1 b2 2 3 #4 5 b6 b7',''],['1min + b2aug + 7maj','1 b2 b3 4 #4 5 6 7','']]
      },
      { id:'c7-8', ch:'Cap. 7 · Simétricas', name:'7.8 Double Chromatic Scale', note:'Dos bloques de 4 semitonos a tritono (págs. 76–77).',
        modes:[['Double Chromatic I','1 #2 3 4 b5 6 b7 7',''],['Double Chromatic II','1 b2 2 b3 #4 5 b6 6',''],['Double Chromatic III','1 b2 2 4 #4 5 b6 7',''],['Double Chromatic IV','1 b2 3 4 #4 5 b7 7','']]
      },
      { id:'c7-9', ch:'Cap. 7 · Simétricas', name:'7.9 Triple Chromatic Scale', note:'Nonatónica simétrica usada por Allan Holdsworth (págs. 77–78).',
        modes:[['Triple Chromatic I (Holdsworth)','1 b2 2 3 4 b5 b6 6 b7','Listada por Allan Holdsworth.'],['Triple Chromatic II','1 b2 #2 3 4 5 b6 6 7',''],['Triple Chromatic III','1 2 #2 3 #4 5 b6 b7 7','']]
      },
      { id:'c7-10', ch:'Cap. 7 · Simétricas', name:'7.10 Tritone Coscale', note:'Decatónica: cromática menos dos notas a tritono (págs. 78–80).',
        modes:[['Tritone Coscale I','1 2 b3 3 4 b5 b6 6 b7 7',''],['Tritone Coscale II','1 b2 2 #2 3 #4 5 b6 6 b7',''],['Tritone Coscale III','1 b2 2 b3 4 #4 5 b6 6 7',''],['Tritone Coscale IV','1 b2 2 3 4 #4 5 b6 b7 7',''],['Tritone Coscale V','1 b2 #2 3 4 #4 5 6 b7 7',''],['Tritone Coscale VI','1 2 #2 3 4 #4 #5 6 b7 7','']]
      },

      // ==================== CAPÍTULO 8: ARPEGIOS, AÑADIDOS Y SUSPENSIONES ====================
      { id:'c8-1', ch:'Cap. 8 · Arpegios', name:'8.1 Seventh Arpeggios', note:'Arpegios de séptima adicionales (págs. 82–84).',
        modes:[['Δb5 (Major 7b5)','1 3 b5 7',''],['7b5 (Dominant 7b5)','1 3 b5 b7',''],['Minor ♮7 (mΔ)','1 b3 5 7',''],['Diminished ♮7','1 b3 b5 7',''],['Augmented ♮7 (Δ#5)','1 3 #5 7',''],['Augmented b7 (Whole-Tone Tetrachord)','1 3 #5 b7','']]
      },
      { id:'c8-2', ch:'Cap. 8 · Arpegios', name:'8.2 Added Ninths, Elevenths & Thirteenths', note:'Tríadas con 9.ª u 11.ª añadida (págs. 84–92).',
        modes:[
          ['Major Add 9','1 2 3 5',''],['Minor Add 9','1 2 b3 5',''],['Diminished Add 9','1 2 b3 b5',''],
          ['Minor Add b9','1 b2 b3 5',''],['Diminished Add b9','1 b2 b3 b5',''],['Major Add #9','1 b3 3 5',''],
          ['Major Add 11','1 3 4 5',''],['Minor Add 11','1 b3 4 5',''],['Diminished Add 11','1 b3 4 b5',''],
          ['Major Add #11','1 3 b5 5',''],['Minor Add #11','1 b3 b5 5',''],['Minor Add b11','1 b3 3 5',''],['Diminished Add b11','1 b3 3 b5','']
        ]
      },
      { id:'c8-3', ch:'Cap. 8 · Arpegios', name:'8.3 Suspensions (y 8.4 Modos)', note:'Tríadas y cuatríadas suspendidas (págs. 92–100).',
        modes:[
          ['Sus 2','1 2 5',''],['Sus 4','1 4 5','Modo de Sus 2.'],['Sus 4 Δ','1 4 5 7',''],['Sus 4 b7','1 4 5 b7',''],
          ['Sus 4 Add 9','1 2 4 5',''],['Sus 2 Add b9','1 b2 2 5',''],['Sus b2','1 b2 5',''],['Sus #4','1 b5 5',''],
          ['Sus b2 Δ','1 b2 5 7',''],['Sus #4 Δ','1 b5 5 7',''],['Sus #4 b7','1 b5 5 b7',''],['Sus b2 Add #11','1 b2 b5 5',''],
          ['Sus b2 Add b13','1 b2 5 b6',''],['Sus #4 b13','1 b5 5 b6',''],['Sus b2 Add 13','1 b2 5 6',''],['Sus #4 13','1 b5 5 6','']
        ]
      },
      { id:'c8-5', ch:'Cap. 8 · Arpegios', name:'8.5 Remaining Triad Possibilities', note:'Las 12 combinaciones restantes de 3 notas (págs. 100–105).',
        modes:[
          ['Triad 1, b2, 2','1 b2 2',''],['Triad 1, b2, b3','1 b2 b3',''],['Triad 1, 2, b3','1 2 b3',''],
          ['Triad 1, b2, 3','1 b2 3',''],['Triad 1, #2, 3','1 #2 3',''],['Triad 1, b2, 4','1 b2 4',''],
          ['Triad 1, 3, 4','1 3 4',''],['Triad 1, 2, 3','1 2 3',''],['Triad 1, 2, 4','1 2 4',''],
          ['Triad 1, b3, 4','1 b3 4',''],['Triad 1, 2, #4','1 2 #4',''],['Triad 1, 3, #4','1 3 #4','']
        ]
      },
      { id:'c8-6', ch:'Cap. 8 · Arpegios', name:'8.6 Remaining Four-Note Possibilities', note:'Las 12 combinaciones restantes de 4 notas (págs. 106–112).',
        modes:[
          ['Tetrad 1, 2, b3, 3','1 2 b3 3',''],['Tetrad 1, b2, b3, 3','1 b2 b3 3',''],['Tetrad 1, b2, 2, 3','1 b2 2 3',''],
          ['Tetrad 1, b3, 3, 4','1 b3 3 4',''],['Tetrad 1, b2, 3, 4','1 b2 3 4',''],['Tetrad 1, b2, 2, 4','1 b2 2 4',''],
          ['Tetrad 1, b2, 2, b6','1 b2 2 b6',''],['Tetrad 1, 2, 3, 4','1 2 3 4',''],['Tetrad 1, 2, b3, 4','1 2 b3 4',''],
          ['Tetrad 1, b2, b3, 4','1 b2 b3 4',''],['Tetrad 1, 2, 4, b5','1 2 4 b5',''],['Tetrad 1, 2, 3, b5','1 2 3 b5','']
        ]
      },

      // ==================== CAPÍTULO 9: PENTATÓNICAS (INTERVALOS PEQUEÑOS) ====================
      rotGroup('c9-1-1','Cap. 9 · Pentatónicas Pequeñas','9.1.1 Δ Add 11 Group','Arpegio Δ + 4.ª justa (Pelog, págs. 114–115).','1 3 4 5 7',['Δ Add 11 (Pelog)','1min + b6sus4','1sus2 + 7min','4Δ Add 11','b2Δ Add 11']),
      rotGroup('c9-1-2','Cap. 9 · Pentatónicas Pequeñas','9.1.2 Kumoi Group','Afinación koto japonesa Kumoi / Hira (págs. 115–117).','1 b2 4 b5 b7',['Kumoi','Kumoi II','Kumoi III (Hira)','Kumoi IV (Δ Add #4)','Kumoi V']),
      rotGroup('c9-1-3','Cap. 9 · Pentatónicas Pequeñas','9.1.3 Dominant Add 11 Group','Dominante con 11.ª añadida (págs. 117–118).','1 3 4 5 b7',['Dominant Add 11','1dim + b6sus4','5dom','4maj + b7sus4','2maj + 2sus4']),
      rotGroup('c9-1-4','Cap. 9 · Pentatónicas Pequeñas','9.1.4 Dominant Add #11 Group','Dominante Lidio pentatónico (págs. 118–119).','1 3 #4 5 b7',['Dominant Add #4','1dim + 2dim','b5dom','1dom Add 7','2dom Add #5']),
      rotGroup('c9-1-5','Cap. 9 · Pentatónicas Pequeñas','9.1.5 1ø Add ♮3 (7m6) Group','7b5#9 pentatónica (págs. 119–120).','1 #2 3 b5 b7',['7m6','#4ø Add ♮3','2ø Add ♮3','1ø Add ♮3','1m6b9']),
      rotGroup('c9-1-6','Cap. 9 · Pentatónicas Pequeñas','9.1.6 Augmented Ninth (+9) Group','Arpegio +9 (págs. 120–122).','1 2 3 #5 b7',['Augmented Ninth Mode I','Augmented Ninth Mode II','Augmented Ninth Mode III','Augmented Ninth Mode IV','Augmented Ninth Mode V']),
      rotGroup('c9-2-1','Cap. 9 · Pentatónicas Pequeñas','9.2.1 Common Pentatonic b3 Group','Pentatónica común alterada b3 (págs. 122–123).','1 2 b3 5 6',['Common Pentatonic b3','Dorian Pentatonic b2','Altered Pentatonic I','Mixolydian Pentatonic b6','Common Minor Pentatonic b5']),
      rotGroup('c9-2-2','Cap. 9 · Pentatónicas Pequeñas','9.2.2 Common Pentatonic #5 Group','Derivada de Menor Armónica (págs. 123–124).','1 2 3 #5 6',['Common Pentatonic #5','Dorian Pentatonic #4','Phrygian Major Pentatonic','Altered Pentatonic II','Common Minor Pentatonic ♮7']),
      rotGroup('c9-2-3','Cap. 9 · Pentatónicas Pequeñas','9.2.3 Common Pentatonic b6 Group','Derivada de Menor Melódica (págs. 124–126).','1 2 3 5 b6',['Common Pentatonic b6','Dorian Pentatonic b5','Phrygian Pentatonic b4','Mixolydian Pentatonic b2','Altered Pentatonic III']),
      rotGroup('c9-3-1a','Cap. 9 · Pentatónicas Pequeñas','9.3.1a 1maj + b2min Group','Pares de tríadas con 1 nota común (págs. 126–127).','1 b2 3 5 b6',['1maj + b2min','1min + 7maj','#5maj + 6min','4maj + b5min','3maj + 4min']),
      rotGroup('c9-3-1b','Cap. 9 · Pentatónicas Pequeñas','9.3.1b 1maj + 3maj Group','Tríada mayor + mayor a 3.ª M (págs. 127–128).','1 3 5 b6 7',['1maj + 3maj','1maj + b6maj','3min + 4+','3maj + #5maj','b2maj + 4maj']),
      rotGroup('c9-3-1c','Cap. 9 · Pentatónicas Pequeñas','9.3.1c 1maj + 5maj Group','Tríada mayor + mayor a 5.ª (págs. 128–129).','1 2 3 5 7',['1maj + 5maj','4maj + b7maj','b3maj + b6maj','1maj + 4maj','b2maj + b6maj']),
      rotGroup('c9-3-1d','Cap. 9 · Pentatónicas Pequeñas','9.3.1d 1maj + 5dim Group','Mayor + disminuida (págs. 130–131).','1 b2 3 5 b7',['1maj + 5dim','7maj + b5dim','b3dim + b6maj','1dim + 4maj','1dim + 2maj']),
      rotGroup('c9-3-1e','Cap. 9 · Pentatónicas Pequeñas','9.3.1e 1maj + 5+ Group','Mayor + aumentada (págs. 131–132).','1 #2 3 5 7',['1maj + 5+','1+ + 6maj','1min + b6min','1+ + 4maj','1+ + b2maj']),
      rotGroup('c9-3-2a','Cap. 9 · Pentatónicas Pequeñas','9.3.2a 1min + b3min Group','Pentatónica menor con #4 (pág. 132).','1 b3 #4 5 b7',['1min + b3min','1min + 6min','b5min + 6min','4min + b6min','2min + 4min']),
      rotGroup('c9-3-2b','Cap. 9 · Pentatónicas Pequeñas','9.3.2b 1min + 4maj (Minor 6 Pent.)','Robert Cray / blues menor con 6.ª mayor (págs. 133–134).','1 b3 4 5 6',['1min + 4maj (Minor 6 Pent.)','2maj + 6min','1maj + 5min','4min + b7maj','b3min + b6maj']),
      rotGroup('c9-3-2c','Cap. 9 · Pentatónicas Pequeñas','9.3.2c 1min + 5min Group','Dos tríadas menores a 5.ª (págs. 135–136).','1 2 b3 5 b7',['1min + 5min','4min + b7min','6min + 7min','1min + 4min','2min + 6min']),
      rotGroup('c9-3-4','Cap. 9 · Pentatónicas Pequeñas','9.3.4 Three-Quarter-Diminished Group','Mezcla de ø y °7 (págs. 136–137).','1 b3 b5 6 b7',['Three-Quarter-Diminished','Diminished Add 5','Diminished Add 3','Diminished Add b2','4dim']),
      rotGroup('c9-3-5a','Cap. 9 · Pentatónicas Pequeñas','9.3.5a 1+ + #5dim Group','Aumentada + disminuida (págs. 137–138).','1 2 3 #5 7',['1+ + #5dim','2+ + #4dim','1+ + 3dim','1+ + 1dim','b2+ + 6dim']),
      rotGroup('c9-3-5b','Cap. 9 · Pentatónicas Pequeñas','9.3.5b 1+ + b2min Group','Aumentada + menor (págs. 139–140).','1 b2 3 #5 b7',['1+ + b2min','1min + 7+','1+ + 6min','1+ + 4min','2+ + b3min']),
      rotGroup('c9-3-6','Cap. 9 · Pentatónicas Pequeñas','9.3.6 1maj + 6d Group','Tríada + 7.ª (paso 3 del ciclo Parker, págs. 140–141).','1 b2 3 5 6',['1maj + 6d','b6d + 7maj','4d + b6maj','2d + 4maj','1d + #2maj']),
      rotGroup('c9-3-7a','Cap. 9 · Pentatónicas Pequeñas','9.3.7a 1m + b3d Group','Dos séptimas compartiendo 3 notas (págs. 141–142).','1 b2 b3 5 b7',['1m + b3d','2d + 7m','1d + 6m','4m + b6d','2m + b4d']),
      rotGroup('c9-3-7b','Cap. 9 · Pentatónicas Pequeñas','9.3.7b 1ø + b3m Group','Semidisminuida + menor 7 (págs. 143–144).','1 b2 b3 b5 b7',['1ø + b3m','2m + 7ø','1m + 6ø','#4ø + 6m','2ø + 4m']),
      rotGroup('c9-4-1','Cap. 9 · Pentatónicas Pequeñas','9.4.1 7Δsus4 / 1Δsus4 Add b2 Group','Con dos semitonos seguidos (págs. 144–145).','1 b2 4 5 7',['1Δsus4 Add b2','7Δsus4','b6ø Add ♮7','7b5 Add 11','b2sus4 Add b2']),
      rotGroup('c9-4-2','Cap. 9 · Pentatónicas Pequeñas','9.4.2 Augmented 6/7 Group','Augmented Leading Note I–II (págs. 145–146).','1 3 #5 6 b7',['Augmented 6/7','Augmented Leading Note I','Augmented Leading Note II','Minor Δ Add b2','b7aug Add b2']),
      rotGroup('c9-4-3','Cap. 9 · Pentatónicas Pequeñas','9.4.3 Augmented Leading Note III / VIII Group','Con dos semitonos seguidos (págs. 147, 150–151).','1 3 #5 b7 7',['Augmented Leading Note III / VIII','Major Add #4b6','Augmented Leading Note IV / IX','2+ Add ♮7','b2+ Add b7']),
      rotGroup('c9-4-4','Cap. 9 · Pentatónicas Pequeñas','9.4.4 Δ Add b2 Group','Mayor 7 con b2 (págs. 148–149).','1 b2 3 5 7',['Δ Add b2','Half Diminished Add ♮7','Augmented Leading Note V','4Δ Add b2','b2Δ Add b2']),
      rotGroup('c9-4-5','Cap. 9 · Pentatónicas Pequeñas','9.4.5 Minor 7 Add ♮7 Group','Menor 7 con 7.ª mayor (págs. 149–150).','1 b3 5 b7 7',['Minor 7 Add ♮7','Major 6/b6','Augmented Leading Note VI','b2+ Add b2','Augmented Leading Note VII']),

      // ==================== CAPÍTULO 10: PENTATÓNICAS (INTERVALO GRANDE) ====================
      rotGroup('c10-1-1a','Cap. 10 · Pentatónicas Grandes','10.1.1a Major Add 9/#9','Salto máx. 4.ª justa (págs. 154–155).','1 2 #2 3 5',symLabels('Major Add 9/#9 Mode',5)),
      rotGroup('c10-1-1b','Cap. 10 · Pentatónicas Grandes','10.1.1b Major Add b9/♮9','Salto máx. 4.ª justa (págs. 155–156).','1 b2 2 3 5',symLabels('Major Add b9/♮9 Mode',5)),
      rotGroup('c10-1-1c','Cap. 10 · Pentatónicas Grandes','10.1.1c Major Add b9/#9','Salto máx. 4.ª justa (págs. 156–157).','1 b2 #2 3 5',symLabels('Major Add b9/#9 Mode',5)),
      rotGroup('c10-1-1d','Cap. 10 · Pentatónicas Grandes','10.1.1d Major Add 9/11','Salto máx. 4.ª justa (págs. 157–158).','1 2 3 4 5',symLabels('Major Add 9/11 Mode',5)),
      rotGroup('c10-1-1e','Cap. 10 · Pentatónicas Grandes','10.1.1e Major Add 9/#11','Salto máx. 4.ª justa (págs. 159–160).','1 2 3 #4 5',symLabels('Major Add 9/#11 Mode',5)),
      rotGroup('c10-1-1f','Cap. 10 · Pentatónicas Grandes','10.1.1f Major Add #9/11','Salto máx. 4.ª justa (págs. 160–161).','1 #2 3 4 5',symLabels('Major Add #9/11 Mode',5)),
      rotGroup('c10-1-1g','Cap. 10 · Pentatónicas Grandes','10.1.1g Major Add #9/#11','Salto máx. 4.ª justa (págs. 161–162).','1 #2 3 #4 5',symLabels('Major Add #9/#11 Mode',5)),
      rotGroup('c10-1-1h','Cap. 10 · Pentatónicas Grandes','10.1.1h Major Add b9/11','Salto máx. 4.ª justa (págs. 162–163).','1 b2 3 4 5',symLabels('Major Add b9/11 Mode',5)),
      rotGroup('c10-1-1i','Cap. 10 · Pentatónicas Grandes','10.1.1i Major Add b9/#11','Salto máx. 4.ª justa (págs. 164–165).','1 b2 3 #4 5',symLabels('Major Add b9/#11 Mode',5)),
      rotGroup('c10-1-2a','Cap. 10 · Pentatónicas Grandes','10.1.2a Minor Add 11/#11','Sobre tríada menor (págs. 165–166).','1 b3 4 #4 5',symLabels('Minor Add 11/#11 Mode',5)),
      rotGroup('c10-1-2b','Cap. 10 · Pentatónicas Grandes','10.1.2b Minor Add 9/11','Sobre tríada menor (págs. 166–167).','1 2 b3 4 5',symLabels('Minor Add 9/11 Mode',5)),
      rotGroup('c10-1-2c','Cap. 10 · Pentatónicas Grandes','10.1.2c Minor Add 9/#11','Sobre tríada menor (págs. 167–168).','1 2 b3 #4 5',symLabels('Minor Add 9/#11 Mode',5)),
      rotGroup('c10-1-2d','Cap. 10 · Pentatónicas Grandes','10.1.2d Minor Add b9/#11','Sobre tríada menor (págs. 169–170).','1 b2 b3 #4 5',symLabels('Minor Add b9/#11 Mode',5)),
      rotGroup('c10-1-2e','Cap. 10 · Pentatónicas Grandes','10.1.2e Minor Add b9/11','Sobre tríada menor (págs. 170–171).','1 b2 b3 4 5',symLabels('Minor Add b9/11 Mode',5)),
      rotGroup('c10-1-3a','Cap. 10 · Pentatónicas Grandes','10.1.3a Sus 2 Add 11/#11','Sobre suspendida (págs. 171–172).','1 2 4 #4 5',symLabels('Sus 2 Add 11/#11 Mode',5)),
      rotGroup('c10-1-3b','Cap. 10 · Pentatónicas Grandes','10.1.3b Sus 2 Add b13/♮13','Sobre suspendida (págs. 172–173).','1 2 5 b6 6',symLabels('Sus 2 Add b13/♮13 Mode',5)),
      rotGroup('c10-1-3c','Cap. 10 · Pentatónicas Grandes','10.1.3c Sus b2 Add 11/#11','Sobre suspendida (págs. 174–175).','1 b2 4 #4 5',symLabels('Sus b2 Add 11/#11 Mode',5)),
      rotGroup('c10-1-3d','Cap. 10 · Pentatónicas Grandes','10.1.3d Sus b2 Add #11/b13','Sobre suspendida (págs. 175–176).','1 b2 #4 5 b6',symLabels('Sus b2 Add #11/b13 Mode',5)),
      rotGroup('c10-2-1a','Cap. 10 · Pentatónicas Grandes','10.2.1a Diminished Add 9/b11','Salto máx. 4.ª aumentada (págs. 176–177).','1 2 b3 3 b5',symLabels('Diminished Add 9/b11 Mode',5)),
      rotGroup('c10-2-1b','Cap. 10 · Pentatónicas Grandes','10.2.1b Diminished Add b9/11','Salto máx. 4.ª aumentada (págs. 177–178).','1 b2 b3 4 b5',symLabels('Diminished Add b9/11 Mode',5)),
      rotGroup('c10-2-1c','Cap. 10 · Pentatónicas Grandes','10.2.1c Diminished Add b9/b11','Salto máx. 4.ª aumentada (págs. 179–180).','1 b2 b3 3 b5',symLabels('Diminished Add b9/b11 Mode',5)),
      rotGroup('c10-2-2a','Cap. 10 · Pentatónicas Grandes','10.2.2a Sus b2 Δ Add 13','Sobre suspendida (págs. 180–182).','1 b2 5 6 7',symLabels('Sus b2 Δ Add 13 Mode',5)),
      rotGroup('c10-2-2b','Cap. 10 · Pentatónicas Grandes','10.2.2b Sus b2 b7 Add 13','Sobre suspendida (págs. 182–183).','1 b2 5 6 b7',symLabels('Sus b2 b7 Add 13 Mode',5)),
      rotGroup('c10-2-2c','Cap. 10 · Pentatónicas Grandes','10.2.2c Sus b2 Add b13/♮13','Sobre suspendida (págs. 184–185).','1 b2 5 b6 6',symLabels('Sus b2 Add b13/♮13 Mode',5)),
      rotGroup('c10-2-2d','Cap. 10 · Pentatónicas Grandes','10.2.2d Sus #4 Δ Add b13','Sobre suspendida (págs. 185–186).','1 #4 5 b6 7',symLabels('Sus #4 Δ Add b13 Mode',5)),
      rotGroup('c10-2-2e','Cap. 10 · Pentatónicas Grandes','10.2.2e Sus #4 b7 Add b13','Sobre suspendida (págs. 186–187).','1 #4 5 b6 b7',symLabels('Sus #4 b7 Add b13 Mode',5)),
      rotGroup('c10-3a','Cap. 10 · Pentatónicas Grandes','10.3a Fifth Add b6/b7/♮7','Salto máx. 5.ª justa (págs. 188–189).','1 5 b6 b7 7',symLabels('Fifth Add b6/b7/♮7 Mode',5)),
      rotGroup('c10-3b','Cap. 10 · Pentatónicas Grandes','10.3b Fifth Add b6/♮6/7','Salto máx. 5.ª justa (págs. 189–190).','1 5 b6 6 7',symLabels('Fifth Add b6/♮6/7 Mode',5)),

      // ==================== CAPÍTULO 11: HEPTATÓNICAS ALTERADAS (MAYOR) ====================
      rotGroup('c11-1','Cap. 11 · Hept. Mayor Alt.','11.1 Ionian b2 (Suryakantam) Group','Alteración de Escala Mayor (págs. 194–196).','1 b2 3 4 5 6 7',['Ionian b2 (Suryakantam)','Superaugmented ♮3','Phrygian bb7','Rishabhapriya','Mixolydian b5','Aeolian b4','Locrian bb3']),
      rotGroup('c11-2','Cap. 11 · Hept. Mayor Alt.','11.2 Ionian #6 (Naganandini) Group','Alteración de Escala Mayor (págs. 196–197).','1 2 3 4 5 #6 7',['Ionian #6 (Naganandini)','Dorian #5','Bhavapriya','Lydian #3','Vagadhisvani','Locrian Double-Flat Major','Locrian ♮7']),
      rotGroup('c11-3','Cap. 11 · Hept. Mayor Alt.','11.3 Ionian #2 (Sulini) Group','Alteración de Escala Mayor (págs. 198–199).','1 #2 3 4 5 6 7',['Ionian #2 (Sulini)','Superdiminished Major','Dhenuka','Chitrambari','Mixolydian #5','Shanmukhapriya','Phrygian b5']),
      rotGroup('c11-4','Cap. 11 · Hept. Mayor Alt.','11.4 Ionian b6 (Sarasangi) Group','Harmonic Major; incluye Lydian Minor (págs. 199–201).','1 2 3 4 5 b6 7',['Ionian b6 (Sarasangi / Harmonic Major)','Dorian b5','Phrygian b4','Lydian Minor (Russell)','Mixolydian b9','Kosalam #5','Locrian bb7']),
      rotGroup('c11-5','Cap. 11 · Hept. Mayor Alt.','11.5 Ionian b5 Group','Sin equivalente Melakata (págs. 201–203).','1 2 3 4 b5 6 7',['Ionian b5','Dorian b4','Ratnangi','Marva','Superaugmented','Aeolian bb7','Locrian Blues']),

      // ==================== CAPÍTULO 12: HEPTATÓNICAS ALTERADAS (MENOR ARM.) ====================
      rotGroup('c12-1','Cap. 12 · Hept. Arm. Alt.','12.1 Harmonic Minor #6 (Varunapriya) Group','Alteración de Menor Armónica (págs. 206–207).','1 2 b3 4 5 #6 7',['Harmonic Minor #6 (Varunapriya)','Natakapriya #5','Augmented ##11','Lydian Dominant Suspended','Aeolian Major #2','Phrygian Double-Flat','Super Locrian ♮7']),
      rotGroup('c12-2','Cap. 12 · Hept. Arm. Alt.','12.2 Harmonic Minor b5 Group','Incluye Nasika Bhushani / Hungarian Major (págs. 207–209).','1 2 b3 4 b5 b6 7',['Harmonic Minor b5','Super Locrian ♮6','Augmented Minor','Dorian Marva','Lydian Augmented Sus 4','Nasika Bhushani (Hungarian Major)','Ultra Locrian bb7']),
      rotGroup('c12-3','Cap. 12 · Hept. Arm. Alt.','12.3 Harmonic Minor b4 Group','Dos aumentadas a un semitono (págs. 209–211).','1 2 b3 b4 5 b6 7',['Harmonic Minor b4','Vanaspati b5','Augmented b9','Gayakapriya Mode 4','Gayakapriya','Dhatuvardhani','Super Locrian bb5 bb7']),
      rotGroup('c12-4','Cap. 12 · Hept. Arm. Alt.','12.4 Harmonic Minor b6 Group','Incluye Double Harmonic y Hungarian Minor (págs. 211–213).','1 b2 3 4 5 b6 7',['Double Harmonic','Rasikapriya','Senavati b4','Harmonic Minor #4 (Hungarian Minor)','Chakravakam b5','Augmented #9','Kanakangi b5']),

      // ==================== CAPÍTULO 13: HEPTATÓNICAS ALTERADAS (MENOR MEL.) ====================
      rotGroup('c13-1','Cap. 13 · Hept. Mel. Alt.','13.1 Melodic Minor b4 Group','Sin semitonos consecutivos (págs. 216–217).','1 2 b3 b4 5 6 7',['Melodic Minor b4','Vanaspati','Marva Augmented','Superaugmented ##4','Mararanjani','Dorian b5 bb6','Super Locrian bb5']),
      rotGroup('c13-2','Cap. 13 · Hept. Mel. Alt.','13.2 Melodic Minor b5 (Marva Dominant) Group','Usada por Allan Holdsworth (págs. 217–219).','1 2 b3 4 b5 6 7',['Melodic Minor b5','Natakapriya b4','Lydian b5','Marva Dominant (Holdsworth)','Susdim Major','Jhankaradhvani b5','Super Locrian bb6']),
      rotGroup('c13-3','Cap. 13 · Hept. Mel. Alt.','13.3 Melodic Minor b2 (Neapolitan) Group','Usada por Frank Zappa en Five-Five-FIVE (págs. 219–221).','1 b2 b3 4 5 6 7',['Melodic Minor b2 (Neapolitan)','Lydian Augmented #6','Lydian Dominant #5','Overtone b6','Charukesi b5','Super Locrian b2','Super Locrian bb3']),

      // ==================== CAPÍTULO 14: OTRAS HEPTATÓNICAS Y MELAKATAS ====================
      rotGroup('c14-1-1','Cap. 14 · Otras Heptatónicas','14.1.1 Suvarnangi (Dorian Blues) Group','1 tercera menor (págs. 224–225).','1 b2 b3 #4 5 6 7',['Suvarnangi','Superaugmented ♮2','Lydian Dominant #2#5','Locrian bb6 bb7','Sarasangi b5','Dorian Blues','Ratnangi b4']),
      rotGroup('c14-1-2','Cap. 14 · Otras Heptatónicas','14.1.2 Kokilapriya #5 Group','Estilo Bartók (págs. 225–226).','1 b2 b3 4 #5 6 7',['Kokilapriya #5','Semidominant Augmented','Suspended Augmented','Hungarian #9','Ultra Locrian bb5','Semidiminished','Phrygian Semidominant']),
      rotGroup('c14-1-3','Cap. 14 · Otras Heptatónicas','14.1.3 Vanaspati b4 Group','Incluye Midlocrian (págs. 227–229).','1 b2 2 b4 5 6 b7',['Vanaspati b4','Suvarnangi #5','Superaugmented ♮2 ##4','Superaugmented ♮6 b7','Melodic Minor b5 b6 bb7','Super Locrian bb5 b6','Midlocrian']),
      rotGroup('c14-1-4','Cap. 14 · Otras Heptatónicas','14.1.4 Melodic Minor b4 (Alt.) Group','1 tercera menor (págs. 229–231).','1 b2 b3 b4 5 6 7',['Melodic Minor b4 (Alt.)','Nitimati #5','Ramapriya #5','Superaugmented ##4 ♮6','Mararanjani b5','Super Locrian ♮2 bb6','Super Locrian bb3 bb5']),
      rotGroup('c14-1-5','Cap. 14 · Otras Heptatónicas','14.1.5 Varunapriya #5 Group','1 tercera menor (págs. 231–232).','1 2 b3 4 #5 #6 7',['Varunapriya #5','Shadvidha Margini #5','Augmented #3 ##4','Lydian Dominant #2 #3','Super Locrian ♮2 bb6 bb7','Super Locrian bb3 bb5 bb6','Super Locrian ♮6 ♮7']),
      rotGroup('c14-2-1','Cap. 14 · Otras Heptatónicas','14.2.1 Yagapriya Group','2 terceras menores (págs. 233–235).','1 #2 3 4 5 b6 bb7',['Yagapriya','2Δ + 4Δ','b2Δ + 3Δ','Varunapriya b4','Vanaspati #5','Phrygian Semiaugmented','Susdim Dominant']),
      rotGroup('c14-2-2','Cap. 14 · Otras Heptatónicas','14.2.2 Nitimati Group','2 terceras menores (págs. 235–237).','1 2 b3 #4 5 #6 7',['Nitimati','Chakravakam #5','Augmented #2 ##4','Gayakapriya b5','Gangeyabhushani','b2min + 2min','Dhenuka b4']),
      rotGroup('c14-2-3','Cap. 14 · Otras Heptatónicas','14.2.3 Kamavardhani (Composite II) Group','2 terceras menores (págs. 237–238).','1 b2 3 #4 5 b6 7',['Kamavardhani (Composite II)','Semidominant Suspended','Jhankaradhvani b4','Phrygian Dominant Suspended','Suryakantam b5','Chalanata #5','Kanakangi']),
      rotGroup('c14-2-4','Cap. 14 · Otras Heptatónicas','14.2.4 Kanakangi b4 Group','2 terceras menores (págs. 239–240).','1 b2 bb3 b4 5 b6 bb7',['Kanakangi b4','Phrygian #4 ♮7','Chitrambali #3','Vagadhisvani #5','Ultra Locrian ♮4 b5','Mayamalava Gaula b5','Chalanata']),
      rotGroup('c14-3-1','Cap. 14 · Otras Heptatónicas','14.3.1 Navanitam Group','1 tercera mayor (págs. 241–242).','1 b2 2 #4 5 6 b7',['Navanitam','Superaugmented b2 ♮6','Superaugmented ##2 ##4','Super Locrian bb6 bbb7','Harmonic Minor b5 bb6','Super Locrian bb5 ♮6','Harmonic Minor b4 #5']),
      rotGroup('c14-3-2','Cap. 14 · Otras Heptatónicas','14.3.2 6maj + b7maj Group','Dos tríadas mayores a un semitono (págs. 242–244).','1 b2 bb3 b4 4 6 b7',['6maj + b7maj','#5maj + 6maj','5maj + b6maj','4maj + b5maj','3maj + 4maj','1maj + b2maj','1maj + 7maj']),
      rotGroup('c14-3-3','Cap. 14 · Otras Heptatónicas','14.3.3 1maj + b2maj + 2 Group','1 tercera mayor (págs. 244–246).','1 b2 2 3 4 5 b6',['1maj + b2maj + 2','1maj + 7maj + b2','b7maj + ♮7maj','#5maj + 6maj + b7','5maj + b6maj + 6','4maj + b5maj + 5','3maj + 4maj + b5']),
      rotGroup('c14-3-4','Cap. 14 · Otras Heptatónicas','14.3.4 b5d + b7maj Group','1 tercera mayor (págs. 246–248).','1 b2 2 3 4 b5 b7',['b5d + b7maj','4d + 6maj','b4d + b6maj','Navanitam #5','b2d + #3maj','1d + 3maj','1maj + b6d']),
      rotGroup('c14-3-5','Cap. 14 · Otras Heptatónicas','14.3.5 Jalarnavam Group','1 tercera mayor (págs. 248–249).','1 b2 2 #4 5 b6 b7',['Jalarnavam','Gamanasrama #3','Superaugmented ##3','Super Locrian bb3 bb6 bbb7','Locrian bb6 ♮7','Naganandini b5','Dorian b4 #5']),
      rotGroup('c14-3-6','Cap. 14 · Otras Heptatónicas','14.3.6 Lydian Dominant ##2 #3 #5 Group','1 tercera mayor (págs. 249–251).','1 3 #3 #4 #5 6 b7',['Lydian Dominant ##2 #3 #5','Super Locrian bb3 bb5 bbb6 bbb7','Super Locrian bb5 bb6 ♮7','Harmonic Minor b4 b5 #6','Mixolydian bb3 b4 #5','Augmented b2 b3 ##4','Augmented ##3 ##4 #6']),
      rotGroup('c14-4-1','Cap. 14 · Otras Heptatónicas','14.4.1 Ganamurti Melakata (3s)','Melakata con 3 semitonos seguidos (págs. 252–254).','1 b2 2 4 5 b6 7',['Ganamurti','Visvambhari','Superaugmented ##5','Syamalangi','Phrygian Major b5 bb6','Ionian #2 b5','Super Locrian bb3 bb7']),
      rotGroup('c14-4-2','Cap. 14 · Otras Heptatónicas','14.4.2 Manavati (Enigmatic Scale) Group','Incluye la Escala Enigmática de Verdi/Satriani (págs. 254–256).','1 b2 2 4 5 6 7',['Manavati','Enigmatic Scale (Verdi / Satriani)','Superaugmented #3 ##4 ##5','Kantamani','Mixolydian b5 bb6','Super Locrian ♮2 bb5','Super Locrian bb3']),
      rotGroup('c14-4-3','Cap. 14 · Otras Heptatónicas','14.4.3 Rupavati Melakata (3s)','3 semitonos seguidos (págs. 256–257).','1 b2 b3 4 5 #6 7',['Rupavati','Ionian #4 ##5 #6','Mixolydian ##4 #5','Lydian Dominant #3 b6','Mixolydian #2 b5 b6','Ultra Locrian','Super Locrian bb3']),
      rotGroup('c14-4-4','Cap. 14 · Otras Heptatónicas','14.4.4 Salagam Melakata (3s)','3 semitonos seguidos (págs. 258–259).','1 b2 2 #4 5 b6 bb7',['Salagam','Lydian b2 #3 b6','Lydian ##2 #3 #6','Ultra Locrian b5 bbb7','Ultra Locrian b5 ♮7','Ionian b2 b5 #6','Ionian #2 ##5 #6']),
      rotGroup('c14-4-5','Cap. 14 · Otras Heptatónicas','14.4.5 Jhalavarali Melakata (3s)','3 semitonos seguidos (págs. 259–261).','1 b2 2 #4 5 b6 7',['Jhalavarali','Superaugmented b2 ♮5','Superaugmented ##2 ##5','Locrian bb2 bb6 bbb7','Ionian b2 b5 bb6','Ionian #2 b5 #6','Super Locrian bb3 ♮5 bbb7']),
      rotGroup('c14-4-6','Cap. 14 · Otras Heptatónicas','14.4.6 Pavani Melakata (3s)','3 semitonos seguidos (págs. 261–263).','1 b2 2 #4 5 6 7',['Pavani','Superaugmented b2','Ultra Augmented #3','Locrian bb6 bbb7','Major b5 bb6','Dorian b4 bb5','Locrian bb3 bb4 ♮5']),
      rotGroup('c14-4-7','Cap. 14 · Otras Heptatónicas','14.4.7 Gavambodhi Melakata (3s)','Incluye acorde Hendrix 7#9 (págs. 263–264).','1 b2 b3 #4 5 b6 bb7',['Gavambodhi','Lydian #3 b6','Mixolydian #2 b5','Double Flat b5','Super Locrian bb3 b4','Hatakambari','Lydian #2 ##5 #6']),
      rotGroup('c14-4-8','Cap. 14 · Otras Heptatónicas','14.4.8 Divyamani Melakata (3s)','3 semitonos seguidos (págs. 265–266).','1 b2 b3 #4 5 #6 7',['Divyamani','Lydian #3 ##5 #6','Mixolydian #2 ##4 #5','Locrian ♮3 bb6 bb7','Ionian #2 b5 b6','Double Flat b6','Super Locrian bb3 b5 ♮7']),
      rotGroup('c14-4-9','Cap. 14 · Otras Heptatónicas','14.4.9 Dhavalambhari Melakata (3s)','3 semitonos seguidos (págs. 266–268).','1 b2 3 #4 5 b6 bb7',['Dhavalambhari','Lydian #2 #3 b6','Aeolian b4 bb5 bb7','Double Flat b5 b7','Double Flat b5 ♮6 ♮7','Augmented b2 #6','Ionian #2 #4 ##5 #6']),
      rotGroup('c14-4-10','Cap. 14 · Otras Heptatónicas','14.4.10 Sucharitra Melakata (3s)','3 semitonos seguidos (págs. 268–270).','1 #2 3 #4 5 b6 bb7',['Sucharitra','Super Locrian bb5 bbb6 bb7','Aeolian b4 bb5','Phrygian bb3 bb4 ♮6','Augmented b2 bb3','Augmented b2 ##4 #6','Double Sharp #2']),
      rotGroup('c14-4-11','Cap. 14 · Otras Heptatónicas','14.4.11 Super Locrian ♮2 bb7 Group','3 semitonos seguidos (págs. 270–271).','1 2 b3 b4 b5 b6 bb7',['Super Locrian ♮2 bb7','Super Locrian bb3 bb6','Melodic Minor b2 b5','Augmented #6','Dorian #4 #5','Phrygian Major #4','Lydian #2 #3']),
      rotGroup('c14-5-1','Cap. 14 · Otras Heptatónicas','14.5.1 Tanarupi Melakata (4 semitonos)','Con 4 semitonos seguidos (págs. 272–273).','1 b2 2 4 5 #6 7',symLabels('Tanarupi',7)),
      rotGroup('c14-5-2','Cap. 14 · Otras Heptatónicas','14.5.2 Raghupriya Melakata (4 semitonos)','Con 4 semitonos seguidos (págs. 273–275).','1 b2 2 #4 5 #6 7',symLabels('Raghupriya',7)),
      rotGroup('c14-6-1','Cap. 14 · Otras Heptatónicas','14.6.1 Borean (Wind Gods)','Dioses del viento griegos (págs. 276–277).','1 4 #4 5 6 b7 7',symLabels('Borean Mode',7)),
      rotGroup('c14-6-2','Cap. 14 · Otras Heptatónicas','14.6.2 Notoean (Wind Gods)','3 semitonos seguidos (págs. 277–279).','1 4 #4 5 b6 b7 7',symLabels('Notoean Mode',7)),
      rotGroup('c14-6-3','Cap. 14 · Otras Heptatónicas','14.6.3 Zephyrean (Wind Gods)','3 semitonos seguidos (págs. 279–281).','1 3 #4 5 6 b7 7',symLabels('Zephyrean Mode',7)),
      rotGroup('c14-6-4','Cap. 14 · Otras Heptatónicas','14.6.4 Eurean (Wind Gods)','3 semitonos seguidos (págs. 281–282).','1 3 #4 5 b6 6 7',symLabels('Eurean Mode',7)),
      rotGroup('c14-6-5','Cap. 14 · Otras Heptatónicas','14.6.5 Kaikian (Wind Gods)','3 semitonos seguidos (págs. 283–284).','1 3 4 5 b6 6 b7',symLabels('Kaikian Mode',7)),
      rotGroup('c14-6-6','Cap. 14 · Otras Heptatónicas','14.6.6 Apeliotean (Wind Gods)','3 semitonos seguidos (págs. 284–286).','1 3 4 #4 5 6 7',symLabels('Apeliotean Mode',7)),
      rotGroup('c14-6-7','Cap. 14 · Otras Heptatónicas','14.6.7 Skironean (Wind Gods)','3 semitonos seguidos (págs. 286–288).','1 3 4 #4 5 6 b7',symLabels('Skironean Mode',7)),
      rotGroup('c14-6-8','Cap. 14 · Otras Heptatónicas','14.6.8 Lipsean (Wind Gods)','3 semitonos seguidos (págs. 288–289).','1 b3 4 5 b6 6 b7',symLabels('Lipsean Mode',7)),

      // ==================== CAPÍTULO 15: OCTATÓNICAS NO SIMÉTRICAS ====================
      rotGroup('c15-1','Cap. 15 · Octatónicas','15.1 Major Add b6 Group','Favorita de Allan Holdsworth (págs. 292–294).','1 2 3 4 5 b6 6 7',['Major Add b6 (Holdsworth)','Dorian Add #4','Phrygian Add ♮3','Lydian Add #2','Mixolydian Add b2','b2m7 + b5°','Aeolian Add ♮7','Locrian Add ♮6']),
      rotGroup('c15-2','Cap. 15 · Octatónicas','15.2 #4m7 + 5min Group','Contiene Pentatónica Menor + notas añadidas (págs. 294–296).','1 b2 2 3 #4 5 6 b7',['#4m7 + 5min','4ø + b5min','3ø + 4°','b3° + b7dom','1maj + b6 Common Minor Pent.','Common Minor Pent. + 7dom','4dom + 5°','1° + 3dom']),
      rotGroup('c15-3','Cap. 15 · Octatónicas','15.3 1maj + b2maj + b7maj Group','Menor Melódica + b6 (págs. 296–297).','1 b2 2 3 4 5 b6 b7',['1maj + b2maj + b7maj','1maj + 6maj + 7maj','1dim + b7maj + 7dim','1° + b7ø','1min + 2min + 7° (Holdsworth)','1min + b2+ + b3min','1+ + 2min + 7min','1maj + 2maj + b3min']),
      rotGroup('c15-4','Cap. 15 · Octatónicas','15.4 2maj + 6min + b7min Group','8 modos octatónicos (págs. 298–299).','1 b2 2 3 4 b5 6 b7',['2maj + 6min + b7min','b2+ + #5maj + 6maj','1maj + 5min + b6min','b2maj + 2d + b7maj','1maj + b2d + 6maj','1d + #5maj + 7maj','1maj + b2maj + 6dim','1maj + b6dim + 7maj']),
      rotGroup('c15-5','Cap. 15 · Octatónicas','15.5 1maj + b2maj + 2min Group','8 modos octatónicos (págs. 300–302).','1 b2 2 3 4 5 b6 bb7',['1maj + b2maj + 2min','1maj + b2min + 7maj','1min + b7maj + 7maj','1+ + 6dim + b7min','1maj + b6dim + 6dim','b2+ + 2+ + 5dim','b2+ + 3maj + b5dim','Minor Pentatonic + 3maj']),
      rotGroup('c15-6','Cap. 15 · Octatónicas','15.6 1+ + b2+ + 2maj Group','8 modos octatónicos (págs. 302–304).','1 b2 2 3 4 b5 b6 bb7',['1+ + b2+ + 2maj','1maj + b2maj + 7+','1maj + 2+ + 7maj','1+ + b2+ + b7maj','1maj + b6maj + 6maj','1m7 + 7m6','1+ + b2+ + b5maj','1maj + 4d + b6min']),
      rotGroup('c15-7','Cap. 15 · Octatónicas','15.7 1+ + b5+ + b7min Group','8 modos octatónicos (págs. 304–306).','1 b2 2 3 4 b5 b6 b7',['1+ + b5+ + b7min','1maj + b2+ + b7+','1ø + 3d','1+ + 2+ + 6maj','1m6 + b2d','1d + 7m6','1+ + 2+ + 2min','1maj + 2+ + b6maj']),
      rotGroup('c15-8','Cap. 15 · Octatónicas','15.8 Bebop Scale Group','Escala Mayor + b6 (Bebop Mayor, págs. 306–308).','1 2 3 4 5 b6 6 7',symLabels('Bebop',8)),

      // ==================== CAPÍTULO 16: OCTATÓNICAS II (3 SEMITONOS SEGUIDOS · 2.ª ED., PÁGS. 311–344) ====================
      ...COCHRANE_EXTRA_CHAPTERS.filter(g => g.id.startsWith('c16-1-')),
      rotGroup('c15-9','Cap. 16 · Octatónicas II (3 Semitonos Seguidos)','16.1.4 Major Add b7 / Holdsworth Scale Group','Escala Mayor + b7 (Bebop Dom./Mayor, págs. 317–319).','1 2 3 4 5 6 b7 7',symLabels('Holdsworth',8)),
      ...COCHRANE_EXTRA_CHAPTERS.filter(g => g.id.startsWith('c16-2-')),
      rotGroup('c15-10','Cap. 16 · Octatónicas II (3 Semitonos Seguidos)','16.3.1 African-American Blues Group','Sistema Lidio Cromático de George Russell (págs. 341–343).','1 #2 3 4 #4 5 6 b7',symLabels('African-American Blues',8)),

      // ==================== CAPÍTULOS 17 y 18: NONATÓNICAS + COSCALES Y REFLEXIONES (2.ª ED., PÁGS. 345–360) ====================
      ...COCHRANE_EXTRA_CHAPTERS.filter(g => !g.id.startsWith('c16-')),

      // ==================== PARTE III: HEXATÓNICAS (CAP. 19–22 · 2.ª ED., PÁGS. 361–450) ====================
      rotGroup('c17-1o','Cap. 19 · Hexatónicas Variantes','19.1 100010101101 · Original','Mayor + disminuida a un tono (págs. 361–363).','1 3 #4 b6 6 7',symLabels('19.1 Orig. Mode',6)),
      rotGroup('c17-1c','Cap. 19 · Hexatónicas Variantes','19.1 100010101101 · Coscale','Mayor + 9 + notas guía a la tónica (pág. 364).','1 b2 2 3 #4 6',symLabels('19.1 Coscale Mode',6)),
      rotGroup('c17-1r','Cap. 19 · Hexatónicas Variantes','19.1 100010101101 · Reflection','Menor + disminuida un semitono abajo (págs. 365–367).','1 2 b3 4 5 7',symLabels('19.1 Refl. Mode',6)),
      rotGroup('c17-1cr','Cap. 19 · Hexatónicas Variantes','19.1 100010101101 · Coscale Reflection','Dominante con notas guía hacia la 3.ª (pág. 368).','1 b3 4 5 b6 6',symLabels('19.1 Cosc.Refl. Mode',6)),
      rotGroup('c17-2o','Cap. 19 · Hexatónicas Variantes','19.2 100010110101 · Original','Menor + disminuida a un tono (págs. 369–370).','1 3 #4 5 6 7',symLabels('19.2 Orig. Mode',6)),
      rotGroup('c17-2c','Cap. 19 · Hexatónicas Variantes','19.2 100010110101 · Coscale','Pentatónica menor + ♮3 (pág. 371).','1 b2 2 3 5 6',symLabels('19.2 Coscale Mode',6)),
      rotGroup('c17-2r','Cap. 19 · Hexatónicas Variantes','19.2 100010110101 · Reflection','Mayor + disminuida un semitono abajo (págs. 372–373).','1 2 3 4 5 7',symLabels('19.2 Refl. Mode',6)),
      rotGroup('c17-2cr','Cap. 19 · Hexatónicas Variantes','19.2 100010110101 · Coscale Reflection','Equivale al Blues Scale Group de la Parte I (pág. 374).','1 b3 4 b5 5 b7',symLabels('19.2 Cosc.Refl. Mode',6)),
      rotGroup('c17-3o','Cap. 19 · Hexatónicas Variantes','19.3 100010110110 · Original','Simetría reflexiva · Dom #11 13 (págs. 375–376).','1 3 #4 5 6 b7',symLabels('19.3 Orig. Mode',6)),
      rotGroup('c17-3c','Cap. 19 · Hexatónicas Variantes','19.3 100010110110 · Coscale','Dominante con notas guía hacia la tónica (pág. 376).','1 b2 2 3 5 b7',symLabels('19.3 Coscale Mode',6)),
      rotGroup('c17-4o','Cap. 19 · Hexatónicas Variantes','19.4 100011010101 · Original','Simetría reflexiva · Dom 11 13 (págs. 377–378).','1 3 4 5 6 7',symLabels('19.4 Orig. Mode',6)),
      rotGroup('c17-4c','Cap. 19 · Hexatónicas Variantes','19.4 100011010101 · Coscale','Pentatónica menor + ♮7 (págs. 378–379).','1 b2 2 4 5 6',symLabels('19.4 Coscale Mode',6)),

      rotGroup('c18-1-1o','Cap. 20 · Hexatónicas con 3.ª M','20.1.1 100011001101 · Original','Dos tríadas mayores a un semitono (pág. 380).','1 3 4 b6 6 7',symLabels('20.1.1 Orig. Mode',6)),
      rotGroup('c18-1-1c','Cap. 20 · Hexatónicas con 3.ª M','20.1.1 100011001101 · Coscale','Mayor + #2 (= b3) y notas guía (pág. 381).','1 b2 2 4 #4 6',symLabels('20.1.1 Coscale Mode',6)),
      rotGroup('c18-1-1r','Cap. 20 · Hexatónicas con 3.ª M','20.1.1 100011001101 · Reflection','Dos escalas menores a un semitono (págs. 382–383).','1 2 b3 #4 5 7',symLabels('20.1.1 Refl. Mode',6)),
      rotGroup('c18-1-1cr','Cap. 20 · Hexatónicas con 3.ª M','20.1.1 100011001101 · Coscale Reflection','Mayor + b6 + notas guía (pág. 384).','1 b3 3 5 b6 6',symLabels('20.1.1 Cosc.Refl. Mode',6)),
      rotGroup('c18-1-2o','Cap. 20 · Hexatónicas con 3.ª M','20.1.2 100010110011 · Original','Mayor + b5 + notas guía (págs. 385–386).','1 3 #4 5 b7 7',symLabels('20.1.2 Orig. Mode',6)),
      rotGroup('c18-1-2c','Cap. 20 · Hexatónicas con 3.ª M','20.1.2 100010110011 · Coscale','Mayor + #5 + notas guía (pág. 387).','1 b2 2 3 5 b6',symLabels('20.1.2 Coscale Mode',6)),
      rotGroup('c18-1-2r','Cap. 20 · Hexatónicas con 3.ª M','20.1.2 100010110011 · Reflection','Menor + b2 + notas guía hacia la 5.ª (págs. 388–389).','1 b2 3 4 5 7',symLabels('20.1.2 Refl. Mode',6)),
      rotGroup('c18-1-2cr','Cap. 20 · Hexatónicas con 3.ª M','20.1.2 100010110011 · Coscale Reflection','Menor + ♮7 + notas guía hacia la 5.ª (pág. 390).','1 b2 3 #4 5 b6',symLabels('20.1.2 Cosc.Refl. Mode',6)),
      rotGroup('c18-1-3o','Cap. 20 · Hexatónicas con 3.ª M','20.1.3 100010011101 · Original','Simetría coscalar (pág. 392).','1 3 5 b6 6 7',symLabels('20.1.3 Orig. Mode',6)),
      rotGroup('c18-1-3r','Cap. 20 · Hexatónicas con 3.ª M','20.1.3 100010011101 · Reflection','Δ con notas guía hacia la 3.ª (pág. 393).','1 2 b3 3 5 7',symLabels('20.1.3 Refl. Mode',6)),
      rotGroup('c18-1-4o','Cap. 20 · Hexatónicas con 3.ª M','20.1.4 100011010011 · Original','Simetría reflexiva (pág. 395).','1 3 4 5 b7 7',symLabels('20.1.4 Orig. Mode',6)),
      rotGroup('c18-1-4c','Cap. 20 · Hexatónicas con 3.ª M','20.1.4 100011010011 · Coscale','Menor + 2 + notas guía hacia la 5.ª (pág. 396).','1 b2 2 4 5 b6',symLabels('20.1.4 Coscale Mode',6)),
      rotGroup('c18-1-5o','Cap. 20 · Hexatónicas con 3.ª M','20.1.5 100010111001 · Original','Simetría reflexiva (pág. 398).','1 3 #4 5 b6 7',symLabels('20.1.5 Orig. Mode',6)),
      rotGroup('c18-1-5c','Cap. 20 · Hexatónicas con 3.ª M','20.1.5 100010111001 · Coscale','Mayor + b6 + notas guía hacia la tónica (pág. 399).','1 b2 2 3 b6 6',symLabels('20.1.5 Coscale Mode',6)),
      rotGroup('c18-1-6o','Cap. 20 · Hexatónicas con 3.ª M','20.1.6 100010011011 · Original','Simetría reflexiva (pág. 401).','1 3 5 b6 b7 7',symLabels('20.1.6 Orig. Mode',6)),
      rotGroup('c18-1-6c','Cap. 20 · Hexatónicas con 3.ª M','20.1.6 100010011011 · Coscale','Mayor + #2 (#9) + notas guía (pág. 402).','1 b2 2 3 4 b6',symLabels('20.1.6 Coscale Mode',6)),
      rotGroup('c18-2-1o','Cap. 20 · Hexatónicas con 3.ª M','20.2.1a 100010101110 · Original','Sin tercera menor (págs. 404–405).','1 3 #4 b6 6 b7',symLabels('20.2.1a Orig. Mode',6)),
      rotGroup('c18-2-1c','Cap. 20 · Hexatónicas con 3.ª M','20.2.1a 100010101110 · Coscale','Dominante con notas guía en la 5.ª (págs. 405–406).','1 b2 2 3 #4 b7',symLabels('20.2.1a Coscale Mode',6)),
      rotGroup('c18-2-2o','Cap. 20 · Hexatónicas con 3.ª M','20.2.1b 100010101011 · Original','Mayor + 9 + notas guía en la 5.ª (págs. 407–408).','1 3 #4 b6 b7 7',symLabels('20.2.1b Orig. Mode',6)),
      rotGroup('c18-2-2c','Cap. 20 · Hexatónicas con 3.ª M','20.2.1b 100010101011 · Coscale','Menor + 11 + notas guía en la tónica (págs. 408–410).','1 b2 2 3 #4 b6',symLabels('20.2.1b Coscale Mode',6)),

      rotGroup('c19-1-1o','Cap. 21 · Hexatónicas sin 3.ª M','21.1.1 100100101101 · Original','Dos 3.as menores adyacentes (págs. 411–412).','1 b3 #4 b6 6 7',symLabels('21.1.1 Orig. Mode',6)),
      rotGroup('c19-1-1c','Cap. 21 · Hexatónicas sin 3.ª M','21.1.1 100100101101 · Coscale','Subconjunto Half-Whole Diminished (pág. 413).','1 b2 b3 3 #4 6',symLabels('21.1.1 Coscale Mode',6)),
      rotGroup('c19-1-2o','Cap. 21 · Hexatónicas sin 3.ª M','21.1.2 100100110101 · Original','Dom + menor a un semitono (pág. 415).','1 b3 #4 5 6 7',symLabels('21.1.2 Orig. Mode',6)),
      rotGroup('c19-1-2c','Cap. 21 · Hexatónicas sin 3.ª M','21.1.2 100100110101 · Coscale','Mayor + menor a 3.ª menor (pág. 416).','1 b2 b3 3 5 6',symLabels('21.1.2 Coscale Mode',6)),
      rotGroup('c19-1-3o','Cap. 21 · Hexatónicas sin 3.ª M','21.1.3 100101011001 · Original','Menor + disminuida a una 4.ª (págs. 417–418).','1 b3 4 5 b6 7',symLabels('21.1.3 Orig. Mode',6)),
      rotGroup('c19-1-3c','Cap. 21 · Hexatónicas sin 3.ª M','21.1.3 100101011001 · Coscale','Mayor + disminuida a 5.ª aum. (pág. 419).','1 b2 b3 4 b6 6',symLabels('21.1.3 Coscale Mode',6)),
      rotGroup('c19-1-4o','Cap. 21 · Hexatónicas sin 3.ª M','21.1.4 100101100110 · Original','Menor + mayor a un tono (págs. 420–421).','1 b3 4 #4 6 b7',symLabels('21.1.4 Orig. Mode',6)),
      rotGroup('c19-1-4c','Cap. 21 · Hexatónicas sin 3.ª M','21.1.4 100101100110 · Coscale','Mayor + menor a tritono (pág. 422).','1 b2 b3 #4 5 b7',symLabels('21.1.4 Coscale Mode',6)),
      rotGroup('c19-1-5o','Cap. 21 · Hexatónicas sin 3.ª M','21.1.5 100101100101 · Original (Petrushka)','Dos tríadas mayores a tritono · Modo III = Petrushka (págs. 423–424).','1 b3 4 #4 6 7',symLabels('21.1.5 Orig. Mode',6)),
      rotGroup('c19-1-5c','Cap. 21 · Hexatónicas sin 3.ª M','21.1.5 100101100101 · Coscale','Dos tríadas menores a tritono (pág. 425).','1 b2 b3 #4 5 6',symLabels('21.1.5 Coscale Mode',6)),
      rotGroup('c19-2-1o','Cap. 21 · Hexatónicas sin 3.ª M','21.2.1 100101010101 · Original','Tonos enteros con 1 nota rebajada (pág. 426).','1 b3 4 5 6 7',symLabels('21.2.1 Orig. Mode',6)),
      rotGroup('c19-2-1c','Cap. 21 · Hexatónicas sin 3.ª M','21.2.1 100101010101 · Coscale (Prometheus)','Modo III = Acorde Místico de Scriabin / Prometheus (págs. 427–428).','1 b2 b3 4 5 6',symLabels('21.2.1 Coscale Mode',6)),
      rotGroup('c19-2-2o','Cap. 21 · Hexatónicas sin 3.ª M','21.2.2 100101010110 · Original','Dos mayores a un tono (pág. 429).','1 b3 4 5 6 b7',symLabels('21.2.2 Orig. Mode',6)),
      rotGroup('c19-2-2c','Cap. 21 · Hexatónicas sin 3.ª M','21.2.2 100101010110 · Coscale (Piongio)','Modo IV = Piongio Scale (págs. 430–431).','1 b2 b3 4 5 b7',symLabels('21.2.2 Coscale Mode',6)),
      rotGroup('c19-2-3','Cap. 21 · Hexatónicas sin 3.ª M','21.2.3 100101011010 (Simetría Total)','Única hexatónica no simétrica con coscala y reflexión idénticas (págs. 432–434).','1 b3 4 5 b6 b7',symLabels('21.2.3 Mode',6)),

      rotGroup('c20-1o','Cap. 22 · Hexatónicas Intervalo Grande','22.1 100001011011 · Original','Intervalo de 4.ª justa (págs. 436–437).','1 4 5 b6 b7 7',symLabels('22.1 Orig. Mode',6)),
      rotGroup('c20-1r','Cap. 22 · Hexatónicas Intervalo Grande','22.1.1 Reflection','Reflexión de 22.1 (págs. 437–438).','1 b2 b3 3 #4 7',symLabels('22.1 Refl. Mode',6)),
      rotGroup('c20-2o','Cap. 22 · Hexatónicas Intervalo Grande','22.2 100001011101 · Original','Intervalo de 4.ª justa (págs. 439–440).','1 4 5 b6 6 7',symLabels('22.2 Orig. Mode',6)),
      rotGroup('c20-2r','Cap. 22 · Hexatónicas Intervalo Grande','22.2.1 Reflection','Reflexión de 22.2 (págs. 440–441).','1 2 b3 3 #4 7',symLabels('22.2 Refl. Mode',6)),
      rotGroup('c20-3','Cap. 22 · Hexatónicas Intervalo Grande','22.3 100000111011','Con tritono (pág. 442).','1 #4 5 b6 b7 7',symLabels('22.3 Mode',6)),
      rotGroup('c20-4','Cap. 22 · Hexatónicas Intervalo Grande','22.4 100001101011','Intervalo de 4.ª justa (págs. 443–444).','1 4 #4 b6 b7 7',symLabels('22.4 Mode',6)),
      rotGroup('c20-5','Cap. 22 · Hexatónicas Intervalo Grande','22.5 100001101101','Intervalo de 4.ª justa (págs. 445–446).','1 4 #4 b6 6 7',symLabels('22.5 Mode',6)),
      rotGroup('c20-6','Cap. 22 · Hexatónicas Intervalo Grande','22.6 100001110011','Intervalo de 4.ª justa (págs. 446–447).','1 4 #4 5 b7 7',symLabels('22.6 Mode',6)),

      // ==================== APÉNDICE A: ESCALAS OMITIDAS (PÁGS. 411–416) ====================
      { id:'appA-tetra', ch:'Apéndice A · Escalas Omitidas', name:'A.1 Tetratónicas y Pentatónicas (3–4 semitonos)', note:'Grupos con 3+ semitonos seguidos (pág. 411).',
        modes:[
          ['Tetratonic (3s 1M6)','1 6 b7 7','4 notas cromáticas consecutivas.'],
          ['Pentatonic A (4s 1m6)','1 b6 6 b7 7',''],['Pentatonic B (3s 1t 1Fi)','1 5 6 b7 7',''],['Pentatonic C (3s 1t 1Fi)','1 5 b6 6 b7',''],
          ['Pentatonic D (3s 1mT 1Tr)','1 #4 6 b7 7',''],['Pentatonic E (3s 1mT 1Tr)','1 #4 5 b6 6',''],
          ['Pentatonic F (3s 1MT 1Fo)','1 4 6 b7 7',''],['Pentatonic G (3s 1MT 1Fo)','1 4 #4 5 b6','']
        ]
      },
      { id:'appA-hex', ch:'Apéndice A · Escalas Omitidas', name:'A.2 Hexatónicas Omitidas (21 grupos)', note:'15 con 3 semitonos seguidos + 6 con 4+ semitonos (pág. 412).',
        modes:[
          ['Hex 3s #1','1 #4 5 6 b7 7','4s 1t 1Tr'],['Hex 3s #2','1 #4 5 b6 6 7','4s 1t 1Tr'],['Hex 3s #3','1 4 5 6 b7 7','3s 2t 1Fo'],
          ['Hex 3s #4','1 4 5 b6 6 b7','3s 2t 1Fo'],['Hex 3s #5','1 4 #4 6 b7 7','4s 1mT 1Fo'],['Hex 3s #6','1 4 #4 5 b6 7','4s 1mT 1Fo'],
          ['Hex 3s #7','1 4 #4 5 b6 b7','3s 2t 1Fo'],['Hex 3s #8','1 3 5 6 b7 7','3s 1t 1mT 1MT'],['Hex 3s #9','1 3 5 b6 6 b7','3s 1t 1mT 1MT'],
          ['Hex 3s #10','1 3 #4 6 b7 7','3s 1t 1mT 1MT'],['Hex 3s #11','1 3 #4 5 b6 6','3s 1t 1mT 1MT'],['Hex 3s #12','1 3 4 6 b7 7','4s 2MT'],
          ['Hex 3s #13','1 3 4 #4 5 b7','3s 1t 1mT 1MT'],['Hex 3s #14','1 3 4 #4 5 6','3s 1t 1mT 1MT'],['Hex 3s #15','1 b3 #4 6 b7 7','3s 3mT'],
          ['Hex 4s+ #1','1 5 b6 6 b7 7','5s 1Fi'],['Hex 4s+ #2','1 #4 b6 6 b7 7','4s 1t 1Tr'],['Hex 4s+ #3','1 #4 5 b6 6 b7','4s 1t 1Tr'],
          ['Hex 4s+ #4','1 4 b6 6 b7 7','4s 1mT 1Fo'],['Hex 4s+ #5','1 4 #4 5 b6 6','4s 1mT 1Fo'],['Hex 4s+ #6','1 3 b6 6 b7 7','4s 2MT']
        ]
      },
      { id:'appA-hept', ch:'Apéndice A · Escalas Omitidas', name:'A.3 Heptatónicas con 4+ Semitonos (15 grupos)', note:'Págs. 412–413.',
        modes:[
          ['Hept 4s+ #1','1 #4 5 b6 6 b7 7','6s 1Tr'],['Hept 4s+ #2','1 4 5 b6 6 b7 7','5s 1t 1Fo'],['Hept 4s+ #3','1 4 #4 b6 6 b7 7','5s 1t 1Fo'],
          ['Hept 4s+ #4','1 4 #4 5 b6 6 7','5s 1t 1Fo'],['Hept 4s+ #5','1 4 #4 5 b6 6 b7','5s 1t 1Fo'],['Hept 4s+ #6','1 3 5 b6 6 b7 7','5s 1mT 1MT'],
          ['Hept 4s+ #7','1 3 #4 b6 6 b7 7','4s 2t 1MT'],['Hept 4s+ #8','1 3 #4 5 b6 6 b7','4s 2t 1MT'],['Hept 4s+ #9','1 3 4 #4 5 b6 7','5s 1mT 1MT'],
          ['Hept 4s+ #10','1 3 4 #4 5 b6 b7','4s 2t 1MT'],['Hept 4s+ #11','1 3 4 #4 5 b6 6','5s 1mT 1MT'],['Hept 4s+ #12','1 b3 #4 b6 6 b7 7','4s 1t 2mT'],
          ['Hept 4s+ #13','1 b3 #4 5 b6 6 7','4s 1t 2mT'],['Hept 4s+ #14','1 b3 #4 5 b6 6 b7','4s 1t 2mT'],['Hept 4s+ #15','1 b3 4 #4 5 b6 b7','3s 3t 1mT']
        ]
      },
      { id:'appA-oct3', ch:'Apéndice A · Escalas Omitidas', name:'A.4 Octatónicas con 3 Semitonos Seguidos (14 grupos)', note:'Pág. 413.',
        modes:[
          ['Oct 3s #1','1 2 3 #4 5 6 b7 7','4s 4t'],['Oct 3s #2','1 2 3 #4 5 b6 6 7','4s 4t'],['Oct 3s #3','1 2 3 4 5 6 b7 7','4s 4t'],
          ['Oct 3s #4','1 b3 3 4 5 6 b7 7','5s 2t 1mT'],['Oct 3s #5','1 b3 3 4 5 b6 6 b7','5s 2t 1mT'],['Oct 3s #6','1 b3 3 4 #4 b6 b7 7','5s 2t 1mT'],
          ['Oct 3s #7','1 b3 3 4 #4 b6 6 7','5s 2t 1mT'],['Oct 3s #8','1 b3 3 4 #4 5 b6 6 b7','5s 2t 1mT'],['Oct 3s #9','1 b3 3 #4 5 6 b7 7','5s 2t 1mT'],
          ['Oct 3s #10','1 b3 3 #4 5 b6 6 7','5s 2t 1mT'],['Oct 3s #11','1 b3 4 #4 5 b6 b7 7','5s 2t 1mT'],['Oct 3s #12','1 b3 4 #4 b6 6 b7 7','5s 2t 1mT'],
          ['Oct 3s #13','1 b3 4 #4 5 6 b7 7','5s 2t 1mT'],['Oct 3s #14','1 3 4 #4 5 6 b7 7','6s 1t 1MT']
        ]
      },
      { id:'appA-oct4', ch:'Apéndice A · Escalas Omitidas', name:'A.5 Octatónicas con 4+ Semitonos (18 grupos)', note:'Pág. 414.',
        modes:[
          ['Oct 4s+ #1','1 4 #4 5 b6 6 b7 7','7s 1Fo'],['Oct 4s+ #2','1 3 #4 5 b6 6 b7 7','6s 1t 1MT'],['Oct 4s+ #3','1 3 4 5 b6 6 b7 7','6s 1t 1MT'],
          ['Oct 4s+ #4','1 3 4 #4 b6 6 b7 7','6s 1t 1MT'],['Oct 4s+ #5','1 3 4 #4 5 b6 7','6s 1t 1MT'],['Oct 4s+ #6','1 3 4 #4 5 b6 6 7','6s 1t 1MT'],
          ['Oct 4s+ #7','1 3 4 #4 5 b6 6 b7','6s 1t 1MT'],['Oct 4s+ #8','1 b3 #4 5 b6 6 b7 7','6s 2mT'],['Oct 4s+ #9','1 b3 4 5 b6 6 b7 7','5s 2t 1mT'],
          ['Oct 4s+ #10','1 b3 4 #4 5 b6 6 7','5s 2t 1mT'],['Oct 4s+ #11','1 b3 4 #4 5 b6 6 b7','5s 2t 1mT'],['Oct 4s+ #12','1 b3 3 5 b6 6 b7 7','6s 2mT'],
          ['Oct 4s+ #13','1 b3 3 #4 b6 6 b7 7','5s 2t 1mT'],['Oct 4s+ #14','1 b3 3 #4 5 b6 6 b7','5s 2t 1mT'],['Oct 4s+ #15','1 b3 3 4 b6 6 b7 7','6s 2mT'],
          ['Oct 4s+ #16','1 b3 3 4 #4 5 6 7','5s 2t 1mT'],['Oct 4s+ #17','1 b3 3 4 #4 5 b6 b7','5s 2t 1mT'],['Oct 4s+ #18','1 2 3 #4 b6 6 b7 7','4s 4t']
        ]
      },
      { id:'appA-nona', ch:'Apéndice A · Escalas Omitidas', name:'A.6 Nonatónicas (18 grupos)', note:'Págs. 414–415 (aparte de la Triple Chromatic simétrica).',
        modes:[
          ['Nona #1','1 3 4 #4 5 b6 6 b7 7','8s 1MT'],['Nona #2','1 b3 4 #4 5 b6 6 b7 7','7s 1t 1mT'],['Nona #3','1 b3 3 #4 5 b6 6 b7 7','7s 1t 1mT'],
          ['Nona #4','1 b3 3 4 5 b6 6 b7 7','7s 1t 1mT'],['Nona #5','1 b3 3 4 #4 b6 6 b7 7','7s 1t 1mT'],['Nona #6','1 b3 3 4 #4 5 6 b7 7','7s 1t 1mT'],
          ['Nona #7','1 b3 3 4 #4 5 b6 b7 7','7s 1t 1mT'],['Nona #8','1 b3 3 4 #4 5 b6 6 7','7s 1t 1mT'],['Nona #9','1 b3 3 4 #4 5 b6 6 b7','7s 1t 1mT'],
          ['Nona #10','1 2 3 #4 5 b6 6 b7 7','6s 3t'],['Nona #11','1 2 3 4 5 b6 6 b7 7','6s 3t'],['Nona #12','1 2 3 4 #4 b6 6 b7 7','6s 3t'],
          ['Nona #13','1 2 3 4 #4 5 6 b7 7','6s 3t'],['Nona #14','1 2 3 4 #4 5 b6 b7 7','6s 3t'],['Nona #15','1 2 3 4 #4 5 b6 6 7','6s 3t'],
          ['Nona #16','1 2 b3 4 #4 b6 6 b7 7','6s 3t'],['Nona #17','1 2 b3 4 #4 5 6 b7 7','6s 3t'],['Nona #18','1 2 b3 4 #4 5 b6 b7 7','6s 3t']
        ]
      },
      { id:'appA-big', ch:'Apéndice A · Escalas Omitidas', name:'A.5 Decatónicas, Hendecatónica y Cromática', note:'Escalas de 10, 11 y 12 notas (págs. 415–416).',
        modes:[
          ['Decatonic #1','1 b3 3 4 #4 5 b6 6 b7 7','9s 1mT'],
          ['Decatonic #2','1 2 3 4 #4 5 b6 6 b7 7','8s 2t'],
          ['Decatonic #3','1 2 b3 4 #4 5 b6 6 b7 7','8s 2t'],
          ['Decatonic #4','1 2 b3 3 #4 5 b6 6 b7 7','8s 2t'],
          ['Decatonic #5','1 2 b3 3 4 5 b6 6 b7 7','8s 2t'],
          ['Hendecatonic (11 notas)','1 2 b3 3 4 #4 5 b6 6 b7 7','10s 1t (Cromática menos b2).'],
          ['Chromatic Scale (Dodecatonic, 12 notas)','1 b2 2 b3 3 4 #4 5 b6 6 b7 7','12s (Escala cromática completa).']
        ]
      }
    ];

    // Mapa por collar canónico para saltar al instante entre Coscales y Reflexiones
    const COCHRANE_NECKLACE_INDEX = new Map();
    COCHRANE_BOOK_GROUPS.forEach(grp => {
      grp.modes.forEach((m, mIdx) => {
        const semis = parseCochraneDegrees(m[1]).map(x => x.semi);
        const key = canonicalNecklace(semisToBin(semis));
        if (!COCHRANE_NECKLACE_INDEX.has(key)) {
          COCHRANE_NECKLACE_INDEX.set(key, { groupId: grp.id, modeIdx: mIdx, name: `${grp.name} → ${m[0]}` });
        }
      });
    });

    // Todas las familias de arpegios y superposiciones (Cap. 3.7 y Cap. 8.1–8.6)
    const COCHRANE_SUPER_ARPS = [
      { id:'maj3', name:'Cap. 3 · Major Triad (1 3 5)', semis:[0,4,7], baseMode:'Major' },
      { id:'min3', name:'Cap. 3 · Minor Triad (1 b3 5)', semis:[0,3,7], baseMode:'Minor' },
      { id:'dim3', name:'Cap. 3 · Diminished Triad (1 b3 b5)', semis:[0,3,6], baseMode:'Dim' },
      { id:'aug',  name:'Cap. 3 · Augmented Triad (1 3 #5)', semis:[0,4,8], baseMode:'Augmented' },
      { id:'maj7', name:'Cap. 3.7 · Major 7 (Δ)', semis:[0,4,7,11], baseMode:'Δ' },
      { id:'dom7', name:'Cap. 3.7 · Dominant 7 (7)', semis:[0,4,7,10], baseMode:'Dominant 7' },
      { id:'min7', name:'Cap. 3.7 · Minor 7 (m7)', semis:[0,3,7,10], baseMode:'Minor 7' },
      { id:'m7b5', name:'Cap. 3.7 · Half-Diminished (ø)', semis:[0,3,6,10], baseMode:'Half-Diminished' },
      { id:'dim7', name:'Cap. 3.7 · Diminished 7 (°7)', semis:[0,3,6,9], baseMode:'Diminished 7' },
      { id:'maj7b5', name:'Cap. 8.1 · Δb5 (1 3 b5 7)', semis:[0,4,6,11], baseMode:'Δb5' },
      { id:'dom7b5', name:'Cap. 8.1 · 7b5 (1 3 b5 b7)', semis:[0,4,6,10], baseMode:'7b5' },
      { id:'mmaj7', name:'Cap. 8.1 · Minor ♮7 (mΔ)', semis:[0,3,7,11], baseMode:'Minor ♮7' },
      { id:'dimn7', name:'Cap. 8.1 · Diminished ♮7', semis:[0,3,6,11], baseMode:'Dim ♮7' },
      { id:'augn7', name:'Cap. 8.1 · Augmented ♮7 (Δ#5)', semis:[0,4,8,11], baseMode:'Aug ♮7' },
      { id:'augb7', name:'Cap. 8.1 · Augmented b7 (7#5)', semis:[0,4,8,10], baseMode:'Aug b7' },
      { id:'add9',  name:'Cap. 8.2 · Major Add 9 (1 2 3 5)', semis:[0,2,4,7], baseMode:'Add 9' },
      { id:'madd9', name:'Cap. 8.2 · Minor Add 9 (1 2 b3 5)', semis:[0,2,3,7], baseMode:'Minor Add 9' },
      { id:'dadd9', name:'Cap. 8.2 · Diminished Add 9 (1 2 b3 b5)', semis:[0,2,3,6], baseMode:'Dim Add 9' },
      { id:'maddb9',name:'Cap. 8.2 · Minor Add b9 (1 b2 b3 5)', semis:[0,1,3,7], baseMode:'Minor Add b9' },
      { id:'daddb9',name:'Cap. 8.2 · Diminished Add b9 (1 b2 b3 b5)', semis:[0,1,3,6], baseMode:'Dim Add b9' },
      { id:'add#9', name:'Cap. 8.2 · Major Add #9 (1 b3 3 5)', semis:[0,3,4,7], baseMode:'Major Add #9' },
      { id:'add11', name:'Cap. 8.2 · Major Add 11 (1 3 4 5)', semis:[0,4,5,7], baseMode:'Major Add 11' },
      { id:'madd11',name:'Cap. 8.2 · Minor Add 11 (1 b3 4 5)', semis:[0,3,5,7], baseMode:'Minor Add 11' },
      { id:'dadd11',name:'Cap. 8.2 · Diminished Add 11 (1 b3 4 b5)', semis:[0,3,5,6], baseMode:'Dim Add 11' },
      { id:'add#11',name:'Cap. 8.2 · Major Add #11 (1 3 b5 5)', semis:[0,4,6,7], baseMode:'Major Add #11' },
      { id:'madd#11',name:'Cap. 8.2 · Minor Add #11 (1 b3 b5 5)', semis:[0,3,6,7], baseMode:'Minor Add #11' },
      { id:'maddb11',name:'Cap. 8.2 · Minor Add b11 (1 b3 3 5)', semis:[0,3,4,7], baseMode:'Minor Add b11' },
      { id:'daddb11',name:'Cap. 8.2 · Diminished Add b11 (1 b3 3 b5)', semis:[0,3,4,6], baseMode:'Dim Add b11' },
      { id:'sus2',  name:'Cap. 8.3 · Sus 2 / Sus 4 (1 2 5)', semis:[0,2,7], baseMode:'Sus 2' },
      { id:'sus4d', name:'Cap. 8.3 · Sus 4 Δ (1 4 5 7)', semis:[0,5,7,11], baseMode:'Sus 4 Δ' },
      { id:'sus4b7',name:'Cap. 8.3 · Sus 4 b7 (1 4 5 b7)', semis:[0,5,7,10], baseMode:'Sus 4 b7' },
      { id:'sus4a9',name:'Cap. 8.3 · Sus 4 Add 9 (1 2 4 5)', semis:[0,2,5,7], baseMode:'Sus 4 Add 9' },
      { id:'sus2b9',name:'Cap. 8.3 · Sus 2 Add b9 (1 b2 2 5)', semis:[0,1,2,7], baseMode:'Sus 2 Add b9' },
      { id:'susb2', name:'Cap. 8.3 · Sus b2 (1 b2 5)', semis:[0,1,7], baseMode:'Sus b2' },
      { id:'sus#4', name:'Cap. 8.3 · Sus #4 (1 b5 5)', semis:[0,6,7], baseMode:'Sus #4' },
      { id:'susb2d',name:'Cap. 8.3 · Sus b2 Δ (1 b2 5 7)', semis:[0,1,7,11], baseMode:'Sus b2 Δ' },
      { id:'sus#4d',name:'Cap. 8.3 · Sus #4 Δ (1 b5 5 7)', semis:[0,6,7,11], baseMode:'Sus #4 Δ' },
      { id:'sus#47',name:'Cap. 8.3 · Sus #4 b7 (1 b5 5 b7)', semis:[0,6,7,10], baseMode:'Sus #4 b7' },
      { id:'susb2#11',name:'Cap. 8.3 · Sus b2 Add #11 (1 b2 b5 5)', semis:[0,1,6,7], baseMode:'Sus b2 Add #11' },
      { id:'susb2b13',name:'Cap. 8.3 · Sus b2 Add b13 (1 b2 5 b6)', semis:[0,1,7,8], baseMode:'Sus b2 Add b13' },
      { id:'sus#4b13',name:'Cap. 8.3 · Sus #4 b13 (1 b5 5 b6)', semis:[0,6,7,8], baseMode:'Sus #4 b13' },
      { id:'susb213',name:'Cap. 8.3 · Sus b2 Add 13 (1 b2 5 6)', semis:[0,1,7,9], baseMode:'Sus b2 Add 13' },
      { id:'sus#413',name:'Cap. 8.3 · Sus #4 13 (1 b5 5 6)', semis:[0,6,7,9], baseMode:'Sus #4 13' },
      { id:'t85-1', name:'Cap. 8.5 · Triad (1 b2 2)', semis:[0,1,2], baseMode:'1 b2 2' },
      { id:'t85-2', name:'Cap. 8.5 · Triad (1 b2 b3)', semis:[0,1,3], baseMode:'1 b2 b3' },
      { id:'t85-3', name:'Cap. 8.5 · Triad (1 2 b3)', semis:[0,2,3], baseMode:'1 2 b3' },
      { id:'t85-4', name:'Cap. 8.5 · Triad (1 b2 3)', semis:[0,1,4], baseMode:'1 b2 3' },
      { id:'t85-5', name:'Cap. 8.5 · Triad (1 #2 3)', semis:[0,3,4], baseMode:'1 #2 3' },
      { id:'t85-6', name:'Cap. 8.5 · Triad (1 b2 4)', semis:[0,1,5], baseMode:'1 b2 4' },
      { id:'t85-7', name:'Cap. 8.5 · Triad (1 3 4)', semis:[0,4,5], baseMode:'1 3 4' },
      { id:'t85-8', name:'Cap. 8.5 · Triad (1 2 3)', semis:[0,2,4], baseMode:'1 2 3' },
      { id:'t85-9', name:'Cap. 8.5 · Triad (1 2 4)', semis:[0,2,5], baseMode:'1 2 4' },
      { id:'t85-10', name:'Cap. 8.5 · Triad (1 b3 4)', semis:[0,3,5], baseMode:'1 b3 4' },
      { id:'t85-11', name:'Cap. 8.5 · Triad (1 2 #4)', semis:[0,2,6], baseMode:'1 2 #4' },
      { id:'t85-12', name:'Cap. 8.5 · Triad (1 3 #4)', semis:[0,4,6], baseMode:'1 3 #4' },
      { id:'q86-1', name:'Cap. 8.6 · Tetrad (1 2 b3 3)', semis:[0,2,3,4], baseMode:'1 2 b3 3' },
      { id:'q86-2', name:'Cap. 8.6 · Tetrad (1 b2 b3 3)', semis:[0,1,3,4], baseMode:'1 b2 b3 3' },
      { id:'q86-3', name:'Cap. 8.6 · Tetrad (1 b2 2 3)', semis:[0,1,2,4], baseMode:'1 b2 2 3' },
      { id:'q86-4', name:'Cap. 8.6 · Tetrad (1 b3 3 4)', semis:[0,3,4,5], baseMode:'1 b3 3 4' },
      { id:'q86-5', name:'Cap. 8.6 · Tetrad (1 b2 3 4)', semis:[0,1,4,5], baseMode:'1 b2 3 4' },
      { id:'q86-6', name:'Cap. 8.6 · Tetrad (1 b2 2 4)', semis:[0,1,2,5], baseMode:'1 b2 2 4' },
      { id:'q86-7', name:'Cap. 8.6 · Tetrad (1 b2 2 b6)', semis:[0,1,2,8], baseMode:'1 b2 2 b6' },
      { id:'q86-8', name:'Cap. 8.6 · Tetrad (1 2 3 4)', semis:[0,2,4,5], baseMode:'1 2 3 4' },
      { id:'q86-9', name:'Cap. 8.6 · Tetrad (1 2 b3 4)', semis:[0,2,3,5], baseMode:'1 2 b3 4' },
      { id:'q86-10', name:'Cap. 8.6 · Tetrad (1 b2 b3 4)', semis:[0,1,3,5], baseMode:'1 b2 b3 4' },
      { id:'q86-11', name:'Cap. 8.6 · Tetrad (1 2 4 b5)', semis:[0,2,5,6], baseMode:'1 2 4 b5' },
      { id:'q86-12', name:'Cap. 8.6 · Tetrad (1 2 3 b5)', semis:[0,2,4,6], baseMode:'1 2 3 b5' }
    ];

    const COCHRANE_MELAKATAS = [
      ['Dhirasankarabharani','Major (Ionian)'], ['Kharaharapriya','Dorian'], ['Hanumatodi','Phrygian'],
      ['Dharmavati','Lydian'], ['Harikhamboji','Mixolydian'], ['Nathabhairavi','Aeolian'],
      ['Kiravani','Harmonic Minor'], ['Hemavati','Dorian #4'], ['Vakulabharanam','Phrygian Major'],
      ['Kosalam','Lydian #2'], ['Gaurimanohari','Melodic Minor'], ['Natakapriya','Dorian b2'],
      ['Vachaspati','Lydian Dominant'], ['Charukesi','Mixolydian b6'], ['Suryakantam','Ionian b2'],
      ['Naganandini','Ionian #6'], ['Sulini','Ionian #2'], ['Sarasangi','Ionian b6'],
      ['Varunapriya','Harmonic Minor #6'], ['Ganamurti','Melakata 14.4.1'], ['Manavati','Melakata 14.4.2'],
      ['Tanarupi','Melakata 14.5.1'], ['Raghupriya','Melakata 14.5.2']
    ];

   let cochraneNeedsRender = true;
    let cochraneObserver = null;
    const COCHRANE_GROUP_MAP = new Map(COCHRANE_BOOK_GROUPS.map(g => [g.id, g]));

    function renderCochraneModeVisualsHTML(groupId, mIdx, keyObj) {
      const grp = COCHRANE_GROUP_MAP.get(groupId);
      if (!grp || !grp.modes[mIdx]) return '';
      const mode = grp.modes[mIdx];
      const parsed = parseCochraneDegrees(mode[1]);
      const tones = parsed.map(x => ({
        semi: x.semi,
        deg: x.deg,
        pc: (keyObj.pc + x.semi) % 12,
        note: pcToNote((keyObj.pc + x.semi) % 12, keyObj.preferFlats)
      }));
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';
      const staffSvg = renderStructureStaffSVG(
        tones,
        `${keyObj.sym} · ${mode[0]}`,
        new Set(['1', '3', 'b3', '5', 'b5', '#5', '7', 'b7']),
        keyObj.pc
      );

      let visualBody = '';
      if (isHarmonica) {
        visualBody = `<div class="piano-wrap mb-2">${renderHarmonicaDiagramSVG({
          harmonicaKeyPc: currentHarmonicaKeyPc,
          tones,
          rootPc: keyObj.pc,
          dark: oledMode,
          highlightIntervals,
        })}</div>`;
      } else if (isPiano) {
        const activeNotes = getPianoScaleNotesInRange(tones, keyObj.pc, 48, 48 + pianoOctaves * 12);
        visualBody = `<div class="piano-wrap mb-2">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes })}</div>`;
      } else {
        const cages = getCochraneCagedWindows(keyObj.pc);
        const formsForBracket = cages.map((c, i) => ({ formNum: i + 1, win: c.win, bassString: 0 }));
        visualBody = `
          <div class="fretboard-full-wrap bg-white border border-slate-200 rounded-xl mb-4">${renderHorizontalFretboardSVG({ tones, rootPc: keyObj.pc, positionBrackets: formsForBracket })}</div>
          <div class="formulas-grid">
            ${cages.map((c, i) => `
              <div class="diagram-box">
                <div class="text-sm font-bold text-slate-900">${i + 1}. ${c.shape} <span class="font-normal text-slate-500">(Tr. ${c.win[0]}–${c.win[1]} · ${toRoman(c.win[0])})</span></div>
                ${renderFretboardSVG(tones, c.win[0], c.win[1], keyObj.pc)}
              </div>
            `).join('')}
          </div>
        `;
      }

      return `
        <div class="staff-container mb-3">${staffSvg}</div>
        ${visualBody}
      `;
    }

    function hydrateCochraneVisualNode(node) {
      if (!node || node.dataset.hydrated === '1') return;
      const gId = node.dataset.cochGroup;
      const mIdx = parseInt(node.dataset.cochModeIdx, 10) || 0;
      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCochraneKeyPc) || LATARSKI_KEYS[0];
      node.innerHTML = renderCochraneModeVisualsHTML(gId, mIdx, keyObj);
      node.dataset.hydrated = '1';
    }

    function setupCochraneObserver() {
      if (cochraneObserver) {
        cochraneObserver.disconnect();
        cochraneObserver = null;
      }
      const nodes = Array.from(document.querySelectorAll('#cochraneRoot .coch-mode-visuals'));
      if (!nodes.length) return;

      if ('IntersectionObserver' in window) {
        cochraneObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              hydrateCochraneVisualNode(entry.target);
              cochraneObserver.unobserve(entry.target);
            }
          });
        }, { rootMargin: '1200px 0px' });
        nodes.forEach(n => cochraneObserver.observe(n));
      } else {
        nodes.slice(0, 24).forEach(hydrateCochraneVisualNode);
      }
    }

    function renderCochraneBook() {
      const root = document.getElementById('cochraneRoot');
      if (!root) return;

      if (activePart !== 8) {
        cochraneNeedsRender = true;
        return;
      }
      cochraneNeedsRender = false;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCochraneKeyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';
      const subEl = document.getElementById('cochraneCoverSubtitle');
      if (subEl) {
        subEl.innerHTML = `Enciclopedia completa en <strong>${keyObj.name}</strong> — 2.ª Edición: Capítulos 1–22 + Apéndice A (${COCHRANE_BOOK_GROUPS.reduce((a, g) => a + g.modes.length, 0)} escalas y arpegios con CAGED y Superposiciones)`;
      }

      const chaptersList = Array.from(new Set(COCHRANE_BOOK_GROUPS.map(g => g.ch)));
      const q = cochraneState.search.trim().toLowerCase();
      const filteredGroups = COCHRANE_BOOK_GROUPS.filter(g => {
        if (cochraneState.catalogChapterFilter !== 'all' && g.ch !== cochraneState.catalogChapterFilter) return false;
        if (!q) return true;
        if (g.name.toLowerCase().includes(q) || g.note.toLowerCase().includes(q) || g.ch.toLowerCase().includes(q)) return true;
        return g.modes.some(m => m[0].toLowerCase().includes(q) || m[1].toLowerCase().includes(q) || (m[2] && m[2].toLowerCase().includes(q)));
      });

      // Índice rápido en la portada (como Parte II y VII)
      const idxEl = document.getElementById('cochraneIndexGrid');
      if (idxEl) {
        const chapCards = chaptersList.map(ch => {
          const items = COCHRANE_BOOK_GROUPS.filter(g => g.ch === ch);
          return `
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <h4 class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">${ch} (${items.length})</h4>
              <div class="flex flex-wrap gap-1">
                ${items.map(g => `
                  <button type="button" data-jump-id="sec-coch-${g.id}" class="px-2 py-0.5 rounded bg-white border border-slate-300 hover:border-amber-600 text-[11px] text-slate-800 transition text-left">
                    ${g.name}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');

        idxEl.innerHTML = `
          <div class="no-print flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div class="text-xs font-bold text-slate-700">
              Mostrando <span class="text-amber-800">${filteredGroups.length}</span> grupos (${filteredGroups.reduce((a, g) => a + g.modes.length, 0)} modos)
            </div>
            <div class="flex flex-wrap gap-2">
              <select id="cochChapSelect" class="text-xs font-bold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white">
                <option value="all" ${cochraneState.catalogChapterFilter === 'all' ? 'selected' : ''}>Todos los capítulos (Mostrar todo)</option>
                ${chaptersList.map(ch => `<option value="${ch}" ${ch === cochraneState.catalogChapterFilter ? 'selected' : ''}>${ch}</option>`).join('')}
              </select>
              <input id="cochSearchInput" type="text" value="${cochraneState.search}" placeholder="Filtrar grupo o modo..." class="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white" />
            </div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">${chapCards}</div>
        `;
      }

      // Renderizar TODOS los grupos y TODOS sus modos directamente
      const groupsHtml = filteredGroups.map(grp => {
        const modesToShow = q
          ? grp.modes.filter(m =>
              grp.name.toLowerCase().includes(q) ||
              grp.ch.toLowerCase().includes(q) ||
              m[0].toLowerCase().includes(q) ||
              m[1].toLowerCase().includes(q) ||
              (m[2] && m[2].toLowerCase().includes(q))
            )
          : grp.modes;
        const safeModes = modesToShow.length ? modesToShow : grp.modes;

        const modesHtml = safeModes.map(mode => {
          const mIdx = grp.modes.indexOf(mode);
          const parsed = parseCochraneDegrees(mode[1]);
          const semis = parsed.map(x => x.semi);
          const modeTones = parsed.map(x => ({
            semi: x.semi,
            deg: x.deg,
            pc: (keyObj.pc + x.semi) % 12,
            note: pcToNote((keyObj.pc + x.semi) % 12, keyObj.preferFlats)
          }));
          const isArpMode = modeTones.length <= 4;
          const bin = semisToBin(semis);
          const coscaleBin = getCochraneCoscaleBin(bin);
          const reflBin = getCochraneReflectionBin(bin);
          const coscMatch = COCHRANE_NECKLACE_INDEX.get(canonicalNecklace(coscaleBin));
          const reflMatch = COCHRANE_NECKLACE_INDEX.get(canonicalNecklace(reflBin));
          const modeAudioBtns = isArpMode
            ? `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(modeTones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(modeTones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`
            : buildAudioBtnHTML({ midis: buildTonesPlayMidis(modeTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true });
          const modeStrip = buildFormulaTheoryStripHTML(modeTones, {
            isScale: !isArpMode,
            keyName: keyObj.sym,
            label: `${semis.length} notas`,
            extraRightHtml: modeAudioBtns
          });

          return `
            <div id="coch-mode-${grp.id}-${mIdx}" class="mb-8 pb-7 border-b border-dashed border-slate-300 last:mb-0 last:pb-0 last:border-b-0 avoid-break">
              <div class="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                <div>
                  <h4 class="text-xl font-bold text-slate-900">${mode[0]} <span class="font-mono-tab text-amber-700 text-base ml-1">${keyObj.name}</span></h4>
                  ${mode[2] ? `<p class="text-xs text-slate-600">${mode[2]}</p>` : ''}
                </div>
                <div class="text-right font-mono-tab text-xs">
                  <span class="text-slate-500">Mapa Cochrane: ${semisToIntervalMap(semis)}</span>
                </div>
              </div>
              ${modeStrip}
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                <span class="font-mono-tab text-amber-900"><strong>Armonización:</strong> ${getCochraneSpelling(semis)}</span>
                <div class="no-print flex flex-wrap gap-1.5">
                  ${coscMatch ? `<button type="button" data-jump-coch-mode="${coscMatch.groupId}::${coscMatch.modeIdx}" class="px-2 py-0.5 rounded font-bold bg-slate-900 text-white hover:bg-slate-800 transition text-[11px]">Coscale: ${coscMatch.name}</button>` : ''}
                  ${reflMatch && reflMatch.groupId !== grp.id ? `<button type="button" data-jump-coch-mode="${reflMatch.groupId}::${reflMatch.modeIdx}" class="px-2 py-0.5 rounded font-bold bg-amber-600 text-white hover:bg-amber-500 transition text-[11px]">Reflexión: ${reflMatch.name}</button>` : ''}
                </div>
              </div>

              <div class="coch-mode-visuals" data-coch-group="${grp.id}" data-coch-mode-idx="${mIdx}">
                <div class="text-xs text-slate-400 italic py-4">Cargando diagramas...</div>
              </div>
            </div>
          `;
        }).join('');

        return `
          <section id="sec-coch-${grp.id}" class="lesson-card" data-part="8">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${grp.ch}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${grp.name}</h3>
                <p class="text-xs text-slate-600 mt-0.5">${grp.note}</p>
              </div>
              <span class="text-xs font-semibold text-slate-500">${safeModes.length} modo(s) · ${keyObj.name}</span>
            </div>
            ${modesHtml}
          </section>
        `;
      }).join('');

      // Aplicaciones exactas de las 6 tablas del Cap. 3.7 (págs. 36–38)
      const CAP37_APPS = {
        maj7: ['Basic application','Augmented or minor [Phrygian with 1m7]','Possibly minor (or dominant)','Minor (or dominant) [Dorian with 1m7]','Δ','Δ [Major scale with 1Δ]','Minor (or dominant)','Δ [Lydian scale with 1Δ]','Possibly minor (or dominant)','Possibly Δ','Minor (or dominant) [Mixolydian with 1dom7]','Minor'],
        dom7: ['Basic application','Δ','Any','Dominant or minor; Charlie Parker Cycle, step 1','Δ; Coltrane Cycle, step 1','Any','Dominant; Charlie Parker Cycle, step 2 (Tritone sub)','Δ','Any; Coltrane Cycle, step 2','Δ or dominant; Charlie Parker Cycle, step 3','Minor or dominant [Aeolian with 1m7]','Δ'],
        min7: ['Basic application','Δ','Any','Minor (or dominant)','Δ','Minor (or dominant, or Δ)','Dominant or Δ','Minor or dominant','Δ','Δ or dominant','Minor or dominant [Phrygian with 1m7]','Δ [Lydian with 1Δ]'],
        m7b5: ['Basic application','Δ','Any [Aeolian with 1m7]','Minor (or dominant)','Dominant','Δ','Δ or dominant','Minor or dominant [Phrygian with 1m7]','Δ','Minor (or dominant)','Dominant','Δ [Major with 1Δ; Melodic Minor with m triad]'],
        dim7: ['Basic application','Dominant','Δ','Basic application (sim.)','Dominant (sim.)','Δ (sim.)','Basic application (sim.)','Dominant (sim.)','Δ (sim.)','Basic application (sim.)','Dominant (sim.)','Δ (sim.)'],
        aug:  ['Basic application','Any','Minor or dominant','Δ','Basic application (sim.)','Any (sim.)','Minor or dominant (sim.)','Δ (sim.)','Basic application (sim.)','Any (sim.)','Minor or dominant (sim.)','Δ (sim.)']
      };

      // Matriz de Superposición Cromática (Cap. 3.7 y Cap. 8)
      const superObj = COCHRANE_SUPER_ARPS.find(a => a.id === cochraneState.superArpId) || COCHRANE_SUPER_ARPS[4];
      const exactApps = CAP37_APPS[superObj.id] || null;
      const superRowsHtml = COCHRANE_DEG_NAMES.map((rDeg, rOff) => {
        const resDegs = superObj.semis.map(s => COCHRANE_DEG_NAMES[(rOff + s) % 12]);
        const hasRoot = resDegs.includes('1');
        const activeRow = cochraneState.superOffset === rOff;
        const appTxt = exactApps ? exactApps[rOff] : (hasRoot ? 'Modo con tónica (forma escala)' : 'Superposición / Color sobre ' + superObj.baseMode);
        return `
          <tr class="${activeRow ? 'bg-amber-50' : ''}">
            <td class="border border-slate-200 px-2.5 py-1.5 font-mono-tab font-bold ${hasRoot ? 'text-amber-800' : 'text-slate-600'}">${hasRoot ? `[${rDeg}]` : rDeg}</td>
            ${resDegs.map(d => `<td class="border border-slate-200 px-2 py-1.5 font-mono-tab text-center ${hasRoot ? 'font-bold text-slate-900' : 'text-slate-600'}">${d}</td>`).join('')}
            <td class="border border-slate-200 px-2.5 py-1.5 text-xs">${appTxt}</td>
            <td class="border border-slate-200 px-2.5 py-1.5 text-center">
              <button type="button" data-coch-super-off="${rOff}" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold transition ${activeRow ? 'bg-amber-700 text-white' : 'bg-slate-200 hover:bg-amber-600 hover:text-white text-slate-800'}">Ver</button>
            </td>
          </tr>
        `;
      }).join('');

      const superSemiSet = new Set(superObj.semis);
      superObj.semis.forEach(s => superSemiSet.add((cochraneState.superOffset + s) % 12));
      const superCombinedTones = Array.from(superSemiSet).sort((a, b) => a - b).map(s => ({
        semi: s, deg: COCHRANE_DEG_NAMES[s], pc: (keyObj.pc + s) % 12, note: pcToNote((keyObj.pc + s) % 12, keyObj.preferFlats)
      }));

      // Ciclos
      const cycleSpecs = {
        parker: { title: 'Charlie Parker Cycle (sobre Dominante 7)', desc: 'b3 Dominant → b5 Dominant (Tritono) → 6 Dominant', chords: [{semi:0,deg:'1'},{semi:3,deg:'b3'},{semi:6,deg:'b5'},{semi:9,deg:'6'}] },
        coltrane: { title: 'Coltrane Cycle (sobre Mayor Δ · Giant Steps)', desc: '3 Dominant → #5 Dominant resolviendo en Δ', chords: [{semi:0,deg:'1'},{semi:4,deg:'3'},{semi:8,deg:'#5'}] },
        fifths: { title: 'Cycle of Fifths (V de V · Cadena Dominante)', desc: '6(7) → 2(7) → 5(7) → 1(7)', chords: [{semi:9,deg:'VI7'},{semi:2,deg:'II7'},{semi:7,deg:'V7'},{semi:0,deg:'I7'}] }
      };
      const actCycle = cycleSpecs[cochraneState.cycleTab] || cycleSpecs.parker;

      root.innerHTML = `
        ${groupsHtml}

        <section id="sec-cochrane-super" class="lesson-card" data-part="8">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Capítulos 3.7 y 8 · Matrices de Superposición Cromática</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Superposición de Tríadas, Séptimas, Añadidos y Suspensiones</h3>
              <p class="text-sm text-slate-600 mt-1">Las filas entre corchetes <code>[1]</code> generan modos propios con tónica; el resto aporta tensiones armónicas en <strong>${keyObj.name}</strong>.</p>
            </div>
            <select id="cochSuperSelect" class="no-print text-sm font-bold text-amber-900 bg-white border border-slate-300 rounded-lg px-3 py-1.5">
              ${COCHRANE_SUPER_ARPS.map(a => `<option value="${a.id}" ${a.id === cochraneState.superArpId ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>

          <div class="overflow-x-auto mb-4">
            <table class="w-full text-xs border-collapse border border-slate-200">
              <thead>
                <tr class="bg-slate-100 text-slate-800">
                  <th class="border border-slate-200 px-2.5 py-2 text-left">Raíz</th>
                  ${superObj.semis.map((_, i) => `<th class="border border-slate-200 px-2 py-2">Nota ${i + 1}</th>`).join('')}
                  <th class="border border-slate-200 px-2.5 py-2 text-left">Aplicación</th>
                  <th class="border border-slate-200 px-2.5 py-2">Ver</th>
                </tr>
              </thead>
              <tbody>${superRowsHtml}</tbody>
            </table>
          </div>

          ${buildFormulaTheoryStripHTML(superCombinedTones, {
            isScale: superCombinedTones.length >= 5,
            keyName: keyObj.sym,
            label: `${superObj.name} + ${COCHRANE_DEG_NAMES[cochraneState.superOffset]}`,
            extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(superCombinedTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Combinación', compact: true })
          })}
          <div class="${isPiano ? 'piano-full-wrap' : 'fretboard-full-wrap'} bg-white border border-slate-200 rounded-xl">
            ${isPiano
              ? renderPianoKeyboardSVG({ startMidi: 36, endMidi: 96, activeNotes: getPianoScaleNotesInRange(superCombinedTones, keyObj.pc, 36, 96), isFull61: true })
              : renderHorizontalFretboardSVG({ tones: superCombinedTones, rootPc: keyObj.pc })}
          </div>
        </section>

        <section id="sec-cochrane-cycles" class="lesson-card" data-part="8">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Capítulos 3, 4 y 6 · Ciclos, Disonancia y Melakatas</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Ciclos de Parker / Coltrane, Disonancia y Melakatas</h3>
          </div>

          <div class="no-print flex flex-wrap gap-2 mb-4">
            <button type="button" data-coch-cycle="parker" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${cochraneState.cycleTab === 'parker' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300'}">Charlie Parker Cycle</button>
            <button type="button" data-coch-cycle="coltrane" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${cochraneState.cycleTab === 'coltrane' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300'}">Coltrane Cycle (Giant Steps)</button>
            <button type="button" data-coch-cycle="fifths" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${cochraneState.cycleTab === 'fifths' ? 'bg-amber-700 text-white border-amber-700' : 'bg-white text-slate-700 border-slate-300'}">Cycle of Fifths</button>
          </div>

          <div class="mb-5">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h4 class="text-lg font-extrabold text-slate-900">${actCycle.title}</h4>
              ${buildAudioBtnHTML({
                midis: actCycle.chords.map(ch => buildTonesPlayMidis([{ semi: 0 }, { semi: 4 }, { semi: 7 }, { semi: 10 }], (keyObj.pc + ch.semi) % 12, 'chord')),
                mode: 'progression',
                label: 'Escuchar Ciclo',
                compact: true
              })}
            </div>
            <p class="text-xs text-slate-600 mb-2">${actCycle.desc} en <strong>${keyObj.name}</strong></p>
            <div class="staff-container">${renderRhythmStaffSVG(actCycle.chords.map(ch => ({ chord: `${pcToNote((keyObj.pc + ch.semi) % 12, keyObj.preferFlats)}7`, scale: ch.deg })), actCycle.title)}</div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div>
                <h4 class="text-sm font-extrabold text-amber-800 mb-1.5">Escala de Disonancia por Notas (Cap. 3.2 · Pág. 27)</h4>
                <div class="overflow-x-auto">
                  <table class="w-full text-[11px] font-mono-tab border-collapse border border-slate-200">
                    <thead><tr class="bg-slate-100"><th class="border border-slate-200 px-1.5 py-1">Δ</th><th class="border border-slate-200 px-1.5 py-1">Dom 7</th><th class="border border-slate-200 px-1.5 py-1">Min 7</th><th class="border border-slate-200 px-1.5 py-1">ø</th><th class="border border-slate-200 px-1.5 py-1">Dim</th><th class="border border-slate-200 px-1.5 py-1">Aug</th></tr></thead>
                    <tbody>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">1</td><td class="border border-slate-200 px-1.5 py-0.5">1</td><td class="border border-slate-200 px-1.5 py-0.5">1</td><td class="border border-slate-200 px-1.5 py-0.5">1</td><td class="border border-slate-200 px-1.5 py-0.5">1</td><td class="border border-slate-200 px-1.5 py-0.5">1</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">3, 5</td><td class="border border-slate-200 px-1.5 py-0.5">3, 5</td><td class="border border-slate-200 px-1.5 py-0.5">b3, 5</td><td class="border border-slate-200 px-1.5 py-0.5">b3, b5</td><td class="border border-slate-200 px-1.5 py-0.5">b3, b5</td><td class="border border-slate-200 px-1.5 py-0.5">3, #5</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">7</td><td class="border border-slate-200 px-1.5 py-0.5">b7</td><td class="border border-slate-200 px-1.5 py-0.5">b7</td><td class="border border-slate-200 px-1.5 py-0.5">b7</td><td class="border border-slate-200 px-1.5 py-0.5">6</td><td class="border border-slate-200 px-1.5 py-0.5">b7, 7</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">2, 6, #4</td><td class="border border-slate-200 px-1.5 py-0.5">2, 6, #4, b3</td><td class="border border-slate-200 px-1.5 py-0.5">2, 4, 6</td><td class="border border-slate-200 px-1.5 py-0.5">2, 6, 4</td><td class="border border-slate-200 px-1.5 py-0.5">2, 4</td><td class="border border-slate-200 px-1.5 py-0.5">2, 6, 4</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">4</td><td class="border border-slate-200 px-1.5 py-0.5">4</td><td class="border border-slate-200 px-1.5 py-0.5">b2, #4</td><td class="border border-slate-200 px-1.5 py-0.5">b2</td><td class="border border-slate-200 px-1.5 py-0.5">b2</td><td class="border border-slate-200 px-1.5 py-0.5">#4, b2, b3</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">b6, b3</td><td class="border border-slate-200 px-1.5 py-0.5">b6, b2</td><td class="border border-slate-200 px-1.5 py-0.5">b6</td><td class="border border-slate-200 px-1.5 py-0.5">b6</td><td class="border border-slate-200 px-1.5 py-0.5">b6, 7</td><td class="border border-slate-200 px-1.5 py-0.5">—</td></tr>
                      <tr><td class="border border-slate-200 px-1.5 py-0.5">b7, b2</td><td class="border border-slate-200 px-1.5 py-0.5">7</td><td class="border border-slate-200 px-1.5 py-0.5">7, 3</td><td class="border border-slate-200 px-1.5 py-0.5">7, 3, 5</td><td class="border border-slate-200 px-1.5 py-0.5">b7, 3, 5</td><td class="border border-slate-200 px-1.5 py-0.5">7, 5</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div>
                <h4 class="text-sm font-extrabold text-amber-800 mb-1">Progresión Consonante → Media → Disonante (Págs. 57–58)</h4>
                <ul class="space-y-0.5 text-slate-700 text-[11.5px]">
                  <li><strong>m7:</strong> Dorian → Dorian b2 → Locrian ♮6</li>
                  <li><strong>7:</strong> Mixolydian → Mixolydian b6 → Phrygian Major · <em>o</em> · Mixolydian → Lydian Dominant → Dorian #4</li>
                  <li><strong>Δ:</strong> Lydian → Lydian #2 → Lydian Augmented · <em>o</em> · Major → Melodic Minor → Augmented</li>
                  <li><strong>ø:</strong> Half-Diminished → Locrian → Locrian ♮6 · <em>o</em> · Locrian → Super Locrian → Super Locrian bb7</li>
                </ul>
              </div>
            </div>
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <h4 class="text-sm font-extrabold text-amber-800 mb-2">Equivalencias Melakatas Carnáticas</h4>
              <div class="grid grid-cols-2 gap-x-3 gap-y-1 font-mono-tab text-[11px]">
                ${COCHRANE_MELAKATAS.map(m => `<div><strong>${m[0]}:</strong> ${m[1]}</div>`).join('')}
              </div>
            </div>
          </div>
        </section>
      `;

      const superSel = document.getElementById('cochSuperSelect');
      if (superSel) superSel.addEventListener('change', e => { cochraneState.superArpId = e.target.value; renderCochraneBook(); });
      const chapSel = document.getElementById('cochChapSelect');
      if (chapSel) chapSel.addEventListener('change', e => { cochraneState.catalogChapterFilter = e.target.value; renderCochraneBook(); });
      const srch = document.getElementById('cochSearchInput');
      if (srch) {
        srch.addEventListener('input', e => {
          cochraneState.search = e.target.value;
          const pos = e.target.selectionStart;
          renderCochraneBook();
          const newInp = document.getElementById('cochSearchInput');
          if (newInp) { newInp.focus(); try { newInp.setSelectionRange(pos, pos); } catch (_) {} }
        });
      }

      applyViewModeVisibility();
      setupCochraneObserver();
    }

    /* =========================================================================
       8E. PARTE IX: DON LATARSKI — CHORD EMBELLISHMENTS & CHORD ORBITS (FIEL AL LIBRO)
       ========================================================================= */
    let currentEmbellishKeyPc = 0;
    let part9NeedsRender = true;
    let part9Observer = null;

    const SEMI_DEG_DEFAULT = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];

    // --- BLOQUE I: CHORD EMBELLISHMENTS (1990 · 56 Págs.) ---
    const SIMPLE_INTERVALS_DATA = [
      { name: '2.ª Menor (m2 · 1 st)',      semi: 1,  deg: 'b2', s6: [0, 1], s5: [1, 2] },
      { name: '2.ª Mayor (M2 · 2 st)',      semi: 2,  deg: '2',  s6: [0, 1], s5: [1, 2] },
      { name: '3.ª Menor (m3 · 3 st)',      semi: 3,  deg: 'b3', s6: [0, 1], s5: [1, 2] },
      { name: '3.ª Mayor (M3 · 4 st)',      semi: 4,  deg: '3',  s6: [0, 1], s5: [1, 2] },
      { name: '4.ª Justa (P4 · 5 st)',      semi: 5,  deg: '4',  s6: [0, 1], s5: [1, 2] },
      { name: '4.ª Aum. / 5.ª Dism. (#4/b5)',semi: 6, deg: 'b5', s6: [0, 1], s5: [1, 2] },
      { name: '5.ª Justa (P5 · 7 st)',      semi: 7,  deg: '5',  s6: [0, 1], s5: [1, 2] },
      { name: '5.ª Aum. / 6.ª m (#5/b6)',   semi: 8,  deg: 'b6', s6: [0, 1], s5: [1, 2] },
      { name: '6.ª Mayor (M6 · 9 st)',      semi: 9,  deg: '6',  s6: [0, 2], s5: [1, 3] },
      { name: '7.ª Menor (m7 · 10 st)',     semi: 10, deg: 'b7', s6: [0, 2], s5: [1, 3] },
      { name: '7.ª Mayor (M7 · 11 st)',     semi: 11, deg: '7',  s6: [0, 2], s5: [1, 3] },
      { name: '8.ª Justa / Octava (P8)',    semi: 12, deg: '8',  s6: [0, 2], s5: [1, 3] }
    ];

    const COMPOUND_INTERVALS_DATA = [
      { name: '9.ª Menor (m9 = m2 + 8va)',   semi: 13, deg: 'b9',  s6: [0, 3], s5: [1, 4] },
      { name: '9.ª Mayor (M9 = M2 + 8va)',   semi: 14, deg: '9',   s6: [0, 3], s5: [1, 4] },
      { name: '10.ª Menor (m10 = m3 + 8va)', semi: 15, deg: 'b10', s6: [0, 3], s5: [1, 4] },
      { name: '10.ª Mayor (M10 = M3 + 8va)', semi: 16, deg: '10',  s6: [0, 3], s5: [1, 4] },
      { name: '11.ª Justa (P11 = P4 + 8va)', semi: 17, deg: '11',  s6: [0, 4], s5: [1, 5] },
      { name: '11.ª Aum. (#11 = #4 + 8va)',  semi: 18, deg: '#11', s6: [0, 4], s5: [1, 5] },
      { name: '12.ª Justa (P12 = P5 + 8va)', semi: 19, deg: '12',  s6: [0, 4], s5: [1, 5] },
      { name: '12.ª Aum. (#12 = #5 + 8va)',  semi: 20, deg: '#12', s6: [0, 4], s5: [1, 5] },
      { name: '13.ª Mayor (M13 = M6 + 8va)', semi: 21, deg: '13',  s6: [0, 4], s5: [1, 5] },
      { name: '14.ª Menor (m14 = m7 + 8va)', semi: 22, deg: 'b14', s6: [0, 5], s5: [1, 5] },
      { name: '14.ª Mayor (M14 = M7 + 8va)', semi: 23, deg: '14',  s6: [0, 5], s5: [1, 5] }
    ];

    const EMBELLISH_SECTIONS = [
      {
        id: 'sec-emb-intro',
        tag: 'Chord Embellishments · Págs. 3–7 y 15–16',
        title: '1. Naturaleza de los Acordes y Conversión (Conversion)',
        desc: 'Cómo embellecer progresiones simples re-interpretando acordes desde una nota de bajo distinta o su relativo menor/mayor.',
        kind: 'conversion'
      },
      {
        id: 'sec-emb-intervals',
        tag: 'Chord Embellishments · Págs. 8–14',
        title: '2. Intervalos Simples, Compuestos (6.ª y 5.ª Cuerda) y los 7 Patrones',
        desc: 'Mapeo exacto por semitonos desde raíz en 6.ª y 5.ª cuerda, más las 7 digitaciones completas de Escala Mayor.',
        kind: 'intervals'
      },
      {
        id: 'sec-emb-maj-3rds',
        tag: 'Chord Embellishments · Págs. 17–18',
        title: '3. Harmonización Mayor en Terceras (Cuerdas 4/3 y 3/2)',
        desc: 'Solo 2 formas (3.ª Mayor diagonal y 3.ª Menor) subiendo ordenadamente del traste 1 al 14. Al pasar a cuerdas 3/2 se compensa la afinación en 3.ª mayor entre G y B.',
        kind: 'harmonize',
        scaleSemis: [0, 2, 4, 5, 7, 9, 11],
        romanLabels: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
        qualTypes: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
        sets: [
          { label: 'Cuerdas 4 y 3 (mismas formas que 6/5, 5/4 y 2/1)', strs: [2, 3], degSteps: [0, 2], startSemiIdx: 0 },
          { label: 'Cuerdas 3 y 2 (ajuste de 3.ª M entre G y B)',      strs: [3, 4], degSteps: [0, 2], startSemiIdx: 0 }
        ]
      },
      {
        id: 'sec-emb-maj-4ths',
        tag: 'Chord Embellishments · Págs. 19–21',
        title: '4. Cuartas (Fourths), Cuartas Benson (4-2-1) y Quintas estilo "Hendrix"',
        desc: 'Cuartas sobre Pentatónica Menor, Cuartas con octava duplicada (George Benson, cuerdas 4-2-1) y Quintas sin 3.ª estilo Jimi Hendrix (1-5-8 y 1-5-9).',
        kind: 'harmonize',
        scaleSemis: [0, 3, 5, 7, 10], // Pentatónica menor relativa (ej. Gm / Bb mayor)
        romanLabels: ['i (Pent)', 'bIII', 'iv', 'v', 'bVII'],
        qualTypes: ['m7', 'maj', 'm7', 'm7', '7'],
       sets: [
          { label: 'Cuartas en Cuerdas 4 y 3 (Pentatónica Menor · forma recta)', strs: [2, 3], degSteps: [0, 2], forceIntervalSemis: [0, 5] },
          { label: 'Cuartas en Cuerdas 3 y 2 (Pentatónica Menor · ajuste +1)',   strs: [3, 4], degSteps: [0, 2], forceIntervalSemis: [0, 5] },
          { label: 'Cuartas con Octava Duplicada "Benson" (Cuerdas 4-2-1 · 1–5–8)', strs: [2, 4, 5], degSteps: [0, 3, 0], forceIntervalSemis: [0, 7, 12] },
          { label: 'Quintas estilo "Hendrix" (Cuerdas 4-2-1 · 1–5–9 · mutear 6, 5, 3)', strs: [2, 4, 5], degSteps: [0, 3, 1], forceIntervalSemis: [0, 7, 14] }
        ]
      },
      {
        id: 'sec-emb-maj-57',
        tag: 'Chord Embellishments · Págs. 22–24',
        title: '5. Harmonización con Intervalos de 5.ª y 7.ª (1–5–7 · Cuerdas 1-2-3, 2-3-4 y 3-4-5)',
        desc: 'Fragmentos modernos de 3 notas sin 3.ª (1–5–7) recorriendo los 7 grados de la escala mayor de traste 1 a 14.',
        kind: 'harmonize',
        scaleSemis: [0, 2, 4, 5, 7, 9, 11],
        romanLabels: ['Imaj7', 'iim7', 'iiim7', 'IVmaj7', 'V7', 'vim7', 'viim7b5'],
        qualTypes: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
        sets: [
          { label: 'Cuerdas 3, 2 y 1 (1–5–7)', strs: [3, 4, 5], degSteps: [0, 4, 6] },
          { label: 'Cuerdas 4, 3 y 2 (1–5–7)', strs: [2, 3, 4], degSteps: [0, 4, 6] },
          { label: 'Cuerdas 5, 4 y 3 (1–5–7)', strs: [1, 2, 3], degSteps: [0, 4, 6] }
        ]
      },
      {
        id: 'sec-emb-maj-610',
        tag: 'Chord Embellishments · Págs. 25–30',
        title: '6. Sextas (6ths), Décimas (10ths "Blackbird") y Octava + Décima (1–8–10)',
        desc: 'Recorrido ascendente por todo el mástil en Sextas, Décimas (estilo clásico / "Blackbird") y Octava + Décima.',
        kind: 'harmonize',
        scaleSemis: [0, 2, 4, 5, 7, 9, 11],
        romanLabels: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
        qualTypes: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
        sets: [
          { label: 'Sextas en Cuerdas 3 y 1 (y 4/2)',              strs: [3, 5], degSteps: [2, 0] },
          { label: 'Sextas en Cuerdas 5 y 3 (y 6/4)',              strs: [1, 3], degSteps: [2, 0] },
          { label: 'Décimas en Cuerdas 6 y 3 (1–10)',              strs: [0, 3], degSteps: [0, 2] },
          { label: 'Décimas en Cuerdas 5 y 2 ("Blackbird" · 1–10)',strs: [1, 4], degSteps: [0, 2] },
          { label: 'Octava + Décima en Cuerdas 6, 4 y 3 (1–8–10)', strs: [0, 2, 3], degSteps: [0, 0, 2] },
          { label: 'Octava + Décima en Cuerdas 5, 3 y 2 (1–8–10)', strs: [1, 3, 4], degSteps: [0, 0, 2] }
        ]
      },
      {
        id: 'sec-emb-triads-benson',
        tag: 'Chord Embellishments · Págs. 31–37',
        title: '7. Tríadas Barrocas (1–5–10), Cuartas Lidias Alteradas y Formas "Benson"',
        desc: 'Tríadas cerradas de paso (2-3-4), Tríadas abiertas 1–5–10, las 4 formas de Cuartas Lidias Alteradas (maj9b5, 6/9b5, maj7b5, 6/7) y "Benson Shapes" (3.ª–Raíz–3.ª).',
        kind: 'harmonize',
        scaleSemis: [0, 2, 4, 5, 7, 9, 11],
        romanLabels: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
        qualTypes: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
        sets: [
          { label: 'Tríadas Cerradas de Paso (Cuerdas 4, 3 y 2)',          strs: [2, 3, 4], degSteps: [0, 2, 4] },
          { label: 'Tríadas Barrocas 1–5–10 (Cuerdas 4, 3 y 1)',            strs: [2, 3, 5], degSteps: [0, 4, 2] },
          { label: 'Tríadas Barrocas 1–5–10 (Cuerdas 5, 4 y 2)',            strs: [1, 2, 4], degSteps: [0, 4, 2] },
          { label: 'Tríadas Barrocas 1–5–10 (Cuerdas 6, 5 y 3)',            strs: [0, 1, 3], degSteps: [0, 4, 2] },
          { label: 'Formas "Benson" (Cuerdas 4, 2 y 1 · 3.ª–Raíz–3.ª)',     strs: [2, 4, 5], degSteps: [2, 0, 2] },
          { label: 'Formas "Benson" (Cuerdas 5, 3 y 2 · 3.ª–Raíz–3.ª)',     strs: [1, 3, 4], degSteps: [2, 0, 2] },
          { label: 'Altered Major Sounds — Cuartas Lidias (Cuerdas 4-3-2-1)', strs: [2, 3, 4, 5], degSteps: [0, 3, 6, 2], overrideScaleSemis: [0, 2, 4, 6, 7, 9, 11], overrideLabels: ['maj9b5', 'add9', '6/9(b5)', 'maj7b5', '6(b5)', '6/9', '6/7'] }
        ]
      },
      {
        id: 'sec-emb-minor',
        tag: 'Chord Embellishments · Págs. 38–44',
        title: '8. Harmonización Menor Natural (3.as, 6.as, 10.as) y Cuartas "McCoy Tyner"',
        desc: 'Recorrido completo del modo Menor Natural (i, ii°, III, iv, v, VI, VII) + los voicings modernos en cuartas sobre cuerdas 2–5 (McCoy Tyner).',
        kind: 'harmonize',
        scaleSemis: [0, 2, 3, 5, 7, 8, 10],
        romanLabels: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
        qualTypes: ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'],
        sets: [
          { label: 'Menor en 3.as (Cuerdas 4 y 3)',                               strs: [2, 3], degSteps: [0, 2] },
          { label: 'Menor en 3.as (Cuerdas 3 y 2)',                               strs: [3, 4], degSteps: [0, 2] },
          { label: 'Menor en 6.as (Cuerdas 3 y 1 y 4/2)',                         strs: [3, 5], degSteps: [2, 0] },
          { label: 'Menor en 6.as (Cuerdas 5 y 3 y 6/4)',                         strs: [1, 3], degSteps: [2, 0] },
          { label: 'Menor en 10.as (Cuerdas 6 y 3)',                              strs: [0, 3], degSteps: [0, 2] },
          { label: 'Cuartas "McCoy Tyner" (Cuerdas 5, 4, 3 y 2 · Dórico)',        strs: [1, 2, 3, 4], degSteps: [0, 3, 6, 2], overrideScaleSemis: [0, 2, 3, 5, 7, 9, 10], overrideLabels: ['m13', 'sus7', '13', 'm6/9', 'm11', 'sus9', 'm13'] }
        ]
      },
      {
        id: 'sec-emb-dominant',
        tag: 'Chord Embellishments · Págs. 45–55',
        title: '9. Embellecimientos Dominantes, Cuartas Mixolidias, Simétricos (Aug7/Dim7) y Maj6/Sus7',
        desc: 'Cuartas sin alterar (1-4 y 2-5), Cuartas apiladas sobre V7, 3-Note Dom7 Hendrix (1-2-3), Aug7 cada 2 trastes, Dim7 cada 3 trastes, Lydian sin 3.ª, Sus4 y Sustitución Maj6/Sus7.',
        kind: 'dominantSpecial'
      },
      {
        id: 'sec-emb-octaves',
        tag: 'Chord Embellishments · Pág. 56',
        title: '10. Octave Shapes for Soloing (Wes Montgomery & Jimi Hendrix)',
        desc: 'Las formas prácticas de octavas con guía exacta de muteo para rasguear las 6 cuerdas con púa (Hendrix) o tocar con pulgar (Wes Montgomery).',
        kind: 'octaves'
      }
    ];

    // --- BLOQUE II: CHORD ORBITS (1988 · 55 Págs. / 40 Órbitas Fieles al Libro) ---
    let orbitShowFrets = false;

    const CHORD_ORBITS_40 = [
      // Mayor (8)
      { page:16, family:'Mayor', name:'Maj Triad', sym:'', formula:'1-3-5', imp:'1-3',
        tones:[[0,'1'],[4,'3'],[7,'5']], ess:[0,4,7],
        comment:'La tríada mayor es la más simple de todos los acordes mayores. Aunque solo consta de 3 notas, puede reducirse aún más sin perder su esencia, la cual vive en el intervalo de 3.ª mayor entre la tónica y la 3.ª (1–3).' },
      { page:17, family:'Mayor', name:'Maj 6th', sym:'6', formula:'1-3-5-6', imp:'1-3-6',
        tones:[[0,'1'],[4,'3'],[7,'5'],[9,'6']], ess:[0,4,9],
        comment:'El acorde Maj6 es en realidad otro acorde disfrazado: la 6.ª del Maj6 es la tónica de un m7 en 1.ª inversión (Cmaj6 = Am7). Por eso puedes tocar Am7 cuando la música pide C6 y viceversa. Suele sustituir a tríadas mayores o Maj7.' },
      { page:18, family:'Mayor', name:'Maj 7th', sym:'maj7', formula:'1-3-5-7', imp:'1-3-7',
        tones:[[0,'1'],[4,'3'],[7,'5'],[11,'7']], ess:[0,4,11],
        comment:'Uno de los acordes primarios del Jazz: una tríada mayor con 7.ª mayor añadida. Como en todo acorde mayor, la 3.ª y la 7.ª son las notas más importantes; es posible omitir la tónica sin dañar su sonoridad.' },
      { page:19, family:'Mayor', name:'Maj 6/9', sym:'6/9', formula:'1-3-5-6-9', imp:'1-3-6-9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[9,'6'],[2,'9']], ess:[0,4,9,2],
        comment:'Casi todos los acordes seguidos por un número son dominantes, pero el Maj6/9 (como el Maj6) es un acorde mayor con 6.ª y 9.ª añadidas. Funciona igual que cualquier acorde mayor y sustituye a Maj, Maj7, Maj9 o Maj6.' },
      { page:20, family:'Mayor', name:'Maj 7b5', sym:'maj7b5', formula:'1-3-b5-7', imp:'3-b5-7',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[11,'7']], ess:[4,6,11],
        comment:'Es un Maj7 con la 5.ª rebajada un semitono (si se añade 9.ª manteniendo la 5.ª se llama Maj7#11; b5 y #11 son enarmónicos). Sus notas esenciales son 3, b5 y 7; muy usado en Jazz como sustituto moderno del Maj7.' },
      { page:21, family:'Mayor', name:'Maj7#5', sym:'maj7#5', formula:'1-3-#5-7', imp:'3-#5-7',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[11,'7']], ess:[4,8,11],
        comment:'Aunque menos frecuente, el Maj7#5 forma parte del vocabulario jazzístico contemporáneo: sus grados 3, #5 y 7 forman una tríada mayor cuya tónica está una 3.ª mayor arriba (Gmaj7#5 puede pensarse como B/G).' },
      { page:22, family:'Mayor', name:'Maj (add9)', sym:'add9', formula:'1-3-5-9', imp:'1-3-9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[2,'9']], ess:[0,4,2],
        comment:'Se llama added 9th porque no contiene 7.ª. Aunque la 3.ª es miembro integral del acorde, se logran sonidos muy abiertos experimentando con voicings que la omiten (una de las formas de la órbita la deja fuera).' },
      { page:23, family:'Mayor', name:'Maj 9th', sym:'maj9', formula:'1-3-5-7-9', imp:'3-7-9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[11,'7'],[2,'9']], ess:[4,11,2],
        comment:'Expande el sonido del Maj7 y se intercambian libremente. Sus grados 3, 5, 7 y 9 forman un m7 una 3.ª mayor arriba (Cmaj9 contiene todas las notas de Em7). Aunque la 3.ª es importante, omitirla produce voicings muy interesantes.' },

      // Menor (9)
      { page:24, family:'Menor', name:'Min. Triad', sym:'m', formula:'1-b3-5', imp:'1-b3',
        tones:[[0,'1'],[3,'b3'],[7,'5']], ess:[0,3,7],
        comment:'La tríada menor es el más simple de los acordes menores. Su esencia reside en el intervalo de 3.ª menor entre la tónica y la b3, responsable del carácter oscuro de toda la familia menor.' },
      { page:25, family:'Menor', name:'Min. 6th', sym:'m6', formula:'1-b3-5-6', imp:'1-b3-6',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[9,'6']], ess:[0,3,9],
        comment:'Como el Maj6, el Min6 es en realidad otro acorde disfrazado: es un m7b5 (semidisminuido) cuya tónica está en la 6.ª del Min6 (Gm6 = Em7b5). Se usa con frecuencia en lugar de cualquier acorde menor sin alterar.' },
      { page:26, family:'Menor', name:'Min. 6/9', sym:'m6/9', formula:'1-b3-5-6-9', imp:'b3-6-9',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[9,'6'],[2,'9']], ess:[3,9,2],
        comment:'Contiene 5 notas; por eso es común omitir la 5.ª y la tónica. Sus grados b3, 5, 6 y 9 forman un Maj7b5 una 3.ª menor arriba (Em6/9 contiene Gmaj7b5), permitiéndote sustituir uno por otro.' },
      { page:27, family:'Menor', name:'Min. 7th', sym:'m7', formula:'1-b3-5-b7', imp:'1-b3-b7',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7']], ess:[0,3,10],
        comment:'Al igual que el Maj7, es uno de los sonidos más importantes del Jazz. Se forma añadiendo una 7.ª menor sobre la tríada menor. La forma de las 3:00 es idéntica al Maj6 una 3.ª menor arriba (Cm7 = Ebmaj6).' },
      { page:28, family:'Menor', name:'Min. #7', sym:'m(maj7)', formula:'1-b3-5-#7', imp:'1-b3-#7',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[11,'7']], ess:[0,3,11],
        comment:'Único acorde menor con 7.ª mayor ("naturaled" 7th). Sus grados b3, 5 y 7 forman una tríada aumentada que genera gran tensión. Aparece típicamente como acorde de paso tras tríada menor hacia m7 (ej. My Funny Valentine).' },
      { page:29, family:'Menor', name:'Min. 7b5', sym:'m7b5', formula:'1-b3-b5-b7', imp:'b3-b5-b7',
        tones:[[0,'1'],[3,'b3'],[6,'b5'],[10,'b7']], ess:[3,6,10],
        comment:'Llamado semidisminuido porque contiene b3 y b5, pero conserva la b7 (a diferencia del dim7 que tiene bb7). En 1.ª inversión es un m6 una 3.ª menor arriba (Em7b5 = Gm6) y comparten las mismas formas.' },
      { page:30, family:'Menor', name:'Min. (add9)', sym:'m(add9)', formula:'1-b3-5-9', imp:'1-b3-9',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[2,'9']], ess:[0,3,2],
        comment:'Omite la b7 creando un impacto potente, especialmente cuando la 9.ª y la b3 suenan juntas a distancia de segunda menor (como en la posición de la 1:30). Sustituye a casi cualquier menor sin alterar.' },
      { page:31, family:'Menor', name:'Min. 9th', sym:'m9', formula:'1-b3-5-b7-9', imp:'b3-b7-9',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9']], ess:[3,10,2],
        comment:'Sonoridad jazzística esencial. Se presta a voicings donde 9.ª y b3 quedan a distancia de semitono (posiciones de las 9:00 y 10:30). Sus grados b3, 5, b7 y 9 forman un Maj7 una 3.ª menor arriba (Cm9 = Ebmaj7).' },
      { page:32, family:'Menor', name:'Min. 11th', sym:'m11', formula:'1-b3-5-b7-9-11', imp:'b3-b7-11',
        tones:[[0,'1'],[3,'b3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11']], ess:[3,10,5],
        comment:'Acorde de 6 notas capturado con 3 esenciales: b3, b7 y 11 (tónica, 5.ª y 9.ª son secundarias). Da un sonido abierto/suspendido y sus grados 5-b7-9-11 forman un m7 una 5.ª arriba (Cm11 contiene Gm7).' },

      // Dominante / Suspendido / Simétrico (23)
      { page:33, family:'Dominante / Sus / Sim.', name:'Sus 4th', sym:'sus4', formula:'1-4-5', imp:'1-4-5',
        tones:[[0,'1'],[5,'4'],[7,'5']], ess:[0,5,7],
        comment:'"Suspendido" indica la omisión de la 3.ª, reemplazada por la 4.ª. Al carecer de 3.ª no es mayor ni menor y tiene un sonido noble, abierto y majestuoso; suele usarse como acorde de tensión o sustituto de Dom7.' },
      { page:34, family:'Dominante / Sus / Sim.', name:'Sus 7th', sym:'7sus4', formula:'1-4-5-b7', imp:'4-5-b7',
        tones:[[0,'1'],[5,'4'],[7,'5'],[10,'b7']], ess:[5,7,10],
        comment:'Mantiene la 4.ª (o 11.ª) en lugar de la 3.ª junto con la b7. Como no es mayor ni menor, un acorde sus7 puede utilizarse en lugar de cualquier dominante sin alterar y de cualquier menor sin alterar.' },
      { page:35, family:'Dominante / Sus / Sim.', name:'Sus 9th', sym:'9sus4', formula:'1-4-5-b7-9', imp:'4-b7-9',
        tones:[[0,'1'],[5,'4'],[7,'5'],[10,'b7'],[2,'9']], ess:[5,10,2],
        comment:'Es un Sus7 con 9.ª añadida. Sus grados 4, 5, b7 y 9 forman un Maj6 un tono abajo (Gsus9 = F6), o bien un m7 una 5.ª arriba (Gsus9 = Dm7).' },
      { page:36, family:'Dominante / Sus / Sim.', name:'Dom 7th', sym:'7', formula:'1-3-5-b7', imp:'1-3-b7',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7']], ess:[0,4,10],
        comment:'Forma más simple de los dominantes (función V grado). Su tensión nace del intervalo de tritono (3 tonos enteros) entre la 3.ª y la b7. Esencial en todos los estilos, especialmente Jazz y Blues.' },
      { page:37, family:'Dominante / Sus / Sim.', name:'Dom 9th', sym:'9', formula:'1-3-5-b7-9', imp:'3-b7-9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9']], ess:[4,10,2],
        comment:'Dominante de 5 notas sin alterar, muy frecuente en Jazz, Blues y Funk. Su esencia está en 3, b7 y 9, los cuales forman un m7b5 una 3.ª mayor arriba (Em7b5 en lugar de C9).' },
      { page:38, family:'Dominante / Sus / Sim.', name:'Dom 11th', sym:'11', formula:'1-3-5-b7-9-11', imp:'3-b7-11',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11']], ess:[4,10,5],
        comment:'Aunque raro, posee un sonido muy interesante gracias al choque de 2.ª menor (semitono) al juntar la 3.ª y la 11.ª en cuerdas adyacentes. La esencia del acorde reside en esa tensión 3–11 junto con la b7.' },
      { page:39, family:'Dominante / Sus / Sim.', name:'Dom 13th', sym:'13', formula:'1-3-5-b7-9-11-13', imp:'3-b7-13',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']], ess:[4,10,9],
        comment:'Estructura de 7 notas cuya esencia está en 3, b7 y 13. Sus grados b7, 9, 11 y 13 forman un Maj7 un tono abajo (puedes tocar Bbmaj7 en lugar de C13).' },
      { page:40, family:'Dominante / Sus / Sim.', name:'Dom7b5', sym:'7b5', formula:'1-3-b5-b7', imp:'3-b5-b7',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7']], ess:[4,6,10],
        comment:'Dominante alterado por bajar la 5.ª un semitono. En Jazz produce un sonido equivalente al Dom7#11 (enarmónico de b5, aunque teóricamente el 7#11 añade la 9.ª).' },
      { page:41, family:'Dominante / Sus / Sim.', name:'Aug. 7th', sym:'7#5', formula:'1-3-#5-b7', imp:'3-#5-b7',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7']], ess:[4,8,10],
        comment:'También llamado Dom7#5. Como la tríada aumentada, puede desplazarse por terceras mayores (cada 4 trastes); aunque introduce la b7 en otra posición, mantiene el mismo carácter alterado.' },
      { page:42, family:'Dominante / Sus / Sim.', name:'Dom 7b9', sym:'7b9', formula:'1-3-5-b7-b9', imp:'3-b7-b9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9']], ess:[4,10,1],
        comment:'Sus grados 3, 5, b7 y b9 forman un acorde dim7 completo (C7b9 contiene Db°7, E°7, G°7 y Bb°7). Muy usado como V grado en tonalidades menores.' },
      { page:43, family:'Dominante / Sus / Sim.', name:'Dom7#9', sym:'7#9', formula:'1-3-5-b7-#9', imp:'3-b7-#9',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9']], ess:[4,10,3],
        comment:'La #9 (enarmónica de b3) añade tensión intensa al 7.ª básico. Al igual que el dim7, puede moverse cada 3 trastes (tercera menor) conservando el carácter dominante alterado. Clásico del Blues y Jazz.' },
      { page:44, family:'Dominante / Sus / Sim.', name:'Dom 7b5b9', sym:'7b5b9', formula:'1-3-b5-b7-b9', imp:'3-b5-b7-b9',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[1,'b9']], ess:[4,6,10,1],
        comment:'Sus grados esenciales (3, b5, b7, b9) forman un Dom7 cuya tónica está a distancia de tritono arriba de la tónica original (C7b5b9 contiene Gb7).' },
      { page:45, family:'Dominante / Sus / Sim.', name:'Dom7b5#9', sym:'7b5#9', formula:'1-3-b5-b7-#9', imp:'3-b5-b7-#9',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[3,'#9']], ess:[4,6,10,3],
        comment:'Todo dominante alterado cumple la misma función de tensión y puede sustituirse entre sí. Sus grados esenciales forman un Dom13 a distancia de tritono (C7b5#9 = F#13 sin 5.ª ni 9.ª).' },
      { page:46, family:'Dominante / Sus / Sim.', name:'Dom7#5b9', sym:'7#5b9', formula:'1-3-#5-b7-b9', imp:'3-#5-b7-b9',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[1,'b9']], ess:[4,8,10,1],
        comment:'Sus grados 3, #5, b7 y b9 forman un m7b5 un tono abajo (G7#5b9 = Fm7b5), o visto en 1.ª inversión, un m6 medio tono arriba (Abm6).' },
      { page:47, family:'Dominante / Sus / Sim.', name:'Dom7#5#9', sym:'7#5#9', formula:'1-3-#5-b7-#9', imp:'3-#5-b7-#9',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[3,'#9']], ess:[4,8,10,3],
        comment:'Sus grados 3, #5, b7 y #9 se reducen a un Maj7b5 cuya tónica está una 3.ª mayor arriba (cuando pidan C7#5#9 puedes tocar Emaj7b5). Pertenece a la familia aumentada.' },
      { page:48, family:'Dominante / Sus / Sim.', name:'Dom9b5', sym:'9b5', formula:'1-3-b5-b7-9', imp:'3-b5-b7-9',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[2,'9']], ess:[4,6,10,2],
        comment:'En la práctica suena sinónimo a Dom9#11. Como su esencia recae en 4 tensiones (3, b5, b7 y 9), varias formas de la órbita omiten la tónica usando el símbolo de Raíz Implícita (⊘).' },
      { page:49, family:'Dominante / Sus / Sim.', name:'Dom9#5', sym:'9#5', formula:'1-3-#5-b7-9', imp:'3-#5-b7-9',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[2,'9']], ess:[4,8,10,2],
        comment:'Equivale a un acorde Augmented 9th. Sus grados 3, #5, b7 y 9 forman un Dom7b5 un tono abajo de la tónica original (C9#5 contiene Bb7b5).' },
      { page:50, family:'Dominante / Sus / Sim.', name:'Dom13b5', sym:'13b5', formula:'1-3-b5-b7-9-11-13', imp:'3-b5-b7-13',
        tones:[[0,'1'],[4,'3'],[6,'b5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']], ess:[4,6,10,9],
        comment:'En la práctica equivale a Dom13#11. Sus grados esenciales (3, b5, b7, 13) forman un Dom7#9 a distancia de tritono (cuando pidan C13b5 puedes tocar F#7#9).' },
      { page:51, family:'Dominante / Sus / Sim.', name:'Dom13#5', sym:'13#5', formula:'1-3-#5-b7-9-11-13', imp:'3-#5-b7-13',
        tones:[[0,'1'],[4,'3'],[8,'#5'],[10,'b7'],[2,'9'],[5,'11'],[9,'13']], ess:[4,8,10,9],
        comment:'Se entiende mejor como acorde aumentado extendido; sustituye a Aug7 o cualquier dominante alterado. La forma de la 1:30 omite la b7 por digitación, aunque se recomienda conservar las 4 esenciales cuando sea posible.' },
      { page:52, family:'Dominante / Sus / Sim.', name:'Dom13b9', sym:'13b9', formula:'1-3-5-b7-b9-11-13', imp:'3-b7-b9-13',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[1,'b9'],[5,'11'],[9,'13']], ess:[4,10,1,9],
        comment:'Sus grados 3, 5, b7, b9 y 13 forman un Dom7b9 una 6.ª mayor arriba de la tónica (si piden C13b9 puedes tocar A7b9).' },
      { page:53, family:'Dominante / Sus / Sim.', name:'Dom13#9', sym:'13#9', formula:'1-3-5-b7-#9-11-13', imp:'3-b7-#9-13',
        tones:[[0,'1'],[4,'3'],[7,'5'],[10,'b7'],[3,'#9'],[5,'11'],[9,'13']], ess:[4,10,3,9],
        comment:'Especialmente interesante por contener múltiples semitonos (entre 3/#9 y b7/13). Acordes con varios semitonos se denominan clusters y producen un sonido moderno y disonante.' },
      { page:54, family:'Dominante / Sus / Sim.', name:'Aug. Triad', sym:'aug', formula:'1-3-#5', imp:'Todas',
        tones:[[0,'1'],[4,'3'],[8,'#5']], ess:[0,4,8],
        comment:'Construida por 3 intervalos iguales de 3.ª mayor (4 semitonos c/u). Cualquier nota del acorde puede considerarse la tónica y se repite idéntica cada 4 trastes. Su efecto es de tensión dominante.' },
      { page:55, family:'Dominante / Sus / Sim.', name:'Dim. 7th', sym:'°7', formula:'1-b3-b5-bb7', imp:'Todas',
        tones:[[0,'1'],[3,'b3'],[6,'b5'],[9,'bb7']], ess:[0,3,6,9],
        comment:'Compuesto enteramente por 4 terceras menores iguales (3 semitonos c/u), dando sensación de "sin tónica". Se mueve cada 3 trastes; la órbita muestra sus 4 formas únicas (las otras 4 son duplicados simétricos).' }
    ];
    function renderEmbellishMapSVG({ rootPc, chordShapes }) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const totalFrets = 15;
      const marginLeft = 56;
      const marginRight = 24;
      const marginTop = 62;
      const marginBottom = 34;
      const nStr = STRING_OPEN_MIDI.length;
      const stringGap = nStr <= 4 ? 36 : 32;
      const neckH = (nStr - 1) * stringGap;

      const fretX = [marginLeft];
      let curX = marginLeft;
      for (let f = 1; f <= totalFrets; f++) {
        curX += Math.max(46, 62 - f * 0.7);
        fretX.push(curX);
      }

      const width = curX + marginRight;
      const height = marginTop + neckH + marginBottom;
      const getFretCenterX = f => (f === 0 ? marginLeft - 20 : (fretX[f - 1] + fretX[f]) / 2);
      const getStringY = s => marginTop + (nStr - 1 - s) * stringGap;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" style="width:100%;height:auto;display:block;">`;
      svg += `<rect x="${marginLeft}" y="${marginTop}" width="${curX - marginLeft}" height="${neckH}" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="1"/>`;

      // Inlays
      [3, 5, 7, 9, 15].forEach(f => {
        svg += `<circle cx="${getFretCenterX(f)}" cy="${marginTop + neckH / 2}" r="4.5" fill="${th.dotLight}"/>`;
      });
      svg += `<circle cx="${getFretCenterX(12)}" cy="${(marginTop + neckH * 0.28).toFixed(1)}" r="4.5" fill="${th.dot12}"/>`;
      svg += `<circle cx="${getFretCenterX(12)}" cy="${(marginTop + neckH * 0.72).toFixed(1)}" r="4.5" fill="${th.dot12}"/>`;

      // Trastes y cejuela
      for (let f = 1; f <= totalFrets; f++) {
        const x = fretX[f];
        svg += `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + neckH}" stroke="${th.fretLine}" stroke-width="1.2"/>`;
        svg += `<text x="${getFretCenterX(f)}" y="${marginTop + neckH + 20}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="700" fill="${th.muted}">${f}</text>`;
      }
      svg += `<line x1="${marginLeft}" y1="${marginTop - 1}" x2="${marginLeft}" y2="${marginTop + neckH + 1}" stroke="${th.nut}" stroke-width="4.5" stroke-linecap="square"/>`;

      // Cuerdas
      for (let s = 0; s < nStr; s++) {
        const y = getStringY(s);
        const sw = currentInstrument === 'bass' ? (2.5 - s * 0.28) : (1.9 - s * 0.18);
        svg += `<line x1="${marginLeft}" y1="${y}" x2="${curX}" y2="${y}" stroke="${th.stringLine}" stroke-width="${Math.max(0.85, sw).toFixed(2)}"/>`;
        const sLbl = fmtStrName(STRING_NAMES[s]);
        svg += `<text x="18" y="${y + 4}" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 10.5 : 12.5}" font-weight="800" fill="${th.inkStrong}">${sLbl}</text>`;
      }

      // Cajas/óvalos, líneas conectoras, etiquetas escalonadas y notas de cada grado
      chordShapes.forEach((sh, idx) => {
        const xStart = fretX[Math.max(0, sh.minF - 1)] + 2;
        const xEnd = fretX[Math.min(totalFrets, Math.max(1, sh.maxF))] - 2;
        const midX = (xStart + xEnd) / 2;
        const minS = Math.min(...sh.notes.map(n => n.string));
        const maxS = Math.max(...sh.notes.map(n => n.string));
        const yBoxTop = getStringY(maxS) - 16;
        const yBoxH = (getStringY(minS) - getStringY(maxS)) + 32;

        svg += `<rect x="${xStart}" y="${yBoxTop}" width="${Math.max(36, xEnd - xStart)}" height="${yBoxH}" rx="12" fill="${sh.color}" fill-opacity="${oledMode ? '0.16' : '0.11'}" stroke="${sh.color}" stroke-width="1.6"/>`;

        const badgeY = idx % 2 === 0 ? marginTop - 26 : marginTop - 48;
        svg += `<line x1="${midX}" y1="${badgeY + 14}" x2="${midX}" y2="${yBoxTop}" stroke="${sh.color}" stroke-width="1" stroke-dasharray="2 2" opacity="0.7"/>`;
        svg += `<rect x="${midX - 44}" y="${badgeY}" width="88" height="17" rx="8.5" fill="${sh.badgeBg}"/>`;
        svg += `<text x="${midX}" y="${badgeY + 12}" text-anchor="middle" font-family="${serifFont}" font-size="10" font-weight="700" fill="#ffffff">${sh.label}</text>`;

        const sorted = [...sh.notes].sort((a, b) => a.string - b.string);
        if (sorted.length >= 2) {
          const pts = sorted.map(n => `${getFretCenterX(n.fret)},${getStringY(n.string)}`).join(' ');
          svg += `<polyline points="${pts}" fill="none" stroke="${sh.color}" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>`;
        }
        sorted.forEach(n => {
          const cx = getFretCenterX(n.fret);
          const cy = getStringY(n.string);
          const fill = n.isRoot ? sh.badgeBg : th.pillBg;
          const stroke = n.isRoot ? sh.border : sh.color;
          const textFill = n.isRoot ? '#ffffff' : th.pillText;
          const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);
          svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, cy, 13.2, n.deg, n.note, { fill, stroke, textFill }, 1.6)}</g>`;
        });
      });

      svg += `</svg>`;
      return svg;
    }

    function buildEmbellishmentShapesForSection(sec, setObj, rootPc) {
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const semis = setObj.overrideScaleSemis || sec.scaleSemis;
      const labels = setObj.overrideLabels || sec.romanLabels;
      const nScale = semis.length;
      const nStr = STRING_OPEN_MIDI.length;
      let strs = setObj.strs;
      if (Math.max(...strs) >= nStr) {
        const shift = Math.max(...strs) - (nStr - 1);
        strs = strs.map(s => s - shift).filter(s => s >= 0 && s < nStr);
      }
      const degSteps = setObj.degSteps.slice(0, strs.length);

      const allDegreeCandidates = [];
      for (let i = 0; i < nScale; i++) {
        const pal = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
        const degreeSemi = semis[i];
        const targetPcs = setObj.forceIntervalSemis
          ? setObj.forceIntervalSemis.slice(0, strs.length).map(iv => (rootPc + degreeSemi + iv) % 12)
          : degSteps.map(step => (rootPc + semis[(i + step) % nScale]) % 12);

        const perDegreeHits = [];
        for (let ws = 1; ws <= 14; ws++) {
          const we = Math.min(16, ws + 4);
          const perStr = strs.map((s, sIdx) => {
            const pcT = targetPcs[sIdx];
            const out = [];
            for (let f = ws; f <= we; f++) {
              if (((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12 === pcT) {
                const semiFromRoot = ((pcT - rootPc) % 12 + 12) % 12;
                out.push({
                  string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f,
                  pc: pcT, deg: SEMI_DEG_DEFAULT[semiFromRoot],
                  note: pcToNote(pcT, keyObj.preferFlats),
                  isRoot: pcT === rootPc
                });
              }
            }
            return out;
          });
          if (perStr.some(l => !l.length)) continue;
          const cand = perStr.map(l => l[0]);
          const mn = Math.min(...cand.map(n => n.fret));
          const mx = Math.max(...cand.map(n => n.fret));
          if (mx - mn <= 3) {
            perDegreeHits.push({ notes: cand, minF: mn, maxF: mx, span: mx - mn });
          }
        }

        const uniqHits = [];
        perDegreeHits.forEach(h => {
          if (!uniqHits.some(u => u.minF === h.minF && u.maxF === h.maxF)) uniqHits.push(h);
        });

        const chordRootPc = (rootPc + degreeSemi) % 12;
        const chordNote = pcToNote(chordRootPc, keyObj.preferFlats);
        const lbl = setObj.overrideLabels
          ? `${keyObj.sym}${labels[i]}`
          : `${labels[i]} · ${chordNote}${getChordBuilderObj((sec.qualTypes && sec.qualTypes[i]) || 'maj').sym}`;
        const usedSet = new Set(strs);

        allDegreeCandidates.push({
          idx: i, pal, lbl, usedSet, hits: uniqHits
        });
      }

      const picked = [];
      allDegreeCandidates.forEach(dc => {
        const inNeck = dc.hits.filter(h => h.minF >= 1 && h.maxF <= 14);
        const chosen = (inNeck[0] || dc.hits[0]);
        if (!chosen) return;
        picked.push({
          label: dc.lbl,
          color: dc.pal.line, border: dc.pal.border, badgeBg: dc.pal.badgeBg,
          notes: chosen.notes,
          mutedStrings: allStringIndices().filter(s => !dc.usedSet.has(s)),
          minF: chosen.minF, maxF: chosen.maxF,
          startFret: Math.max(1, chosen.minF),
          endFret: Math.max(Math.max(1, chosen.minF) + 3, chosen.maxF)
        });
      });

      picked.sort((a, b) => a.minF - b.minF || a.maxF - b.maxF);
      return picked;
    }

    function assignOrbitBoxFingering(notes, startFret) {
      const realNotes = notes.filter(n => !n.isImplied).sort((a, b) => a.fret - b.fret || a.string - b.string);
      if (!realNotes.length) return { barre: null, diagBarre: false };

      const minF = Math.min(...realNotes.map(n => n.fret));
      const maxF = Math.max(...realNotes.map(n => n.fret));
      const uniqueFrets = Array.from(new Set(realNotes.map(n => n.fret))).sort((a, b) => a - b);

      // Detectar si usar pulgar (T) en la 6.ª cuerda (estilo Latarski cuando 6.ª está en minF y hay 4 trastes/dedos agudos o cuerda 5 muteada)
      const onMinF = realNotes.filter(n => n.fret === minF);
      const has6thOnMin = onMinF.some(n => n.string === 0);
      const mute5th = !realNotes.some(n => n.string === 1);
      const otherNotes = realNotes.filter(n => !(n.string === 0 && n.fret === minF));
      const needThumb = has6thOnMin && mute5th && onMinF.length === 1 && otherNotes.length >= 3 && (new Set(otherNotes.map(n => n.fret)).size >= 3 || maxF - minF >= 3);

      let barre = null;
      let diagBarre = false;
      const fingMap = new Map();

      if (needThumb) {
        fingMap.set(onMinF[0], 'T');
        const subMinF = Math.min(...otherNotes.map(n => n.fret));
        const subOnMin = otherNotes.filter(n => n.fret === subMinF);
        if (subOnMin.length >= 2) {
          const minS = Math.min(...subOnMin.map(n => n.string));
          const maxS = Math.max(...subOnMin.map(n => n.string));
          const blocked = otherNotes.some(n => n.string > minS && n.string < maxS && n.fret < subMinF);
          if (!blocked) {
            barre = { row: subMinF - startFret + 1, minS, maxS };
            fingMap.set(subOnMin[0], '1');
            subOnMin.slice(1).forEach(n => fingMap.set(n, ''));
          }
        }
        let nextF = barre ? 2 : 1;
        otherNotes.filter(n => !fingMap.has(n)).sort((a, b) => a.fret - b.fret || a.string - b.string).forEach(n => {
          fingMap.set(n, String(Math.min(4, nextF++)));
        });
      } else {
        // Verificar cejilla recta con dedo 1
        if (onMinF.length >= 2) {
          const minS = Math.min(...onMinF.map(n => n.string));
          const maxS = Math.max(...onMinF.map(n => n.string));
          const blocked = realNotes.some(n => n.string > minS && n.string < maxS && n.fret < minF);
          if (!blocked && (realNotes.length - onMinF.length <= 3)) {
            barre = { row: minF - startFret + 1, minS, maxS };
            fingMap.set(onMinF[0], '1');
            onMinF.slice(1).forEach(n => fingMap.set(n, ''));
          }
        } else if (realNotes.length >= 5) {
          // Posible cejilla diagonal (Δ) si dedo 1 cubre 2 cuerdas en trastes contiguos
          const sortedAsc = [...realNotes].sort((a, b) => a.fret - b.fret || a.string - b.string);
          if (sortedAsc.length >= 5 && sortedAsc[1].fret === sortedAsc[0].fret + 1) {
            diagBarre = true;
            fingMap.set(sortedAsc[0], '1');
            fingMap.set(sortedAsc[1], '');
          }
        }

        let nextF = fingMap.size ? 2 : 1;
        realNotes.filter(n => !fingMap.has(n)).sort((a, b) => a.fret - b.fret || a.string - b.string).forEach(n => {
          fingMap.set(n, String(Math.min(4, nextF++)));
        });
      }

      realNotes.forEach(n => {
        n.finger = fingMap.get(n) ?? '';
      });

      return { barre, diagBarre };
    }

    // ==================== PATRONES EXACTOS DE CHORD ORBITS (DON LATARSKI, 1988) ====================
    // Formato por caja (8 posiciones en sentido horario desde las 12:00):
    // n: [[cuerda 0..5, fila 1..5, dedo, tipo('r'=raíz, 'i'=raíz implícita, ''=nota)], ...]
    // b: [fila, cuerdaMin, cuerdaMax] (opcional, cejilla) | d: true (opcional, cejilla diagonal Δ)
    const CHORD_ORBITS_EXACT = {
      // --- BLOQUE 1: ACORDES MAYORES (PÁGS. 16–23) ---
      16: [ // Maj Triad (1-3-5)
        { n:[[0,1,'1','r'],[1,3,'3',''],[2,3,'4','r'],[3,2,'2',''],[4,1,'',''],[5,1,'','r']], b:[1,0,5], v:'5 3 5' },
        { n:[[2,2,'1','r'],[3,4,'2',''],[4,5,'4','r'],[5,4,'3','']], v:'5 3' },
        { n:[[0,3,'2',''],[2,1,'1','r'],[3,3,'3',''],[4,4,'4','r']], v:'3 5' },
        { n:[[1,4,'4','r'],[2,3,'3',''],[3,1,'1',''],[4,2,'2','r'],[5,1,'','']], b:[1,3,5], v:'3 5 3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,4,'','r'],[4,4,'','']], b:[4,2,4], v:'5 3' },
        { n:[[1,4,'3',''],[2,2,'1',''],[3,2,'','r'],[4,2,'','']], b:[2,2,4], v:'3 5 3' },
        { n:[[0,4,'3','r'],[1,3,'2',''],[2,1,'1',''],[3,1,'','r'],[4,4,'4','']], b:[1,2,3], v:'3 5 5' },
        { n:[[0,5,'4','r'],[1,4,'3',''],[2,2,'1',''],[3,2,'','r'],[4,2,'','']], b:[2,2,4], v:'3 5 3' }
      ],
      17: [ // Maj 6th (1-3-5-6)
        { n:[[0,1,'1','r'],[2,3,'3','r'],[3,2,'2',''],[4,3,'4',''],[5,1,'','r']], b:[1,0,5], v:'3 6' },
        { n:[[2,2,'2','r'],[3,1,'1',''],[4,2,'3',''],[5,4,'4','']], v:'3 6 3' },
        { n:[[0,3,'2',''],[1,1,'1',''],[2,1,'','r'],[3,3,'3',''],[4,1,'',''],[5,3,'4','']], b:[1,1,4], v:'3 5 5 6 3' },
        { n:[[1,4,'4','r'],[2,3,'2',''],[3,3,'3',''],[4,2,'1','r']], v:'3 6' },
        { n:[[1,2,'2','r'],[2,4,'3',''],[3,1,'1',''],[4,4,'4','']], v:'5 6 3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,4,'','r'],[4,4,'',''],[5,4,'','']], b:[4,2,5], v:'5 3 6' },
        { n:[[0,5,'3','r'],[2,4,'2',''],[3,2,'1','r'],[4,5,'4',''],[5,2,'','']], b:[2,3,5], v:'6 5 6' },
        { n:[[0,3,'2','r'],[2,2,'1',''],[3,4,'4',''],[4,3,'3','']], v:'6 3 5' }
      ],
      18: [ // Maj 7th (1-3-5-7)
        { n:[[0,2,'1','r'],[2,3,'3',''],[3,3,'4',''],[4,2,'2','']], v:'7 3 5' },
        { n:[[2,5,'4','r'],[3,4,'3',''],[4,3,'2',''],[5,2,'1','']], v:'3 5 7' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,4,'',''],[5,4,'','']], b:[4,3,5], v:'5 7 3' },
        { n:[[0,4,'2',''],[2,2,'1','r'],[3,4,'3',''],[4,4,'4','']], v:'3 5 7' },
        { n:[[1,4,'4','r'],[2,3,'3',''],[3,1,'1',''],[4,1,'',''],[5,1,'','']], b:[1,3,5], v:'3 5 7 3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,3,'2',''],[4,4,'4',''],[5,2,'','']], b:[2,1,5], v:'5 7 3 5' },
        { n:[[1,2,'2','r'],[2,1,'1',''],[3,3,'3',''],[4,4,'4','']], v:'3 7 3' },
        { n:[[0,4,'3','r'],[2,1,'1',''],[3,1,'','r'],[4,1,'',''],[5,3,'2','']], b:[1,2,4], v:'5 3 7' }
      ],
      19: [ // Maj 6/9 (1-3-5-6-9)
        { n:[[0,2,'2','r'],[2,1,'1',''],[3,3,'3',''],[4,4,'4',''],[5,4,'','']], b:[4,4,5], v:'6 3 6 9' },
        { n:[[2,3,'2','r'],[3,2,'1',''],[4,3,'3',''],[5,3,'4','']], v:'3 6 9' },
        { n:[[0,4,'2',''],[2,2,'1','r'],[3,4,'3',''],[4,2,'',''],[5,2,'','']], b:[2,2,5], v:'3 5 6 9' },
        { n:[[1,5,'4','r'],[2,2,'1',''],[3,4,'3',''],[4,3,'2','r'],[5,2,'','']], b:[2,2,5], v:'9 6 3' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,2,'',''],[4,3,'3',''],[5,3,'4','']], b:[2,2,3], v:'3 6 9 5' },
        { n:[[1,1,'1','r'],[2,5,'3',''],[3,5,'4',''],[4,3,'2',''],[5,1,'','']], b:[1,1,5], v:'6 9 3 5' },
        { n:[[0,4,'4','r'],[1,1,'1',''],[2,3,'2',''],[3,3,'3',''],[4,1,'',''],[5,1,'','']], b:[1,1,5], v:'9 6 9 3 6' },
        { n:[[0,3,'2','r'],[1,2,'1',''],[2,2,'',''],[3,2,'',''],[4,3,'3',''],[5,3,'4','r']], b:[2,1,3], v:'3 6 9 5' }
      ],
      20: [ // Maj 7b5 (1-3-b5-7)
        { n:[[0,2,'2','r'],[2,4,'4','r'],[3,3,'3',''],[4,1,'1',''],[5,1,'','']], b:[1,4,5], v:'3 b5 7' },
        { n:[[1,1,'1',''],[2,2,'2','r'],[3,3,'3',''],[4,4,'4',''],[5,4,'','']], b:[4,4,5], v:'b5 b5 7 3' },
        { n:[[2,2,'1','r'],[3,3,'2',''],[4,4,'4',''],[5,4,'','']], b:[4,4,5], v:'b5 7 3' },
        { n:[[0,4,'3',''],[2,2,'1','r'],[3,3,'2',''],[4,4,'4','']], v:'3 b5 7' },
        { n:[[1,5,'4','r'],[2,4,'3',''],[3,1,'1',''],[4,2,'2','']], v:'3 b5 7' },
        { n:[[1,2,'2','r'],[2,1,'1',''],[3,3,'3',''],[4,4,'4',''],[5,1,'','']], b:[1,2,5], v:'3 7 3 b5' },
        { n:[[1,2,'1','r'],[2,3,'2',''],[3,3,'3',''],[4,4,'4','']], v:'b5 7 3' },
        { n:[[2,1,'1',''],[3,2,'3','r'],[4,2,'',''],[5,4,'4','']], b:[2,3,4], v:'b5 3 7' }
      ],
      21: [ // Maj7#5 (1-3-#5-7)
        { n:[[0,2,'1','r'],[2,3,'3',''],[3,3,'',''],[4,3,'','']], b:[3,2,4], v:'7 3 #5' },
        { n:[[2,1,'1','r'],[3,4,'4',''],[4,3,'2',''],[5,3,'3','']], v:'#5 7 3' },
        { n:[[0,4,'2',''],[2,2,'1','r'],[3,5,'4',''],[4,4,'3','']], v:'3 #5 7' },
        { n:[[1,3,'2',''],[2,1,'1',''],[3,1,'',''],[4,5,'4','r'],[5,4,'3','']], b:[1,2,3], v:'#5 7 3 3' },
        { n:[[1,4,'4','r'],[2,3,'3',''],[3,2,'2',''],[4,1,'1','']], v:'3 #5 7' },
        { n:[[1,2,'1','r'],[3,3,'2',''],[4,4,'4',''],[5,3,'3','']], v:'7 3 #5' },
        { n:[[2,3,'2',''],[3,2,'1','r'],[4,2,'',''],[5,4,'4','']], b:[2,3,4], v:'#5 3 7' },
        { n:[[0,5,'4','r'],[1,4,'3',''],[2,3,'2',''],[3,1,'1','']], v:'3 #5 7' }
      ],
      22: [ // Maj (add9) (1-3-5-9)
        { n:[[0,1,'1','r'],[1,3,'3',''],[2,5,'4',''],[3,2,'2',''],[4,1,'',''],[5,1,'','r']], b:[1,0,5], v:'5 9 3 5' },
        { n:[[0,4,'2',''],[1,2,'1',''],[2,2,'','r'],[3,4,'3',''],[4,5,'4','r'],[5,2,'','']], b:[2,1,5], v:'3 5 5 9' },
        { n:[[1,4,'3','r'],[2,3,'2',''],[3,1,'1',''],[4,4,'4',''],[5,1,'','']], b:[1,3,5], v:'3 5 9 3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,4,'4','r'],[4,2,'',''],[5,2,'','']], b:[2,1,5], v:'5 9 5' },
        { n:[[1,1,'1','r'],[2,3,'2',''],[3,5,'4',''],[4,3,'3',''],[5,1,'','']], b:[1,1,5], v:'5 9 3 5' },
        { n:[[1,3,'2',''],[2,1,'1',''],[3,3,'3',''],[4,4,'4',''],[5,4,'','r']], v:'3 5 9 5' },
        { n:[[0,5,'3','r'],[1,2,'1',''],[2,2,'',''],[3,4,'2',''],[4,2,'','']], b:[2,1,4], v:'9 5 9 3' },
        { n:[[0,2,'1','r'],[2,4,'3','r'],[3,3,'2',''],[4,2,'',''],[5,4,'4','']], b:[2,0,4], v:'3 5 9' }
      ],
      23: [ // Maj 9th (1-3-5-7-9)
        { n:[[0,2,'T','r'],[2,3,'2',''],[3,3,'3',''],[4,2,'1',''],[5,4,'4','']], v:'7 3 5 9' },
        { n:[[0,1,'1','r'],[1,3,'2',''],[2,5,'4',''],[3,5,'',''],[4,5,'','']], b:[5,2,4], v:'5 9 5 7' },
        { n:[[0,4,'2',''],[1,2,'1',''],[2,2,'','r'],[3,4,'3',''],[4,4,'4',''],[5,2,'','']], b:[2,1,5], v:'3 5 5 7 9' },
        { n:[[1,5,'4','r'],[2,2,'1',''],[3,2,'',''],[4,2,'',''],[5,2,'','']], b:[2,2,5], v:'9 5 7 3' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,4,'4',''],[4,3,'3','']], v:'3 7 9' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,3,'2',''],[4,2,'',''],[5,2,'','']], b:[2,1,5], v:'5 7 9 5' },
        { n:[[1,1,'1','r'],[2,3,'2',''],[3,3,'3','r'],[4,1,'',''],[5,5,'4','']], b:[1,1,4], v:'5 9 7' },
        { n:[[0,3,'2','r'],[1,2,'1',''],[2,4,'4',''],[3,2,'',''],[4,3,'3',''],[5,2,'','']], b:[2,1,5], v:'3 7 9 5 7' }
      ], 

      // --- BLOQUE 2: ACORDES MENORES (PÁGS. 24–32) ---
      24: [ // Min. Triad (1-b3-5)
        { n:[[0,1,'1','r'],[1,3,'3',''],[2,3,'4','r'],[3,1,'',''],[4,1,'',''],[5,1,'','r']], b:[1,0,5], v:'5 b3 5' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,5,'4','r'],[5,3,'2','']], v:'5 b3' },
        { n:[[0,3,'2',''],[2,2,'1','r'],[3,4,'3',''],[4,5,'4','r']], v:'b3 5' },
        { n:[[2,4,'3',''],[3,3,'2',''],[4,4,'4','r'],[5,2,'1','']], v:'b3 5 b3' },
        { n:[[1,4,'3','r'],[2,2,'2',''],[3,1,'1',''],[4,5,'4','']], v:'b3 5 b3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,4,'4','r'],[4,3,'2',''],[5,2,'','']], b:[2,1,5], v:'5 b3 5' },
        { n:[[1,2,'2',''],[2,1,'1',''],[3,1,'','r'],[4,4,'4',''],[5,4,'','r']], b:[1,2,3], v:'b3 5 5' },
        { n:[[0,5,'2','r'],[2,2,'1',''],[3,5,'3',''],[4,5,'4','']], v:'5 b3 5' }
      ],
      25: [ // Min. 6th (1-b3-5-6)
        { n:[[0,1,'1','r'],[1,3,'2',''],[2,3,'3','r'],[3,1,'',''],[4,3,'4',''],[5,1,'','r']], b:[1,0,5], v:'5 b3 6' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,2,'',''],[5,3,'2','']], b:[2,2,4], v:'5 6 b3' },
        { n:[[1,3,'1',''],[2,4,'3',''],[3,3,'2',''],[4,4,'4','r']], v:'6 b3 5' },
        { n:[[1,4,'3','r'],[2,2,'1',''],[3,3,'2',''],[4,2,'','r']], b:[2,2,4], v:'b3 6' },
        { n:[[1,3,'2','r'],[3,2,'1',''],[4,4,'4',''],[5,3,'3','']], v:'6 b3 5' },
        { n:[[1,2,'2','r'],[2,4,'4',''],[3,1,'1',''],[4,3,'3','']], v:'5 6 b3' },
        { n:[[0,3,'2',''],[2,3,'3',''],[3,3,'4','r'],[4,2,'1','']], v:'6 5 b3' },
        { n:[[0,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,3,'',''],[5,3,'','r']], b:[3,3,5], v:'6 b3 5' }
      ],
      26: [ // Min. 6/9 (1-b3-5-6-9)
        { n:[[0,1,'T','r'],[3,1,'1',''],[4,3,'4',''],[5,3,'','']], b:[3,4,5], v:'b3 6 9' },
        { n:[[0,1,'1','r'],[1,3,'2',''],[2,5,'4',''],[3,1,'',''],[4,3,'3',''],[5,1,'','r']], b:[1,0,5], v:'5 9 b3 6' },
        { n:[[2,4,'2','r'],[3,2,'1',''],[4,4,'3',''],[5,4,'4','']], v:'b3 6 9' },
        { n:[[2,1,'','i'],[2,4,'4',''],[3,3,'3',''],[4,1,'1',''],[5,1,'','']], b:[1,4,5], v:'b3 5 6 9' },
        { n:[[0,3,'2',''],[2,2,'1','r'],[3,4,'3',''],[4,2,'',''],[5,2,'','']], b:[2,2,5], v:'b3 5 6 9' },
        { n:[[1,4,'3','r'],[2,2,'1',''],[3,3,'2',''],[4,4,'4','']], v:'b3 6 9' },
        { n:[[1,5,'4',''],[2,4,'3',''],[3,4,'','i'],[3,1,'1',''],[4,2,'2','']], v:'b3 5 6 9' },
        { n:[[0,4,'','i'],[1,2,'1',''],[2,3,'2',''],[3,3,'3',''],[4,4,'4','']], v:'b3 6 9 5' }
      ],
      27: [ // Min. 7th (1-b3-5-b7)
        { n:[[0,1,'1','r'],[1,3,'3',''],[2,1,'',''],[3,1,'',''],[4,1,'',''],[5,1,'','r']], b:[1,0,5], v:'5 b7 b3 5' },
        { n:[[2,2,'1','r'],[3,4,'4',''],[4,3,'2',''],[5,3,'3','']], v:'5 b7 b3' },
        { n:[[0,3,'2',''],[2,2,'1','r'],[3,4,'4',''],[4,3,'3','']], v:'b3 5 b7' },
        { n:[[1,5,'4','r'],[2,3,'3',''],[3,2,'2',''],[4,1,'1','']], v:'b3 5 b7' },
        { n:[[1,4,'2','r'],[2,2,'1',''],[3,4,'3',''],[4,5,'4','']], v:'b3 b7 b3' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,2,'',''],[4,3,'2',''],[5,2,'','']], b:[2,1,5], v:'5 b7 b3 5' },
        { n:[[0,4,'2','r'],[3,4,'3',''],[4,4,'4',''],[5,2,'1','']], v:'b3 5 b7' },
        { n:[[0,3,'2','r'],[2,3,'3',''],[3,3,'',''],[4,3,'','']], b:[3,2,4], v:'b7 b3 5' }
      ],
      28: [ // Min. #7 (1-b3-5-7)
        { n:[[0,2,'T','r'],[2,3,'2',''],[3,2,'1',''],[4,2,'','']], b:[2,3,4], v:'#7 b3 5' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,4,'4',''],[5,3,'2','']], v:'5 #7 b3' },
        { n:[[0,3,'2',''],[2,2,'1','r'],[3,4,'3',''],[4,4,'4','']], v:'b3 5 #7' },
        { n:[[1,5,'4','r'],[2,3,'2',''],[3,2,'1',''],[4,2,'','']], b:[2,3,4], v:'b3 5 #7' },
        { n:[[1,3,'1','r'],[3,4,'3',''],[4,4,'4',''],[5,3,'2','']], v:'#7 b3 5' },
        { n:[[1,2,'1','r'],[2,4,'4',''],[3,3,'2',''],[4,3,'3','']], v:'5 #7 b3' },
        { n:[[1,4,'3',''],[2,3,'2',''],[3,3,'','i'],[3,2,'1',''],[4,2,'','']], b:[2,3,4], v:'b3 5 #7 b3' },
        { n:[[0,3,'T','r'],[3,3,'2',''],[4,3,'3',''],[5,2,'1','']], v:'b3 5 #7' }
      ],
      29: [ // Min. 7b5 (1-b3-b5-b7)
        { n:[[0,3,'2','r'],[2,3,'3',''],[3,3,'4',''],[4,2,'1','']], v:'b7 b3 b5' },
        { n:[[1,2,'2',''],[2,3,'3','r'],[3,1,'1',''],[4,4,'4','']], v:'b5 b3 b7' },
        { n:[[2,2,'1','r'],[3,3,'3',''],[4,3,'',''],[5,3,'','']], b:[3,3,5], v:'b5 b7 b3' },
        { n:[[1,5,'4','r'],[2,3,'2',''],[3,1,'1',''],[4,1,'','']], b:[1,3,4], v:'b3 b5 b7' },
        { n:[[1,3,'2','r'],[3,3,'3',''],[4,4,'4',''],[5,2,'1','']], v:'b7 b3 b5' },
        { n:[[1,2,'1','r'],[2,3,'3',''],[3,2,'2',''],[4,3,'4','']], v:'b5 b7 b3' },
        { n:[[1,2,'2',''],[2,4,'4',''],[3,1,'1','r'],[4,3,'3','']], v:'b3 b7 b5' },
        { n:[[0,3,'3','r'],[3,3,'4',''],[4,2,'2',''],[5,1,'1','']], v:'b3 b5 b7' }
      ],
      30: [ // Min. (add9) (1-b3-5-9)
        { n:[[0,1,'1','r'],[1,3,'2',''],[2,3,'3','r'],[3,1,'',''],[4,1,'',''],[5,3,'4','']], b:[1,0,4], v:'5 b3 5 9' },
        { n:[[0,1,'1','r'],[1,3,'2',''],[2,5,'4',''],[3,1,'',''],[4,1,'',''],[5,1,'','r']], b:[1,0,5], v:'5 9 b3 5' },
        { n:[[0,2,'1',''],[2,4,'3',''],[3,3,'2',''],[4,4,'4','r'],[5,1,'','']], d:true, v:'b3 b3 5 9' },
        { n:[[0,2,'1',''],[2,3,'2',''],[3,3,'3',''],[4,4,'4','r']], v:'b3 9 5' },
        { n:[[1,4,'3','r'],[2,2,'2',''],[3,1,'1',''],[4,4,'4','']], v:'b3 5 9' },
        { n:[[1,4,'3','r'],[2,1,'1',''],[3,1,'',''],[4,5,'4','']], b:[1,2,3], v:'9 5 b3' },
        { n:[[1,1,'1','r'],[2,3,'3',''],[3,5,'4',''],[4,2,'2',''],[5,1,'','']], b:[1,1,5], v:'5 9 b3 5' },
        { n:[[1,2,'1',''],[2,1,'2',''],[3,3,'3',''],[4,4,'4',''],[5,4,'','r']], v:'b3 5 9 5' }
      ],
      31: [ // Min. 9th (1-b3-5-b7-9)
        { n:[[0,1,'T','r'],[2,1,'1',''],[3,1,'',''],[4,1,'',''],[5,3,'4','']], b:[1,2,4], v:'b7 b3 5 9' },
        { n:[[0,2,'1','r'],[1,4,'2',''],[2,2,'',''],[3,2,'',''],[4,5,'4',''],[5,4,'3','']], b:[2,0,3], v:'5 b7 b3 b7 9' },
        { n:[[0,3,'2',''],[1,2,'1',''],[2,2,'','r'],[3,4,'4',''],[4,3,'3',''],[5,2,'','']], b:[2,1,5], v:'b3 5 5 b7 9' },
        { n:[[2,1,'','i'],[2,4,'4',''],[3,3,'3',''],[4,2,'2',''],[5,1,'1','']], v:'b3 5 b7 9' },
        { n:[[1,4,'2','r'],[2,2,'1',''],[3,4,'3',''],[4,4,'4','']], v:'b3 b7 9' },
        { n:[[1,5,'4',''],[2,4,'3',''],[3,4,'','i'],[3,2,'1',''],[4,2,'',''],[5,2,'','']], b:[2,3,5], v:'b3 5 b7 9 5' },
        { n:[[2,2,'2',''],[3,4,'4',''],[4,1,'1',''],[5,3,'3',''],[5,5,'','i']], v:'5 9 b3 b7' },
        { n:[[0,5,'3','r'],[2,5,'4',''],[3,4,'2',''],[4,1,'1','']], v:'b7 9 b3' }
      ],
      32: [ // Min. 11th (1-b3-5-b7-9-11)
        { n:[[0,2,'1','r'],[1,2,'',''],[2,2,'',''],[3,2,'',''],[4,2,'',''],[5,2,'','r']], b:[2,0,5], v:'11 b7 b3 5' },
        { n:[[0,2,'1','r'],[1,2,'',''],[2,2,'',''],[3,2,'',''],[4,5,'4',''],[5,4,'3','']], b:[2,0,3], v:'11 b7 b3 b7 9' },
        { n:[[2,2,'1','r'],[3,2,'',''],[4,3,'3',''],[5,3,'','']], b:[3,4,5], v:'11 b7 b3' },
        { n:[[0,3,'2',''],[2,2,'1','r'],[3,2,'',''],[4,3,'3',''],[5,2,'','']], b:[2,2,5], v:'b3 11 b7 9' },
        { n:[[1,4,'2','r'],[2,2,'1',''],[3,4,'3',''],[4,2,'','r'],[5,2,'','']], b:[2,2,5], v:'b3 b7 11' },
        { n:[[1,2,'1','r'],[2,2,'',''],[3,2,'',''],[4,3,'2',''],[5,2,'','']], b:[2,1,5], v:'11 b7 b3 5' },
        { n:[[1,3,'2',''],[2,2,'1',''],[3,2,'','r'],[4,3,'3',''],[5,3,'4','']], b:[2,2,3], v:'b3 5 11 b7' },
        { n:[[0,4,'2','r'],[2,4,'3',''],[3,4,'4',''],[4,2,'1','']], v:'b7 b3 11' }
      ], 
      // --- BLOQUE 3: SUSPENDIDOS Y DOMINANTES (PÁGS. 33–43) ---
      33: [ // Sus 4th (1-4-5)
        { n:[[0,2,'T','r'],[2,4,'3','r'],[3,4,'4',''],[4,2,'1',''],[5,2,'','r']], b:[2,4,5], v:'4 5' },
        { n:[[0,2,'1','r'],[1,4,'2',''],[2,4,'3','r'],[3,4,'4',''],[4,2,'',''],[5,2,'','r']], b:[2,0,5], v:'5 4 5' },
        { n:[[1,2,'1',''],[2,2,'','r'],[3,2,'',''],[4,5,'4','r'],[5,5,'','']], b:[2,1,3], v:'5 4 4' },
        { n:[[2,5,'4',''],[3,2,'1',''],[4,3,'2','r'],[5,3,'3','']], v:'4 5 4' },
        { n:[[1,5,'3','r'],[2,5,'4',''],[3,2,'1',''],[4,3,'2','r']], v:'4 5' },
        { n:[[1,2,'1','r'],[2,4,'2',''],[3,4,'3','r'],[4,5,'4',''],[5,2,'','']], b:[2,1,5], v:'5 4 5' },
        { n:[[2,1,'1',''],[3,1,'','r'],[4,2,'2',''],[5,4,'4','r']], b:[1,2,3], v:'5 4' },
        { n:[[0,4,'4','r'],[2,1,'1',''],[3,1,'','r'],[4,2,'2','']], b:[1,2,3], v:'5 4' }
      ],
      34: [ // Sus 7th (1-4-5-b7)
        { n:[[0,2,'1','r'],[1,4,'3',''],[2,2,'',''],[3,4,'4',''],[4,2,'',''],[5,2,'','r']], b:[2,0,5], v:'5 b7 4 5' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,3,'2',''],[5,5,'4','']], v:'5 b7 4' },
        { n:[[0,5,'4',''],[1,2,'1',''],[2,2,'','r'],[3,2,'',''],[4,3,'2','']], b:[2,1,3], v:'4 5 4 b7' },
        { n:[[1,3,'2',''],[2,5,'4',''],[3,2,'1',''],[4,3,'3','r']], v:'b7 4 5' },
        { n:[[1,5,'3','r'],[2,5,'4',''],[3,2,'2',''],[4,1,'1','']], v:'4 5 b7' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,2,'',''],[4,5,'4',''],[5,2,'','']], b:[2,1,5], v:'5 b7 4 5' },
        { n:[[1,4,'2',''],[2,4,'3',''],[3,1,'1','r'],[4,4,'4','']], v:'4 b7 5' },
        { n:[[0,4,'3','r'],[2,4,'4',''],[3,1,'1','r'],[4,2,'2','']], v:'b7 4' }
      ],
      35: [ // Sus 9th (1-4-5-b7-9)
        { n:[[0,2,'1','r'],[1,4,'2',''],[2,2,'',''],[3,4,'3',''],[4,2,'',''],[5,4,'4','']], b:[2,0,4], v:'5 b7 4 5 9' },
        { n:[[2,2,'1','r'],[3,2,'',''],[4,3,'2',''],[5,2,'','']], b:[2,2,5], v:'4 b7 9' },
        { n:[[0,5,'4',''],[1,2,'1',''],[2,4,'3',''],[3,2,'',''],[4,3,'2',''],[4,5,'','i'],[5,2,'','']], b:[2,1,5], v:'4 5 9 4 b7 9' },
        { n:[[0,3,'2',''],[1,3,'3',''],[2,2,'1',''],[3,2,'',''],[4,3,'4','r']], b:[2,2,3], v:'4 b7 9 5' },
        { n:[[1,4,'','i'],[1,2,'2',''],[2,4,'3',''],[3,1,'1',''],[4,4,'4','']], v:'b7 4 5 9' },
        { n:[[1,2,'1','r'],[2,2,'',''],[3,2,'',''],[4,2,'',''],[5,2,'','']], b:[2,1,5], v:'4 b7 9 5' },
        { n:[[1,1,'1',''],[2,1,'',''],[3,5,'4',''],[4,4,'3',''],[5,1,'','r']], b:[1,1,5], v:'4 b7 5 b7' },
        { n:[[0,4,'3','r'],[2,4,'4',''],[3,3,'2',''],[4,2,'1',''],[5,2,'','']], b:[2,4,5], v:'b7 9 4 b7' }
      ],
      36: [ // Dom 7th (1-3-5-b7)
        { n:[[0,2,'1','r'],[1,4,'3',''],[2,2,'',''],[3,3,'2',''],[4,2,'',''],[5,2,'','r']], b:[2,0,5], v:'5 b7 3 5' },
        { n:[[2,2,'1','r'],[3,4,'3',''],[4,3,'2',''],[5,4,'4','']], v:'5 b7 3' },
        { n:[[0,4,'3',''],[2,2,'1','r'],[3,4,'4',''],[4,3,'2','']], v:'3 5 b7' },
        { n:[[1,3,'2',''],[2,4,'4',''],[3,2,'1',''],[4,3,'3','r'],[5,2,'','']], b:[2,3,5], v:'b7 3 5 3' },
        { n:[[1,4,'3','r'],[2,3,'2',''],[3,4,'4',''],[4,2,'1','r']], v:'3 b7' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,2,'',''],[4,4,'4',''],[5,2,'','']], b:[2,1,5], v:'5 b7 3 5' },
        { n:[[0,3,'2',''],[2,2,'1',''],[3,2,'','r'],[4,2,'','']], b:[2,2,4], v:'b7 5 3' },
        { n:[[0,4,'3','r'],[2,4,'4',''],[3,1,'1','r'],[4,1,'','']], b:[1,3,4], v:'b7 3' }
      ],
      37: [ // Dom 9th (1-3-5-b7-9)
        { n:[[0,2,'1','r'],[1,4,'3',''],[2,2,'',''],[3,3,'2',''],[4,2,'',''],[5,4,'4','']], b:[2,0,4], v:'5 b7 3 5 9' },
        { n:[[2,3,'2','r'],[3,2,'1',''],[4,4,'4',''],[5,3,'3','']], v:'3 b7 9' },
        { n:[[0,4,'3',''],[2,2,'1','r'],[3,4,'4',''],[4,3,'2',''],[5,2,'','']], b:[2,2,5], v:'3 5 b7 9' },
        { n:[[1,5,'','i'],[1,3,'2',''],[2,4,'3',''],[3,2,'1',''],[4,5,'4','']], v:'b7 3 5 9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,3,'',''],[5,3,'','']], b:[3,3,5], v:'3 b7 9 5' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,2,'',''],[4,2,'',''],[5,2,'','']], b:[2,1,5], v:'5 b7 9 5' },
        { n:[[0,5,'3','r'],[2,5,'4',''],[3,4,'2',''],[4,2,'1','']], v:'b7 9 3' },
        { n:[[0,3,'','i'],[1,2,'1',''],[2,3,'3',''],[3,2,'2',''],[4,3,'4','']], v:'3 b7 9 5' }
      ],
      38: [ // Dom 11th (1-3-5-b7-9-11)
        { n:[[0,4,'2','r'],[2,4,'3',''],[3,5,'4',''],[4,2,'1','']], v:'b7 3 11' },
        { n:[[2,2,'2','r'],[3,1,'1',''],[4,3,'3',''],[5,5,'4','']], v:'3 b7 11' },
        { n:[[1,4,'3',''],[2,1,'1','r'],[3,1,'',''],[4,4,'4','r'],[5,3,'2','']], b:[1,2,3], v:'b7 11 3' },
        { n:[[1,4,'2',''],[2,5,'4',''],[3,1,'1',''],[4,4,'3','r']], v:'b7 3 11' },
        { n:[[1,4,'3','r'],[2,3,'2',''],[3,4,'4',''],[4,2,'1','r'],[5,2,'','']], b:[2,4,5], v:'3 b7 11' },
        { n:[[1,3,'2','r'],[3,3,'3',''],[4,5,'4',''],[5,1,'1','']], v:'b7 3 11' },
        { n:[[1,2,'1','r'],[2,2,'',''],[3,2,'',''],[4,4,'3','']], b:[2,1,3], v:'11 b7 3' },
        { n:[[1,3,'3',''],[2,4,'4',''],[3,1,'1','r'],[4,2,'2','']], v:'3 b7 11' }
      ],
      39: [ // Dom 13th (1-3-5-b7-9-11-13)
        { n:[[0,2,'1','r'],[2,2,'2',''],[3,3,'3',''],[4,4,'4',''],[5,4,'','']], b:[4,4,5], v:'b7 3 13 9' },
        { n:[[2,2,'1',''],[3,3,'2',''],[4,4,'4',''],[5,2,'','r']], b:[2,2,5], v:'b7 3 13' },
        { n:[[1,5,'3',''],[2,2,'1','r'],[3,2,'',''],[4,2,'',''],[5,4,'2','']], b:[2,2,4], v:'b7 11 13 3' },
        { n:[[1,3,'1',''],[2,4,'3',''],[3,4,'4',''],[4,3,'2','r']], v:'b7 3 13' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,3,'',''],[5,5,'4','']], b:[3,3,4], v:'3 b7 9 13' },
        { n:[[1,2,'1','r'],[2,4,'3',''],[3,2,'',''],[4,2,'',''],[5,4,'4','']], b:[2,1,4], v:'5 b7 9 13' },
        { n:[[0,5,'3','r'],[2,5,'4',''],[3,4,'2',''],[4,2,'1','']], v:'b7 9 3' },
        { n:[[0,5,'3','r'],[2,5,'4',''],[3,4,'2',''],[4,2,'1',''],[5,2,'','']], b:[2,4,5], v:'b7 9 3 13' }
      ],
      40: [ // Dom7b5 (1-3-b5-b7)
        { n:[[0,2,'1','r'],[1,3,'2',''],[2,2,'',''],[3,3,'3','']], b:[2,0,2], v:'b5 b7 3' },
        { n:[[2,2,'1','r'],[3,3,'2',''],[4,3,'3',''],[5,4,'4','']], v:'b5 b7 3' },
        { n:[[0,4,'4',''],[2,2,'1','r'],[3,3,'2',''],[4,3,'3','']], v:'3 b5 b7' },
        { n:[[1,4,'2',''],[2,5,'4',''],[3,2,'1',''],[4,4,'3','r']], v:'b7 3 b5' },
        { n:[[1,5,'4','r'],[2,4,'3',''],[3,1,'1',''],[4,1,'','']], b:[1,3,4], v:'3 b5 b7' },
        { n:[[1,2,'1','r'],[2,3,'2',''],[3,2,'',''],[4,4,'4','']], b:[2,1,3], v:'b5 b7 3' },
        { n:[[1,4,'2',''],[2,5,'4',''],[3,2,'1','r'],[4,4,'3','']], v:'3 b7 b5' },
        { n:[[0,3,'2','r'],[2,3,'3',''],[3,4,'4',''],[4,2,'1','']], v:'b7 3 b5' }
      ],
      41: [ // Aug. 7th (1-3-#5-b7)
        { n:[[0,2,'1','r'],[2,2,'2',''],[3,3,'3',''],[4,3,'4','']], v:'b7 3 #5' },
        { n:[[2,2,'1','r'],[3,5,'4',''],[4,3,'2',''],[5,4,'3','']], v:'#5 b7 3' },
        { n:[[0,4,'3',''],[2,2,'1','r'],[3,5,'4',''],[4,3,'2','']], v:'3 #5 b7' },
        { n:[[0,4,'2',''],[2,2,'1','r'],[3,5,'3',''],[4,5,'4','r']], v:'3 #5' },
        { n:[[1,5,'4','r'],[2,4,'3',''],[3,3,'2',''],[4,1,'1','']], v:'3 #5 b7' },
        { n:[[1,2,'1','r'],[2,5,'4',''],[3,2,'',''],[4,4,'3','']], b:[2,1,3], v:'#5 b7 3' },
        { n:[[0,3,'2',''],[2,3,'3',''],[3,2,'1','r'],[4,2,'','']], b:[2,3,4], v:'b7 #5 3' },
        { n:[[0,4,'2','r'],[2,2,'1',''],[3,5,'3',''],[4,5,'4',''],[5,2,'','']], b:[2,2,5], v:'#5 3 #5 b7' }
      ],
      42: [ // Dom 7b9 (1-3-5-b7-b9)
        { n:[[0,2,'T','r'],[2,2,'1',''],[3,3,'3',''],[4,2,'2',''],[5,3,'4','']], v:'b7 3 5 b9' },
        { n:[[0,1,'1','r'],[2,4,'3',''],[3,2,'2',''],[4,4,'4',''],[5,1,'','r']], b:[1,0,5], v:'b9 3 b7' },
        { n:[[2,3,'2','r'],[3,2,'1',''],[4,4,'4',''],[5,2,'','']], b:[2,3,5], v:'3 b7 b9' },
        { n:[[1,5,'3',''],[2,3,'2',''],[3,1,'1',''],[4,5,'4','r'],[5,1,'','']], b:[1,3,5], v:'b7 b9 3 b9' },
        { n:[[0,3,'2',''],[2,2,'1',''],[3,3,'3',''],[4,2,'',''],[4,4,'','i']], b:[2,2,4], v:'3 b9 5 b7' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,2,'','']], b:[2,2,4], v:'3 b7 b9' },
        { n:[[1,2,'1',''],[2,3,'3',''],[3,3,'','r'],[4,3,'',''],[5,4,'4','']], b:[3,2,4], v:'b9 5 3 b7' },
        { n:[[0,4,'3','r'],[2,4,'4',''],[3,2,'2',''],[4,1,'1','']], v:'b7 b9 3' }
      ],
      43: [ // Dom7#9 (1-3-5-b7-#9)
        { n:[[0,2,'1','r'],[1,4,'3',''],[2,2,'',''],[3,3,'2',''],[4,5,'4',''],[5,5,'','']], b:[2,0,2], v:'5 b7 3 b7 #9' },
        { n:[[2,3,'1','r'],[3,2,'2',''],[4,4,'3',''],[5,4,'4','']], v:'3 b7 #9' },
        { n:[[2,4,'3',''],[3,5,'4',''],[4,3,'2','r'],[5,1,'1','']], v:'3 b7 #9' },
        { n:[[1,5,'3','r'],[2,4,'2',''],[3,5,'4',''],[4,1,'1',''],[5,1,'','']], b:[1,4,5], v:'3 b7 b7 #9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,4,'4','']], v:'3 b7 #9' },
        { n:[[1,4,'3',''],[2,5,'4',''],[3,2,'2','r'],[4,1,'1','']], v:'3 b7 #9' },
        { n:[[0,5,'2','r'],[2,5,'3',''],[3,5,'4',''],[4,2,'1','']], v:'b7 #9 3' },
        { n:[[0,3,'','i'],[1,2,'1',''],[2,3,'3',''],[3,3,'',''],[4,3,'','']], b:[3,2,4], v:'3 b7 #9 5' }
      ], 
      // --- BLOQUE 4 (FINAL): DOMINANTES ALTERADOS, AUMENTADO Y DISMINUIDO (PÁGS. 44–55) ---
      44: [ // Dom 7b5b9 (1-3-b5-b7-b9)
        { n:[[0,2,'T','r'],[2,2,'2',''],[3,3,'3',''],[4,1,'1',''],[5,3,'4','']], v:'b7 3 b5 b9' },
        { n:[[1,2,'1',''],[2,4,'3',''],[3,2,'2',''],[4,4,'4',''],[5,1,'','r']], d:true, v:'b5 b9 3 b7' },
        { n:[[0,3,'2',''],[2,1,'','i'],[2,2,'1',''],[3,2,'',''],[4,2,'',''],[4,4,'','i']], b:[2,2,4], v:'3 b9 b5 b7' },
        { n:[[1,3,'2',''],[2,4,'3',''],[3,1,'1',''],[4,3,'','i'],[4,4,'4','']], v:'b7 3 b5 b9' },
        { n:[[1,4,'2','r'],[2,3,'1',''],[3,4,'3',''],[4,3,'',''],[5,3,'','']], b:[3,2,5], v:'3 b7 b9 b5' },
        { n:[[1,1,'','i'],[2,2,'1',''],[3,4,'3',''],[4,3,'2',''],[5,4,'4','']], v:'b5 b9 3 b7' },
        { n:[[0,4,'','i'],[1,3,'2',''],[2,4,'4',''],[3,2,'1',''],[4,3,'3',''],[5,2,'','']], b:[2,3,5], v:'3 b7 b9 b5 b7' },
        { n:[[0,4,'3','r'],[2,4,'4',''],[3,2,'1',''],[4,3,'2','']], v:'b7 b9 b5' }
      ],
      45: [ // Dom7b5#9 (1-3-b5-b7-#9)
        { n:[[0,2,'1','r'],[1,3,'2',''],[2,2,'',''],[3,3,'3',''],[4,5,'4',''],[5,5,'','']], b:[2,0,2], v:'b5 b7 3 b7 #9' },
        { n:[[0,2,'','i'],[1,3,'2',''],[2,2,'1',''],[3,3,'3',''],[4,5,'4',''],[5,5,'','']], b:[5,4,5], v:'b5 b7 3 b7 #9' },
        { n:[[2,3,'3',''],[3,3,'4',''],[4,1,'1',''],[4,3,'','i'],[5,2,'2','']], v:'#9 b5 b7 3' },
        { n:[[1,5,'4','r'],[2,4,'3',''],[3,1,'1',''],[4,1,'',''],[5,1,'','']], b:[1,3,5], v:'3 b5 b7 #9' },
        { n:[[0,2,'1',''],[1,3,'','i'],[2,2,'2',''],[3,3,'3',''],[4,4,'4','']], v:'b5 3 b7 #9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,4,'4',''],[5,2,'','']], b:[2,2,5], v:'3 b7 #9 b5' },
        { n:[[1,4,'4',''],[2,2,'2',''],[3,1,'1',''],[3,3,'','i'],[4,3,'3','']], v:'#9 b5 b7 3' },
        { n:[[0,3,'2','r'],[1,2,'1',''],[2,3,'3',''],[3,3,'4',''],[4,2,'','']], b:[2,1,4], v:'3 b7 #9 b5' }
      ],
      46: [ // Dom7#5b9 (1-3-#5-b7-b9)
        { n:[[0,2,'T','r'],[2,2,'1',''],[3,3,'3',''],[4,3,'',''],[5,3,'','']], b:[3,3,5], v:'b7 3 #5 b9' },
        { n:[[1,4,'3',''],[2,3,'2','r'],[3,2,'1',''],[4,4,'4',''],[5,2,'','']], b:[2,3,5], v:'#5 3 b7 b9' },
        { n:[[1,5,'4',''],[2,2,'','i'],[2,3,'2',''],[3,1,'1',''],[4,1,'','']], b:[1,3,4], v:'b7 b9 3 #5' },
        { n:[[1,4,'3',''],[2,1,'','i'],[2,2,'1',''],[3,4,'4',''],[4,2,'',''],[5,3,'2','']], b:[2,2,4], v:'b7 b9 #5 b7 3' },
        { n:[[1,4,'','i'],[1,2,'1',''],[2,3,'3',''],[3,2,'2',''],[4,3,'4','']], v:'b7 3 #5 b9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,2,'',''],[5,4,'4','']], b:[2,2,4], v:'3 b7 b9 #5' },
        { n:[[2,3,'2',''],[3,2,'','i'],[3,3,'3',''],[4,2,'1',''],[5,3,'4','']], v:'#5 b9 3 b7' },
        { n:[[0,4,'3','r'],[1,3,'2',''],[2,2,'1',''],[3,2,'',''],[4,5,'4',''],[5,2,'','']], b:[2,2,5], v:'3 #5 b9 #5 b7' }
      ],
      47: [ // Dom7#5#9 (1-3-#5-b7-#9)
        { n:[[0,2,'1','r'],[2,2,'',''],[3,3,'2',''],[4,3,'3',''],[5,5,'4','']], b:[2,0,2], v:'b7 3 #5 #9' },
        { n:[[2,3,'2','r'],[3,2,'1',''],[4,2,'',''],[5,4,'4','']], b:[2,3,4], v:'3 #5 #9' },
        { n:[[2,3,'3',''],[3,3,'4',''],[4,1,'1',''],[4,3,'','i'],[5,2,'2','']], v:'#9 #5 b7 3' },
        { n:[[1,5,'4','r'],[2,4,'3',''],[3,3,'2',''],[4,1,'1',''],[5,1,'','']], b:[1,4,5], v:'3 #5 b7 #9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,4,'4',''],[5,4,'','']], b:[4,4,5], v:'3 b7 #9 #5' },
        { n:[[1,5,'4',''],[2,4,'3',''],[3,1,'1',''],[3,3,'','i'],[4,2,'2','']], v:'3 #5 b7 #9' },
        { n:[[0,4,'','i'],[1,3,'2',''],[2,2,'1',''],[3,4,'3',''],[4,5,'4',''],[5,2,'','']], b:[2,2,5], v:'3 #5 #9 #5 b7' },
        { n:[[0,3,'','i'],[1,2,'1',''],[2,3,'2',''],[3,3,'3',''],[4,4,'4','']], v:'3 b7 #9 #5' }
      ],
      48: [ // Dom9b5 (1-3-b5-b7-9)
        { n:[[0,3,'2','r'],[1,2,'1',''],[2,3,'3',''],[3,2,'',''],[4,2,'','']], b:[2,1,4], v:'3 b7 9 b5' },
        { n:[[0,4,'4',''],[2,2,'1','r'],[3,3,'2',''],[4,3,'3',''],[5,2,'','']], b:[2,2,5], v:'3 b5 b7 9' },
        { n:[[0,3,'2',''],[2,3,'3',''],[3,2,'1',''],[4,2,'',''],[4,4,'','i']], b:[2,3,4], v:'3 9 b5 b7' },
        { n:[[0,4,'3',''],[2,2,'1',''],[3,5,'4',''],[4,3,'2','r'],[5,2,'','']], b:[2,2,5], v:'b5 9 b7 3' },
        { n:[[1,3,'','i'],[2,2,'1',''],[3,3,'3',''],[4,3,'4',''],[5,2,'2','']], v:'3 b7 9 b5' },
        { n:[[1,3,'2',''],[2,2,'1',''],[3,3,'3','r'],[4,3,'',''],[5,4,'4','']], b:[3,3,4], v:'9 b5 3 b7' },
        { n:[[0,3,'','i'],[1,2,'2',''],[3,2,'3',''],[4,2,'4',''],[5,1,'1','']], v:'3 9 b5 b7' },
        { n:[[0,3,'','i'],[2,3,'2',''],[3,4,'3',''],[4,2,'1',''],[5,5,'4','']], v:'b7 3 b5 9' }
      ],
      49: [ // Dom9#5 (1-3-#5-b7-9)
        { n:[[0,2,'T','r'],[2,2,'1',''],[3,3,'2',''],[4,3,'3',''],[5,4,'4','']], v:'b7 3 #5 9' },
        { n:[[0,4,'3',''],[2,2,'1','r'],[3,5,'4',''],[4,3,'2',''],[5,2,'','']], b:[2,2,5], v:'3 #5 b7 9' },
        { n:[[1,3,'2',''],[2,2,'1',''],[3,3,'3',''],[4,3,'4','r'],[5,2,'','']], b:[2,2,5], v:'b7 9 #5 3' },
        { n:[[1,4,'','i'],[1,2,'1',''],[2,3,'2',''],[3,2,'',''],[4,4,'4','']], b:[2,1,3], v:'b7 3 #5 9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,3,'',''],[5,4,'4','']], b:[3,3,4], v:'3 b7 9 #5' },
        { n:[[2,3,'2',''],[3,4,'4',''],[4,2,'1',''],[5,3,'3',''],[5,5,'','i']], v:'#5 9 3 b7' },
        { n:[[1,2,'1',''],[2,3,'2',''],[3,2,'','r'],[4,2,'',''],[5,3,'3','']], b:[2,1,4], v:'9 #5 3 b7' },
        { n:[[0,3,'2','r'],[1,2,'1',''],[2,3,'3',''],[3,2,'',''],[4,4,'4','']], b:[2,1,3], v:'3 b7 9 #5' }
      ],
      50: [ // Dom13b5 (1-3-b5-b7-9-11-13)
        { n:[[0,2,'1','r'],[1,3,'2',''],[2,2,'',''],[3,3,'3',''],[4,4,'4','']], b:[2,0,2], v:'b5 b7 3 13' },
        { n:[[1,3,'2',''],[2,5,'4',''],[3,2,'1',''],[4,2,'',''],[4,4,'','i']], b:[2,3,4], v:'13 3 b5 b7' },
        { n:[[1,4,'3',''],[2,5,'4',''],[3,2,'2',''],[4,1,'1',''],[4,4,'','i']], v:'b7 3 b5 13' },
        { n:[[0,4,'2',''],[2,4,'3',''],[3,4,'4',''],[4,1,'1',''],[4,3,'','i']], v:'b5 3 13 b7' },
        { n:[[1,1,'1',''],[2,5,'4',''],[3,4,'3',''],[4,2,'2','r'],[5,1,'','']], b:[1,1,5], v:'13 b5 b7 3' },
        { n:[[1,2,'1','r'],[2,3,'2',''],[3,2,'',''],[4,4,'3',''],[5,4,'4','']], b:[2,1,3], v:'b5 b7 3 13' },
        { n:[[1,3,'2',''],[2,4,'4',''],[3,1,'1','r'],[4,3,'3',''],[5,1,'','']], b:[1,3,5], v:'3 b7 b5 13' },
        { n:[[0,4,'','i'],[2,4,'3',''],[3,5,'4',''],[4,3,'2',''],[5,1,'1','']], v:'b7 3 b5 13' }
      ],
      51: [ // Dom13#5 (1-3-#5-b7-9-11-13)
        { n:[[0,2,'1','r'],[1,5,'4',''],[2,2,'',''],[3,3,'2',''],[4,4,'3',''],[5,2,'','r']], b:[2,0,5], v:'#5 b7 3 13' },
        { n:[[1,5,'4',''],[2,3,'2','r'],[3,2,'1',''],[4,2,'','']], b:[2,3,4], v:'13 3 #5' },
        { n:[[1,2,'1',''],[2,1,'','i'],[2,5,'3',''],[3,5,'4',''],[4,2,'','']], b:[2,1,4], v:'#5 3 13 b7' },
        { n:[[1,2,'2',''],[2,4,'4',''],[3,3,'3',''],[4,1,'1',''],[4,3,'','i']], v:'13 3 #5 b7' },
        { n:[[1,2,'1',''],[2,3,'2',''],[3,3,'3',''],[4,2,'','r'],[5,5,'4','']], b:[2,1,4], v:'b7 3 13 #5' },
        { n:[[1,2,'1','r'],[2,5,'2',''],[3,2,'',''],[4,4,'3',''],[5,4,'4','']], b:[2,1,3], v:'#5 b7 3 13' },
        { n:[[0,4,'','i'],[2,4,'2',''],[3,5,'3',''],[4,5,'4',''],[5,1,'1','']], v:'b7 3 #5 13' },
        { n:[[0,3,'','i'],[2,2,'2',''],[3,4,'3',''],[4,4,'4',''],[5,1,'1','']], v:'13 3 #5 b7' }
      ],
      52: [ // Dom13b9 (1-3-5-b7-b9-11-13)
        { n:[[0,2,'T','r'],[2,2,'1',''],[3,3,'2',''],[4,4,'4',''],[5,3,'3','']], v:'b7 3 13 b9' },
        { n:[[1,3,'2',''],[2,1,'','i'],[2,2,'1',''],[3,3,'3',''],[4,2,'',''],[5,3,'4','']], b:[2,2,4], v:'13 b9 5 b7 3' },
        { n:[[1,2,'1',''],[2,4,'2',''],[3,5,'4',''],[4,3,'','i'],[4,4,'3','']], v:'13 3 b7 b9' },
        { n:[[1,2,'1',''],[2,3,'3',''],[3,3,'',''],[4,2,'','i'],[4,3,'','']], b:[3,2,4], v:'b7 3 13 b9' },
        { n:[[1,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,2,'',''],[5,5,'4','']], b:[2,2,4], v:'3 b7 b9 13' },
        { n:[[1,1,'','i'],[1,2,'2',''],[2,5,'4',''],[3,1,'1',''],[4,3,'3','']], v:'b9 13 b7 3' },
        { n:[[1,4,'3',''],[2,5,'4',''],[3,2,'','i'],[3,3,'2',''],[4,2,'1',''],[5,2,'','']], b:[2,4,5], v:'3 b7 b9 3 13' },
        { n:[[0,5,'3','r'],[2,5,'4',''],[3,3,'2',''],[4,2,'1',''],[5,2,'','']], b:[2,4,5], v:'b7 b9 3 13' }
      ],
      53: [ // Dom13#9 (1-3-5-b7-#9-11-13)
        { n:[[0,2,'2','r'],[1,1,'1',''],[2,2,'3',''],[3,2,'',''],[4,4,'4','']], b:[2,2,3], v:'3 b7 #9 13' },
        { n:[[0,1,'1',''],[1,3,'2',''],[2,4,'3',''],[3,4,'4',''],[4,3,'','i']], v:'#9 b7 3 13' },
        { n:[[0,2,'2',''],[2,3,'3',''],[3,4,'4',''],[4,1,'1',''],[4,3,'','i']], v:'3 #9 13 b7' },
        { n:[[1,5,'','i'],[2,4,'3',''],[3,4,'4',''],[4,1,'1',''],[5,1,'','']], b:[1,4,5], v:'3 13 b7 #9' },
        { n:[[1,4,'','i'],[1,2,'1',''],[2,3,'2',''],[3,3,'3',''],[4,5,'4','']], v:'b7 3 13 #9' },
        { n:[[1,3,'2','r'],[2,1,'1',''],[3,3,'3',''],[4,5,'4',''],[5,5,'','']], b:[5,4,5], v:'#9 b7 3 13' },
        { n:[[1,4,'3',''],[2,5,'4',''],[3,1,'1',''],[3,3,'','i'],[4,3,'2','']], v:'#9 13 b7 3' },
        { n:[[0,5,'','i'],[2,5,'3',''],[3,5,'4',''],[4,2,'1',''],[5,2,'','']], b:[2,4,5], v:'b7 #9 3 13' }
      ],
      54: [ // Aug. Triad (1-3-#5)
        { n:[[0,2,'1','r'],[2,4,'4','r'],[3,3,'2',''],[4,3,'3',''],[5,2,'','r']], b:[2,0,5], v:'3 #5' },
        { n:[[2,4,'4','r'],[3,3,'2',''],[4,3,'3',''],[5,2,'1','r']], v:'3 #5' },
        { n:[[2,1,'1','r'],[3,4,'3',''],[4,4,'4','r'],[5,3,'2','']], v:'#5 3' },
        { n:[[0,4,'2',''],[2,2,'1','r'],[3,5,'3',''],[4,5,'4','r']], v:'3 #5' },
        { n:[[1,4,'3','r'],[2,3,'2',''],[3,2,'1',''],[4,2,'','r']], b:[2,3,4], v:'3 #5' },
        { n:[[1,2,'1','r'],[2,5,'4',''],[3,4,'2','r'],[4,4,'3','']], v:'#5 3' },
        { n:[[1,4,'3',''],[2,3,'2',''],[3,2,'1','r'],[4,2,'','']], b:[2,3,4], v:'3 #5 3' },
        { n:[[0,5,'4','r'],[1,4,'3',''],[2,3,'2',''],[3,2,'1','r'],[4,2,'','']], b:[2,3,4], v:'3 #5 3' }
      ],
      55: [ // Dim. 7th (1-b3-b5-bb7)
        { n:[[0,1,'1','r'],[1,2,'2',''],[2,3,'3','r'],[3,1,'',''],[4,3,'4',''],[5,1,'','r']], b:[1,0,5], v:'b5 b3 bb7' },
        { n:[[2,2,'1','r'],[3,3,'3',''],[4,2,'2',''],[5,3,'4','']], v:'b5 bb7 b3' },
        { n:[[1,3,'2',''],[2,4,'3',''],[3,2,'1',''],[4,4,'4','r']], v:'bb7 b3 b5' },
        { n:[[2,2,'1',''],[3,3,'3',''],[4,2,'2','r'],[5,3,'4','']], v:'b3 bb7 b5' },
        { n:[[1,3,'2','r'],[2,4,'3',''],[3,2,'1',''],[4,4,'4','']], v:'b5 bb7 b3' },
        { n:[[0,3,'2',''],[2,2,'1',''],[3,3,'3','r'],[4,2,'','']], b:[2,2,4], v:'bb7 b5 b3' },
        { n:[[1,3,'2',''],[2,4,'3',''],[3,2,'1','r'],[4,4,'4','']], v:'b3 bb7 b5' },
        { n:[[0,3,'2','r'],[2,2,'1',''],[3,3,'3',''],[4,2,'','']], b:[2,2,4], v:'bb7 b3 b5' }
      ]
    };

    function buildExactOrbitBoxes(orbit, rootPc) {
      if (currentInstrument === 'bass' || STRING_OPEN_MIDI.length !== 6) return null;
      const exactList = CHORD_ORBITS_EXACT[orbit.page];
      if (!exactList || !exactList.length) return null;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const tones = buildTransposedTones(orbit.tones, rootPc, keyObj.preferFlats);
      const bySemi = new Map(tones.map(t => [t.semi, t]));

      return exactList.map(tpl => {
        const refEntry = tpl.n.find(x => x[3] === 'r' || x[3] === 'i') || tpl.n[0];
        const [refS, refR] = refEntry;
        let refFretStd = ((rootPc - (STD_OPEN_MIDI[refS] % 12)) + 12) % 12;
        let startFret = refFretStd - (refR - 1);
        while (startFret < 1) startFret += 12;
        while (startFret > 12) startFret -= 12;

        const usedStrings = new Set();
        const notes = tpl.n.map(([s, r, finger, kind]) => {
          usedStrings.add(s);
          const fStd = startFret + (r - 1);
          const fret = fStd + (STD_OPEN_MIDI[s] - STRING_OPEN_MIDI[s]);
          const midi = STD_OPEN_MIDI[s] + fStd;
          const pc = ((midi % 12) + 12) % 12;
          const semi = ((pc - rootPc) % 12 + 12) % 12;
          const info = bySemi.get(semi);
          const isImplied = kind === 'i';
          const isRoot = kind === 'r' || isImplied || semi === 0;
          return {
            string: s,
            row: r,
            fret,
            midi,
            pc,
            deg: isRoot ? '1' : (info ? info.deg : SEMI_DEG_DEFAULT[semi]),
            note: info ? info.note : pcToNote(pc, keyObj.preferFlats),
            isRoot,
            isImplied,
            finger: finger || ''
          };
        });

        const mutedStrings = [0, 1, 2, 3, 4, 5].filter(s => !usedStrings.has(s));
        const barre = tpl.b ? { row: tpl.b[0], minS: tpl.b[1], maxS: tpl.b[2] } : null;

        return {
          notes,
          mutedStrings,
          startFret,
          endFret: startFret + 4,
          barre,
          diagBarre: !!tpl.d,
          voicingLabel: tpl.v || notes.filter(n => !n.isRoot).map(n => n.deg).join(' ')
        };
      });
    }

    function buildChordOrbitVoicings(orbit, rootPc) {
      const exact = buildExactOrbitBoxes(orbit, rootPc);
      if (exact) return exact;

      // Respaldo algorítmico temporal para las páginas aún pendientes de transcripción
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const tones = buildTransposedTones(orbit.tones, rootPc, keyObj.preferFlats);
      const byPc = new Map(tones.map(t => [t.pc, t]));
      const essPcs = orbit.ess.map(s => (rootPc + s) % 12);
      const rootNote = pcToNote(rootPc, keyObj.preferFlats);

      const candidates = [];
      const seen = new Set();

      const addCandidate = (notes, hasRealRoot, missCount = 0) => {
        const sorted = [...notes].sort((a, b) => a.string - b.string);
        const sig = sorted.map(n => `${n.string}:${n.fret}`).join(',');
        if (seen.has(sig)) return;

        const nz = sorted.map(n => n.fret).filter(f => f > 0);
        if (!nz.length) return;
        const minF = Math.min(...nz), maxF = Math.max(...nz);
        if (maxF - minF > 4) return;
        if (nz.length > 4 && nz.filter(f => f > minF).length > 3) return;

        seen.add(sig);
        const startFret = Math.max(1, minF);
        const endFret = startFret + 4;
        const usedStr = new Set(sorted.map(n => n.string));

        let displayNotes = sorted.map(n => ({ ...n, row: n.fret - startFret + 1, isImplied: false }));
        const nStr = STRING_OPEN_MIDI.length;
        if (!hasRealRoot) {
          let imp = null;
          for (const s of [0, 1, 2].filter(idx => idx < nStr)) {
            if (usedStr.has(s)) continue;
            for (let f = startFret; f <= endFret; f++) {
              if (((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12 === rootPc) {
                imp = { string: s, row: f - startFret + 1, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc: rootPc, deg: '1', note: rootNote, isRoot: true, isImplied: true, finger: '' };
                break;
              }
            }
            if (imp) break;
          }
          if (imp) displayNotes.push(imp);
        }

        const { barre, diagBarre } = assignOrbitBoxFingering(displayNotes, startFret);
        const mutedStrings = allStringIndices().filter(s => !usedStr.has(s) && !displayNotes.some(n => n.string === s));
        const nonRootLabels = sorted.filter(n => !n.isRoot).map(n => n.deg);
        const voicingLabel = nonRootLabels.length ? nonRootLabels.join(' ') : sorted.map(n => n.deg).join(' ');

        const rootBass = sorted[0].isRoot ? 1 : 0;
        const score = (hasRealRoot ? (orbit.tones.length <= 4 ? 22 : 8) : 0) + (rootBass ? 14 : 0) + sorted.length * 4 - (maxF - minF) * 4 - missCount * 35;

        candidates.push({
          notes: displayNotes, mutedStrings, startFret, endFret, barre, diagBarre, voicingLabel,
          hasRealRoot, rootBass, bass6Root: sorted[0].string === 0 && sorted[0].isRoot, score
        });
      };

      const nStrOrbit = STRING_OPEN_MIDI.length;
      const templates = [
        [0,1,2,3,4,5], [0,1,2,3,4], [0,2,3,4,5], [0,2,3,4],
        [0,1,2,3],     [0,1,3,4],   [0,2,3,5],   [0,1,2], [0,2,3],
        [1,2,3,4,5],   [1,2,3,4],   [1,3,4,5],   [1,2,4,5], [1,2,3],
        [2,3,4,5],     [2,3,4]
      ].filter(tpl => tpl.every(s => s < nStrOrbit));

      const runSearch = (maxSpan, maxMiss) => {
        for (let ws = 1; ws <= 14; ws++) {
          const we = ws + maxSpan;
          templates.forEach(tpl => {
            if (tpl.length < Math.min(3, essPcs.length - maxMiss)) return;
            const choicesPerStr = tpl.map(s => {
              const list = [];
              for (let f = ws; f <= we; f++) {
                const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
                if (byPc.has(pc)) {
                  const info = byPc.get(pc);
                  list.push({ string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
                }
              }
              return list;
            });
            if (choicesPerStr.some(c => !c.length)) return;

            let bestW = null, bestWScore = -999, bestMiss = 0;
            const dfs = (idx, acc, usedPcs) => {
              if (idx === choicesPerStr.length) {
                const miss = essPcs.filter(p => !usedPcs.has(p)).length;
                if (miss > maxMiss) return;
                const nz = acc.map(n => n.fret);
                const mn = Math.min(...nz), mx = Math.max(...nz);
                if (mx - mn > maxSpan) return;
                if (nz.length > 4 && nz.filter(f => f > mn).length > 3) return;
                const sc = usedPcs.size * 12 + (usedPcs.has(rootPc) ? 10 : 0) + (acc[0].isRoot ? 8 : 0) - (mx - mn) * 4 - miss * 35;
                if (sc > bestWScore) { bestWScore = sc; bestW = [...acc]; bestMiss = miss; }
                return;
              }
              const opts = [...choicesPerStr[idx]].sort((a, b) => (usedPcs.has(a.pc) ? 1 : 0) - (usedPcs.has(b.pc) ? 1 : 0));
              for (let k = 0; k < Math.min(2, opts.length); k++) {
                acc.push(opts[k]);
                const ns = new Set(usedPcs);
                ns.add(opts[k].pc);
                dfs(idx + 1, acc, ns);
                acc.pop();
              }
            };
            dfs(0, [], new Set());
            if (bestW) addCandidate(bestW, bestW.some(n => n.isRoot), bestMiss);
          });
        }
      };

      runSearch(3, 0);
      if (candidates.length < 12) runSearch(4, 0);
      if (candidates.length < 8) runSearch(4, 1);

      let r6 = ((rootPc - (STRING_OPEN_MIDI[0] % 12)) + 12) % 12;
      if (r6 === 0) r6 = 12;
      const wrap12 = f => ((f - 1) % 12 + 12) % 12 + 1;
      const clockOffsets = [0, 2, 3, 5, 6, 8, 9, 11];
      const orbit8 = [];
      const usedIdx = new Set();

      clockOffsets.forEach((off, posIdx) => {
        const tf = wrap12(r6 + off);
        let bestI = -1, bestDist = 999;
        candidates.forEach((c, idx) => {
          if (usedIdx.has(idx)) return;
          const cw = wrap12(c.startFret);
          const rawD = Math.abs(cw - tf);
          const circD = Math.min(rawD, 12 - rawD);
          const bonus = (posIdx === 0 && c.bass6Root ? 1.4 : 0) + (c.score / 80);
          const cost = circD - bonus;
          if (cost < bestDist) { bestDist = cost; bestI = idx; }
        });
        if (bestI >= 0) { usedIdx.add(bestI); orbit8.push(candidates[bestI]); }
      });

      while (orbit8.length < 8 && candidates.length) {
        const nextI = candidates.findIndex((_, i) => !usedIdx.has(i));
        if (nextI < 0) break;
        usedIdx.add(nextI);
        orbit8.push(candidates[nextI]);
      }
      return orbit8;
  
    }

    function renderOrbitLegendSVG() {
      const th = getSvgTheme();
      const items = [
        { sym: 'root', lbl: 'Tónica / Raíz (Grado · Nota)' },
        { sym: 'imp',  lbl: 'Raíz Implícita (no se pulsa)' },
        { sym: 'tone', lbl: 'Nota del Acorde (3ª/5ª/7ª resaltables)' },
        { sym: 'x',    lbl: 'Cuerda Muteada' },
        { sym: 'T',    lbl: 'Pulgar (Thumb)' },
        { sym: 'diag', lbl: 'Cejilla Diagonal' }
      ];

      return `<div class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs mt-2">
        ${items.map(it => {
          let icon = '';
          if (it.sym === 'T') icon = `<span class="inline-block w-4 text-center font-extrabold" style="color:${th.accent};">T</span>`;
          else if (it.sym === 'x') icon = `<span class="inline-block w-4 text-center font-extrabold" style="color:${th.mutedX};">X</span>`;
          else if (it.sym === 'diag') icon = `<span class="inline-block w-4 text-center font-extrabold" style="color:${th.accent};">Δ</span>`;
          else if (it.sym === 'root') icon = `<svg width="16" height="16" viewBox="0 0 18 18" class="inline-block align-middle"><circle cx="9" cy="9" r="6.5" fill="${th.rootFill}" stroke="${th.rootStroke}" stroke-width="1.5"/></svg>`;
          else if (it.sym === 'tone') icon = `<svg width="16" height="16" viewBox="0 0 18 18" class="inline-block align-middle"><circle cx="9" cy="9" r="6.5" fill="${th.pillBg}" stroke="${th.pillStroke}" stroke-width="1.5"/></svg>`;
          else icon = `<svg width="16" height="16" viewBox="0 0 18 18" class="inline-block align-middle"><defs><pattern id="legImp" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="${th.pillBg}"/><line x1="0" y1="0" x2="0" y2="4" stroke="${th.accent}" stroke-width="2"/></pattern></defs><circle cx="9" cy="9" r="6.5" fill="url(#legImp)" stroke="${th.accent}" stroke-width="1.5" stroke-dasharray="2.5 1.5"/></svg>`;
          return `<div class="flex items-center gap-1.5">${icon}<span>= ${it.lbl}</span></div>`;
        }).join('')}
      </div>`;
    }

    function renderOrbitFretboardRefSVG(keyObj) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const NATURALS = new Set([0, 2, 4, 5, 7, 9, 11]); // C D E F G A B

      const nStr = STRING_OPEN_MIDI.length;
      const totalFrets = 14;
      const marginLeft = 68;
      const marginRight = 18;
      const marginTop = 18;
      const marginBottom = 30;
      const stringGap = nStr <= 4 ? 28 : 24;
      const neckH = (nStr - 1) * stringGap;

      const fretX = [marginLeft];
      let curX = marginLeft;
      for (let f = 1; f <= totalFrets; f++) {
        curX += Math.max(46, 62 - f * 0.65);
        fretX.push(curX);
      }
      const width = curX + marginRight;
      const height = marginTop + neckH + marginBottom;
      const getFX = f => (f === 0 ? marginLeft - 20 : (fretX[f - 1] + fretX[f]) / 2);
      const getSY = row => marginTop + row * stringGap;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" style="max-width:920px;width:100%;height:auto;margin:0 auto;display:block;">`;
      svg += `<text x="10" y="13" font-family="${serifFont}" font-size="11.5" font-weight="700" fill="${th.muted}">Cuerdas</text>`;
      svg += `<rect x="${marginLeft}" y="${marginTop}" width="${curX - marginLeft}" height="${neckH}" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="1.3"/>`;

      for (let f = 1; f <= totalFrets; f++) {
        svg += `<line x1="${fretX[f]}" y1="${marginTop}" x2="${fretX[f]}" y2="${marginTop + neckH}" stroke="${th.fretLine}" stroke-width="1.3"/>`;
        svg += `<text x="${getFX(f)}" y="${marginTop + neckH + 17}" text-anchor="middle" font-family="${uiFont}" font-size="12.5" font-weight="800" fill="${th.ink}">${f}</text>`;
      }
      svg += `<text x="20" y="${marginTop + neckH + 17}" font-family="${serifFont}" font-size="12" font-weight="800" fill="${th.ink}">Trastes -</text>`;
      svg += `<line x1="${marginLeft}" y1="${marginTop}" x2="${marginLeft}" y2="${marginTop + neckH}" stroke="${th.nut}" stroke-width="3.5"/>`;

      for (let row = 0; row < nStr; row++) {
        const sIdx = (nStr - 1) - row;
        const y = getSY(row);
        svg += `<line x1="${marginLeft}" y1="${y}" x2="${curX}" y2="${y}" stroke="${th.stringLine}" stroke-width="${(1.15 + row * 0.18).toFixed(2)}"/>`;
        svg += `<text x="24" y="${y + 4}" text-anchor="middle" font-family="${uiFont}" font-size="12" font-weight="800" fill="${th.ink}">${row + 1}</text>`;

        for (let f = 0; f <= totalFrets; f++) {
          const pc = ((STRING_OPEN_MIDI[sIdx] + f) % 12 + 12) % 12;
          const isTargetRoot = pc === keyObj.pc;
          if (!NATURALS.has(pc) && !isTargetRoot) continue;

          const cx = getFX(f);
          const lbl = pcToNote(pc, keyObj.preferFlats);
          const fill = isTargetRoot ? th.rootFill : th.pillBg;
          const stroke = isTargetRoot ? th.rootStroke : th.pillStroke;
          const txtFill = isTargetRoot ? '#ffffff' : th.pillText;

          svg += `<circle cx="${cx}" cy="${y}" r="9.8" fill="${fill}" stroke="${stroke}" stroke-width="${isTargetRoot ? 1.9 : 1.45}"/>`;
          svg += `<text x="${cx}" y="${y + 0.5}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${lbl.length > 1 ? 9.2 : 10.6}" font-weight="900" fill="${txtFill}">${lbl}</text>`;
        }
      }

      svg += `</svg>`;
      return svg;
    }

    function renderChordOrbitSVG(orb, boxes, keyObj) {
      const th = getSvgTheme();
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const uiFont = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
      const fullSym = `${keyObj.sym}${orb.sym}`;
      const hatchId = `impHatch-${orb.page}`;
      const arrowId = `orbArrow-${orb.page}`;

      const size = 1320;
      const cx0 = size / 2;
      const cy0 = size / 2;
      const rOuter = 640;
      const rArc = 588;

      // Posiciones inspiradas en el diagrama original de Don Latarski (4 filas limpias alrededor del centro)
      const boxCoords = [
        [660, 188],  // 12:00
        [960, 275],  // 1:30
        [1088, 660], // 3:00
        [960, 1045], // 4:30
        [660, 1132], // 6:00
        [360, 1045], // 7:30
        [232, 660],  // 9:00
        [360, 275]   // 10:30
      ];

      let svg = `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" style="max-width:1080px;width:100%;height:auto;margin:0 auto;display:block;">`;
      svg += `<defs>
        <marker id="${arrowId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${th.muted}"/>
        </marker>
        <pattern id="${hatchId}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="${th.pillBg}"/>
          <line x1="0" y1="0" x2="0" y2="5" stroke="${th.accent}" stroke-width="2.2"/>
        </pattern>
      </defs>`;

      // Anillo exterior sutil y acorde al tema del cuaderno
      svg += `<circle cx="${cx0}" cy="${cy0}" r="${rOuter}" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="2"/>`;

      // SOLO 4 flechas bidireccionales en las diagonales (fiel al libro)
      const fourArcs = [[-36, -20], [20, 36], [144, 160], [-160, -144]];
      fourArcs.forEach(([deg1, deg2]) => {
        const a1 = deg1 * Math.PI / 180;
        const a2 = deg2 * Math.PI / 180;
        const x1 = cx0 + rArc * Math.cos(a1);
        const y1 = cy0 + rArc * Math.sin(a1);
        const x2 = cx0 + rArc * Math.cos(a2);
        const y2 = cy0 + rArc * Math.sin(a2);
        svg += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rArc} ${rArc} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${th.muted}" stroke-width="2.4" marker-start="url(#${arrowId})" marker-end="url(#${arrowId})"/>`;
      });

      // Centro de la órbita (estilo editorial del cuaderno)
      svg += `<rect x="${cx0 - 138}" y="${cy0 - 38}" width="276" height="76" rx="14" fill="${th.pillBg}" stroke="${th.accent}" stroke-width="2"/>`;
      svg += `<text x="${cx0}" y="${cy0 - 6}" text-anchor="middle" font-family="${serifFont}" font-size="27" font-weight="800" fill="${th.inkStrong}">${orb.name}</text>`;
      svg += `<text x="${cx0}" y="${cy0 + 21}" text-anchor="middle" font-family="${serifFont}" font-size="16" font-weight="700" fill="${th.accent}">${keyObj.name} · ${fullSym}</text>`;

      const nStrBox = STRING_OPEN_MIDI.length;
      boxes.slice(0, 8).forEach((b, idx) => {
        const [bx, by] = boxCoords[idx];
        const fretCount = 5;
        const stringGap = nStrBox <= 4 ? 36 : (nStrBox === 5 ? 32 : 28);
        const fretHeight = 36;
        const neckW = (nStrBox - 1) * stringGap;
        const neckH = fretCount * fretHeight;
        const xLeft = bx - neckW / 2 + 10;
        const yTop = by - neckH / 2 + 6;
        const mutedSet = new Set(b.mutedStrings);

        // Nombres de cuerdas + X roja en cuerdas muteadas (igual a Parte I–III)
        for (let s = 0; s < nStrBox; s++) {
          const sx = xLeft + s * stringGap;
          const sLbl = fmtStrName(STRING_NAMES[s]);
          svg += `<text x="${sx}" y="${yTop - 22}" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 10.5 : 12.5}" font-weight="900" fill="${th.inkStrong}">${sLbl}</text>`;
          if (mutedSet.has(s)) {
            svg += `<text x="${sx}" y="${yTop - 7}" text-anchor="middle" font-family="${serifFont}" font-size="13.5" font-weight="900" fill="${th.mutedX}">X</text>`;
          }
        }

        // Barra superior (cejuela / inicio de posición) igual a Fórmula 1–5
        svg += `<line x1="${xLeft - 1}" y1="${yTop}" x2="${xLeft + neckW + 1}" y2="${yTop}" stroke="${th.nut}" stroke-width="${b.startFret <= 1 ? 4.2 : 2.8}" stroke-linecap="square"/>`;

        // Trastes horizontales + numeración real a la izquierda
        for (let i = 0; i <= fretCount; i++) {
          const fy = yTop + i * fretHeight;
          if (i > 0) {
            svg += `<line x1="${xLeft}" y1="${fy}" x2="${xLeft + neckW}" y2="${fy}" stroke="${th.fretLine}" stroke-width="1.25"/>`;
          }
          if (i < fretCount) {
            const fNum = b.startFret + i;
            svg += `<text x="${xLeft - 20}" y="${fy + fretHeight / 2}" text-anchor="middle" dominant-baseline="central" font-family="${serifFont}" font-size="13" font-weight="800" fill="${th.ink}">${fNum}</text>`;
          }
        }

        // Cuerdas verticales (grosor progresivo igual al resto del cuaderno)
        for (let s = 0; s < nStrBox; s++) {
          const sx = xLeft + s * stringGap;
          const sw = currentInstrument === 'bass' ? (2.3 - s * 0.24) : (1.75 - s * 0.16);
          svg += `<line x1="${sx}" y1="${yTop}" x2="${sx}" y2="${yTop + neckH}" stroke="${th.stringLine}" stroke-width="${Math.max(0.85, sw).toFixed(2)}"/>`;
        }

        // Franja de cejilla (mismo estilo translúcido que Parte III)
        if (b.barre) {
          const rx1 = xLeft + b.barre.minS * stringGap - 11;
          const rx2 = xLeft + b.barre.maxS * stringGap + 11;
          const rcy = yTop + (b.barre.row - 0.5) * fretHeight;
          svg += `<rect x="${rx1}" y="${rcy - 10.5}" width="${rx2 - rx1}" height="21" rx="10.5" fill="${th.accent}" fill-opacity="${oledMode ? '0.26' : '0.18'}" stroke="${th.accent}" stroke-width="1.5"/>`;
        }

        // Indicador Δ de cejilla diagonal si aplica
        if (b.diagBarre) {
          svg += `<text x="${xLeft - 20}" y="${yTop - 7}" text-anchor="middle" font-family="${uiFont}" font-size="12.5" font-weight="800" fill="${th.accent}">Δ</text>`;
        }

        // Círculos de notas idénticos al resto del cuaderno (Grado arriba + Nota abajo + clicables para audio)
        b.notes.forEach(n => {
          const row = n.row || (n.fret - b.startFret + 1);
          if (row < 1 || row > 5) return;
          const nx = xLeft + n.string * stringGap;
          const ny = yTop + (row - 0.5) * fretHeight;
          const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + (n.fret ?? (b.startFret + row - 1)));

          if (n.isImplied) {
            svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">`;
            svg += `<circle cx="${nx}" cy="${ny}" r="12.2" fill="url(#${hatchId})" stroke="${th.accent}" stroke-width="1.8" stroke-dasharray="3 2"/>`;
            svg += `<text x="${nx}" y="${(ny - 3.6).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="7.4" font-weight="800" fill="${th.inkStrong}">1</text>`;
            svg += `<text x="${nx}" y="${(ny + 4.0).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="7.2" font-weight="700" fill="${th.inkStrong}">${n.note}</text>`;
            svg += `</g>`;
          } else {
            const colors = getNotePillColors(n.deg, n.isRoot);
            svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(nx, ny, 12.2, n.deg, n.note, colors, 1.7)}</g>`;
          }

          // Dedo sugerido (1, 2, 3, 4, T) discreto en esquina superior izquierda del círculo
          if (n.finger && orbitShowFrets) {
            svg += `<text x="${nx - 12.5}" y="${ny - 7.5}" text-anchor="end" font-family="${uiFont}" font-size="9.5" font-weight="800" fill="${th.accent}">${n.finger}</text>`;
          }
        });

        // Voicing debajo de la caja
        svg += `<text x="${xLeft + neckW / 2}" y="${yTop + neckH + 19}" text-anchor="middle" font-family="${uiFont}" font-size="12" font-weight="700" fill="${th.muted}">${b.voicingLabel}</text>`;
      });

      svg += `</svg>`;
      return svg;
    }

    function hydratePart9Stage(node) {
      if (!node || node.dataset.hydrated === '1') return;
      const kind = node.dataset.p9Kind;
      const keyPc = parseInt(node.dataset.p9KeyPc, 10) || 0;
      const keyObj = LATARSKI_KEYS.find(k => k.pc === keyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';

      if (kind === 'emb-harmonize') {
        const secId = node.dataset.p9SecId;
        const sec = EMBELLISH_SECTIONS.find(s => s.id === secId);
        if (!sec) return;
        node.innerHTML = sec.sets.map(setObj => {
          const shapes = buildEmbellishmentShapesForSection(sec, setObj, keyObj.pc);
          const seqMidis = shapes.map(sh => {
            if (isPiano || isHarmonica) {
              return sh.notes.map((n, idx) => 60 + (n.midi % 12) + (idx >= 3 ? 12 : 0));
            }
            return sh.notes.map(n => typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret));
          });
          if (isHarmonica) {
            return `
              <div class="mb-6 last:mb-0 avoid-break">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1 mb-3">
                  <h4 class="text-base font-extrabold text-amber-800">${setObj.label} (Armónica ${getHarmonicaKeyOption(currentHarmonicaKeyPc).sym})</h4>
                  ${buildAudioBtnHTML({ midis: seqMidis, mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2">
                  ${shapes.map((sh, sIdx) => {
                    const hTones = sh.notes.map(n => ({ pc: n.pc, deg: n.deg, note: n.note, semi: ((n.pc - keyObj.pc) % 12 + 12) % 12 }));
                    return `
                      <div class="diagram-box">
                        <div class="text-xs font-bold text-slate-900 mb-0.5">${sh.label}</div>
                        <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${sh.notes.map(n => `${n.deg}·${n.note}`).join(' · ')}</div>
                        <div class="piano-wrap">${renderHarmonicaDiagramSVG({ harmonicaKeyPc: currentHarmonicaKeyPc, tones: hTones, rootPc: sh.notes[0]?.pc ?? keyObj.pc, dark: oledMode, compact: true, highlightIntervals })}</div>
                        <div class="no-print mt-1">${buildAudioBtnHTML({ midis: seqMidis[sIdx], mode: 'chord', label: 'Oír', compact: true })}</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }
          if (isPiano) {
            return `
              <div class="mb-6 last:mb-0 avoid-break">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1 mb-3">
                  <h4 class="text-base font-extrabold text-amber-800">${setObj.label} (Piano)</h4>
                  ${buildAudioBtnHTML({ midis: seqMidis, mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2">
                  ${shapes.map((sh, sIdx) => {
                    const pNotes = sh.notes.map((n, idx) => ({ midi: 48 + (n.midi % 12) + idx * 7, pc: n.pc, deg: n.deg, note: n.note, isRoot: n.isRoot }));
                    return `
                      <div class="diagram-box">
                        <div class="text-xs font-bold text-slate-900 mb-0.5">${sh.label}</div>
                        <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${sh.notes.map(n => `${n.deg}·${n.note}`).join(' · ')}</div>
                        <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: pNotes })}</div>
                        <div class="no-print mt-1">${buildAudioBtnHTML({ midis: seqMidis[sIdx], mode: 'chord', label: 'Oír', compact: true })}</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }
          return `
            <div class="mb-8 last:mb-0">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1 mb-3">
                <h4 class="text-base font-extrabold text-amber-800">${setObj.label}</h4>
                ${buildAudioBtnHTML({ midis: seqMidis, mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
              </div>
              <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-4 avoid-break">
                ${renderEmbellishMapSVG({ rootPc: keyObj.pc, chordShapes: shapes })}
              </div>
              <div class="chords-grid-4">
                ${shapes.map((sh, sIdx) => `
                  <div class="diagram-box">
                    <div class="text-sm font-extrabold text-slate-900">${sh.label} <span class="text-xs font-normal text-slate-500">(Tr. ${sh.minF})</span></div>
                    <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${sh.notes.map(n => `${n.deg}·${n.note}`).join(' · ')}</div>
                    ${renderChordBoxSVG({ notesList: sh.notes, startFret: sh.startFret, endFret: sh.endFret, mutedStrings: sh.mutedStrings })}
                    <div class="no-print mt-1">${buildAudioBtnHTML({ midis: seqMidis[sIdx], mode: 'chord', label: 'Oír', compact: true })}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');
     } else if (kind === 'orbit') {
        const page = parseInt(node.dataset.p9OrbitPage, 10);
        const orb = CHORD_ORBITS_40.find(o => o.page === page);
        if (!orb) return;
        const fullSym = `${keyObj.sym}${orb.sym}`;
        const tones = buildTransposedTones(orb.tones, keyObj.pc, keyObj.preferFlats);
        const orbitStrip = buildFormulaTheoryStripHTML(tones, {
          isScale: false,
          keyName: keyObj.sym,
          label: fullSym,
          extraRightHtml: `${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'chord'), mode: 'chord', label: 'Acorde', compact: true })} ${buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'arpeggio'), mode: 'scale', label: 'Arpegio', compact: true })}`
        });

        if (isHarmonica) {
          node.innerHTML = `${orbitStrip}
            <div class="diagram-box">
              <div class="text-xs font-bold uppercase text-amber-800 mb-1">Órbita ${fullSym} en Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label})</div>
              <div class="piano-wrap">${renderHarmonicaDiagramSVG({ harmonicaKeyPc: currentHarmonicaKeyPc, tones, rootPc: keyObj.pc, dark: oledMode, highlightIntervals })}</div>
              <div class="text-xs text-slate-600 mt-2">${orb.comment}</div>
            </div>`;
        } else if (isPiano) {
          const invLabels = ['Pos. Fundamental', '1.ª Inversión', '2.ª Inversión', 'Drop-2 / Abierto'];
          const styles = ['closed', 'closed', 'closed', 'spread'];
          node.innerHTML = `${orbitStrip}<div class="chords-grid-2">${Array.from({ length: 4 }, (_, i) => {
            const pNotes = buildPianoInversionNotes(tones, keyObj.pc, i >= 3 ? 0 : i, 48, styles[i]);
            return `
              <div class="diagram-box">
                <div class="text-xs font-bold uppercase text-amber-800 mb-1">${invLabels[i]} (${fullSym})</div>
                <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: pNotes })}</div>
                <div class="no-print mt-1">${buildAudioBtnHTML({ midis: pNotes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div>
              </div>
            `;
          }).join('')}</div>`;
        } else {
          const boxes = buildChordOrbitVoicings(orb, keyObj.pc);
          node.innerHTML = `
            ${orbitStrip}
            <div class="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4 items-start">
              <div class="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs">
                <div><strong>Fórmula del Acorde:</strong> <span class="font-mono-tab font-bold text-amber-800">${orb.formula}</span></div>
                <div class="mt-0.5"><strong>Grados más Importantes:</strong> <span class="font-mono-tab font-bold text-slate-900">${orb.imp}</span></div>
                ${renderOrbitLegendSVG()}
              </div>
              <div class="md:col-span-7 bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900">
                <div class="font-extrabold uppercase tracking-wider mb-1">Comentarios (Don Latarski)</div>
                <p>${orb.comment}</p>
              </div>
            </div>
            <div class="w-full overflow-x-auto mb-4 avoid-break">
              ${renderChordOrbitSVG(orb, boxes, keyObj)}
            </div>
            <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-3 avoid-break">
              ${renderOrbitFretboardRefSVG(keyObj)}
              <div class="text-center text-xs font-bold text-slate-700 mt-1.5">
                Para notas con sostenido (#), sube &raquo;&raquo; por el mástil. Para bemoles (b), baja &laquo;&laquo;.
                <span class="font-mono-tab text-amber-800 ml-2">(${fullSym} en ${keyObj.name}: ${tones.map(t => `${t.deg}·${t.note}`).join(' · ')})</span>
              </div>
            </div>
          `;
        }
      }

      node.dataset.hydrated = '1';
    }

    function setupPart9Observer() {
      if (part9Observer) {
        part9Observer.disconnect();
        part9Observer = null;
      }
      const nodes = Array.from(document.querySelectorAll('#embellishOrbitsRoot .p9-stage'));
      if (!nodes.length) return;
      if ('IntersectionObserver' in window) {
        part9Observer = new IntersectionObserver(entries => {
          entries.forEach(en => {
            if (en.isIntersecting) {
              hydratePart9Stage(en.target);
              part9Observer.unobserve(en.target);
            }
          });
        }, { rootMargin: '1100px 0px' });
        nodes.forEach(n => part9Observer.observe(n));
      } else {
        nodes.slice(0, 10).forEach(hydratePart9Stage);
      }
    }

    function renderPart9Book() {
      const idxEl = document.getElementById('embellishIndexGrid');
      const root = document.getElementById('embellishOrbitsRoot');
      if (!root) return;

      if (activePart !== 9) {
        part9NeedsRender = true;
        return;
      }
      part9NeedsRender = false;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentEmbellishKeyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';

      const subEl = document.getElementById('part9CoverSubtitle');
      if (subEl) {
        subEl.innerHTML = `Edición integral en <strong>${keyObj.name}</strong>: Bloque I (<em>Chord Embellishments</em>, 56 págs.) + Bloque II (<em>Chord Orbits</em>, 40 órbita-fichas con Raíz Implícita ⊘).`;
      }

      if (idxEl) {
        const orbitFamilies = ['Mayor', 'Menor', 'Dominante / Sus / Sim.'];
        idxEl.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <h4 class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">Bloque I · Chord Embellishments (10 Módulos)</h4>
              <div class="flex flex-wrap gap-1.5">
                ${EMBELLISH_SECTIONS.map(s => `<button type="button" data-jump-id="${s.id}" class="px-2 py-1 rounded bg-white border border-slate-300 hover:border-amber-600 text-[11px] text-slate-800 transition text-left">${s.title}</button>`).join('')}
              </div>
            </div>
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-amber-800">Bloque II · Chord Orbits (40 Órbitas · Págs. 16–55)</h4>
              ${orbitFamilies.map(fam => {
                const items = CHORD_ORBITS_40.filter(o => o.family === fam);
                return `
                  <div>
                    <div class="text-[10px] font-bold uppercase text-slate-500 mb-1">${fam} (${items.length})</div>
                    <div class="flex flex-wrap gap-1">
                      ${items.map(o => `<button type="button" data-jump-id="sec-orbit-${o.page}" class="px-2 py-0.5 rounded bg-white border border-slate-300 hover:border-amber-600 text-[11px] font-mono-tab font-bold text-slate-900 transition">${keyObj.sym}${o.sym} <span class="font-normal text-slate-400">p.${o.page}</span></button>`).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      const relMinPc = (keyObj.pc + 9) % 12;
      const relMinKey = LATARSKI_KEYS.find(k => k.pc === relMinPc) || LATARSKI_KEYS[0];

      const mapPart9ShapeToPiano = (notes) => {
        const sorted = [...(notes || [])].sort((a, b) => (a.midi ?? 60) - (b.midi ?? 60));
        const startMidi = 48;
        const baseEnd = 48 + Math.max(2, pianoOctaves) * 12;
        const activeNotes = [];
        for (const n of sorted) {
          const pc = ((n.pc ?? ((n.midi ?? 60) % 12)) % 12 + 12) % 12;
          let midi = startMidi + pc;
          while (activeNotes.length && midi <= activeNotes[activeNotes.length - 1].midi) {
            midi += 12;
          }
          if (midi > baseEnd && midi - 12 >= startMidi && !activeNotes.some(a => a.midi === midi - 12)) {
            midi -= 12;
          }
          activeNotes.push({
            midi,
            pc,
            deg: n.deg || '•',
            note: n.note || '',
            isRoot: !!n.isRoot
          });
        }
        const maxM = activeNotes.length ? activeNotes[activeNotes.length - 1].midi : baseEnd;
        return {
          startMidi,
          endMidi: Math.max(baseEnd, maxM + 1),
          activeNotes
        };
      };

      const renderPart9PianoCard = (title, notes, extraHtml = '') => {
        const pData = mapPart9ShapeToPiano(notes);
        const noteLabels = (notes || []).map(n => `${n.deg}·${n.note}`).join(' · ');
        return `
          <div class="diagram-box">
            <div class="text-xs font-extrabold text-slate-900 mb-0.5">${title}</div>
            ${noteLabels ? `<div class="text-[11px] font-mono-tab text-amber-800 mb-1">${noteLabels}</div>` : ''}
            <div class="piano-wrap">${renderPianoKeyboardSVG(pData)}</div>
            ${extraHtml || `<div class="no-print mt-1">${buildAudioBtnHTML({ midis: pData.activeNotes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div>`}
          </div>
        `;
      };

      const block1Html = EMBELLISH_SECTIONS.map(sec => {
        if (sec.kind === 'conversion') {
          const cMajTones = buildTransposedTones([[0,'1'],[4,'3'],[7,'5']], keyObj.pc, keyObj.preferFlats);
          const relMin7Tones = buildTransposedTones([[0,'1'],[3,'b3'],[7,'5'],[10,'b7']], relMinPc, keyObj.preferFlats);
          const cBox = buildMovableShapeVoicing(cMajTones, keyObj.pc, 1, 'maj');
          const mBox = buildMovableShapeVoicing(relMin7Tones, relMinPc, 0, 'm7');
          return `
            <section id="${sec.id}" class="lesson-card" data-part="9">
              <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5 text-xs">
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><strong>1. Naturaleza de los Acordes:</strong> Todo acorde pertenece a 3 familias: <strong>Mayor</strong> (3.ª M), <strong>Menor</strong> (3.ª m) o <strong>Dominante</strong> (3.ª M + b7; sus4 y dim7 también actúan como dominantes).</div>
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><strong>2. Conversión en ${keyObj.name}:</strong> Tocar la tríada de <strong>${keyObj.sym}</strong> (<code>${cMajTones.map(t=>t.note).join('-')}</code>) sobre el bajo <strong>${relMinKey.sym}</strong> produce <strong>${relMinKey.sym}m7</strong>. A la inversa, tocar <strong>${relMinKey.sym}m7</strong> sobre <strong>${keyObj.sym}</strong> produce <strong>${keyObj.sym}6</strong>.</div>
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-3"><strong>3. Cómo Practicar:</strong> Graba un <em>vamp</em> de un solo acorde y desliza las formas de cada módulo educando el oído.</div>
              </div>
              <div class="chords-grid-2">
                <div class="diagram-box">
                  <div class="text-sm font-extrabold text-slate-900">${keyObj.sym} Mayor (1 · 3 · 5)</div>
                  <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${cMajTones.map(t => `${t.deg}·${t.note}`).join(' · ')} · ${formatStepStructure(cMajTones, false)}</div>
                  ${isPiano
                    ? `<div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: buildPianoInversionNotes(cMajTones, keyObj.pc, 0, 48, 'closed') })}</div>`
                    : renderChordBoxSVG({ notesList: cBox.notes, startFret: cBox.startFret, endFret: cBox.endFret, mutedStrings: cBox.mutedStrings, barreFret: cBox.barreFret, barreStrings: cBox.barreStrings })}
                  <div class="no-print mt-1">${buildAudioBtnHTML({ midis: buildTonesPlayMidis(cMajTones, keyObj.pc, 'chord'), mode: 'chord', label: `Oír ${keyObj.sym}`, compact: true })}</div>
                </div>
                <div class="diagram-box">
                  <div class="text-sm font-extrabold text-slate-900">${relMinKey.sym}m7 / ${keyObj.sym}6 (Relativo)</div>
                  <div class="text-[11px] font-mono-tab text-amber-800 mb-1">${relMin7Tones.map(t => `${t.deg}·${t.note}`).join(' · ')} · ${formatStepStructure(relMin7Tones, false)}</div>
                  ${isPiano
                    ? `<div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: buildPianoInversionNotes(relMin7Tones, relMinPc, 0, 48, 'closed') })}</div>`
                    : renderChordBoxSVG({ notesList: mBox.notes, startFret: mBox.startFret, endFret: mBox.endFret, mutedStrings: mBox.mutedStrings, barreFret: mBox.barreFret, barreStrings: mBox.barreStrings })}
                  <div class="no-print mt-1">${buildAudioBtnHTML({ midis: buildTonesPlayMidis(relMin7Tones, relMinPc, 'chord'), mode: 'chord', label: `Oír ${relMinKey.sym}m7`, compact: true })}</div>
                </div>
              </div>
            </section>
          `;
        }

        if (sec.kind === 'intervals') {
          const nStr = STRING_OPEN_MIDI.length;
          // Cálculo exacto por semitonos para que cada intervalo (simple y compuesto, en 6.ª y 5.ª) caiga en su traste real
          const buildExactIntCard = (item, is6th) => {
            let [bStr, tStr] = is6th ? item.s6 : item.s5;
            if (tStr >= nStr) {
              const shift = tStr - (nStr - 1);
              bStr = Math.max(0, bStr - shift);
              tStr = nStr - 1;
            }
            let f1 = 1;
            let f2 = -1;
            for (let baseF = 1; baseF <= 14; baseF++) {
              const pcB = ((STRING_OPEN_MIDI[bStr] + baseF) % 12 + 12) % 12;
              if (pcB !== keyObj.pc) continue;
              const candF2 = (STRING_OPEN_MIDI[bStr] + baseF + item.semi) - STRING_OPEN_MIDI[tStr];
              if (candF2 >= 0 && candF2 <= 18) {
                f1 = baseF;
                f2 = candF2;
                break;
              }
            }
            if (f2 < 0) {
              f1 = 5;
              f2 = Math.max(0, (STRING_OPEN_MIDI[bStr] + f1 + item.semi) - STRING_OPEN_MIDI[tStr]);
            }
            const tPc = (keyObj.pc + item.semi) % 12;
            const notesList = [
              { string: bStr, fret: f1, midi: STRING_OPEN_MIDI[bStr] + f1, pc: keyObj.pc, deg: 'R', note: keyObj.sym, isRoot: true },
              { string: tStr, fret: f2, midi: STRING_OPEN_MIDI[tStr] + f2, pc: tPc, deg: item.deg, note: pcToNote(tPc, keyObj.preferFlats), isRoot: item.semi % 12 === 0 }
            ];
            const nz = [f1, f2].filter(f => f > 0);
            const minNZ = nz.length ? Math.min(...nz) : 1;
            const maxNZ = nz.length ? Math.max(...nz) : 4;
            const sf = (f1 === 0 || f2 === 0) && maxNZ <= 4 ? 1 : Math.max(1, minNZ);
            const muted = allStringIndices().filter(s => s !== bStr && s !== tStr);
            const intPlayMidis = isPiano
              ? [48 + keyObj.pc, 48 + keyObj.pc + item.semi]
              : [notesList[0].midi, notesList[1].midi];
            if (isPiano) {
              const pStart = 48;
              const pRoot = pStart + keyObj.pc;
              const pTop = pRoot + item.semi;
              const pEnd = Math.max(pStart + Math.max(2, pianoOctaves) * 12, pTop + 1);
              const pNotes = [
                { midi: pRoot, pc: keyObj.pc, deg: 'R', note: keyObj.sym, isRoot: true },
                { midi: pTop, pc: tPc, deg: item.deg, note: pcToNote(tPc, keyObj.preferFlats), isRoot: item.semi % 12 === 0 }
              ];
              return `
                <div class="diagram-box">
                  <div class="text-xs font-extrabold text-slate-900">${item.name}</div>
                  <div class="text-[10px] font-mono-tab text-amber-800 mb-0.5">Teclado · Piano · ${keyObj.sym} → ${pcToNote(tPc, keyObj.preferFlats)} (${semiToSpanishStep(item.semi)})</div>
                  <div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: pStart, endMidi: pEnd, activeNotes: pNotes })}</div>
                  <div class="no-print mt-1">${buildAudioBtnHTML({ midis: intPlayMidis, mode: 'scale', label: 'Oír', compact: true })}</div>
                </div>
              `;
            }
            return `
              <div class="diagram-box">
                <div class="text-xs font-extrabold text-slate-900">${item.name}</div>
                <div class="text-[10px] font-mono-tab text-amber-800 mb-0.5">${is6th ? `Raíz ${nStr}.ª` : `Raíz ${Math.max(1, nStr - 1)}.ª`} · ${keyObj.sym} → ${pcToNote(tPc, keyObj.preferFlats)} (${semiToSpanishStep(item.semi)})</div>
                ${renderChordBoxSVG({ notesList, startFret: sf, endFret: Math.max(sf + 3, maxNZ), mutedStrings: muted })}
                <div class="no-print mt-1">${buildAudioBtnHTML({ midis: intPlayMidis, mode: 'scale', label: 'Oír', compact: true })}</div>
              </div>
            `;
          };

          const majTones = buildTransposedTones([[0,'1'],[2,'2'],[4,'3'],[5,'4'],[7,'5'],[9,'6'],[11,'7']], keyObj.pc, keyObj.preferFlats);
          const open6Pc = ((STRING_OPEN_MIDI[0] % 12) + 12) % 12;
          const pat7Offsets = [-1, 0, 2, 4, 6, 7, 9];
          let r6Base = ((keyObj.pc - open6Pc) % 12 + 12) % 12;
          if (r6Base <= 1) r6Base += 12;
          const pat7Wins = pat7Offsets.map((off, i) => {
            let s = r6Base + off;
            while (s < 1) s += 12;
            while (s > 15) s -= 12;
            return { num: i + 1, win: [s, s + 4] };
          });

          return `
            <section id="${sec.id}" class="lesson-card" data-part="9">
              <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
              </div>
              ${isPiano ? `
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Simples en Piano (${keyObj.name})</h4>
                  <div class="chords-grid-2">${SIMPLE_INTERVALS_DATA.map(it => buildExactIntCard(it, true)).join('')}</div>
                </div>
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Compuestos (9.ª – 14.ª) en Piano (${keyObj.name})</h4>
                  <div class="chords-grid-2">${COMPOUND_INTERVALS_DATA.map(it => buildExactIntCard(it, true)).join('')}</div>
                </div>
                <div>
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Escala Mayor en Piano (${keyObj.name} · Pág. 10)</h4>
                  ${buildFormulaTheoryStripHTML(majTones, {
                    isScale: true,
                    keyName: keyObj.sym,
                    label: 'Escala Mayor',
                    extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(majTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
                  })}
                  <div class="piano-wrap mb-2 avoid-break">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + Math.max(2, pianoOctaves) * 12, activeNotes: getPianoScaleNotesInRange(majTones, keyObj.pc, 48, 48 + Math.max(2, pianoOctaves) * 12) })}</div>
                  <p class="text-xs text-slate-600 text-center italic">${getPianoScaleFingeringHint(majTones.length)}</p>
                </div>
              ` : `
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Simples desde 6.ª Cuerda (${keyObj.name})</h4>
                  <div class="chords-grid-4">${SIMPLE_INTERVALS_DATA.map(it => buildExactIntCard(it, true)).join('')}</div>
                </div>
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Simples desde 5.ª Cuerda (${keyObj.name})</h4>
                  <div class="chords-grid-4">${SIMPLE_INTERVALS_DATA.map(it => buildExactIntCard(it, false)).join('')}</div>
                </div>
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Compuestos (9.ª – 14.ª) desde 6.ª Cuerda (${keyObj.name})</h4>
                  <div class="chords-grid-4">${COMPOUND_INTERVALS_DATA.map(it => buildExactIntCard(it, true)).join('')}</div>
                </div>
                <div class="mb-6">
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Intervalos Compuestos (9.ª – 14.ª) desde 5.ª Cuerda (${keyObj.name})</h4>
                  <div class="chords-grid-4">${COMPOUND_INTERVALS_DATA.map(it => buildExactIntCard(it, false)).join('')}</div>
                </div>
                <div>
                  <h4 class="text-base font-extrabold text-amber-800 mb-2">Los 7 Patrones de la Escala Mayor (${keyObj.name} · Pág. 10)</h4>
                  ${buildFormulaTheoryStripHTML(majTones, {
                    isScale: true,
                    keyName: keyObj.sym,
                    label: 'Escala Mayor',
                    extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(majTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
                  })}
                  <div class="chords-grid-4">
                    ${pat7Wins.map(p => `
                      <div class="diagram-box">
                        <div class="text-sm font-bold text-slate-900">Patrón ${p.num} <span class="font-normal text-slate-500">(Tr. ${p.win[0]}–${p.win[1]})</span></div>
                        ${renderFretboardSVG(majTones, p.win[0], p.win[1], keyObj.pc)}
                      </div>
                    `).join('')}
                  </div>
                </div>
              `}
            </section>
          `;
        }

        if (sec.kind === 'dominantSpecial') {
          const domPc = (keyObj.pc + 7) % 12;
          const domSym = pcToNote(domPc, keyObj.preferFlats);
          const aug7Tones = buildTransposedTones([[0,'1'],[4,'3'],[8,'#5'],[10,'b7']], domPc, keyObj.preferFlats);
          const dim7Tones = buildTransposedTones([[0,'1'],[3,'b3'],[6,'b5'],[9,'bb7']], domPc, keyObj.preferFlats);

          // 1. Cuartas Mixolidias 1–4 y 2–5 (Págs. 46–47 · etiquetas exactas del libro)
          const mixoSet14 = {
            label: `Cuartas Mixolidias en Cuerdas 1–4 (${domSym}13 · ${domSym}sus9 · ${domSym}9 · ${domSym}sus13 · ${domSym}11)`,
            strs: [2,3,4,5], degSteps: [0,3,6,2],
            overrideScaleSemis: [0,2,4,5,7,9,10],
            overrideLabels: ['sus9','9','sus13','11','sus13','13','13']
          };
          const mixoSet25 = {
            label: `Cuartas Mixolidias en Cuerdas 2–5 (${domSym}sus13 · ${domSym}sus7 · ${domSym}13 · ${domSym}11 · ${domSym}sus9)`,
            strs: [1,2,3,4], degSteps: [0,3,6,2],
            overrideScaleSemis: [0,2,4,5,7,9,10],
            overrideLabels: ['11','sus9','13','sus13','sus7','13','13']
          };

          // 2. Cuartas Apiladas "Stacked 4ths" en Cuerdas 1–4 (Pág. 48)
          const stacked4thsSet = {
            label: `Cuartas Apiladas "Stacked 4ths" en Cuerdas 1–4 (${domSym}13 · ${domSym}sus7(#9) · ${domSym}sus9 · ${domSym}sus7)`,
            strs: [2,3,4,5], degSteps: [0,3,6,2],
            forceIntervalSemis: [0,5,10,15],
            overrideScaleSemis: [9,0,2,4,7],
            overrideLabels: ['13','sus7(#9)','sus9','13','sus7']
          };

          const mixo14Shapes = buildEmbellishmentShapesForSection({ scaleSemis: mixoSet14.overrideScaleSemis, romanLabels: mixoSet14.overrideLabels }, mixoSet14, domPc);
          const mixo25Shapes = buildEmbellishmentShapesForSection({ scaleSemis: mixoSet25.overrideScaleSemis, romanLabels: mixoSet25.overrideLabels }, mixoSet25, domPc);
          const stacked4Shapes = buildEmbellishmentShapesForSection({ scaleSemis: stacked4thsSet.overrideScaleSemis, romanLabels: stacked4thsSet.overrideLabels }, stacked4thsSet, domPc);

          // 3. 3-Note Embellishment for Dom7 — TODAS las 7 formas "Hendrix" (Cuerdas 1, 2, 3 · Pág. 45)
          const nStr = STRING_OPEN_MIDI.length;
          const topStr = nStr - 1;
          const hendrixStrs = [topStr - 2, topStr - 1, topStr];
          const hendrixMuted = allStringIndices().filter(s => !hendrixStrs.includes(s));
          let dom3Base = ((domPc - (STRING_OPEN_MIDI[topStr] % 12)) % 12 + 12) % 12;
          if (dom3Base === 0) dom3Base = 12;
          const dom3Shift = dom3Base > 5 ? -12 : 0;

          const hendrixSpecs = [
            { title: `${domSym} (3 · 5 · R)`,       offs: [1, 0, 0],    degs: ['3','5','R'] },
            { title: `${domSym}13 (11 · 13 · 9)`,   offs: [2, 2, 2],    degs: ['11','13','9'] },
            { title: `${domSym}7#9 (5 · b7 · #9)`,  offs: [4, 3, 3],    degs: ['5','b7','#9'] },
            { title: `${domSym}13 (13 · R · 11)`,   offs: [6, 5, 5],    degs: ['13','R','11'] },
            { title: `${domSym}9 (b7 · 9 · 5)`,     offs: [7, 7, 7],    degs: ['b7','9','5'] },
            { title: `${domSym}13 (R · 3 · 13)`,    offs: [9, 9, 9],    degs: ['R','3','13'] },
            { title: `${domSym}sus9 (9 · 11 · b7)`, offs: [11, 10, 10], degs: ['9','11','b7'] }
          ];
          const hendrixShapes = hendrixSpecs.map(sp => {
            let base = dom3Base + dom3Shift;
            let notes = hendrixStrs.map((s, idx) => base + sp.offs[idx]);
            while (Math.min(...notes) < 1) notes = notes.map(f => f + 12);
            const builtNotes = hendrixStrs.map((s, idx) => {
              const f = notes[idx];
              const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
              return { string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: sp.degs[idx], note: pcToNote(pc, keyObj.preferFlats), isRoot: pc === domPc };
            });
            const mn = Math.min(...builtNotes.map(n => n.fret));
            return { title: sp.title, notes: builtNotes, sf: Math.max(1, mn), ef: Math.max(Math.max(1, mn) + 3, Math.max(...builtNotes.map(n => n.fret))), muted: hendrixMuted };
          }).sort((a, b) => a.sf - b.sf);

          // 4. 3-Note Chord Embellishment en Cuerdas 2, 3 y 4 (Págs. 52–53 · Lidia sin 3.ª)
          const lydSemis = [0, 2, 4, 6, 7, 9, 11];
          const lyd3Labels = [
            { idx: 6, lbl: `${keyObj.sym}6/7(b5) · ${relMinKey.sym}m6/9` },
            { idx: 0, lbl: `${keyObj.sym}maj7 · ${relMinKey.sym}m9` },
            { idx: 1, lbl: `${keyObj.sym}6/9 · ${relMinKey.sym}m11` },
            { idx: 2, lbl: `${keyObj.sym}maj9 · ${relMinKey.sym}m11` },
            { idx: 3, lbl: `${keyObj.sym}maj(b5) · ${relMinKey.sym}m6` },
            { idx: 4, lbl: `${keyObj.sym}maj9(b5) · ${relMinKey.sym}m13` },
            { idx: 5, lbl: `${keyObj.sym}6/9 · ${relMinKey.sym}m7` }
          ];
          const lydStrs = nStr >= 5 ? [2, 3, 4] : [1, 2, 3];
          const lydMuted = allStringIndices().filter(s => !lydStrs.includes(s));
          const lyd3Boxes = lyd3Labels.map((item, k) => {
            const pal = SHAPE_PALETTE[k % SHAPE_PALETTE.length];
            const s0Pc = (keyObj.pc + lydSemis[item.idx]) % 12;
            const s1Pc = (keyObj.pc + lydSemis[(item.idx + 4) % 7]) % 12;
            const s2Pc = (keyObj.pc + lydSemis[(item.idx + 6) % 7]) % 12;
            let f2 = ((s0Pc - (STRING_OPEN_MIDI[lydStrs[0]] % 12)) + 12) % 12;
            if (f2 === 0) f2 = 12;
            const findNear = (s, targetPc, refF) => {
              for (let df = 0; df <= 4; df++) {
                if (((STRING_OPEN_MIDI[s] + refF + df) % 12 + 12) % 12 === targetPc) return refF + df;
              }
              return refF;
            };
            const f3 = findNear(lydStrs[1], s1Pc, f2);
            const f4 = findNear(lydStrs[2], s2Pc, f2);
            const notes = [[lydStrs[0], f2, s0Pc], [lydStrs[1], f3, s1Pc], [lydStrs[2], f4, s2Pc]].map(([s, f, pc]) => {
              const semi = ((pc - keyObj.pc) % 12 + 12) % 12;
              return { string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: semi === 6 ? '#4' : SEMI_DEG_DEFAULT[semi], note: pcToNote(pc, keyObj.preferFlats), isRoot: pc === keyObj.pc };
            });
            const mn = Math.min(f2, f3, f4), mx = Math.max(f2, f3, f4);
            return {
              label: item.lbl, color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
              notes, mutedStrings: lydMuted, minF: mn, maxF: mx,
              startFret: Math.max(1, mn), endFret: Math.max(Math.max(1, mn) + 3, mx)
            };
          }).sort((a, b) => a.minF - b.minF);

          // 5. Sustitución con Acorde Sus4 (Pág. 54 · Nota guía en 1.ª cuerda en grados 7, 2, 3, 5, 6)
          const top4Strs = [topStr - 3, topStr - 2, topStr - 1, topStr];
          const top4Muted = allStringIndices().filter(s => !top4Strs.includes(s));
          const sus4Embellishments = [
            { semi: 11, lbl: `${keyObj.sym}maj7b5 (7·3·b5·7)` },
            { semi:  2, lbl: `${keyObj.sym}6/9 (9·5·6·9)` },
            { semi:  4, lbl: `${keyObj.sym}maj7b5 (3·6·7·3)` },
            { semi:  7, lbl: `${keyObj.sym}add9 (5·R·9·5)` },
            { semi:  9, lbl: `${keyObj.sym}6/9 (6·9·3·6)` }
          ].map(sp => {
            const guidePc = (keyObj.pc + sp.semi) % 12;
            let fLow = ((guidePc - (STRING_OPEN_MIDI[topStr] % 12)) + 12) % 12;
            if (fLow === 0) fLow = 12;
            const fHigh = fLow + 2;
            const frs = [fHigh, fHigh, fLow, fLow];
            const notes = top4Strs.map((s, idx) => {
              const f = frs[idx];
              const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
              const semi = ((pc - keyObj.pc) % 12 + 12) % 12;
              return { string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: SEMI_DEG_DEFAULT[semi], note: pcToNote(pc, keyObj.preferFlats), isRoot: pc === keyObj.pc };
            });
            return { title: sp.lbl, notes, sf: fLow, ef: Math.max(fLow + 3, fHigh), muted: top4Muted, barreFret: fLow, barreStrings: [topStr - 1, topStr] };
          }).sort((a, b) => a.sf - b.sf);

          // 6. Sustitución Maj6 + Sus7 en Cuerdas 1–4 (Pág. 55 · 2 formas alternas exactas del libro)
          const maj6Sus7Specs = [
            { semi: 4, kind: 'sus7', lbl: `${keyObj.sym}6/9 · ${relMinKey.sym}m11 (sus7 form)` },
            { semi: 7, kind: 'maj6', lbl: `${keyObj.sym}maj9 · ${relMinKey.sym}m11 (maj6 form)` },
            { semi: 9, kind: 'sus7', lbl: `${keyObj.sym}6/9 · ${relMinKey.sym}m11 (sus7 form)` },
            { semi: 0, kind: 'maj6', lbl: `${keyObj.sym}6 · ${relMinKey.sym}m7 (maj6 form)` },
            { semi: 2, kind: 'sus7', lbl: `${keyObj.sym}6/9 · ${relMinKey.sym}m11 (sus7 form)` }
          ];
          const maj6Sus7Shapes = maj6Sus7Specs.map((sp, idx) => {
            const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
            const bassPc = (keyObj.pc + sp.semi) % 12;
            let f0 = ((bassPc - (STRING_OPEN_MIDI[top4Strs[0]] % 12)) + 12) % 12;
            if (f0 === 0) f0 = 12;
            const offs = sp.kind === 'sus7' ? [0, 2, 1, 3] : [0, 2, 0, 2];
            const notes = top4Strs.map((s, si) => {
              const f = f0 + offs[si];
              const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
              const semi = ((pc - keyObj.pc) % 12 + 12) % 12;
              return { string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: SEMI_DEG_DEFAULT[semi], note: pcToNote(pc, keyObj.preferFlats), isRoot: pc === keyObj.pc };
            });
            const mn = Math.min(...notes.map(n => n.fret)), mx = Math.max(...notes.map(n => n.fret));
            return {
              label: sp.lbl, color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
              notes, mutedStrings: top4Muted, minF: mn, maxF: mx,
              startFret: Math.max(1, mn), endFret: Math.max(Math.max(1, mn) + 3, mx),
              barreFret: sp.kind === 'maj6' ? f0 : null, barreStrings: sp.kind === 'maj6' ? [top4Strs[0], top4Strs[2]] : []
            };
          }).sort((a, b) => a.minF - b.minF);

          // 7. Simétricos Aug7 (+2 trastes · Pág. 49) y Dim7 (+3 trastes · Pág. 51)
          const augStrs = nStr >= 5 ? [0, 2, 3, 4] : [0, 1, 2, 3];
          const augMuted = allStringIndices().filter(s => !augStrs.includes(s));
          let augBaseFret = ((domPc - (STRING_OPEN_MIDI[augStrs[0]] % 12)) % 12 + 12) % 12;
          if (augBaseFret === 0) augBaseFret = 12;
          while (augBaseFret > 4) augBaseFret -= 4;
          if (augBaseFret < 1) augBaseFret += 4;

          const augBoxes = [0, 2, 4, 6].map(sh => {
            const sf = augBaseFret + sh;
            return {
              title: `${domSym}7#5 (Tr. ${sf} · +${sh})`,
              notes: [
                { string: augStrs[0], fret: sf, midi: STRING_OPEN_MIDI[augStrs[0]]+sf, pc: domPc, deg:'R', note:domSym, isRoot:true },
                { string: augStrs[1], fret: sf, midi: STRING_OPEN_MIDI[augStrs[1]]+sf, pc: aug7Tones[3].pc, deg:'b7', note:aug7Tones[3].note, isRoot:false },
                { string: augStrs[2], fret: sf+1, midi: STRING_OPEN_MIDI[augStrs[2]]+sf+1, pc: aug7Tones[1].pc, deg:'3', note:aug7Tones[1].note, isRoot:false },
                { string: augStrs[3], fret: sf+1, midi: STRING_OPEN_MIDI[augStrs[3]]+sf+1, pc: aug7Tones[2].pc, deg:'#5', note:aug7Tones[2].note, isRoot:false }
              ],
              sf, muted: augMuted
            };
          });

          const dimStrs = nStr >= 5 ? [1, 2, 3, 4] : [0, 1, 2, 3];
          const dimMuted = allStringIndices().filter(s => !dimStrs.includes(s));
          let dimBaseFret = ((domPc - (STRING_OPEN_MIDI[dimStrs[0]] % 12)) % 12 + 12) % 12;
          if (dimBaseFret === 0) dimBaseFret = 12;
          while (dimBaseFret > 3) dimBaseFret -= 3;
          if (dimBaseFret < 1) dimBaseFret += 3;

          const dimBoxes = [0, 3, 6, 9].map(sh => {
            const sf = dimBaseFret + sh;
            return {
              title: `${domSym}°7 (Tr. ${sf} · +${sh})`,
              notes: [
                { string: dimStrs[0], fret: sf, midi: STRING_OPEN_MIDI[dimStrs[0]]+sf, pc: domPc, deg:'R', note:domSym, isRoot:true },
                { string: dimStrs[1], fret: sf+1, midi: STRING_OPEN_MIDI[dimStrs[1]]+sf+1, pc: dim7Tones[2].pc, deg:'b5', note:dim7Tones[2].note, isRoot:false },
                { string: dimStrs[2], fret: sf, midi: STRING_OPEN_MIDI[dimStrs[2]]+sf, pc: dim7Tones[3].pc, deg:'bb7', note:dim7Tones[3].note, isRoot:false },
                { string: dimStrs[3], fret: sf+1, midi: STRING_OPEN_MIDI[dimStrs[3]]+sf+1, pc: dim7Tones[1].pc, deg:'b3', note:dim7Tones[1].note, isRoot:false }
              ],
              sf, muted: dimMuted
            };
          });

          // 4 Formas Adicionales de Disminuido 7.ª para experimentación (Chord Embellishments Pág. 51 / PDF p. 79)
          const dimExtraBoxes = nStr >= 6 ? [
            { title: `${domSym}°7 · Forma Adicional 1 (Cuerdas 4–1)`, strs: [2, 3, 4, 5], offs: [0, 1, 0, 1] },
            { title: `${domSym}°7 · Forma Adicional 2 (Cuerdas 6, 4, 3, 2)`, strs: [0, 2, 3, 4], offs: [1, 0, 1, 0] },
            { title: `${domSym}°7 · Forma Adicional 3 (Cuerdas 6, 5, 3, 1 · Abierta)`, strs: [0, 1, 3, 5], offs: [1, 2, 0, 2] },
            { title: `${domSym}°7 · Forma Adicional 4 (Cuerdas 6–3 · Grave)`, strs: [0, 1, 2, 3], offs: [1, 2, 0, 1] },
          ].map(spec => {
            const bassStr = spec.strs[0];
            let anchorFret = ((domPc - (STRING_OPEN_MIDI[bassStr] % 12)) % 12 + 12) % 12;
            if (anchorFret === 0) anchorFret = 12;
            const minOff = Math.min(...spec.offs);
            let sf = anchorFret - spec.offs[0];
            while (sf + minOff < 1) sf += 3;
            while (sf + minOff > 5) sf -= 3;
            const builtNotes = spec.strs.map((s, idx) => {
              const f = sf + spec.offs[idx];
              const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
              const match = dim7Tones.find(t => t.pc === pc) || dim7Tones[idx % 4];
              return { string: s, fret: f, midi: STRING_OPEN_MIDI[s] + f, pc, deg: match.deg, note: match.note, isRoot: pc === domPc };
            });
            const mn = Math.min(...builtNotes.map(n => n.fret));
            return {
              title: `${spec.title} (Tr. ${mn})`,
              notes: builtNotes,
              sf: Math.max(1, mn),
              ef: Math.max(Math.max(1, mn) + 3, Math.max(...builtNotes.map(n => n.fret))),
              muted: allStringIndices().filter(s => !spec.strs.includes(s))
            };
          }) : [];

          const shapesToProgMidis = (list) => list.map(sh => isPiano
            ? mapPart9ShapeToPiano(sh.notes || []).activeNotes.map(n => n.midi)
            : (sh.notes || []).map(n => typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret)));

          if (isPiano) {
            return `
              <section id="${sec.id}" class="lesson-card" data-part="9">
                <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
                  <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                  <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                  <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
                </div>

                <div class="mb-7">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-extrabold text-amber-800">${mixoSet14.label} (Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(mixo14Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${mixo14Shapes.map(sh => renderPart9PianoCard(sh.label, sh.notes)).join('')}</div>
                </div>

                <div class="mb-7">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-extrabold text-amber-800">${mixoSet25.label} (Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(mixo25Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${mixo25Shapes.map(sh => renderPart9PianoCard(sh.label, sh.notes)).join('')}</div>
                </div>

                <div class="mb-7">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-extrabold text-amber-800">${stacked4thsSet.label} (Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(stacked4Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${stacked4Shapes.map(sh => renderPart9PianoCard(sh.label, sh.notes)).join('')}</div>
                </div>

                <div class="mb-7">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-extrabold text-amber-800">3-Note Chord Embellishment sin 3.ª (Págs. 52–53 · Lidia #4 · Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(lyd3Boxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${lyd3Boxes.map(sh => renderPart9PianoCard(sh.label, sh.notes)).join('')}</div>
                </div>

                <div class="mb-7">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-base font-extrabold text-amber-800">Sustitución Maj6 + Sus7 (Pág. 55 · 2 Formas Alternas · Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(maj6Sus7Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${maj6Sus7Shapes.map(sh => renderPart9PianoCard(sh.label, sh.notes)).join('')}</div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-sm font-extrabold text-amber-800">3-Note Dom7 estilo Hendrix — Las 7 Formas (Pág. 45 · sobre ${domSym}7 / ${domSym}9 / ${domSym}13 · Piano)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(hendrixShapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2 mb-6">${hendrixShapes.map(b => renderPart9PianoCard(b.title, b.notes)).join('')}</div>

                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-sm font-extrabold text-amber-800">Sustitución con Acorde Sus4 (Pág. 54 · Piano)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(sus4Embellishments), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2 mb-6">${sus4Embellishments.map(b => renderPart9PianoCard(b.title, b.notes)).join('')}</div>

                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-sm font-extrabold text-amber-800">Movimiento Simétrico por Tonos Enteros (+2 semitonos · Pág. 49) en ${domSym}7#5 (Piano)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(augBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2 mb-5">${augBoxes.map(b => renderPart9PianoCard(b.title.replace(/Tr\.\s*\d+\s*·\s*/i, ''), b.notes)).join('')}</div>

                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-sm font-extrabold text-amber-800">Movimiento Simétrico por Terceras Menores (+3 semitonos · Pág. 51) en ${domSym}°7 (Piano)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(dimBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-2 mb-5">${dimBoxes.map(b => renderPart9PianoCard(b.title.replace(/Tr\.\s*\d+\s*·\s*/i, ''), b.notes)).join('')}</div>

                ${dimExtraBoxes.length ? `
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h4 class="text-sm font-extrabold text-amber-800">4 Formas Adicionales de ${domSym}°7 para Experimentación (Pág. 51 · Piano)</h4>
                    ${buildAudioBtnHTML({ midis: shapesToProgMidis(dimExtraBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                  </div>
                  <div class="chords-grid-2">${dimExtraBoxes.map(b => renderPart9PianoCard(b.title.replace(/\(Tr\.\s*\d+\)/i, ''), b.notes)).join('')}</div>
                ` : ''}
              </section>
            `;
          }

          return `
            <section id="${sec.id}" class="lesson-card" data-part="9">
              <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
              </div>

              <div class="mb-7">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-base font-extrabold text-amber-800">${mixoSet14.label}</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(mixo14Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-3 avoid-break">
                  ${renderEmbellishMapSVG({ rootPc: domPc, chordShapes: mixo14Shapes })}
                </div>
                <div class="chords-grid-4">
                  ${mixo14Shapes.map(sh => `<div class="diagram-box"><div class="text-sm font-extrabold">${sh.label}</div>${renderChordBoxSVG({ notesList: sh.notes, startFret: sh.startFret, endFret: sh.endFret, mutedStrings: sh.mutedStrings })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: sh.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
                </div>
              </div>

              <div class="mb-7">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-base font-extrabold text-amber-800">${mixoSet25.label}</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(mixo25Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-3 avoid-break">
                  ${renderEmbellishMapSVG({ rootPc: domPc, chordShapes: mixo25Shapes })}
                </div>
              </div>

              <div class="mb-7">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-base font-extrabold text-amber-800">${stacked4thsSet.label}</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(stacked4Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-3 avoid-break">
                  ${renderEmbellishMapSVG({ rootPc: domPc, chordShapes: stacked4Shapes })}
                </div>
              </div>

              <div class="mb-7">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-base font-extrabold text-amber-800">3-Note Chord Embellishment sin 3.ª en Cuerdas 2, 3 y 4 (Págs. 52–53 · Lidia #4)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(lyd3Boxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-3 avoid-break">
                  ${renderEmbellishMapSVG({ rootPc: keyObj.pc, chordShapes: lyd3Boxes })}
                </div>
                <div class="chords-grid-4">
                  ${lyd3Boxes.map(sh => `<div class="diagram-box"><div class="text-xs font-extrabold">${sh.label}</div>${renderChordBoxSVG({ notesList: sh.notes, startFret: sh.startFret, endFret: sh.endFret, mutedStrings: sh.mutedStrings })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: sh.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
                </div>
              </div>

              <div class="mb-7">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-base font-extrabold text-amber-800">Sustitución Maj6 + Sus7 en Cuerdas 1–4 (Pág. 55 · 2 Formas Alternas)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(maj6Sus7Shapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-2 mb-3 avoid-break">
                  ${renderEmbellishMapSVG({ rootPc: keyObj.pc, chordShapes: maj6Sus7Shapes })}
                </div>
                <div class="chords-grid-4">
                  ${maj6Sus7Shapes.map(sh => `<div class="diagram-box"><div class="text-xs font-extrabold">${sh.label}</div>${renderChordBoxSVG({ notesList: sh.notes, startFret: sh.startFret, endFret: sh.endFret, mutedStrings: sh.mutedStrings, barreFret: sh.barreFret, barreStrings: sh.barreStrings })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: sh.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 class="text-sm font-extrabold text-amber-800">3-Note Dom7 estilo Hendrix — Las 7 Formas (Cuerdas 1, 2 y 3 · Pág. 45 · sobre ${domSym}7 / ${domSym}9 / ${domSym}13)</h4>
                ${buildAudioBtnHTML({ midis: shapesToProgMidis(hendrixShapes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
              </div>
              <div class="chords-grid-4 mb-6">
                ${hendrixShapes.map(b => `<div class="diagram-box"><div class="text-xs font-bold">${b.title}</div>${renderChordBoxSVG({ notesList: b.notes, startFret: b.sf, endFret: b.ef, mutedStrings: b.muted })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: b.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 class="text-sm font-extrabold text-amber-800">Sustitución con Acorde Sus4 (Cuerdas 1–4 · Pág. 54 · Nota guía 1.ª cuerda en 7, 2, 3, 5, 6)</h4>
                ${buildAudioBtnHTML({ midis: shapesToProgMidis(sus4Embellishments), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
              </div>
              <div class="chords-grid-4 mb-6">
                ${sus4Embellishments.map(b => `<div class="diagram-box"><div class="text-xs font-bold">${b.title}</div>${renderChordBoxSVG({ notesList: b.notes, startFret: b.sf, endFret: b.ef, mutedStrings: b.muted, barreFret: b.barreFret, barreStrings: b.barreStrings })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: b.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 class="text-sm font-extrabold text-amber-800">Movimiento Simétrico por Tonos Enteros (+2 trastes · Pág. 49) en ${domSym}7#5</h4>
                ${buildAudioBtnHTML({ midis: shapesToProgMidis(augBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
              </div>
              <div class="chords-grid-4 mb-5">
                ${augBoxes.map(b => `<div class="diagram-box"><div class="text-xs font-bold">${b.title}</div>${renderChordBoxSVG({ notesList: b.notes, startFret: b.sf, endFret: b.sf + 3, mutedStrings: b.muted })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: b.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 class="text-sm font-extrabold text-amber-800">Movimiento Simétrico por Terceras Menores (+3 trastes · Pág. 51) en ${domSym}°7</h4>
                ${buildAudioBtnHTML({ midis: shapesToProgMidis(dimBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
              </div>
              <div class="chords-grid-4 mb-5">
                ${dimBoxes.map(b => `<div class="diagram-box"><div class="text-xs font-bold">${b.title}</div>${renderChordBoxSVG({ notesList: b.notes, startFret: b.sf, endFret: b.sf + 3, mutedStrings: b.muted })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: b.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
              </div>

              ${dimExtraBoxes.length ? `
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 class="text-sm font-extrabold text-amber-800">4 Formas Adicionales de ${domSym}°7 para Experimentación (Pág. 51 · Intervalos dim5, maj6, min3, min10)</h4>
                  ${buildAudioBtnHTML({ midis: shapesToProgMidis(dimExtraBoxes), mode: 'progression', label: 'Escuchar Secuencia', compact: true })}
                </div>
                <div class="chords-grid-4">
                  ${dimExtraBoxes.map(b => `<div class="diagram-box"><div class="text-xs font-bold">${b.title}</div>${renderChordBoxSVG({ notesList: b.notes, startFret: b.sf, endFret: b.ef, mutedStrings: b.muted })}<div class="no-print mt-1">${buildAudioBtnHTML({ midis: b.notes.map(n => n.midi), mode: 'chord', label: 'Oír', compact: true })}</div></div>`).join('')}
                </div>
              ` : ''}
            </section>
          `;
        }

        if (sec.kind === 'octaves') {
          const nStr = STRING_OPEN_MIDI.length;
          const octShapes = [
            { title: `1. Cuerdas ${nStr} y ${nStr - 2} (Dedos 1 y 3)`, bs: 0, ts: 2, mute: 'Índice mutea cuerdas intermedias y agudas' },
            { title: `2. Cuerdas ${nStr - 1} y ${nStr - 3} (Dedos 1 y 3)`, bs: 1, ts: 3, mute: 'Índice mutea cuerdas adyacentes' },
            { title: `3. Cuerdas ${nStr - 2} y ${nStr - 4} (Dedos 1 y 4)`, bs: 2, ts: 4, mute: 'Dedo 2 mutea graves; dedo 1 mutea intermedias' },
            { title: `4. Cuerdas ${nStr - 3} y ${nStr - 5} (Dedos 1 y 4)`, bs: 3, ts: 5, mute: 'Dedo 2 mutea graves; dedo 1 mutea 2.ª' }
          ].filter(o => o.ts < nStr);
          const octBoxesHtml = octShapes.map(o => {
            let f1 = ((keyObj.pc - (STRING_OPEN_MIDI[o.bs] % 12)) + 12) % 12;
            if (f1 === 0) f1 = 12;
            let f2 = f1;
            for (let df = 1; df <= 5; df++) {
              if (((STRING_OPEN_MIDI[o.ts] + f1 + df) % 12 + 12) % 12 === keyObj.pc) {
                f2 = f1 + df;
                break;
              }
            }
            const notesList = [
              { string: o.bs, fret: f1, midi: STRING_OPEN_MIDI[o.bs] + f1, pc: keyObj.pc, deg: 'R', note: keyObj.sym, isRoot: true },
              { string: o.ts, fret: f2, midi: STRING_OPEN_MIDI[o.ts] + f2, pc: keyObj.pc, deg: '8', note: keyObj.sym, isRoot: true }
            ];
            const muted = allStringIndices().filter(s => s !== o.bs && s !== o.ts);
            const octPlayMidis = isPiano
              ? [48 + keyObj.pc, 60 + keyObj.pc]
              : [notesList[0].midi, notesList[1].midi];
            return `
              <div class="diagram-box">
                <div class="text-xs font-extrabold text-slate-900">${o.title}</div>
                <div class="text-[11px] text-amber-800 mb-1">${o.mute}</div>
                ${isPiano
                  ? `<div class="piano-wrap">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: [{ midi: 48 + keyObj.pc, pc: keyObj.pc, deg: 'R', note: keyObj.sym, isRoot: true }, { midi: 60 + keyObj.pc, pc: keyObj.pc, deg: '8', note: keyObj.sym, isRoot: true }] })}</div>`
                  : renderChordBoxSVG({ notesList, startFret: Math.max(1, f1), endFret: Math.max(Math.max(1, f1) + 3, f2), mutedStrings: muted })}
                <div class="no-print mt-1">${buildAudioBtnHTML({ midis: octPlayMidis, mode: 'chord', label: 'Oír Octava', compact: true })}</div>
              </div>
            `;
          }).join('');

          const octScaleEvents = [0, 2, 4, 5, 7, 9, 11, 12].map(semi => {
            const pc = (keyObj.pc + semi) % 12;
            let f1 = ((pc - (STRING_OPEN_MIDI[1] % 12)) + 12) % 12;
            if (f1 === 0) f1 = 12;
            return {
              chord: [
                { string: 1, fret: f1, midi: STRING_OPEN_MIDI[1] + f1, pc, deg: 'R', note: pcToNote(pc, keyObj.preferFlats), isRoot: semi % 12 === 0 },
                { string: 3, fret: f1 + 2, midi: STRING_OPEN_MIDI[3] + f1 + 2, pc, deg: '8', note: pcToNote(pc, keyObj.preferFlats), isRoot: semi % 12 === 0 }
              ],
              durBeats: 0.5
            };
          });
          const octEvNorm = buildTechEvents(octScaleEvents);

          return `
            <section id="${sec.id}" class="lesson-card" data-part="9">
              <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
              </div>
              <div class="chords-grid-4 mb-5">${octBoxesHtml}</div>
              <div class="avoid-break" data-sync-scope="p9-octaves-scale">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <h4 class="text-sm font-extrabold text-slate-900">Práctica de Escala Mayor en Octavas (${keyObj.name} · Cuerdas 5 y 3)</h4>
                  ${buildSongsterrTabBarHTML('p9-octaves-scale', 96)}
                </div>
                <div class="staff-container mb-1.5">${renderExerciseStaffSVG(octEvNorm, { triplet: false })}</div>
                ${isPiano
                  ? `<div class="piano-guide-block">${formatPianoGuide(octEvNorm)}</div>`
                  : `<div class="tab-svg-wrap">${renderTabSVG(octEvNorm, { triplet: false, fullLength: true })}</div>`}
              </div>
            </section>
          `;
        }

        return `
          <section id="${sec.id}" class="lesson-card" data-part="9">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
              <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
            </div>
            <div class="p9-stage" data-p9-kind="emb-harmonize" data-p9-sec-id="${sec.id}" data-p9-key-pc="${keyObj.pc}">
              <div class="text-xs text-slate-400 italic py-4">Cargando mapas de diapasón y diagramas...</div>
            </div>
          </section>
        `;
      }).join('');

      const orbitsTheoryHtml = `
        <section id="sec-orbits-theory" class="lesson-card" data-part="9">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Bloque II · Don Latarski · Chord Orbits (1988 · Págs. 7–15)</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Introducción, Terminología y Cómo Usar las Órbitas</h3>
              <p class="text-sm text-slate-600 mt-1">Prólogo de John Stowell · Estilo rítmico «four to the bar» (Freddie Greene) · Principio de Raíz Móvil e Implícita.</p>
            </div>
            <label class="no-print inline-flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer select-none">
              <input id="orbitShowFretsCb" type="checkbox" class="rounded border-slate-300 text-amber-700" ${orbitShowFrets ? 'checked' : ''} />
              <span>Mostrar traste en ${keyObj.name} debajo de cada caja</span>
            </label>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-xs">
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
              <strong class="text-amber-800 uppercase block">1. Introducción e Historia (Págs. 7–8)</strong>
              <p>Hasta los años 30 la guitarra era puramente rítmica. Con las Big Bands y la guitarra eléctrica nació el estilo <strong>«four to the bar»</strong> (Freddie Greene con Count Basie desde 1937): cambiar de acorde en cada pulso del compás, dominando sustituciones, extensiones y alteraciones en todo el mástil.</p>
              <p><strong>Práctica recomendada (Pág. 15):</strong> coloca el pulgar en el centro de la parte trasera del mástil para digitaciones amplias y practica cada órbita con metrónomo tocando 4 tiempos por acorde antes de pasar al siguiente.</p>
            </div>
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
              <strong class="text-amber-800 uppercase block">2. Terminología, Fórmulas y Alteraciones (Págs. 9–11)</strong>
              <p><strong>• Calidad y Tipo:</strong> C7 es un acorde de 7.ª (tipo) y calidad dominante; Abmaj9 es de 9.ª y calidad mayor.</p>
              <p><strong>• Extensiones (3.as apiladas):</strong> <code>1-3-5-7-9-11-13</code> (excepciones: <code>maj6, min6, sus7, sus9</code>).</p>
              <p><strong>• Mayor (1-3-5):</strong> ext. <code>6-7-9-13</code> · alt. <code>#5, #11</code> | <strong>Menor (1-b3-5):</strong> ext. <code>6-b7-9-11-13</code> · alt. <code>b5, #5, #7</code> | <strong>Dominante (1-3-5-b7):</strong> ext. <code>9-11-13</code> · alt. <code>b5, #5, b9, #9, #11, b13</code>.</p>
              <p><strong>• Inversión vs. Voicing:</strong> la inversión depende del bajo (1.ª = 3.ª, 2.ª = 5.ª, 3.ª = 7.ª); el voicing es el orden exacto de grave a agudo (ej. E abierto = <code>1-5-1-3-5-1</code>).</p>
            </div>
          </div>

          <div class="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
            <strong class="uppercase block">3. Cómo Leer Cada Órbita (Págs. 12–15)</strong>
            <p><strong>• Sentido Horario (↻):</strong> sube hacia el puente (agudo) · <strong>Sentido Antihorario (↺):</strong> baja hacia el clavijero (grave), completando el ciclo cada 12 trastes.</p>
            <p><strong>• Principio de Raíz Móvil y Raíz Implícita (⊘):</strong> alinea los puntos sólidos (<code>●</code>) sobre la nota elegida usando el diapasón inferior (trastes 1–14). Cuando la 5.ª o la tónica se omiten para facilitar acordes de 9.ª, 11.ª o 13.ª, el círculo rayado (<code>⊘</code>) indica dónde iría la tónica. Las tónicas sólidas se omiten en la lectura inferior de grados.</p>
          </div>
        </section>
      `;

      const orbitsCardsHtml = CHORD_ORBITS_40.map(orb => {
        const fullSym = `${keyObj.sym}${orb.sym}`;
        return `
          <section id="sec-orbit-${orb.page}" class="lesson-card" data-part="9">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Chord Orbits · Página ${orb.page} · ${orb.family}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${orb.name} <span class="font-mono-tab text-amber-700 text-xl ml-1">${fullSym}</span></h3>
              </div>
              <span class="text-xs font-semibold text-slate-500">Tonalidad de referencia: <strong class="text-amber-800">${keyObj.name}</strong></span>
            </div>

            <div class="p9-stage" data-p9-kind="orbit" data-p9-orbit-page="${orb.page}" data-p9-key-pc="${keyObj.pc}">
              <div class="text-xs text-slate-400 italic py-4">Cargando órbita de 8 posiciones...</div>
            </div>
          </section>
        `;
      }).join('');

      root.innerHTML = block1Html + orbitsTheoryHtml + orbitsCardsHtml;
      applyViewModeVisibility();
      setupPart9Observer();

      const orbFretsCb = document.getElementById('orbitShowFretsCb');
      if (orbFretsCb) {
        orbFretsCb.addEventListener('change', e => {
          orbitShowFrets = e.target.checked;
          renderPart9Book();
        });
      }
    }

    function renderScalePatternsBook() {
      const idxGrid = document.getElementById('scalePatternsIndexGrid');
      const root = document.getElementById('scalePatternsRoot');
      if (!idxGrid || !root) return;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentScalePatternsKeyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';
      const forms = getLatarskiFiveForms(keyObj.pc);

      const subEl = document.getElementById('scalePatternsSubtitle');
      if (subEl) {
        subEl.innerHTML = `Adaptación completa de la obra de <strong>Don Latarski</strong> — 29 Escalas y Modos en 5 Posiciones + Guía Chord/Scale en <strong>${keyObj.name}</strong>`;
      }

      const families = [
        'Modos de la Escala Mayor',
        'Modos de la Menor Armónica',
        'Modos de la Menor Melódica',
        'Escalas Pentatónicas',
        'Escalas de Blues',
        'Simétricas y Cromática'
      ];

      idxGrid.innerHTML = families.map(fam => {
        const items = LATARSKI_SCALE_PATTERNS.filter(s => s.family === fam);
        return `
          <div class="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">${fam} (${items.length})</h3>
            <div class="flex flex-wrap gap-1.5">
              ${items.map(s => `
                <button type="button" data-jump-id="sec-${s.id}" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-amber-600 text-xs transition text-left">
                  <strong class="text-slate-900">${s.name}</strong> <span class="text-slate-500">· p.${s.page}</span>
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('');

      let html = LATARSKI_SCALE_PATTERNS.map((s, idx) => {
        const scaleTones = buildTransposedTones(s.tones, keyObj.pc, keyObj.preferFlats);
        const staffSvg = renderStructureStaffSVG(scaleTones, `${keyObj.sym} · ${s.name}`, new Set(['1','3','b3','5','b5','#5','7','b7']), keyObj.pc);

        let visualsHtml = '';
        if (isHarmonica) {
          visualsHtml = `
            <div class="piano-wrap mb-2 avoid-break">${renderHarmonicaDiagramSVG({
              harmonicaKeyPc: currentHarmonicaKeyPc,
              tones: scaleTones,
              rootPc: keyObj.pc,
              dark: oledMode,
              highlightIntervals,
            })}</div>
            <p class="text-xs text-slate-600 text-center italic">Armónica en ${getHarmonicaKeyOption(currentHarmonicaKeyPc).label} · ${getHarmonicaPositionInfo(currentHarmonicaKeyPc, keyObj.pc).label} · ↑ Soplar / ↓ Aspirar</p>
          `;
        } else if (isPiano) {
          const startM = 48;
          const endM = startM + pianoOctaves * 12;
          const activeNotes = getPianoScaleNotesInRange(scaleTones, keyObj.pc, startM, endM);
          visualsHtml = `
            <div class="piano-wrap mb-2 avoid-break">${renderPianoKeyboardSVG({ startMidi: startM, endMidi: endM, activeNotes })}</div>
            <p class="text-xs text-slate-600 text-center italic">${getPianoScaleFingeringHint(scaleTones.length)}</p>
          `;
       } else if (s.id === 'sp-29') {
          // Cromática (Págs. 66–67): Caja sin notas repetidas + 2 Formas Ascendentes en TAB
          const baseF = Math.max(1, forms[0].win[0]);
          const noRepeatNotes = [];
          allStringIndices().forEach(str => {
            const count = (currentInstrument === 'guitar' && str === 3) ? 3 : 4; // 3.ª cuerda solo 3 trastes en guitarra para no repetir la 2.ª
            for (let k = 0; k < count; k++) {
              const f = baseF + k;
              const midi = STRING_OPEN_MIDI[str] + f;
              const pc = ((midi % 12) + 12) % 12;
              const semi = ((pc - keyObj.pc) % 12 + 12) % 12;
              noRepeatNotes.push({
                string: str, fret: f, midi, pc,
                deg: SEMI_DEG_DEFAULT[semi],
                note: pcToNote(pc, keyObj.preferFlats),
                isRoot: pc === keyObj.pc
              });
            }
          });
          // Forma Ascendente 1 (4 notas/cuerda bajando 1 traste por cuerda, pág. 67 centro)
          const chromAsc4 = buildTechEvents([
            [0,5],[0,6],[0,7],[0,8], [1,4],[1,5],[1,6],[1,7], [2,3],[2,4],[2,5],[2,6],
            [3,2],[3,3],[3,4], [4,1],[4,2],[4,3],[4,4], [5,1],[5,2],[5,3],[5,4]
          ].map((n, i) => [n[0], n[1], '', i % 2 === 0 ? 'Π' : 'V']), { transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });
          // Forma Ascendente 2 (3 notas/cuerda subiendo por el mástil, pág. 67 derecha)
          const chromAsc3 = buildTechEvents([
            [0,5],[0,6],[0,7], [1,3],[1,4],[1,5], [2,1],[2,2],[2,3],
            [3,1],[3,2],[3,3], [4,0],[4,1],[4,2], [5,0],[5,1],[5,2]
          ].map((n, i) => [n[0], n[1], '', i % 2 === 0 ? 'Π' : 'V']), { triplet: true, transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });

          const fullNeckSvg = renderHorizontalFretboardSVG({ tones: scaleTones, rootPc: keyObj.pc });
          visualsHtml = `
            <div class="fretboard-full-wrap bg-white border border-slate-200 rounded-xl mb-4 avoid-break">${fullNeckSvg}</div>
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start mb-4">
              <div class="diagram-box">
                <div class="text-sm font-bold text-slate-900">Caja Cromática sin Repeticiones <span class="font-normal text-slate-500">(4-4-4-3-4-4 · Tr. ${baseF}–${baseF + 3})</span></div>
                ${renderLatarskiDiagramSVG({ notesList: noRepeatNotes, startFret: baseF, endFret: baseF + 3 })}
              </div>
              <div class="lg:col-span-2 space-y-4">
                <div class="avoid-break" data-sync-scope="sp29-asc4">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div class="text-xs font-extrabold text-amber-800 uppercase">Forma Ascendente 1 · 4 Notas por Cuerda (Pág. 67)</div>
                    ${buildSongsterrTabBarHTML('sp29-asc4', 80)}
                  </div>
                  <div class="tab-svg-wrap">${renderTabSVG(chromAsc4, { triplet: false, fullLength: true })}</div>
                </div>
                <div class="avoid-break" data-sync-scope="sp29-asc3">
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div class="text-xs font-extrabold text-amber-800 uppercase">Forma Ascendente 2 · 3 Notas por Cuerda (Pág. 67)</div>
                    ${buildSongsterrTabBarHTML('sp29-asc3', 80)}
                  </div>
                  <div class="tab-svg-wrap">${renderTabSVG(chromAsc3, { triplet: true, fullLength: true })}</div>
                </div>
              </div>
            </div>
          `;
        } else {
          // Whole Tone (p.64–65): 6 ventanas distintas (en cuadrícula 3×2); resto: 5 patrones estándar
          const wtOffsets = [0, -1, 6, 3, 2, 4];
          const r6Base = forms[0].win[0] + 1;
          const patternsList = s.id === 'sp-28'
            ? wtOffsets.map((off, i) => {
                let start = r6Base + off;
                while (start < 1) start += 12;
                while (start > 16) start -= 12;
                return { formNum: i + 1, win: [start, start + 4], bassString: 0 };
              })
            : forms;
          const fullNeckSvg = renderHorizontalFretboardSVG({ tones: scaleTones, rootPc: keyObj.pc, positionBrackets: patternsList });
          const patternsHtml = patternsList.map(fm => `
            <div class="diagram-box">
              <div class="text-sm font-bold text-slate-900">Patrón ${fm.formNum} <span class="font-normal text-slate-500">(Tr. ${fm.win[0]}–${fm.win[1]} · ${toRoman(fm.win[0])})</span></div>
              ${renderFretboardSVG(scaleTones, fm.win[0], fm.win[1], keyObj.pc)}
            </div>
          `).join('');
          const gridClass = s.id === 'sp-28' ? 'chords-grid-3' : 'formulas-grid';
          visualsHtml = `
            <div class="fretboard-full-wrap bg-white border border-slate-200 rounded-xl mb-4 avoid-break">${fullNeckSvg}</div>
            <div class="${gridClass}">${patternsHtml}</div>
          `;
        }

        const spStrip = buildFormulaTheoryStripHTML(scaleTones, {
          isScale: true,
          keyName: keyObj.sym,
          label: s.name,
          extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(scaleTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
        });

        return `
          <section id="sec-${s.id}" class="lesson-card" data-part="7">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Scale Patterns · Págs. ${s.page}–${s.page + 1} · ${s.family}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${s.name} <span class="font-mono-tab text-amber-700 text-lg ml-1">en ${keyObj.name}</span></h3>
              </div>
              <span class="text-xs font-mono-tab font-bold bg-slate-100 border border-slate-300 px-3 py-1 rounded-full text-slate-800">${s.formula}</span>
            </div>
            ${spStrip}

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-xs">
              <div class="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <strong class="text-amber-800 uppercase block mb-0.5">Nombres Alternativos</strong>
                <span class="text-slate-700">${s.alt}</span>
              </div>
              <div class="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <strong class="text-amber-800 uppercase block mb-0.5">Uso Primario</strong>
                <span class="text-slate-700">${s.use}</span>
              </div>
              <div class="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <strong class="text-amber-800 uppercase block mb-0.5">Ejemplo de Aplicación</strong>
                <span class="text-slate-700">${s.example}</span>
              </div>
            </div>
            ${s.note ? `
              <div class="bg-amber-50/70 border border-amber-200 rounded-lg px-3.5 py-2.5 mb-4 text-xs text-amber-900">
                <strong class="uppercase tracking-wider">Nota del Libro:</strong> ${s.note}
              </div>
            ` : ''}

            <div class="staff-container mb-4 avoid-break">${staffSvg}</div>
            ${s.secondary ? `
              <div class="mb-4 overflow-x-auto avoid-break">
                <div class="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1.5">Usos Secundarios (Secondary Uses · Pág. ${s.page})</div>
                <table class="w-full text-xs border-collapse border border-slate-200">
                  <thead><tr class="bg-slate-100"><th class="border border-slate-200 px-2.5 py-1.5 text-left">Tipo de Acorde</th><th class="border border-slate-200 px-2.5 py-1.5 text-left">Nota donde iniciar la escala</th></tr></thead>
                  <tbody>${s.secondary.map(r => `<tr><td class="border border-slate-200 px-2.5 py-1 font-mono-tab font-bold">${r[0]}</td><td class="border border-slate-200 px-2.5 py-1">${r[1]}</td></tr>`).join('')}</tbody>
                </table>
              </div>
            ` : ''}
            ${s.id === 'sp-29' ? `<p class="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3"><strong>Digitación ascendente en el mástil (Pág. 67):</strong> Forma 1: 4 notas por cuerda (trastes 1-2-3-4 en 6.ª, 1-2-3-4 en 5.ª, etc.) · Forma 2: desplazamientos diagonales de 3 notas por cuerda subiendo hacia el traste 16.</p>` : ''}
            ${visualsHtml}
          </section>
        `;
      }).join('');
      const lydianPentRootPc = (keyObj.pc + 2) % 12;
      const lydianPentKey = LATARSKI_KEYS.find(k => k.pc === lydianPentRootPc) || LATARSKI_KEYS[0];
      const jfScalesHtml = JORGE_FERNANDEZ_SCALES.map(sc => {
        const scTones = buildTransposedTones(sc.tones, keyObj.pc, keyObj.preferFlats);
        const staffSvg = renderStructureStaffSVG(scTones, `${keyObj.sym} · ${sc.name}`, new Set(['1','3','b3','5','b5','#5','7','b7']), keyObj.pc);
        const neckVisual = isHarmonica
          ? `<div class="piano-wrap mb-2 avoid-break">${renderHarmonicaDiagramSVG({ harmonicaKeyPc: currentHarmonicaKeyPc, tones: scTones, rootPc: keyObj.pc, dark: oledMode, highlightIntervals })}</div>`
          : (isPiano
            ? `<div class="piano-wrap mb-2 avoid-break">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: getPianoScaleNotesInRange(scTones, keyObj.pc, 48, 48 + pianoOctaves * 12) })}</div>`
            : `<div class="fretboard-full-wrap bg-white border border-slate-200 rounded-xl mb-4 avoid-break">${renderHorizontalFretboardSVG({ tones: scTones, rootPc: keyObj.pc, positionBrackets: forms })}</div>`);
        const jfStrip = buildFormulaTheoryStripHTML(scTones, {
          isScale: true,
          keyName: keyObj.sym,
          label: sc.name,
          extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(scTones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
        });
        return `
          <div class="mb-7 pb-5 border-b border-dashed border-slate-200 last:border-b-0 avoid-break">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <h4 class="text-xl font-bold text-slate-900">${sc.name} <span class="font-mono-tab text-amber-700 text-base ml-1">${keyObj.name}</span></h4>
              <span class="text-xs font-mono-tab font-bold bg-slate-100 border border-slate-300 px-3 py-0.5 rounded-full">${sc.formula}</span>
            </div>
            ${jfStrip}
            <p class="text-xs text-slate-600 mb-3">${sc.use}</p>
            <div class="staff-container mb-3">${staffSvg}</div>
            ${neckVisual}
          </div>
        `;
      }).join('');

      const eneafonaRootSym = pcToNote((9 + keyObj.pc) % 12, keyObj.preferFlats);
      const eneafonaHtml = ENEAFONA_RESOLUTIONS.map((res, rIdx) => {
        const events = buildTechEvents(res.raw, { triplet: true, transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });
        const syncKey = `jf-eneafona-${rIdx}`;
        return `
          <div class="mb-4 last:mb-0 avoid-break" data-sync-scope="${syncKey}">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div class="text-sm font-bold text-slate-900">${res.title}${keyObj.pc !== 0 ? ` <span class="text-xs font-mono-tab text-amber-700 ml-1">(en ${eneafonaRootSym})</span>` : ''}</div>
              ${buildSongsterrTabBarHTML(syncKey, res.bpm)}
            </div>
            <div class="staff-container mb-1.5">${renderExerciseStaffSVG(events, { triplet: true })}</div>
            ${isHarmonica
              ? `<div class="piano-guide-block"><strong class="text-amber-800">Tablatura en Armónica:</strong>\n${formatHarmonicaGuideHTML(events, currentHarmonicaKeyPc)}</div>`
              : (isPiano
                ? `<div class="piano-guide-block"><strong class="text-amber-800">Notas en Piano:</strong>\n${formatPianoGuide(events)}</div>`
                : `<div class="tab-svg-wrap">${renderTabSVG(events, { triplet: true, fullLength: true })}</div>`)}
          </div>
        `;
      }).join('');

      html += `
        <section id="sec-scales-fernandez" class="lesson-card" data-part="7">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Complemento · Jorge Fernández (clasesguitarraonline.com)</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Escalas Complementarias, Eneáfona y Armonización</h3>
            <p class="text-sm text-slate-600 mt-1">Contenido exclusivo que amplía los modos ya vistos: Pentatónica Disminuida, Escala Eneáfona con sus 5 resoluciones, Pentatónica Lidia y superposición de arpegios.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-xs">
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
              <strong class="text-amber-800 uppercase block">Tonalidad vs. Modalidad + Armonización Cuatriada</strong>
              <p><strong>Tema tonal:</strong> centro en Grado <code>I</code> (Mayor) o <code>VI</code> (Menor Natural). <strong>Tema modal:</strong> centro en cualquier otro grado (<code>II, III, IV, V, VII</code>).</p>
              <p><strong>Menor Natural:</strong> <code>Im7 · IIm7b5 · IIImaj7 · IVm7 · Vm7 · VImaj7 · VII7</code></p>
              <p><strong>Menor Armónica:</strong> <code>Im(maj7) · IIm7b5 · IIImaj7(#5) · IVm7 · V7 · VImaj7 · VII°7</code></p>
              <p><strong>Menor Melódica:</strong> <code>Im(maj7) · IIm7 · IIImaj7(#5) · IV7 · V7 · VIm7b5 · VIIm7b5</code></p>
            </div>
            <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
              <strong class="text-amber-800 uppercase block">Pentatónica Lidia y Superposición de Arpegios</strong>
              <p><strong>Pentatónica Lidia (${keyObj.sym}maj7#11):</strong> Toca la <strong>Pentatónica Mayor de ${lydianPentKey.sym}</strong> (un tono arriba de ${keyObj.sym}); aporta los grados <code>2, 3, #4, 5, 7</code> del modo Lidio.</p>
              <p><strong>Pentatonismo Modal:</strong> Usa Pentatónica Menor sobre <code>IIm7 / IIIm7 / VIm7</code> y Pentatónica Mayor sobre <code>Imaj7 / IVmaj7 / V7</code>.</p>
              <p><strong>Blues Jazzero:</strong> Dentro del Patrón 1 de Pentatónica Menor de ${keyObj.sym}, resuelve en las notas guía (<code>1, 3, 5, b7</code>) de los arpegios <code>I7</code>, <code>IV7</code> y <code>V7</code>.</p>
            </div>
          </div>

          ${jfScalesHtml}

          <div class="mt-6 pt-5 border-t border-slate-200">
            <h4 class="text-lg font-extrabold text-slate-900 mb-2">Las 5 Resoluciones de la Escala Eneáfona (${keyObj.pc === 0 ? 'En A / La Mayor' : `Transpuestas a ${eneafonaRootSym} · Tonalidad ${keyObj.name}`})</h4>
            <p class="text-xs text-slate-600 mb-4">Cada estudio elimina la nota diatónica adyacente y resuelve la <em>blue note</em> según el tratado de Félix Santos Guindel.</p>
            ${eneafonaHtml}
          </div>
        </section>
      `;

      // Apéndice: Chord/Scale Reference Chart (págs. 68–71)
      html += `
        <section id="sec-scales-appendix" class="lesson-card" data-part="7">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-4">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Apéndice · Págs. 68–71</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Chord / Scale Reference Chart (Relación Acorde – Escala)</h3>
            <p class="text-sm text-slate-600 mt-1">Opciones primarias y secundarias (superposición de escalas) para improvisar sobre cualquier familia de acordes.</p>
          </div>
          <div class="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs text-slate-700 mb-4 space-y-1.5">
            <p><strong>Superposición (Pág. 68):</strong> Tocar una pentatónica menor desde la <strong>3.ª</strong> de <code>Cmaj7</code> (<code>E-G-A-B-D</code>) produce un color <code>Cmaj6/9</code>. Tocarla desde la <strong>7.ª</strong> (<code>B-D-E-F#-A</code>) produce una sonoridad <strong>Lidia</strong> por el <code>#4</code> (<code>F#</code>).</p>
            <p><strong>Nota:</strong> Las opciones asumen que los acordes funcionan como tónica; en progresiones de jazz puedes agrupar varios acordes dentro de un mismo centro tonal.</p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs sm:text-sm border-collapse border border-slate-200">
              <thead>
                <tr class="bg-slate-100 text-slate-800">
                  <th class="border border-slate-200 px-3 py-2 text-left">Tipo de Acorde (Chord Type)</th>
                  <th class="border border-slate-200 px-3 py-2 text-left">Opciones de Escala (Scale Choices)</th>
                </tr>
              </thead>
              <tbody>
                ${LATARSKI_CHORD_SCALE_CHART.map(r => `
                  <tr>
                    <td class="border border-slate-200 px-3 py-2 font-mono-tab font-bold text-amber-800 align-top">${r[0]}</td>
                    <td class="border border-slate-200 px-3 py-2 text-slate-700">${r[1]}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;

      root.innerHTML = html;
      applyViewModeVisibility();
    }

    /* =========================================================================
       9. PARTE IV: DIAPASÓN COMPLETO + CONSTRUCTOR DE ACORDES Y PROGRESIONES
       ========================================================================= */
    const fbState = {
      source: 'crespo',            // 'crespo' | 'latarski' | 'chords'
      crespoIdx: 0,
      crespoKeyPc: 0,
      crespoFormula: 'all',        // 'all' | '1'..'5'
      latarskiIdx: 2,              // Major 7th
      latarskiDivision: 'scale',   // 'chord' | 'arpeggio' | 'scale'
      latarskiForm: 'all',         // 'all' | '1'..'5'
      showOutsideDimmed: true,
      chordMode: 'progression',    // 'single' | 'progression'
      chordKeyPc: 0,
      chordTypeId: 'maj',
      chordVoicingStyle: 'triads', // 'open' | 'triads' | 'barre' | 'seventh'
      triadStringSet: '1-3',       // '1-3' | '2-4' | '3-5' | '4-6'
      progressionId: 'ii_V_I',
      progActiveStep: 'all',       // 'all' | '0'..'3'
      customProg: [
        { semi: 0, typeId: 'maj7' },
        { semi: 9, typeId: 'm7' },
        { semi: 2, typeId: 'm7' },
        { semi: 7, typeId: '7' }
      ],
      showShapeLines: true,
      showVoiceLeading: true,
      // Estado específico para Modo Piano en Parte IV
      pianoCrespoFocus: 'all',      // 'all' | 'central'
      pianoLatarskiInv: '0',        // 'all' | '0' | '1' | '2' | '3'
      pianoVoicingStyle: 'closed'   // 'closed' | 'triads' | 'spread' | 'drop2'
    };

    // El generador de Acordes del Diapasón Completo se nutre directamente del catálogo unificado de Parte III
    const CHORD_BUILDER_TYPES = CHORD_LIBRARY_CATALOG;

    const CHORD_PROGRESSIONS = [
      {
        id: 'ii_V_I',
        name: 'II – V – I (Mayor · Jazz)',
        steps: [
          { semi: 2, typeId: 'm7',   roman: 'IIm7' },
          { semi: 7, typeId: '7',    roman: 'V7' },
          { semi: 0, typeId: 'maj7', roman: 'Imaj7' }
        ]
      },
      {
        id: 'ii_V_i_min',
        name: 'IIø – V7 – Im7 (Menor · Jazz)',
        steps: [
          { semi: 2, typeId: 'm7b5', roman: 'IIø' },
          { semi: 7, typeId: '7',    roman: 'V7' },
          { semi: 0, typeId: 'm7',   roman: 'Im7' }
        ]
      },
      {
        id: 'I_V_vi_IV',
        name: 'I – V – vi – IV (Pop / Rock)',
        steps: [
          { semi: 0, typeId: 'maj', roman: 'I' },
          { semi: 7, typeId: 'maj', roman: 'V' },
          { semi: 9, typeId: 'min', roman: 'vi' },
          { semi: 5, typeId: 'maj', roman: 'IV' }
        ]
      },
      {
        id: 'I_vi_ii_V',
        name: 'I – vi – II – V (Turnaround)',
        steps: [
          { semi: 0, typeId: 'maj7', roman: 'Imaj7' },
          { semi: 9, typeId: 'm7',   roman: 'VIm7' },
          { semi: 2, typeId: 'm7',   roman: 'IIm7' },
          { semi: 7, typeId: '7',    roman: 'V7' }
        ]
      },
      {
        id: 'blues_I_IV_V',
        name: 'I7 – IV7 – V7 (Blues)',
        steps: [
          { semi: 0, typeId: '7', roman: 'I7' },
          { semi: 5, typeId: '7', roman: 'IV7' },
          { semi: 7, typeId: '7', roman: 'V7' }
        ]
      },
      {
        id: 'I_IV_V',
        name: 'I – IV – V (Cadencia Clásica)',
        steps: [
          { semi: 0, typeId: 'maj', roman: 'I' },
          { semi: 5, typeId: 'maj', roman: 'IV' },
          { semi: 7, typeId: 'maj', roman: 'V' }
        ]
      },
      {
        id: 'custom',
        name: 'Progresión Personalizada (4 Acordes)',
        steps: []
      }
    ];

    const SHAPE_PALETTE = [
      { line: '#d97706', border: '#b45309', badgeBg: '#9a3412' },
      { line: '#2563eb', border: '#1d4ed8', badgeBg: '#1d4ed8' },
      { line: '#059669', border: '#047857', badgeBg: '#047857' },
      { line: '#7c3aed', border: '#6d28d9', badgeBg: '#6d28d9' }
    ];

    const TRIAD_STRING_SETS = {
      '1-3': [3, 4, 5],
      '2-4': [2, 3, 4],
      '3-5': [1, 2, 3],
      '4-6': [0, 1, 2]
    };

    function getChordBuilderObj(typeId) {
      return CHORD_BUILDER_TYPES.find(c => c.id === typeId) || CHORD_BUILDER_TYPES[0];
    }

    function buildOpenVoicing(tones, rootPc, chordId = null, customShapeKey = null) {
      const nStr = STRING_OPEN_MIDI.length;
      const shapeKey = customShapeKey || (chordId ? `${rootPc}_${chordId}` : null);
      if (currentInstrument === 'guitar' && nStr === 6 && shapeKey && OPEN_CHORD_SHAPES[shapeKey]) {
        const tpl = OPEN_CHORD_SHAPES[shapeKey];
        const byPc = new Map(tones.map(t => [t.pc, t]));
        const notes = [], mutedStrings = [];
        let valid = true;
        for (let s = 0; s < 6; s++) {
          const baseF = tpl.frets[s];
          if (baseF === null || baseF === undefined) {
            mutedStrings.push(s);
            continue;
          }
          const f = baseF + (STD_OPEN_MIDI[s] - STRING_OPEN_MIDI[s]);
          if (f < 0 || f > 5) { valid = false; break; }
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          const info = byPc.get(pc);
          if (!info) { valid = false; break; }
          notes.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
        }
        if (valid && notes.length >= 2) {
          let barreFret = null, barreStrings = [];
          if (tpl.barre && currentTuningId === 'standard') {
            barreFret = tpl.barre[0];
            barreStrings = tpl.barre[1];
          }
          return { notes, mutedStrings, barreFret, barreStrings };
        }
      }

      const byPc = new Map(tones.map(t => [t.pc, t]));
      let bassStr = -1, bassFret = 99;
      const maxBassSearch = Math.min(2, Math.max(0, nStr - 2));
      for (let s = 0; s <= maxBassSearch; s++) {
        for (let f = 0; f <= 4; f++) {
          const pc = ((STRING_OPEN_MIDI[s] + f) % 12 + 12) % 12;
          if (pc === rootPc && f < bassFret) { bassStr = s; bassFret = f; break; }
        }
        if (bassStr >= 0) break;
      }
      if (bassStr < 0) bassStr = 0;

      const notes = [], mutedStrings = [], usedPcs = new Set();
      for (let s = 0; s < bassStr; s++) mutedStrings.push(s);

      for (let s = bassStr; s < nStr; s++) {
        const cands = [];
        for (let f = 0; f <= 4; f++) {
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          if (byPc.has(pc)) {
            const info = byPc.get(pc);
            cands.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
          }
        }
        if (!cands.length) { mutedStrings.push(s); continue; }
        const pick = (s === bassStr)
          ? (cands.find(c => c.isRoot) || cands[0])
          : (cands.find(c => !usedPcs.has(c.pc) && (c.deg === '3' || c.deg === 'b3'))
            || cands.find(c => !usedPcs.has(c.pc) && (c.deg === '7' || c.deg === 'b7' || c.deg === 'bb7'))
            || cands.find(c => !usedPcs.has(c.pc) && c.deg !== '5')
            || cands.find(c => c.fret === 0 && !usedPcs.has(c.pc))
            || cands.find(c => !usedPcs.has(c.pc))
            || cands.find(c => c.fret === 0)
            || cands[0]);
        notes.push(pick);
        usedPcs.add(pick.pc);
      }
      return { notes, mutedStrings, barreFret: null, barreStrings: [] };
    }

    function buildTriadVoicings(tones, rootPc, stringSetKey = '1-3', targetCenterFret = null) {
      const nStr = STRING_OPEN_MIDI.length;
      const triadTones = tones.slice(0, 3);
      let strings;
      if (nStr === 4) {
        const bass4Sets = { '1-3': [1, 2, 3], '2-4': [0, 1, 2] };
        strings = bass4Sets[stringSetKey] || [1, 2, 3];
      } else if (nStr === 5) {
        const bass5Sets = { '1-3': [2, 3, 4], '2-4': [1, 2, 3], '3-5': [0, 1, 2] };
        strings = bass5Sets[stringSetKey] || [2, 3, 4];
      } else {
        strings = TRIAD_STRING_SETS[stringSetKey] || [3, 4, 5];
      }
      const byPc = new Map(triadTones.map(t => [t.pc, t]));
      const reqPcs = triadTones.map(t => t.pc);

      const perString = strings.map(s => {
        const list = [];
        for (let f = 0; f <= 19; f++) {
          const midi = STRING_OPEN_MIDI[s] + f;
          const pc = ((midi % 12) + 12) % 12;
          if (byPc.has(pc)) {
            const info = byPc.get(pc);
            list.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
          }
        }
        return list;
      });

      const found = [];
      for (const n0 of perString[0]) {
        for (const n1 of perString[1]) {
          if (n1.pc === n0.pc) continue;
          for (const n2 of perString[2]) {
            if (n2.pc === n0.pc || n2.pc === n1.pc) continue;
            const pcs = new Set([n0.pc, n1.pc, n2.pc]);
            if (reqPcs.every(p => pcs.has(p))) {
              const frets = [n0.fret, n1.fret, n2.fret];
              const minF = Math.min(...frets), maxF = Math.max(...frets);
              if (maxF - minF <= 4) {
                const invName = n0.isRoot ? 'Fund.' : (n0.deg.includes('3') || n0.deg === '4' ? '1.ª Inv.' : '2.ª Inv.');
                found.push({
                  notes: [n0, n1, n2],
                  mutedStrings: allStringIndices().filter(s => !strings.includes(s)),
                  minF, maxF, center: (minF + maxF) / 2, invName,
                  barreFret: null, barreStrings: []
                });
              }
            }
          }
        }
      }
      found.sort((a, b) => a.center - b.center);

      if (targetCenterFret !== null) {
        if (!found.length) return [];
        let best = found[0], bestDist = Math.abs(found[0].center - targetCenterFret);
        found.forEach(v => {
          const d = Math.abs(v.center - targetCenterFret);
          if (d < bestDist) { best = v; bestDist = d; }
        });
        return [best];
      }

      const spaced = [];
      found.forEach(v => {
        if (!spaced.length || v.minF > spaced[spaced.length - 1].maxF + 1) spaced.push(v);
      });
      return spaced.slice(0, 4);
    }

    function buildBarreVoicings(tones, rootPc, targetCenterFret = null) {
      const nStr = STRING_OPEN_MIDI.length;
      const byPc = new Map(tones.map(t => [t.pc, t]));
      const results = [];

      const buildAtBarre = (bassStr, barreFret) => {
        const notes = [], mutedStrings = [], usedPcs = new Set();
        for (let s = 0; s < bassStr; s++) mutedStrings.push(s);

        for (let s = bassStr; s < nStr; s++) {
          const cands = [];
          for (let f = barreFret; f <= Math.min(20, barreFret + 3); f++) {
            const midi = STRING_OPEN_MIDI[s] + f;
            const pc = ((midi % 12) + 12) % 12;
            if (byPc.has(pc)) {
              const info = byPc.get(pc);
              cands.push({ string: s, fret: f, midi, pc, deg: info.deg, note: info.note, isRoot: pc === rootPc });
            }
          }
          if (!cands.length) { mutedStrings.push(s); continue; }
          const pick = (s === bassStr)
            ? (cands.find(c => c.fret === barreFret && c.isRoot) || cands[0])
            : (cands.find(c => !usedPcs.has(c.pc)) || cands.find(c => c.fret === barreFret) || cands[0]);
          notes.push(pick);
          usedPcs.add(pick.pc);
        }

        const barreStrings = notes.filter(n => n.fret === barreFret).map(n => n.string);
        const frets = notes.map(n => n.fret);
        const minF = Math.min(...frets), maxF = Math.max(...frets);
        return {
          notes, mutedStrings, minF, maxF, center: (minF + maxF) / 2,
          invName: `Barra ${nStr - bassStr}.ª (Tr. ${barreFret})`,
          barreFret: barreStrings.length >= 2 ? barreFret : null,
          barreStrings
        };
      };

      [0, 1].filter(b => b < nStr - 1).forEach(bassStr => {
        for (let f = 1; f <= 16; f++) {
          const pc = ((STRING_OPEN_MIDI[bassStr] + f) % 12 + 12) % 12;
          if (pc === rootPc) results.push(buildAtBarre(bassStr, f));
        }
      });

      results.sort((a, b) => a.center - b.center);
      if (targetCenterFret !== null) {
        if (!results.length) return [];
        let best = results[0], bestDist = Math.abs(results[0].center - targetCenterFret);
        results.forEach(v => {
          const d = Math.abs(v.center - targetCenterFret);
          if (d < bestDist) { best = v; bestDist = d; }
        });
        return [best];
      }

      const spaced = [];
      results.forEach(v => {
        if (!spaced.length || v.minF > spaced[spaced.length - 1].maxF + 1) spaced.push(v);
      });
      return spaced.slice(0, 3);
    }

    function buildSeventhVoicings(tones, rootPc, targetCenterFret = null) {
      const targetZones = targetCenterFret !== null
        ? [Math.max(1, Math.round(targetCenterFret - 2))]
        : [1, 6, 11, 16];

      const results = [];
      targetZones.forEach((sFret, idx) => {
        const eFret = Math.min(20, sFret + 4);
        const { notesList, mutedStrings } = buildChordVoicing(tones, sFret, eFret, rootPc, idx % 2 === 0 ? 0 : 1);
        if (notesList.length >= 3) {
          const frets = notesList.map(n => n.fret);
          const minF = Math.min(...frets), maxF = Math.max(...frets);
          results.push({
            notes: notesList, mutedStrings, minF, maxF, center: (minF + maxF) / 2,
            invName: `Pos. ${idx + 1} (Tr. ${minF}–${maxF})`,
            barreFret: null, barreStrings: []
          });
        }
      });
      return results;
    }

    function buildSingleChordShapes(typeId, rootPc, voicingStyle, triadStringSet) {
      const chordObj = getChordBuilderObj(typeId);
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const tones = buildTransposedTones(chordObj.tones, rootPc, keyObj.preferFlats);
      const fullSym = `${keyObj.sym}${chordObj.sym}`;

      let voicings = [];
      if (typeId === '5') {
        voicings = buildPowerChordVoicings(tones, rootPc, null);
      } else if (voicingStyle === 'open') {
        const v = buildOpenVoicing(tones, rootPc, typeId);
        const fr = v.notes.map(n => n.fret);
        voicings = [{ ...v, minF: Math.min(...fr), maxF: Math.max(...fr), invName: 'Abierta' }];
      } else if (voicingStyle === 'triads') {
        voicings = buildTriadVoicings(tones, rootPc, triadStringSet, null);
      } else if (voicingStyle === 'barre') {
        voicings = buildBarreVoicings(tones, rootPc, null);
      } else {
        voicings = buildSeventhVoicings(tones, rootPc, null);
      }

      return {
        tones, fullSym, chordObj,
        shapes: voicings.map((v, i) => {
          const pal = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
          return {
            label: `${fullSym} · ${v.invName}`,
            color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
            notes: v.notes, mutedStrings: v.mutedStrings,
            minF: v.minF, maxF: v.maxF,
            barreFret: v.barreFret, barreStrings: v.barreStrings || []
          };
        })
      };
    }

    function buildProgressionShapes(progressionId, rootPc, voicingStyle, triadStringSet) {
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const prog = CHORD_PROGRESSIONS.find(p => p.id === progressionId) || CHORD_PROGRESSIONS[0];
      const steps = progressionId === 'custom'
        ? fbState.customProg.map((st, idx) => ({ ...st, roman: `Acorde ${idx + 1}` }))
        : prog.steps;

      const zoneCenters = steps.length === 3 ? [3, 9, 15] : [2, 7, 12, 17];
      const shapes = [];

      steps.forEach((st, idx) => {
        const chordPc = (rootPc + st.semi) % 12;
        const chordKeyObj = LATARSKI_KEYS.find(k => k.pc === chordPc) || LATARSKI_KEYS[0];
        const chordObj = getChordBuilderObj(st.typeId);
        const tones = buildTransposedTones(chordObj.tones, chordPc, keyObj.preferFlats);
        const fullSym = `${chordKeyObj.sym}${chordObj.sym}`;
        const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
        const centerTarget = zoneCenters[idx] ?? (3 + idx * 5);

        let v = null;
        if (st.typeId === '5') {
          v = buildPowerChordVoicings(tones, chordPc, centerTarget)[0];
        } else if (voicingStyle === 'open') {
          if (idx === 0 || fbState.progActiveStep !== 'all') {
            v = buildOpenVoicing(tones, chordPc, st.typeId);
          } else {
            const bv = buildBarreVoicings(tones, chordPc, centerTarget);
            v = bv[0] || buildOpenVoicing(tones, chordPc, st.typeId);
          }
        } else if (voicingStyle === 'triads') {
          v = buildTriadVoicings(tones, chordPc, triadStringSet, centerTarget)[0];
        } else if (voicingStyle === 'barre') {
          v = buildBarreVoicings(tones, chordPc, centerTarget)[0];
        } else {
          v = buildSeventhVoicings(tones, chordPc, centerTarget)[0];
        }

        if (v && v.notes && v.notes.length) {
          const fr = v.notes.map(n => n.fret);
          shapes.push({
            stepIndex: idx, roman: st.roman, fullSym, tones, chordPc,
            label: `${idx + 1}. ${fullSym} (${st.roman})`,
            color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
            notes: v.notes, mutedStrings: v.mutedStrings || [],
            minF: Math.min(...fr), maxF: Math.max(...fr),
            barreFret: v.barreFret || null, barreStrings: v.barreStrings || []
          });
        }
      });

      return { progName: prog.name, shapes };
    }

    function buildPianoSingleChordShapes(typeId, rootPc, voicingStyle) {
      const chordObj = getChordBuilderObj(typeId);
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const tones = buildTransposedTones(chordObj.tones, rootPc, keyObj.preferFlats);
      const fullSym = `${keyObj.sym}${chordObj.sym}`;
      const invNames = ['Fund.', '1.ª Inv.', '2.ª Inv.', '3.ª Inv.'];
      const bases = [36, 48, 60, 72];
      const count = Math.min(tones.length, 4);
      const shapes = [];

      for (let i = 0; i < count; i++) {
        const notes = buildPianoInversionNotes(tones, rootPc, i, bases[i], voicingStyle);
        const pal = SHAPE_PALETTE[i % SHAPE_PALETTE.length];
        shapes.push({
          label: `${fullSym} · ${invNames[i]}`,
          color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
          notes
        });
      }
      return { tones, fullSym, chordObj, shapes };
    }

    function buildPianoProgressionShapes(progressionId, rootPc, voicingStyle) {
      const keyObj = LATARSKI_KEYS.find(k => k.pc === rootPc) || LATARSKI_KEYS[0];
      const prog = CHORD_PROGRESSIONS.find(p => p.id === progressionId) || CHORD_PROGRESSIONS[0];
      const steps = progressionId === 'custom'
        ? fbState.customProg.map((st, idx) => ({ ...st, roman: `Acorde ${idx + 1}` }))
        : prog.steps;

      const baseOctaves = steps.length === 3 ? [48, 60, 72] : [36, 48, 60, 72];
      const shapes = [];

      steps.forEach((st, idx) => {
        const chordPc = (rootPc + st.semi) % 12;
        const chordKeyObj = LATARSKI_KEYS.find(k => k.pc === chordPc) || LATARSKI_KEYS[0];
        const chordObj = getChordBuilderObj(st.typeId);
        const tones = buildTransposedTones(chordObj.tones, chordPc, keyObj.preferFlats);
        const fullSym = `${chordKeyObj.sym}${chordObj.sym}`;
        const pal = SHAPE_PALETTE[idx % SHAPE_PALETTE.length];
        const notes = buildPianoInversionNotes(tones, chordPc, 0, baseOctaves[idx] || 60, voicingStyle);

        shapes.push({
          stepIndex: idx, roman: st.roman, fullSym, tones, chordPc,
          label: `${idx + 1}. ${fullSym} (${st.roman})`,
          color: pal.line, border: pal.border, badgeBg: pal.badgeBg,
          notes
        });
      });

      return { progName: prog.name, shapes };
    }

    function renderHorizontalFretboardSVG({
      tones, rootPc, highlightWin = null, highlightLabel = '',
      exactNotes = null, mutedStrings = [], showOutsideDimmed = true,
      chordShapes = null, showShapeLines = true, showVoiceLeading = true,
      positionBrackets = null
    }) {
      const nStr = STRING_OPEN_MIDI.length;
      const totalFrets = 22;
      const marginLeft = 88, marginRight = 28, marginTop = 50;
      const marginBottom = positionBrackets ? 58 : 36;
      const stringGap = nStr <= 4 ? 46 : 40;
      const neckH = (nStr - 1) * stringGap;

      const fretX = [marginLeft];
      let curX = marginLeft;
      for (let f = 1; f <= totalFrets; f++) {
        curX += Math.max(44, 66 - f * 0.85);
        fretX.push(curX);
      }

      const width = curX + marginRight;
      const height = marginTop + neckH + marginBottom;
      const serifFont = "'Plus Jakarta Sans', system-ui, sans-serif";
      const mutedSet = new Set(mutedStrings);
      const th = getSvgTheme();

      const getFretCenterX = (f) => f === 0 ? marginLeft - 26 : (fretX[f - 1] + fretX[f]) / 2;
      const getStringY = (s) => marginTop + (nStr - 1 - s) * stringGap;

      let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img">`;
      svg += `<defs>
        <marker id="vlArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${th.muted}"/>
        </marker>
      </defs>`;

      // Fondo del mástil
      svg += `<rect x="${marginLeft}" y="${marginTop}" width="${curX - marginLeft}" height="${neckH}" fill="${th.neckBg}" stroke="${th.neckBorder}" stroke-width="1"/>`;

      // Ventana resaltada (Escalas / Fórmulas)
      if (!chordShapes && highlightWin) {
        const [ws, we] = highlightWin;
        const rx = fretX[Math.max(0, ws - 1)];
        const rxEnd = fretX[Math.min(totalFrets, we)];
        svg += `<rect x="${rx}" y="${marginTop - 4}" width="${rxEnd - rx}" height="${neckH + 8}" rx="6" fill="${th.hlWinFill}" fill-opacity="${th.hlWinOpacity}" stroke="${th.hlWinStroke}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
        if (highlightLabel) {
          svg += `<text x="${(rx + rxEnd) / 2}" y="${marginTop - 13}" text-anchor="middle" font-family="${serifFont}" font-size="13" font-weight="800" fill="${th.accent}">${highlightLabel}</text>`;
        }
      }

      // Cajas y etiquetas para Acordes / Progresiones
      if (chordShapes && chordShapes.length) {
        chordShapes.forEach(sh => {
          const xStart = sh.minF === 0 ? marginLeft - 38 : fretX[Math.max(0, sh.minF - 1)] + 2;
          const xEnd = fretX[Math.min(totalFrets, Math.max(1, sh.maxF))] - 2;
          const boxW = Math.max(44, xEnd - xStart);
          const midX = xStart + boxW / 2;
          svg += `<rect x="${xStart}" y="${marginTop - 5}" width="${boxW}" height="${neckH + 10}" rx="8" fill="${sh.color}" fill-opacity="${oledMode ? '0.13' : '0.09'}" stroke="${sh.color}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
          svg += `<rect x="${midX - 58}" y="${marginTop - 32}" width="116" height="20" rx="10" fill="${sh.badgeBg}"/>`;
          svg += `<text x="${midX}" y="${marginTop - 18}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="700" fill="#ffffff">${sh.label}</text>`;
        });
      }

      // Inlays
      const singleDots = [3, 5, 7, 9, 15, 17, 19, 21];
      singleDots.forEach(f => {
        svg += `<circle cx="${getFretCenterX(f)}" cy="${marginTop + neckH / 2}" r="5.5" fill="${th.dotLight}"/>`;
      });
      svg += `<circle cx="${getFretCenterX(12)}" cy="${(marginTop + neckH * 0.28).toFixed(1)}" r="5.5" fill="${th.dot12}"/>`;
      svg += `<circle cx="${getFretCenterX(12)}" cy="${(marginTop + neckH * 0.72).toFixed(1)}" r="5.5" fill="${th.dot12}"/>`;

      // Trastes
      for (let f = 1; f <= totalFrets; f++) {
        const x = fretX[f];
        svg += `<line x1="${x}" y1="${marginTop}" x2="${x}" y2="${marginTop + neckH}" stroke="${th.fretLine}" stroke-width="1.35"/>`;
        const isDot = singleDots.includes(f) || f === 12;
        svg += `<text x="${getFretCenterX(f)}" y="${marginTop + neckH + 22}" text-anchor="middle" font-family="${serifFont}" font-size="${isDot ? 14 : 12.5}" font-weight="${isDot ? 900 : 800}" fill="${isDot ? th.inkStrong : th.ink}">${f}</text>`;
      }
      svg += `<text x="${getFretCenterX(0)}" y="${marginTop + neckH + 22}" text-anchor="middle" font-family="${serifFont}" font-size="12.5" font-weight="800" fill="${th.ink}">0</text>`;

      // Cejuela
      svg += `<line x1="${marginLeft}" y1="${marginTop - 1}" x2="${marginLeft}" y2="${marginTop + neckH + 1}" stroke="${th.nut}" stroke-width="5" stroke-linecap="square"/>`;

      // Cuerdas
      for (let s = 0; s < nStr; s++) {
        const y = getStringY(s);
        const sw = currentInstrument === 'bass' ? (2.8 - s * 0.3) : (2.05 - s * 0.2);
        svg += `<line x1="${marginLeft}" y1="${y}" x2="${curX}" y2="${y}" stroke="${th.stringLine}" stroke-width="${Math.max(0.95, sw).toFixed(2)}"/>`;
        const sLbl = fmtStrName(STRING_NAMES[s]);
        svg += `<text x="20" y="${y + 4.5}" text-anchor="middle" font-family="${serifFont}" font-size="${sLbl.length >= 3 ? 11.5 : 14}" font-weight="900" fill="${th.inkStrong}">${sLbl}</text>`;
        if (mutedSet.has(s)) {
          svg += `<text x="${marginLeft - 24}" y="${y + 5}" text-anchor="middle" font-family="${serifFont}" font-size="15.5" font-weight="900" fill="${th.mutedX}">X</text>`;
        }
      }

      // Renderizado de Acordes / Progresiones con líneas automáticas
      if (chordShapes && chordShapes.length) {
        if (showVoiceLeading && chordShapes.length > 1) {
          for (let i = 0; i < chordShapes.length - 1; i++) {
            const a = chordShapes[i], b = chordShapes[i + 1];
            const aRoot = a.notes.find(n => n.isRoot) || a.notes[0];
            const bRoot = b.notes.find(n => n.isRoot) || b.notes[0];
            const x1 = getFretCenterX(a.maxF) + 18;
            const y1 = getStringY(aRoot.string);
            const x2 = getFretCenterX(b.minF) - 18;
            const y2 = getStringY(bRoot.string);
            if (x2 > x1 + 6) {
              const mx = (x1 + x2) / 2;
              const my = Math.min(y1, y2) - 22;
              svg += `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${th.muted}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#vlArrow)" opacity="0.85"/>`;
            }
          }
        }

        chordShapes.forEach(sh => {
          const sortedNotes = [...sh.notes].sort((a, b) => a.string - b.string);

          if (sh.barreFret !== null && sh.barreStrings && sh.barreStrings.length >= 2) {
            const bx = getFretCenterX(sh.barreFret);
            const minS = Math.min(...sh.barreStrings);
            const maxS = Math.max(...sh.barreStrings);
            const yTop = getStringY(maxS) - 14;
            const yBot = getStringY(minS) + 14;
            svg += `<rect x="${bx - 13}" y="${yTop}" width="26" height="${yBot - yTop}" rx="13" fill="${sh.color}" fill-opacity="0.28" stroke="${sh.color}" stroke-width="2"/>`;
          }

          if (showShapeLines && sortedNotes.length >= 2) {
            const pts = sortedNotes.map(n => `${getFretCenterX(n.fret)},${getStringY(n.string)}`).join(' ');
            svg += `<polyline points="${pts}" fill="none" stroke="${sh.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>`;
          }

          sortedNotes.forEach(n => {
            const cx = getFretCenterX(n.fret);
            const cy = getStringY(n.string);
            const hlColors = getNotePillColors(n.deg, n.isRoot);
            const hasIntervalHl = !n.isRoot && hlColors.fill !== th.pillBg;
            const fill = n.isRoot ? sh.badgeBg : (hasIntervalHl ? hlColors.fill : th.pillBg);
            const stroke = n.isRoot ? sh.border : (hasIntervalHl ? hlColors.stroke : sh.color);
            const textFill = (n.isRoot || hasIntervalHl) ? '#ffffff' : th.pillText;
            const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);

            svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;">${renderNoteCircleSVG(cx, cy, 15.5, n.deg, n.note, { fill, stroke, textFill }, 1.9)}</g>`;
          });
        });

        svg += `</svg>`;
        return svg;
      }

      // Modo Escalas / Fórmulas
      const notesToDraw = exactNotes
        ? exactNotes.map(n => ({ ...n, inFocus: true }))
        : getWindowNotes(tones, 0, totalFrets, rootPc).map(n => ({
            ...n,
            inFocus: !highlightWin || (n.fret >= highlightWin[0] && n.fret <= highlightWin[1])
          }));

      notesToDraw.forEach(n => {
        if (!n.inFocus && !showOutsideDimmed) return;
        const cx = getFretCenterX(n.fret);
        const cy = getStringY(n.string);
        const colors = getNotePillColors(n.deg, n.isRoot);
        const midi = typeof n.midi === 'number' ? n.midi : (STRING_OPEN_MIDI[n.string] + n.fret);
        svg += `<g class="fb-note-hit" data-midi="${midi}" style="cursor:pointer;" opacity="${n.inFocus ? '1' : '0.24'}">`;
        svg += renderNoteCircleSVG(cx, cy, 15.5, n.deg, n.note, colors, 1.8);
        svg += `</g>`;
      });

      // Corchetes de posiciones (1, 3, 5 arriba · 2, 4, 6 abajo, estilo Don Latarski)
      if (positionBrackets && positionBrackets.length) {
        positionBrackets.forEach(pb => {
          const [ws, we] = pb.win;
          const x1 = fretX[Math.max(0, ws - 1)] + 2;
          const x2 = fretX[Math.min(totalFrets, we)] - 2;
          const midX = (x1 + x2) / 2;
          const isTop = pb.formNum % 2 === 1;
          if (isTop) {
            const yLine = marginTop - 16;
            svg += `<polyline points="${x1},${marginTop - 5} ${x1},${yLine} ${x2},${yLine} ${x2},${marginTop - 5}" fill="none" stroke="${th.accent}" stroke-width="1.6"/>`;
            svg += `<rect x="${midX - 12}" y="${yLine - 9}" width="24" height="17" rx="4" fill="${th.neckBg}" stroke="${th.accent}" stroke-width="1.4"/>`;
            svg += `<text x="${midX}" y="${yLine + 3.5}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="800" fill="${th.accent}">${pb.formNum}</text>`;
          } else {
            const yLine = marginTop + neckH + 40;
            svg += `<polyline points="${x1},${marginTop + neckH + 29} ${x1},${yLine} ${x2},${yLine} ${x2},${marginTop + neckH + 29}" fill="none" stroke="${th.muted}" stroke-width="1.6"/>`;
            svg += `<rect x="${midX - 12}" y="${yLine - 8}" width="24" height="17" rx="4" fill="${th.neckBg}" stroke="${th.muted}" stroke-width="1.4"/>`;
            svg += `<text x="${midX}" y="${yLine + 4.5}" text-anchor="middle" font-family="${serifFont}" font-size="11.5" font-weight="800" fill="${th.ink}">${pb.formNum}</text>`;
          }
        });
      }

      svg += `</svg>`;
      return svg;
    }


    /* =========================================================================
       10. PANELES INTERACTIVOS GLOBALES, SIDEBAR, NAVEGACIÓN Y TEMA OLED
       ========================================================================= */
        /* =========================================================================
       9B. PARTE V: TÉCNICA & SHRED (JOHN PETRUCCI & MOISÉS OLVERA)
       ========================================================================= */
    const TECH_TOKEN_SET = new Set(['H','P','h','p','T','PM','REST','NH','PH','AH','S','B','V','Π','7+#4','7+3','SL','TAP','VIB','PALM']);

    function mapNoteToActiveNeck(origStr, origFret, shiftDelta, usedStrSet) {
      const nStr = STRING_OPEN_MIDI.length;
      const isBass = currentInstrument === 'bass';
      if (!isBass && shiftDelta === 0 && origStr >= 0 && origStr < nStr) {
        return { string: origStr, fret: origFret, midi: STRING_OPEN_MIDI[origStr] + origFret };
      }

      const refOpen = (!isBass && origStr >= 0 && origStr < nStr)
        ? STRING_OPEN_MIDI[origStr]
        : (STD_OPEN_MIDI[origStr] ?? (40 + origStr * 5));
      let targetMidi = refOpen + origFret + shiftDelta;

      if (!isBass && origStr >= 0 && origStr < nStr) {
        const directFret = targetMidi - STRING_OPEN_MIDI[origStr];
        if (directFret >= 0 && directFret <= 22 && !usedStrSet.has(origStr)) {
          return { string: origStr, fret: directFret, midi: targetMidi };
        }
      }

      if (isBass) {
        targetMidi -= 12;
      }

      const minNeck = STRING_OPEN_MIDI[0];
      const maxNeck = STRING_OPEN_MIDI[nStr - 1] + 21;
      while (targetMidi > maxNeck) targetMidi -= 12;
      while (targetMidi < minNeck) targetMidi += 12;

      const prefFret = Math.min(14, Math.max(0, origFret + (isBass ? 0 : shiftDelta)));
      let best = null;
      let bestScore = 1e9;
      for (const octShift of [0, -12, 12]) {
        const m = targetMidi + octShift;
        for (let s = 0; s < nStr; s++) {
          const f = m - STRING_OPEN_MIDI[s];
          if (f < 0 || f > 22) continue;
          const dupPenalty = usedStrSet.has(s) ? 1000 : 0;
          const strPenalty = Math.abs(s - Math.min(origStr, nStr - 1)) * 2.5;
          const fretPenalty = Math.abs(f - prefFret);
          const octPenalty = octShift === 0 ? 0 : 14;
          const score = dupPenalty + strPenalty + fretPenalty + octPenalty;
          if (score < bestScore) {
            bestScore = score;
            best = { string: s, fret: f, midi: m };
          }
        }
      }
      if (best) return best;
      const safeS = Math.max(0, Math.min(nStr - 1, origStr));
      const safeF = Math.max(0, Math.min(22, origFret));
      return { string: safeS, fret: safeF, midi: STRING_OPEN_MIDI[safeS] + safeF };
    }

    function maybeTransposeTechLabel(tech, transposePc, preferFlats) {
      if (!tech || !transposePc || TECH_TOKEN_SET.has(tech.trim())) return tech;
      return transposeChordText(tech, transposePc, preferFlats);
    }

    function normalizeTechEvent(item, opts = {}) {
      const defaultDur = opts.triplet ? (1 / 3) : 0.25;
      const transposePc = ((Number(opts.transposePc) || 0) % 12 + 12) % 12;
      const shiftDelta = opts._shiftDelta !== undefined ? opts._shiftDelta : transposePc;
      const preferFlats = !!opts.preferFlats;
      const needsAdapt = shiftDelta !== 0 || currentInstrument === 'bass';

      if (item && item.rest) {
        return {
          isRest: true,
          durBeats: Number(item.durBeats) > 0 ? Number(item.durBeats) : 0.5,
          tech: item.tech || 'REST',
          pick: '',
          tupletLabel: item.tupletLabel || '',
          octaveShift: item.octaveShift || '',
          pm: false,
          vib: false,
          wideVib: false,
          bend: '',
          slideIn: '',
          slideOut: '',
          notes: []
        };
      }

      if (item && !Array.isArray(item) && item.chord) {
        const usedStr = new Set();
        const chordNotes = item.chord.map(entry => {
          const [sOrig, fOrig, nMeta] = Array.isArray(entry)
            ? [entry[0], entry[1], entry[2] || {}]
            : [entry.string, entry.fret, entry];
          const mapped = needsAdapt
            ? mapNoteToActiveNeck(sOrig, fOrig, shiftDelta, usedStr)
            : { string: sOrig, fret: fOrig, midi: STRING_OPEN_MIDI[sOrig] + fOrig };
          usedStr.add(mapped.string);
          const pc = ((mapped.midi % 12) + 12) % 12;
          return {
            string: mapped.string,
            fret: mapped.fret,
            midi: mapped.midi,
            pc,
            deg: nMeta.deg || '',
            note: pcToNote(pc, preferFlats),
            isRoot: !!nMeta.isRoot,
            ghost: !!nMeta.ghost,
            harmonic: nMeta.harmonic || '',
            bend: nMeta.bend || '',
            slideIn: nMeta.slideIn || '',
            slideOut: nMeta.slideOut || '',
            trill: !!nMeta.trill,
            tremolo: !!nMeta.tremolo
          };
        });
        const first = chordNotes[0] || { string: 0, fret: 0, midi: STRING_OPEN_MIDI[0], pc: 0, note: 'E', isRoot: false };
        return {
          ...first,
          chord: chordNotes,
          notes: chordNotes,
          isRest: false,
          durBeats: Number(item.durBeats) > 0 ? Number(item.durBeats) : 1,
          tech: maybeTransposeTechLabel(item.tech || '', transposePc, preferFlats),
          pick: item.pick || '',
          bend: item.bend || '',
          vib: !!item.vib,
          wideVib: !!item.wideVib,
          pm: !!item.pm,
          slide: item.slide || '',
          slideIn: item.slideIn || '',
          slideOut: item.slideOut || '',
          tupletLabel: item.tupletLabel || '',
          octaveShift: item.octaveShift || '',
          whammy: item.whammy || ''
        };
      }

      const [sOrig, fOrig, tech = '', pick = '', extra = null] = item;
      const meta = extra && typeof extra === 'object' ? extra : {};
      const mapped = needsAdapt
        ? mapNoteToActiveNeck(sOrig, fOrig, shiftDelta, new Set())
        : { string: sOrig, fret: fOrig, midi: STRING_OPEN_MIDI[sOrig] + fOrig };
      const pc = ((mapped.midi % 12) + 12) % 12;

      // Normalizar técnicas de ligado: 'H' = hammer-on (slideIn legato), 'P' = pull-off (slideOut legato)
      let slideIn = meta.slideIn || '';
      let slideOut = meta.slideOut || '';
      let slide = meta.slide || '';
      let renderedTech = tech;

      if (tech === 'H' || tech === 'h') {
        slideIn = 'legato';
        renderedTech = '';
      } else if (tech === 'P' || tech === 'p') {
        slideIn = 'pull';
        renderedTech = '';
      } else {
        renderedTech = maybeTransposeTechLabel(renderedTech, transposePc, preferFlats);
      }

      const noteObj = {
        string: mapped.string,
        fret: mapped.fret,
        midi: mapped.midi,
        pc,
        deg: meta.deg || '',
        note: pcToNote(pc, preferFlats),
        isRoot: !!meta.isRoot,
        ghost: !!meta.ghost,
        harmonic: meta.harmonic || '',
        bend: meta.bend || '',
        slideIn,
        slideOut,
        trill: !!meta.trill,
        tremolo: !!meta.tremolo
      };

      return {
        ...noteObj,
        notes: [noteObj],
        isRest: false,
        durBeats: Number(meta.durBeats) > 0 ? Number(meta.durBeats) : defaultDur,
        tech: renderedTech,
        pick,
        bend: meta.bend || '',
        vib: !!meta.vib,
        wideVib: !!meta.wideVib,
        pm: !!meta.pm,
        slide,
        slideIn,
        slideOut,
        tupletLabel: meta.tupletLabel || '',
        octaveShift: meta.octaveShift || '',
        whammy: meta.whammy || '',
        tieToNext: !!meta.tieToNext
      };
    }

    function buildTechEvents(rawList, opts = {}) {
      const transposePc = ((Number(opts.transposePc) || 0) % 12 + 12) % 12;
      let shiftDelta = transposePc;
      if (transposePc !== 0) {
        const frets = [];
        rawList.forEach(item => {
          if (!item || item.rest) return;
          if (!Array.isArray(item) && item.chord) {
            item.chord.forEach(e => frets.push(Array.isArray(e) ? e[1] : e.fret));
          } else if (Array.isArray(item) && typeof item[1] === 'number') {
            frets.push(item[1]);
          }
        });
        if (frets.length) {
          const minF = Math.min(...frets);
          const maxF = Math.max(...frets);
          if ((maxF + shiftDelta > 20 || shiftDelta > 6) && minF + shiftDelta - 12 >= 0) {
            shiftDelta -= 12;
          }
        }
      }
      const effOpts = { ...opts, transposePc, _shiftDelta: shiftDelta };
      const evs = rawList.map(item => normalizeTechEvent(item, effOpts));
      let cursor = 0;
      evs.forEach((ev, idx) => {
        ev.index = idx;
        ev.startBeat = cursor;
        ev.endBeat = cursor + ev.durBeats;
        cursor = ev.endBeat;
      });
      return evs;
    }


    // Generadores exactos para los patrones repetitivos de Petrucci (Partes I–IV)
    function genMirrorSeq(strings, f1, f2, f3, f4) {
      const [s0, s1, s2, s3] = strings;
      return [
        [s0,f1],[s1,f2],[s2,f3],[s3,f4],
        [s0,f1],[s1,f3],[s2,f2],[s3,f4],
        [s0,f4],[s1,f3],[s2,f2],[s3,f1],
        [s0,f4],[s1,f2],[s2,f3],[s3,f1]
      ];
    }

    function genMirrorChords(strings, f1, f2, f3, f4) {
      const [s0, s1, s2, s3] = strings;
      return [
        { chord: [[s0,f1],[s1,f2],[s2,f3],[s3,f4]] },
        { chord: [[s0,f1],[s1,f3],[s2,f2],[s3,f4]] },
        { chord: [[s0,f4],[s1,f3],[s2,f2],[s3,f1]] },
        { chord: [[s0,f4],[s1,f2],[s2,f3],[s3,f1]] }
      ];
    }

    function genPetrucciEx4(rootFret, repeatEach = 1) {
      const r = rootFret;
      const base = [
        [0,r],[2,r+2],[1,r+2],[3,r+1],[2,r+2],[4,r],[3,r+1],[5,r],
        [5,r+4],[3,r+1],[4,r],[2,r+2],[3,r+1],[1,r+2],[2,r+2],[0,r]
      ];
      const out = [];
      let p = 0;
      base.forEach(([s, f]) => {
        for (let k = 0; k < repeatEach; k++) {
          out.push([s, f, '', p % 2 === 0 ? 'Π' : 'V']);
          p++;
        }
      });
      return out;
    }

    const A_MAJ_4TH = [
      [0,5],[0,7],[1,4],[1,5],[1,7],[2,4],[2,6],[2,7],
      [3,4],[3,6],[3,7],[4,5],[4,7],[5,4],[5,5]
    ];

    function genChromatic4NPS(startFret) {
      const f = startFret;
      const out = [];
      for (let s = 0; s < 4; s++) out.push([s,f],[s,f+1],[s,f+2],[s,f+3]);
      out.push([3,f+4],[3,f+3],[3,f+2],[3,f+1], [3,f+2],[3,f+3],[3,f+4],[3,f+5]);
      out.push([4,f+2],[4,f+3],[4,f+4],[4,f+5], [5,f+2],[5,f+3],[5,f+4],[5,f+5]);
      return out.map(([s, fr], i) => [s, fr, '', i % 2 === 0 ? 'Π' : 'V']);
    }

    const TECH_SECTIONS = [
      {
        id: 'sec-tech-intro',
        tag: 'Petrucci · Intro Music (Págs. 6–13)',
        title: '0. Intro Music — Jam de Apertura (Am / Dm)',
        desc: 'Transcripción completa del solo inicial de 8 páginas (Am / Dm): armónicos artificiales (A.H.), bends con liberación gradual, palanca (trem. bar), palm mute, notas fantasma, seisillos cromáticos y vibrato amplio.',
        exercises: [
          {
            title: 'Intro (Págs. 6–7) — Tema Principal en Am (A.H., Bends, P.M. y Slides)',
            bpm: 96, triplet: false, fullLength: true,
            note: 'Transcripción íntegra de págs. 6–7: armónico artificial (A.H. 8va) en 6.ª cuerda traste 3, melodía en 3.ª–2.ª cuerda, motivo rítmico con P.M. y semi-armónico, bends con grad. release y corrida de semicorcheas en pos. V–X.',
            raw: PETRUCCI_INTRO_P6_7_RAW
          },
          {
            title: 'Intro (Pág. 8) — Ostinato con Slides, Posición XII y Saltos en 1.ª–2.ª Cuerda',
            bpm: 102, triplet: false, fullLength: true,
            note: 'Transcripción íntegra de pág. 8: motivo 4/5→7 en 4.ª–3.ª cuerda, cascada en pos. XII, bends en traste 17 y saltos cromáticos con slides en 2.ª y 1.ª cuerda (12→17→19→14→12).',
            raw: PETRUCCI_INTRO_P8_RAW
          },
          {
            title: 'Intro (Págs. 9–10) — Seisillos en 1.ª–2.ª Cuerda, Bends de 1½ y Sección Dm (Trem. Bar)',
            bpm: 108, triplet: true, fullLength: true,
            note: 'Transcripción íntegra de págs. 9–10: saltos descendentes con slides, armónicos naturales en tr. 12, seisillos (15-17-19-17-15), bend de 1½ tono, fraseo en Dm ("Hi, my name is John Petrucci...") con w/bar y trem. bar (-½), y groove rítmico en Am.',
            raw: PETRUCCI_INTRO_P9_10_RAW
          },
          {
            title: 'Intro (Págs. 11–13) — Escalada Cromática en Seisillos, Clímax Tr. 22 y Cierre Dm (Fade)',
            bpm: 112, triplet: true, fullLength: true,
            note: 'Transcripción íntegra de págs. 11–13: los 5 sistemas de escalada cromática ascendente en seisillos (6.ª→2.ª cuerda, 15-16-17 → 17-18-19), clímax agudo en trastes 20–22 con bend de 2 tonos y resolución final en Dm.',
            raw: PETRUCCI_INTRO_P11_13_RAW
          }
        ]
      },
      {
        id: 'sec-tech-p1',
        tag: 'Petrucci · Parte I (Págs. 14–17)',
        title: '1. Calentamiento Mano Izquierda (Ejemplos 1 al 3)',
        desc: 'Estiramientos progresivos e independencia de los 4 dedos con mirror shapes (arpegiados, rasgueados en acordes y con saltos de cuerda).',
        exercises: [
          {
            title: 'Ejemplo 1 (Parte 1) — Mirror Shapes 1-2-3-4 (Tr. 10–13)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Cuerdas 4–1, luego 5–2 y 6–3. Dedos 1 y 4 fijos al invertir 2 y 3; luego 2 y 3 fijos al invertir 1 y 4.',
            raw: [...genMirrorSeq([2,3,4,5],10,11,12,13), ...genMirrorSeq([1,2,3,4],10,11,12,13), ...genMirrorSeq([0,1,2,3],10,11,12,13)]
          },
          {
            title: 'Ejemplo 1 (Parte 2) — Estiramiento dedos 1–2 (Tr. 9, 11, 12, 13)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Sube desde las cuerdas graves (6–3) hacia las agudas (4–1) abriendo medio tono entre índice y medio.',
            raw: [...genMirrorSeq([0,1,2,3],9,11,12,13), ...genMirrorSeq([1,2,3,4],9,11,12,13), ...genMirrorSeq([2,3,4,5],9,11,12,13)]
          },
          {
            title: 'Ejemplo 1 (Parte 3) — Estiramiento dedos 2–3 (Tr. 9, 10, 12, 13)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Desciende desde cuerdas 4–1 hasta 6–3 abriendo entre dedo medio y anular.',
            raw: [...genMirrorSeq([2,3,4,5],9,10,12,13), ...genMirrorSeq([1,2,3,4],9,10,12,13), ...genMirrorSeq([0,1,2,3],9,10,12,13)]
          },
          {
            title: 'Ejemplo 1 (Parte 4) — Estiramiento dedos 3–4 (Tr. 9, 10, 11, 13)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Sube desde cuerdas 6–3 hasta 4–1 abriendo entre anular y meñique. Al terminar, baja todo un traste y repite.',
            raw: [...genMirrorSeq([0,1,2,3],9,10,11,13), ...genMirrorSeq([1,2,3,4],9,10,11,13), ...genMirrorSeq([2,3,4,5],9,10,11,13)]
          },
          {
            title: 'Ejemplo 2 (Parte 1) — Acordes Rasgueados con Doble Estiramiento (9–11–12–14)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Todas las notas suenan simultáneas en bloques de 4 cuerdas (4–1, 5–2 y 6–3).',
            raw: [...genMirrorChords([2,3,4,5],9,11,12,14), ...genMirrorChords([1,2,3,4],9,11,12,14), ...genMirrorChords([0,1,2,3],9,11,12,14)]
          },
          {
            title: 'Ejemplo 2 (Parte 2) — Acordes Rasgueados con Estiramiento Total (8–10–12–14)',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Un traste vacío entre cada dedo. Si molesta, súbelo a trastes más agudos y baja poco a poco.',
            raw: [...genMirrorChords([2,3,4,5],8,10,12,14), ...genMirrorChords([1,2,3,4],8,10,12,14), ...genMirrorChords([0,1,2,3],8,10,12,14)]
          },
          {
            title: 'Ejemplo 3 — Saltos de Cuerda (Cuerdas 6, 4, 3 y 1) con Apertura Progresiva',
            bpm: 60, triplet: false, fullLength: true,
            note: 'Salta las cuerdas 5.ª y 2.ª: compás 1 (7-8-9-10), compás 2 (6-8-9-11), compás 3 (5-7-9-11).',
            raw: [...genMirrorSeq([0,2,3,5],7,8,9,10), ...genMirrorSeq([0,2,3,5],6,8,9,11), ...genMirrorSeq([0,2,3,5],5,7,9,11)]
          }
        ]
      },
      {
        id: 'sec-tech-p2',
        tag: 'Petrucci · Parte II (Págs. 18–20)',
        title: '2. Calentamiento Mano Derecha — Púa Alterna (Ejemplo 4 + Variaciones 1–3)',
        desc: 'Arpegio con saltos de cuerda sobre forma móvil de cejilla en 6.ª cuerda. Practica empezando con púa abajo (Π) y luego invirtiendo todo empezando hacia arriba (V).',
        exercises: [
          {
            title: 'Ejemplo 4 — Secuencia Completa: A (Tr.5) → C (Tr.8) → E (Tr.12) → C# (Tr.9) → G (Tr.3) → B (Tr.7) → F# (Tr.2)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Secuencia completa de los 7 acordes móviles (A, C, E, C#, G, B y F#) con púa alterna estricta.',
            raw: [5, 8, 12, 9, 3, 7, 2].flatMap(r => genPetrucciEx4(r, 1))
          },
          {
            title: 'Ejemplo 4 (Variación 1) — 2 Golpes por Nota (Corcheas)',
            bpm: 90, triplet: false, fullLength: true,
            note: 'Cada nota del arpegio se toca dos veces en púa alterna estricta. Trasladar luego a C, E, C#, G, B y F#.',
            raw: genPetrucciEx4(5, 2)
          },
          {
            title: 'Ejemplo 4 (Variación 2) — 3 Golpes por Nota (Tresillos)',
            bpm: 80, triplet: true, fullLength: true,
            note: 'Al ser número impar por pulso, cada cambio de cuerda invierte la dirección de la púa.',
            raw: genPetrucciEx4(5, 3)
          },
          {
            title: 'Ejemplo 4 (Variación 3) — 4 Golpes por Nota (Semicorcheas)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Cuatro golpes alternos por nota en todo el arpegio.',
            raw: genPetrucciEx4(5, 4)
          }
        ]
      },
      {
        id: 'sec-tech-p3',
        tag: 'Petrucci · Parte III (Págs. 21–22)',
        title: '3. Sincronización de Ambas Manos (Ejemplos 5 y 6)',
        desc: 'Eficiencia de movimiento combinando mirror shapes, saltos de cuerda y desplazamientos cromáticos ascendentes y retrógrados.',
        exercises: [
          {
            title: 'Ejemplo 5 (Parte 1) — Ascendente Cromático (Tr. 1 al 12)',
            bpm: 76, triplet: false, fullLength: true,
            note: 'Se muestran los trastes 1 al 4; continúa subiendo cromáticamente hasta el traste 12.',
            raw: [1,2,3,4].flatMap(r => [
              [0,r,'','Π'],[2,r+1,'','V'],[3,r+2,'','Π'],[5,r+3,'','V'],
              [5,r,'','Π'],[3,r+1,'','V'],[2,r+2,'','Π'],[0,r+3,'','V']
            ])
          },
          {
            title: 'Ejemplo 5 (Parte 2) — Retrógrado Descendente (Tr. 12 al 1)',
            bpm: 76, triplet: false, fullLength: true,
            note: 'Inicia en 1.ª cuerda con dedo 4 y desciende cromáticamente.',
            raw: [12,11,10,9].flatMap(r => [
              [5,r+3,'','Π'],[3,r+2,'','V'],[2,r+1,'','Π'],[0,r,'','V'],
              [0,r+3,'','Π'],[2,r+2,'','V'],[3,r+1,'','Π'],[5,r,'','V']
            ])
          },
          {
            title: 'Ejemplo 6 (Parte 1) — Saltos Complejos Ascendente (Digitación 1-3-4-2)',
            bpm: 72, triplet: false, fullLength: true,
            note: 'Permutación cruzada 1-3-4-2 subiendo cromáticamente desde traste 1.',
            raw: [1,2,3,4].flatMap(r => [
              [0,r,'','Π'],[3,r+2,'','V'],[5,r+3,'','Π'],[2,r+1,'','V'],
              [5,r,'','Π'],[2,r+2,'','V'],[0,r+3,'','Π'],[3,r+1,'','V']
            ])
          },
          {
            title: 'Ejemplo 6 (Parte 2) — Saltos Complejos Descendente (Digitación 4-2-1-3)',
            bpm: 72, triplet: false, fullLength: true,
            note: 'Retrógrado descendente desde traste 12.',
            raw: [12,11,10,9].flatMap(r => [
              [5,r+3,'','Π'],[2,r+1,'','V'],[0,r,'','Π'],[3,r+2,'','V'],
              [0,r+3,'','Π'],[3,r+1,'','V'],[5,r,'','Π'],[2,r+2,'','V']
            ])
          }
        ]
      },
      {
        id: 'sec-tech-p4',
        tag: 'Petrucci · Parte IV (Págs. 23–34)',
        title: '4. Velocidad y Precisión con Metrónomo (Ejemplos 7 al 10)',
        desc: 'Subdivisión progresiva del pulso en 66 BPM, cromatismos de 4 notas por cuerda (subiendo de 8 en 8 BPM hasta 208 BPM) y seisillos en E menor.',
        exercises: [
          {
            title: 'Ejemplo 7 y Ejemplo 8 (Partes 1–6) — A Mayor (4.ª Posición) en Todas las Subdivisiones',
            bpm: 66, triplet: false, fullLength: true,
            note: 'Fija el metrónomo en 66 BPM y toca esta digitación en: Parte 1 (Negras), Parte 2 (Corcheas), Parte 3 (Tresillos), Parte 4 (Semicorcheas), Parte 5 (Seisillos) y Parte 6 (Fusas).',
            raw: [...A_MAJ_4TH, ...[...A_MAJ_4TH].reverse().slice(1)].map(([s,f], i) => [s, f, '', i % 2 === 0 ? 'Π' : 'V'])
          },
          {
            title: 'Ejemplo 9 — Cromático 4 Notas por Cuerda Ascendente y Descendente (Base Tr. 5–8)',
            bpm: 120, triplet: false, fullLength: true,
            note: 'Acentúa la 1.ª semicorchea de cada grupo de 4; incluye subida (5–8 → 7–10) y bajada completa (11–8 → 5).',
            raw: [
              ...genChromatic4NPS(5),
              ...[
                [5,11],[5,10],[5,9],[5,8],[4,11],[4,10],[4,9],[4,8],
                [3,11],[3,10],[3,9],[3,8],[2,7],[2,8],[2,9],[2,10],
                [2,9],[2,8],[2,7],[2,6],[1,9],[1,8],[1,7],[1,6],
                [0,9],[0,8],[0,7],[0,6],[0,5]
              ].map(([s,f], i) => [s, f, '', i % 2 === 0 ? 'Π' : 'V'])
            ]
          },
          {
            title: 'Ejemplo 9 (Desarrollos 1A–1D y 2–4) — Transposición a Tr. 7, 12 y 14 (176 → 208 BPM)',
            bpm: 176, triplet: false, fullLength: true,
            note: 'Dev. 1A (Tr. 7), Dev. 1B (Tr. 12 a 176 BPM), Dev. 1C (Tr. 14 a 184 BPM), Dev. 1D (200 BPM) y Dev. 2–4 (hasta 208 BPM con overshooting a 216 BPM).',
            raw: [
              ...genChromatic4NPS(14),
              ...[
                [5,20],[5,19],[5,18],[5,17],[4,20],[4,19],[4,18],[4,17],
                [3,20],[3,19],[3,18],[3,17],[2,16],[2,17],[2,18],[2,19],
                [2,18],[2,17],[2,16],[2,15],[1,18],[1,17],[1,16],[1,15],
                [0,18],[0,17],[0,16],[0,15],[0,14]
              ].map(([s,f], i) => [s, f, '', i % 2 === 0 ? 'Π' : 'V'])
            ]
          },
          {
            title: 'Ejemplo 10 — Seisillos 3 Notas por Cuerda en E Menor (E F# G A B C D)',
            bpm: 100, triplet: true, fullLength: true,
            note: 'Escala de E menor en 6 notas por pulso subiendo desde traste 12 hasta el traste 22 y descendiendo.',
            raw: [
              [0,12],[0,14],[0,15],[1,12],[1,14],[1,15],
              [1,14],[1,15],[1,17],[2,14],[2,16],[2,17],
              [2,14],[2,16],[2,17],[3,14],[3,16],[3,17],
              [3,16],[3,17],[3,19],[4,15],[4,17],[4,19],
              [4,17],[4,19],[4,20],[5,15],[5,17],[5,19],
              [5,19],[5,20],[5,22],[5,20],[5,19],[4,20]
            ]
          }
        ]
      }
    ];

    const EXOTIC_SCALES_P5 = [
      {
        name: 'Escala Japonesa Kumoi (Estándar)',
        chord: 'm(add9)',
        origin: 'Moisés Olvera (p. 13 · comp. 171 usa variante 1-b2-4-5-b6)',
        chordDegs: ['1', 'b3', '5'],
        tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(7,'5','G'), T(9,'6','A')]
      },
      {
        name: 'Escala Japonesa Hirajoshi',
        chord: 'm(b6)',
        origin: 'Moisés Olvera (p. 13)',
        chordDegs: ['1', 'b3', '5'],
        tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(7,'5','G'), T(8,'b6','Ab')]
      },
      {
        name: 'Escala Húngara Gitana Menor',
        chord: 'm(maj7/#11)',
        origin: 'Moisés Olvera (p. 13)',
        chordDegs: ['1', 'b3', '5', '7'],
        tones: [T(0,'1','C'), T(2,'2','D'), T(3,'b3','Eb'), T(6,'#4','F#'), T(7,'5','G'), T(8,'b6','Ab'), T(11,'7','B')]
      },
      {
        name: 'Escala Frigia Española (Frigia Dominante)',
        chord: '7(b9/b13)',
        origin: 'Moisés Olvera (p. 14)',
        chordDegs: ['1', '3', '5', 'b7'],
        tones: [T(0,'1','C'), T(1,'b2','Db'), T(4,'3','E'), T(5,'4','F'), T(7,'5','G'), T(8,'b6','Ab'), T(10,'b7','Bb')]
      }
    ];

    TECH_SECTIONS.push(
      {
        id: 'sec-tech-p5',
        tag: 'Petrucci · Parte V (Págs. 35–53)',
        title: '5. Fragmentos de Escala y Secuencias (Ejemplos 11 al 16)',
        desc: '18 fragmentos aislados en G Mayor, 4 desarrollos de velocidad/dinámica, secuencias extendidas en A Mayor (incluyendo string skipping) y solo de aplicación en D Dórico/Eólico.',
        exercises: [
          {
            title: 'Ejemplo 11 (Fragmentos 1–4) — Tresillos Ascendentes (G Mayor)',
            bpm: 90, triplet: true, fullLength: true,
            note: 'Frag.1: 4-5-7 (3.ª) · Frag.2: 4-5-7 (4.ª y 3.ª) · Frag.3: 2-4-5 (3.ª) · Frag.4: 2-4-5 (4.ª y 3.ª).',
            raw: [
              [3,4],[3,5],[3,7],[3,4],[3,5],[3,7],
              [2,4],[2,5],[2,7],[3,4],[3,5],[3,7],
              [3,2],[3,4],[3,5],[3,2],[3,4],[3,5],
              [2,2],[2,4],[2,5],[3,2],[3,4],[3,5]
            ]
          },
          {
            title: 'Ejemplo 11 (Fragmentos 5–9) — Tresillos Descendentes y Combinado',
            bpm: 90, triplet: true, fullLength: true,
            note: 'Frag.5: 7-5-4 (3.ª) · Frag.6: 7-5-4 (3.ª→4.ª) · Frag.7: 5-4-2 (3.ª) · Frag.8: 5-4-2 (3.ª→4.ª) · Frag.9: 2-4-5 asc + 7-5-4 desc.',
            raw: [
              [3,7],[3,5],[3,4],[2,7],[2,5],[2,4],
              [3,5],[3,4],[3,2],[2,5],[2,4],[2,2],
              [2,2],[2,4],[2,5],[3,2],[3,4],[3,5],[3,7],[3,5],[3,4],[2,7],[2,5],[2,4]
            ]
          },
          {
            title: 'Ejemplo 11 (Fragmentos 10–14) — Semicorcheas y Seisillos en 1–2 Cuerdas',
            bpm: 110, triplet: false, fullLength: true,
            note: 'Frag.10 (5-7-5-4), Frag.11 (4-5-4-2), Frag.12 (5-7-5-4-7-4 seisillo), Frag.13 (4-5-4-2-5-2) y Frag.14 (6-8-6-5-7-5 en 3.ª–4.ª cuerda).',
            raw: [
              [3,5],[3,7],[3,5],[3,4],[3,5],[3,7],[3,5],[3,4],
              [3,4],[3,5],[3,4],[3,2],[3,4],[3,5],[3,4],[3,2],
              [3,5],[3,7],[3,5],[3,4],[2,7],[3,4],[3,4],[3,5],[3,4],[3,2],[2,5],[3,2],
              [3,6],[3,8],[3,6],[3,5],[2,7],[2,5]
            ]
          },
          {
            title: 'Ejemplo 11 (Fragmentos 15–18) — Quintillos en Cuerdas Contiguas y String Skipping (3.ª ↔ 5.ª)',
            bpm: 110, triplet: false, fullLength: true,
            note: 'Frag.15–16: quintillos alternando 3.ª y 4.ª cuerda · Frag.17–18: saltan la 4.ª cuerda (3.ª → 5.ª: 7-5-3-5-7 y 5-3-2-3-5).',
            raw: [
              [3,5],[3,7],[3,5],[3,4],[2,7],[2,5],[2,4],[2,5],[2,7],[3,4],
              [3,4],[3,5],[3,4],[3,2],[2,5],[2,4],[2,2],[2,4],[2,5],[3,2],
              [3,5],[3,7],[3,5],[3,4],[1,7],[1,5],[1,3],[1,5],[1,7],[3,4],
              [3,4],[3,5],[3,4],[3,2],[1,5],[1,3],[1,2],[1,3],[1,5],[3,2]
            ]
          },
          {
            title: 'Ejemplo 11 (Desarrollos 1–4) — Cromático, Diatónico, Aceleración (58–200) y Jog/Sprint (84 BPM)',
            bpm: 84, triplet: false, fullLength: true,
            note: 'Dev.1: sube cromáticamente (5-7-5-4 → 6-8-6-5 → 7-9-7-6) o diatónicamente (9-11-9-7 → 11-12-11-9). Dev.2: acelera libre de 58 a 200 BPM. Dev.3: 84 BPM. Dev.4: libre.',
            raw: [
              [3,5],[3,7],[3,5],[3,4],[3,6],[3,8],[3,6],[3,5],
              [3,7],[3,9],[3,7],[3,6],[3,9],[3,11],[3,9],[3,7],
              [3,11],[3,12],[3,11],[3,9],[3,7],[3,5],[3,4],[3,5]
            ]
          },
          {
            title: 'Ejemplo 12 — Secuencia Extendida Completa en A Mayor (Frags. 4 y 6)',
            bpm: 100, triplet: true, fullLength: true,
            note: 'Recorrido completo ascendente y descendente por pares de cuerdas en A Mayor (A B C# D E F# G#).',
            raw: [
              [0,5],[0,7],[0,9],[1,5],[1,7],[1,9],
              [1,5],[1,7],[1,9],[2,6],[2,7],[2,9],
              [2,6],[2,7],[2,9],[3,6],[3,7],[3,9],
              [3,6],[3,7],[3,9],[4,7],[4,9],[4,10],
              [4,7],[4,9],[4,10],[5,7],[5,9],[5,10],
              [5,10],[5,9],[5,7],[4,10],[4,9],[4,7],
              [4,10],[4,9],[4,7],[3,9],[3,7],[3,6],
              [3,9],[3,7],[3,6],[2,9],[2,7],[2,6],
              [2,9],[2,7],[2,6],[1,9],[1,7],[1,5],
              [1,9],[1,7],[1,5],[0,9],[0,7],[0,5]
            ]
          },
          {
            title: 'Ejemplo 13 — Secuencia en Semicorcheas Ascendente y Descendente (A Mayor)',
            bpm: 110, triplet: false, fullLength: true,
            note: 'Combina Fragmentos 10, 11, 15 y 16 desde 5.ª–6.ª cuerda hasta 1.ª en semicorcheas continuas.',
           raw: [
              [0,5],[0,7],[0,9],[1,5],[1,7],[1,9],[1,7],[1,5],[0,9],[0,7],[0,5],[0,7],[0,9],[1,5],[1,7],[1,9],
              [1,5],[1,7],[1,9],[2,6],[2,7],[2,9],[2,7],[2,6],[1,9],[1,7],[1,5],[1,7],[1,9],[2,6],[2,7],[2,9],
              [2,6],[2,7],[2,9],[3,6],[3,7],[3,9],[3,7],[3,6],[2,9],[2,7],[2,6],[2,7],[2,9],[3,6],[3,7],[3,9],
              [3,6],[3,7],[3,9],[4,7],[4,9],[4,10],[4,9],[4,7],[3,9],[3,7],[3,6],[3,7],[3,9],[4,7],[4,9],[4,10]
            ]
          },
          {
            title: 'Ejemplo 14 y 15 — String Skipping (4.ª ↔ 6.ª) y Secuencia en A Mayor (5.ª Posición)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Ex. 14 salta de 4.ª (6-7-9-7-6) a 6.ª cuerda (5-7-9-7-5). Ex. 15 inicia en 2.ª cuerda (9-10-9-7) bajando a 3.ª (9-7-6-7-9).',
            raw: [
              [2,6],[2,7],[2,9],[2,7],[2,6],[0,5],[0,7],[0,9],[0,7],[0,5],
              [2,6],[2,7],[2,9],[2,7],[2,6],[0,9],[0,7],[0,5],[0,7],[0,9],
              [4,9],[4,10],[4,9],[4,7],[4,9],[4,10],[4,9],[4,7],[3,9],[3,7],[3,6],[3,7],[3,9]
            ]
          },
          {
            title: 'Ejemplo 16 (Parte 1 · Págs. 49–50) — Solo de Aplicación: Chorus 1 (A7b5 – Dm7 – Bbmaj9 – Gm11 – A7sus – A7)',
            bpm: 116, triplet: false, fullLength: true,
            note: 'Transcripción completa de págs. 49–50 en D Dórico / D Eólico: apertura melódica sobre Dm7–Bbmaj9, seisillos en Gm11, cascada de 4 notas/cuerda en A7sus, ascenso de 6 cuerdas en A7 y clímax 8va en Dm7 (tr. 20).',
            raw: PETRUCCI_EJ16_CHORUS1_RAW
          },
          {
            title: 'Ejemplo 16 (Parte 2 · Págs. 51–52) — Solo de Aplicación: Chorus 2 (Bbmaj9 – Gm11 – A7sus – A7)',
            bpm: 116, triplet: false, fullLength: true,
            note: 'Transcripción completa de págs. 51–52: fraseo 8va y seisillos sobre Bbmaj9 (salto 13-17-20), secuencia veloz 17-18-17-15 con doceillo sobre Gm11, descenso en A7sus y escalada cromática 14-15-16-17 en A7.',
            raw: PETRUCCI_EJ16_CHORUS2_RAW
          },
          {
            title: 'Ejemplo 16 (Parte 3 · Págs. 52–53) — Solo de Aplicación: Chorus 3 y Cierre (Dm7 – Bbmaj9 – Gm11 – A7sus – A7 – Dm7)',
            bpm: 116, triplet: false, fullLength: true,
            note: 'Transcripción completa de págs. 52–53: clímax 8va en Dm7, cascada de semicorcheas 12-13-12-10 desde 1.ª hasta 5.ª cuerda sobre Bbmaj9, melodía lírica en Gm11 y resolución final en Dm7.',
            raw: PETRUCCI_EJ16_CHORUS3_RAW
          }
        ]
      },
      {
        id: 'sec-tech-p6',
        tag: 'Petrucci · Parte VI (Págs. 54–56)',
        title: '6. Púa Alterna en Arpegios — Inside Picking (Ejemplos 17 y 18)',
        desc: 'Entrenamiento del cruce de cuerdas interno (up-stroke en cuerda grave tras down-stroke en cuerda aguda) y arpegios con saltos de cuerda.',
        exercises: [
          {
            title: 'Ejemplo 17 — Estudio de Inside Picking en 3.ª y 4.ª Cuerda (Bm → Gmaj#11 → A → A#dim → ...)',
            bpm: 95, triplet: true, fullLength: true,
            note: 'Alterna púa estricta (Π V) entre 3.ª y 4.ª cuerda (Bm, Gmaj#11, A, A#dim; continuar subiendo por Bm, Cmaj#11, C#dim, D, B7/D#, Em, Fmaj#11, F#dim, G, E7, Am).',
            raw: [
              // Bm, Gmaj#11, A, A#dim, Bm, Cmaj#11 (pág. 54)
              [3,4,'','Π'],[2,4,'','V'],[3,7,'','Π'],[2,4,'','V'],[3,6,'','Π'],[2,4,'','V'], [3,4,'','Π'],[2,4,'','V'],[3,6,'','Π'],[2,4,'','V'],[3,7,'','Π'],[2,4,'','V'],
              [3,4,'','Π'],[2,5,'','V'],[3,7,'','Π'],[2,5,'','V'],[3,6,'','Π'],[2,5,'','V'], [3,4,'','Π'],[2,5,'','V'],[3,6,'','Π'],[2,5,'','V'],[3,7,'','Π'],[2,5,'','V'],
              [3,6,'','Π'],[2,7,'','V'],[3,9,'','Π'],[2,7,'','V'],[3,7,'','Π'],[2,7,'','V'], [3,6,'','Π'],[2,7,'','V'],[3,7,'','Π'],[2,7,'','V'],[3,9,'','Π'],[2,7,'','V'],
              [3,6,'','Π'],[2,8,'','V'],[3,9,'','Π'],[2,8,'','V'],[3,7,'','Π'],[2,8,'','V'], [3,6,'','Π'],[2,8,'','V'],[3,11,'','Π'],[2,8,'','V'],[3,9,'','Π'],[2,8,'','V'],
              [3,7,'','Π'],[2,9,'','V'],[3,11,'','Π'],[2,9,'','V'],[3,9,'','Π'],[2,9,'','V'], [3,7,'','Π'],[2,9,'','V'],[3,9,'','Π'],[2,9,'','V'],[3,11,'','Π'],[2,9,'','V'],
              [3,9,'','Π'],[2,10,'','V'],[3,12,'','Π'],[2,10,'','V'],[3,11,'','Π'],[2,10,'','V'], [3,9,'','Π'],[2,10,'','V'],[3,11,'','Π'],[2,10,'','V'],[3,12,'','Π'],[2,10,'','V'],
              // C#dim, D, B7/D#, Em, Fmaj#11, F#dim, G, E7, Am + 22 (pág. 55)
              [3,9,'','Π'],[2,11,'','V'],[3,12,'','Π'],[2,11,'','V'],[3,11,'','Π'],[2,11,'','V'], [3,9,'','Π'],[2,11,'','V'],[3,11,'','Π'],[2,11,'','V'],[3,12,'','Π'],[2,11,'','V'],
              [3,11,'','Π'],[2,12,'','V'],[3,14,'','Π'],[2,12,'','V'],[3,12,'','Π'],[2,12,'','V'], [3,11,'','Π'],[2,13,'','V'],[3,16,'','Π'],[2,13,'','V'],[3,14,'','Π'],[2,13,'','V'],
              [3,12,'','Π'],[2,14,'','V'],[3,16,'','Π'],[2,14,'','V'],[3,14,'','Π'],[2,14,'','V'], [3,12,'','Π'],[2,14,'','V'],[3,14,'','Π'],[2,14,'','V'],[3,16,'','Π'],[2,14,'','V'],
              [3,14,'','Π'],[2,15,'','V'],[3,17,'','Π'],[2,15,'','V'],[3,16,'','Π'],[2,15,'','V'], [3,14,'','Π'],[2,15,'','V'],[3,16,'','Π'],[2,15,'','V'],[3,17,'','Π'],[2,15,'','V'],
              [3,14,'','Π'],[2,16,'','V'],[3,17,'','Π'],[2,16,'','V'],[3,16,'','Π'],[2,16,'','V'], [3,14,'','Π'],[2,16,'','V'],[3,16,'','Π'],[2,16,'','V'],[3,17,'','Π'],[2,16,'','V'],
              [3,16,'','Π'],[2,17,'','V'],[3,19,'','Π'],[2,17,'','V'],[3,17,'','Π'],[2,17,'','V'], [3,16,'','Π'],[2,18,'','V'],[3,21,'','Π'],[2,18,'','V'],[3,19,'','Π'],[2,18,'','V'],
              [3,17,'','Π'],[2,19,'','V'],[3,21,'','Π'],[2,19,'','V'],[3,19,'','Π'],[2,19,'','V'], [3,17,'','Π'],[2,19,'','V'],[3,19,'','Π'],[2,19,'','V'],[3,21,'','Π'],[2,19,'','V'],
              [3,22,'','Π',{ durBeats: 3 }]
            ]
          },
          {
            title: 'Ejemplo 18 — Estudio de Arpegios con Púa Alterna (G – Bm – Am – Em7)',
            bpm: 90, triplet: true, fullLength: true,
            note: 'Digitación exacta de pág. 56 iniciando en G (7.ª pos.) con saltos de cuerda sobre G, Bm, Am y Em7.',
            raw: [
              [5,10,'','Π'],[5,7,'','V'],[4,8,'','Π'],[3,7,'','V'],[4,8,'','Π'],[3,7,'','V'],
              [5,7,'','Π'],[5,10,'','V'],[5,7,'','Π'],[4,8,'','V'],[3,7,'','Π'],[4,8,'','V'],
              [5,14,'','Π'],[5,10,'','V'],[4,12,'','Π'],[3,11,'','V'],[2,12,'','Π'],[1,14,'','V'],
              [2,12,'','Π'],[3,11,'','V'],[4,12,'','Π'],[5,10,'','V'],[5,14,'','Π'],[5,10,'','V'],
              [1,12,'','Π'],[2,10,'','V'],[3,9,'','Π'],[4,10,'','V'],[5,8,'','Π'],[5,12,'','V'],
              [5,10,'','Π'],[5,7,'','V'],[4,8,'','Π'],[3,9,'','V'],[4,8,'','Π'],[5,7,'','V'],[5,10,'','Π']
            ]
          }
        ]
      },
      {
        id: 'sec-tech-p7',
        tag: 'Petrucci · Parte VII (Págs. 57–65)',
        title: '7. Técnica de Legato y Tapping (Ejemplos 19 al 23B)',
        desc: 'Resistencia de mano izquierda mediante hammer-ons y pull-offs continuos, escalas de 3 notas/cuerda en A Mayor, desplazamientos cromáticos y tapping en E Eólico.',
        exercises: [
          {
            title: 'Ejemplo 19 (Fragmentos 1–6) — Resistencia en Legato (1 Minuto por Fragmento)',
            bpm: 90, triplet: false, fullLength: true,
            note: 'Púa solo al inicio de cada patrón (págs. 57): Frags. 1–4 en 3.ª cuerda y Frags. 5–6 cruzando 4.ª y 3.ª cuerda.',
            raw: [
              [3,7,'','Π'],[3,9,'H'],[3,7,'P'],[3,6,'P'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,6,'P'],
              [3,6,'','Π'],[3,7,'H'],[3,6,'P'],[3,4,'P'],[3,6,'H'],[3,7,'H'],[3,6,'P'],[3,4,'P'],
              [3,9,'','Π'],[3,6,'P'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,6,'P'],
              [3,7,'','Π'],[3,4,'P'],[3,6,'H'],[3,7,'H'],[3,6,'P'],[3,4,'P'],
              [2,6,'','Π'],[2,7,'H'],[2,9,'H'],[3,6,'','Π'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,6,'P'],[2,9,'','Π'],[2,7,'P'],
              [2,4,'','Π'],[2,6,'H'],[2,7,'H'],[3,4,'','Π'],[3,6,'H'],[3,7,'H'],[3,6,'P'],[3,4,'P'],[2,7,'','Π'],[2,6,'P'],[2,4,'P']
            ]
          },
          {
            title: 'Ejemplo 20 — Fragmentos con Estiramientos en 3.ª Cuerda (Págs. 58–59)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Repite cada celda 3–5 veces con apertura de dedos en 3.ª cuerda (6-8-6-5, 7-9-7-5, 8-10-8-6, 9-10-9-6) y trasládalo a cualquier cuerda.',
            raw: [
              [3,6,'','Π'],[3,8,'H'],[3,6,'P'],[3,5,'P'],[3,6,'H'],[3,8,'H'],[3,6,'P'],[3,5,'P'],
              [3,7,'','Π'],[3,9,'H'],[3,7,'P'],[3,5,'P'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,6,'P'],
              [3,8,'','Π'],[3,10,'H'],[3,8,'P'],[3,6,'P'],[3,9,'','Π'],[3,10,'H'],[3,9,'P'],[3,6,'P']
            ]
          },
          {
            title: 'Ejemplo 21 — Secuencia Completa en Legato (A Mayor: Pos. 5 Ascendente / Pos. 7 Descendente)',
            bpm: 105, triplet: true, fullLength: true,
            note: 'Permutación de 7 notas (5-7-9-7-5-7-9, etc.) subiendo por 5.ª posición y bajando por 7.ª posición (12-10-9-10-12-10-9).',
            raw: [
              [0,5,'','Π'],[0,7,'H'],[0,9,'H'],[0,7,'P'],[0,5,'P'],[0,7,'H'],[0,9,'H'],
              [1,5,'','Π'],[1,7,'H'],[1,9,'H'],[1,7,'P'],[1,5,'P'],[1,7,'H'],[1,9,'H'],
              [2,6,'','Π'],[2,7,'H'],[2,9,'H'],[2,7,'P'],[2,6,'P'],[2,7,'H'],[2,9,'H'],
              [3,6,'','Π'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,6,'P'],[3,7,'H'],[3,9,'H'],
              [4,7,'','Π'],[4,9,'H'],[4,10,'H'],[4,9,'P'],[4,7,'P'],[4,9,'H'],[4,10,'H'],
              [5,7,'','Π'],[5,9,'H'],[5,10,'H'],[5,9,'P'],[5,7,'P',{ slide:'legato' }],
              [5,9,'H'],[5,10,'H'],[5,12,'H'],[5,10,'P'],[5,9,'P'],
              [4,12,'','Π'],[4,10,'P'],[4,9,'P'],[4,10,'H'],[4,12,'H'],[4,10,'P'],[4,9,'P'],
              [3,11,'','Π'],[3,9,'P'],[3,7,'P'],[3,9,'H'],[3,11,'H'],[3,9,'P'],[3,7,'P']
            ]
          },
          {
            title: 'Ejemplo 22 — Desplazamientos Cromáticos en Legato (Págs. 62–63)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Sube por trastes 4-6-8 desde 6.ª a 1.ª cuerda, enlaza a 5-7-9 y baja por 9-7-5 hasta el armónico en traste 5.',
            raw: [
              [0,4,'','Π'],[0,6,'H'],[0,8,'H'],[0,6,'P'],[0,4,'P'],[0,6,'H'],[0,8,'H'],
              [1,4,'','Π'],[1,6,'H'],[1,8,'H'],[1,6,'P'],[1,4,'P'],[1,6,'H'],[1,8,'H'],
              [2,4,'','Π'],[2,6,'H'],[2,8,'H'],[2,6,'P'],[2,4,'P'],[2,6,'H'],[2,8,'H'],
              [3,4,'','Π'],[3,6,'H'],[3,8,'H'],[3,6,'P'],[3,4,'P'],[3,6,'H'],[3,8,'H'],
              [4,4,'','Π'],[4,6,'H'],[4,8,'H'],[4,6,'P'],[4,4,'P'],[4,6,'H'],[4,8,'H'],
              [5,4,'','Π'],[5,6,'H'],[5,8,'H'],[5,6,'P'],[5,4,'P'],
              [5,5,'','Π'],[5,7,'H'],[5,9,'H'],[5,7,'P'],[5,5,'P'],
              [4,9,'','Π'],[4,7,'P'],[4,5,'P'],[4,7,'H'],[4,9,'H'],[4,7,'P'],[4,5,'P']
            ]
          },
          {
            title: 'Ejemplo 23A y 23B — Legato + Tapping en E Eólico (Lento en Semicorcheas / Meta 184 BPM)',
            bpm: 184, triplet: false, fullLength: true,
            note: 'Secuencia de una octava desde 6.ª cuerda (2-3-5) transpuesta a las octavas superiores, seguida de tapping (+) en traste 15 y 17 en 1.ª cuerda.',
            raw: [
              [0,2,'','Π'],[0,3,'H'],[0,5,'H'],[0,3,'P'],[0,2,'P'],[0,3,'H'],[0,5,'H'],
              [1,2,'','Π'],[1,3,'H'],[1,5,'H'],[1,3,'P'],[1,2,'P'],[1,3,'H'],[1,5,'H'],
              [2,4,'','Π'],[2,5,'H'],[2,7,'H'],[3,4,'','Π'],[3,5,'H'],[3,7,'H'],
              [4,7,'','Π'],[4,8,'H'],[4,10,'H'],[5,7,'','Π'],[5,8,'H'],[5,10,'H'],[5,12,'H'],
              [5,15,'T'],[5,12,'P'],[5,15,'T'],[5,12,'P'],[5,10,'P'],[5,8,'P'],[5,10,'H'],
              [5,12,'H'],[5,17,'T'],[5,12,'P'],[5,17,'T'],[5,12,'P'],[5,10,'P'],[5,8,'P']
            ]
          }
        ]
      }
    );

    TECH_SECTIONS.push(
      {
        id: 'sec-tech-p8',
        tag: 'Petrucci · Parte VIII (Págs. 66–68)',
        title: '8. Técnica de Sweep Picking (Ejemplos 24 al 27B)',
        desc: 'Barrido de púa en un solo movimiento continuo (Π bajando de cuerda grave a aguda, V regresando) separando cada nota con la mano izquierda para que no suene como acorde.',
        exercises: [
          {
            title: 'Ejemplo 24 — Barrido Mecánico en Mirror Shapes (Cuerdas 4–1)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Sube cromáticamente por trastes 12–15, 13–16, 14–17 y 15–18 manteniendo el barrido limpio (Π en ascenso, V en descenso).',
            raw: [
              [2,12,'','Π'],[3,13,'','Π'],[4,14,'','Π'],[5,15,'','Π'], [5,12,'','V'],[4,13,'','V'],[3,14,'','V'],[2,15,'','V'],
              [2,16,'','Π'],[3,15,'','Π'],[4,14,'','Π'],[5,13,'','Π'], [5,16,'','V'],[4,15,'','V'],[3,14,'','V'],[2,13,'','V'],
              [2,14,'','Π'],[3,15,'','Π'],[4,16,'','Π'],[5,17,'','Π'], [5,14,'','V'],[4,15,'','V'],[3,16,'','V'],[2,17,'','V'],
              [2,18,'','Π'],[3,17,'','Π'],[4,16,'','Π'],[5,15,'','Π'], [5,18,'','V'],[4,17,'','V'],[3,16,'','V'],[2,15,'','V']
            ]
          },
          {
            title: 'Ejemplo 25 — Barrido en Mirror Shapes (Cuerdas 5–2)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Mismo patrón de barrido trasladado al grupo de cuerdas graves (5.ª a 2.ª).',
            raw: [
              [1,12,'','Π'],[2,13,'','Π'],[3,14,'','Π'],[4,15,'','Π'], [4,12,'','V'],[3,13,'','V'],[2,14,'','V'],[1,15,'','V'],
              [1,16,'','Π'],[2,15,'','Π'],[3,14,'','Π'],[4,13,'','Π'], [4,16,'','V'],[3,15,'','V'],[2,14,'','V'],[1,13,'','V'],
              [1,14,'','Π'],[2,15,'','Π'],[3,16,'','Π'],[4,17,'','Π'], [4,14,'','V'],[3,15,'','V'],[2,16,'','V'],[1,17,'','V'],
              [1,18,'','Π'],[2,17,'','Π'],[3,16,'','Π'],[4,15,'','Π'], [4,18,'','V'],[3,17,'','V'],[2,16,'','V'],[1,15,'','V']
            ]
          },
          {
            title: 'Ejemplo 26 — Barrido con Estiramiento de Dedos en 5.ª–2.ª Cuerda (Meta: 176 BPM)',
            bpm: 120, triplet: false, fullLength: true,
            note: 'Patrón exacto de pág. 67: 14-16-17-19 → 16-13-14-11 → 12-13-14-15 → 16-15-14-13 (en el audio se lleva hasta 176 BPM).',
            raw: [
              [1,14,'','Π'],[2,16,'','Π'],[3,17,'','Π'],[4,19,'','Π'],
              [4,14,'','V'],[3,16,'','V'],[2,17,'','V'],[1,19,'','V'],
              [1,16,'','Π'],[2,13,'','Π'],[3,14,'','Π'],[4,11,'','Π'],
              [4,16,'','V'],[3,13,'','V'],[2,14,'','V'],[1,11,'','V'],
              [1,12,'','Π'],[2,13,'','Π'],[3,14,'','Π'],[4,15,'','Π'],
              [4,12,'','V'],[3,13,'','V'],[2,14,'','V'],[1,15,'','V'],
              [1,16,'','Π'],[2,15,'','Π'],[3,14,'','Π'],[4,13,'','Π'],
              [4,16,'','V'],[3,15,'','V'],[2,14,'','V'],[1,13,'','V']
            ]
          },
          {
            title: 'Ejemplo 27A y 27B — Arpegios Tríadicos en Sweep (D – F# – E/G# – A)',
            bpm: 95, triplet: false, fullLength: true,
            note: '27A en corcheas regulares; 27B empieza con D/F# (desde 6.ª tr. 14) y encaja 7 notas por pulso en el descenso para caer a tierra en cada acorde.',
            raw: [
              // D
              [1,17,'','Π'],[2,16,'','Π'],[3,14,'','Π'],[4,15,'','Π'],[5,14,'','Π'],[5,17,'H'],[5,14,'P'],[4,15,'','V'],[3,14,'','V'],[2,16,'','V'],[1,17,'','V'],[0,14,'','V'],
              // F#
              [0,14,'','Π'],[1,16,'','Π'],[2,16,'','Π'],[3,15,'','Π'],[4,14,'','Π'],[5,14,'','Π'],[5,18,'H'],[5,14,'P'],[4,14,'','V'],[3,15,'','V'],[2,16,'','V'],[1,16,'','V'],[0,14,'','V'],
              // E/G#
              [0,16,'','Π'],[1,19,'','Π'],[2,18,'','Π'],[3,16,'','Π'],[4,17,'','Π'],[5,16,'','Π'],[5,19,'H'],[5,16,'P'],[4,17,'','V'],[3,16,'','V'],[2,18,'','V'],[1,19,'','V'],[0,16,'','V'],
              // A
              [0,17,'','Π'],[1,19,'','Π'],[2,19,'','Π'],[3,18,'','Π'],[4,17,'','Π'],[5,17,'','Π'],[5,21,'H'],[5,17,'P'],[4,17,'','V'],[3,18,'','V'],[2,19,'','V'],[1,19,'','V'],[0,17,'','V']
            ]
          }
        ]
      },
      {
        id: 'sec-tech-p9',
        tag: 'Petrucci · Parte IX (Págs. 69–83)',
        title: '9. Técnica de Acordes, Power Chords y Orquestación (Ejemplos 28A al 35)',
        desc: 'Construcción de acordes extendidos a partir de power chords básicos y arreglos a dos guitarras (limpia arpegiada + distorsión).',
        exercises: [
          {
            title: 'Ejemplos 28A–28D — Secuencia de Power Chords, Inversiones con 5.ª en el Bajo y Add9',
            bpm: 90, triplet: false, fullLength: true,
            note: '28A: B5 – A5 – D5/A – G5 (3-X-0-0-3-3) – E5 (0-2-2-4-5-X) · 28B: B5 y B5/F# · 28C: B5/F# – C5/G – D5/A – B5/F# · 28D: B(add9).',
            raw: [
              { chord: [[1,2],[2,4],[3,4]], tech: 'B5' },
              { chord: [[1,0],[2,2],[3,2]], tech: 'A5' },
              { chord: [[1,0],[2,0],[3,2],[4,3]], tech: 'D5/A' },
              { chord: [[0,3],[2,0],[3,0],[4,3],[5,3]], tech: 'G5' },
              { chord: [[0,0],[1,2],[2,2],[3,4],[4,5]], tech: 'E5' },
              { chord: [[0,2],[1,2],[2,4]], tech: 'B5/F#' },
              { chord: [[0,3],[1,3],[2,5]], tech: 'C5/G' },
              { chord: [[0,5],[1,5],[2,7]], tech: 'D5/A' },
              { chord: [[1,2],[2,4],[3,6]], tech: 'Badd9' }
            ]
          },
          {
            title: 'Ejemplos 29 y 30 — Mutación de C5 Añadiendo 1 o 2 Notas (C, Cm, Csus2, Csus4, Cmaj7, Cm7, C7)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Partiendo del power chord C5 (Tr. 3 en 5.ª cuerda), añade 3.ª, b3, 2.ª, 4.ª y séptimas para transformar su color.',
            raw: [
              { chord: [[1,3],[2,5],[3,5]], tech: 'C5' },
              { chord: [[1,3],[2,5],[3,5],[4,5]], tech: 'C' },
              { chord: [[1,3],[2,5],[3,5],[4,4]], tech: 'Cm' },
              { chord: [[1,3],[2,5],[3,5],[4,3]], tech: 'Csus2' },
              { chord: [[1,3],[2,5],[3,5],[4,6]], tech: 'Csus4' },
              { chord: [[1,3],[2,5],[3,4],[4,5]], tech: 'Cmaj7' },
              { chord: [[1,3],[2,5],[3,3],[4,4]], tech: 'Cm7' },
              { chord: [[1,3],[2,5],[3,3],[4,5]], tech: 'C7' }
            ]
          },
          {
            title: 'Ejemplos 31, 32, 33A y 33B — Extensiones (9.ª y 11.ª) y Mutación A5–F5–G5 → Am(9)–Fsus2–Gsus2',
            bpm: 85, triplet: false, fullLength: true,
            note: 'Ej. 31–32: C(9) (X-3-5-7-5-X), Cm(9) (X-3-5-7-4-X), C(11) (X-3-5-X-5-1), Cm11 · Ej. 33A–B: A5–F5–G5 → Am(9)–Fsus2–Gsus2.',
            raw: [
              { chord: [[1,3],[2,5],[3,7],[4,5]], tech: 'C(9)' },
              { chord: [[1,3],[2,5],[3,7],[4,4]], tech: 'Cm(9)' },
              { chord: [[1,3],[2,5],[4,5],[5,1]], tech: 'C(11)' },
              { chord: [[0,3],[1,3],[2,3],[3,3],[4,4]], tech: 'Cm11' },
              { chord: [[0,5],[1,7]], tech: 'A5' },
              { chord: [[0,1],[1,3]], tech: 'F5' },
              { chord: [[0,3],[1,5]], tech: 'G5' },
              { chord: [[1,0],[2,2],[3,5],[4,0],[5,0]], tech: 'Am(9)' },
              { chord: [[0,1],[1,3],[2,3],[3,0]], tech: 'Fsus2' },
              { chord: [[0,3],[2,0],[3,2],[4,3],[5,3]], tech: 'Gsus2' }
            ]
          },
          {
            title: 'Ejemplo 34A (Pág. 74) — Orquestación a 2 Guitarras: Guitarra Limpia Arpegiada (14 Compases Completos)',
            bpm: 92, triplet: false, fullLength: true,
            note: 'Arpegios en corcheas con púa alterna estricta (Π V simile) de toda la pág. 74: Asus2 – Bsus – Cmaj7 – C#m7 – D(11) – C(9) – Am(9) – Gsus2 – D(9)/F# – F#m11 – Fsus2 – Esus – E – F#7(11) – A(9) – B(11) – C#m7.',
            raw: PETRUCCI_EJ34A_ARPEGGIOS_RAW
          },
          {
            title: 'Ejemplo 34B (Págs. 75–76) — Análisis Comparativo: Power Chords vs. Voicings Extendidos (Figs. 1–17)',
            bpm: 84, triplet: false, fullLength: true,
            note: 'Las 17 figuras completas de págs. 75–76 mostrando la transformación exacta de cada acorde "5" en voicing extendido con cuerdas al aire.',
            raw: [
              { chord: [[1,0],[2,2],[3,2],[4,0],[5,0]], tech: 'Asus2' },
              { chord: [[1,2],[2,4],[3,4],[4,0],[5,0]], tech: 'Bsus' },
              { chord: [[1,3],[2,5],[3,5],[4,0],[5,0]], tech: 'Cmaj7' },
              { chord: [[1,4],[2,6],[3,6],[4,0],[5,0]], tech: 'C#m7' },
              { chord: [[1,5],[2,4],[3,0],[4,3],[5,0]], tech: 'D(11)' },
              { chord: [[1,3],[2,2],[3,0],[4,3],[5,0]], tech: 'C(9)' },
              { chord: [[1,0],[2,2],[3,5],[4,0],[5,0]], tech: 'Am(9)' },
              { chord: [[0,3],[2,0],[3,2],[4,3],[5,3]], tech: 'Gsus2' },
              { chord: [[0,2],[2,0],[3,2],[4,3],[5,0]], tech: 'D9/F#' },
              { chord: [[0,2],[2,4],[3,2],[4,0],[5,0]], tech: 'F#m11' },
              { chord: [[0,1],[1,3],[2,3],[3,0],[4,1],[5,0]], tech: 'Fsus2' },
              { chord: [[0,0],[1,2],[2,2],[3,2],[4,0],[5,0]], tech: 'Esus' },
              { chord: [[0,0],[1,2],[2,2],[3,1],[4,0],[5,0]], tech: 'E' },
              { chord: [[0,2],[1,4],[2,4],[3,3],[4,0],[5,0]], tech: 'F#7(11)' },
              { chord: [[0,5],[1,7],[2,7],[3,6],[4,0],[5,0]], tech: 'A(9)' },
              { chord: [[0,7],[1,9],[2,9],[3,8],[4,0],[5,0]], tech: 'B(11)' },
              { chord: [[1,4],[2,6],[3,6],[4,0],[5,0]], tech: 'C#m7' }
            ]
          },
          {
            title: 'Ejemplo 35 (Págs. 76–77) — Rhy. Fig. 1 en 5/4 (Am/C · Gtr. 2 Limpia Arpegiada + Gtr. 1 Dist.)',
            bpm: 108, triplet: false, fullLength: true,
            note: 'Progresión completa de 4 compases en 5/4 (Asus2 – G/B – C(9) | D(9)/F# – Gsus2 – Fsus2 | Asus2 – G/B – C(9) | D(11)) con arpegios limpios (hold throughout) y acordes de potencia.',
            raw: PETRUCCI_EJ35_RHY1_RAW
          },
          {
            title: 'Ejemplo 35 (Págs. 77–78) — Rhy. Fig. 2 en 5/4 (C#m/E · 1.ª y 2.ª Casilla + Fill P.M.)',
            bpm: 108, triplet: false, fullLength: true,
            note: 'Sección B completa en C#m/E (5/4): C#m7 – A(9) | C#m7 – F#7sus – B5 | C#m7 – A(9) | 1. C#m7 – E5 – B(11) | 2. C#m9 – E5 – B(11) con remate en tresillos P.M.',
            raw: PETRUCCI_EJ35_RHY2_RAW
          },
          {
            title: 'Ejemplo 35 (Págs. 79–80) — Solo Completo Parte 1 (Sobre Rhy. Fig. 1 y Rhy. Fig. 2)',
            bpm: 108, triplet: false, fullLength: true,
            note: 'Transcripción completa de págs. 79–80: melodía lírica sobre Asus2/G/C(9), modulación a C#m7/A(9)/F#7sus/B5, frase veloz en tresillos y regreso con bends expresivos sobre Rhy. Fig. 1.',
            raw: PETRUCCI_EJ35_SOLO_P1_RAW
          },
          {
            title: 'Ejemplo 35 (Págs. 81–83) — Solo Completo Parte 2 y Final (Pedal P.M., Seisillos y Clímax Tr. 20)',
            bpm: 108, triplet: false, fullLength: true,
            note: 'Transcripción completa de págs. 81–83: riff pedal con P.M. en C#m7, clímax en seisillos (13-12-13-15) sobre Rhy. Fig. 1, pasaje legato con cuerda al aire en C#m7 y cierre en traste 20 sobre Asus2.',
            raw: PETRUCCI_EJ35_SOLO_P2_RAW
          }
        ]
      }
    );

    TECH_SECTIONS.push(
      {
        id: 'sec-tech-olv1',
        tag: 'Moisés Olvera · Págs. 1–4 y 7–8',
        title: '10. Olvera: Staccato, Púa Alterna y Ostinatos (Ej. 1 al 6 + Progresiones)',
        desc: 'Ataque staccato en 3 y 4 notas por cuerda, estudios de arpegios con plumilla alterna sobre progresiones neoclásicas y speed picking con ostinatos.',
        exercises: [
          {
            title: 'Ej. 1 — Staccato 3 y 4 Notas por Cuerda (Em · Pág. 1 · 110 BPM)',
            bpm: 110, triplet: false, fullLength: true,
            note: 'Compás 1–2 exactos de pág. 1: inicia en 4.ª y 3.ª cuerda (10-12-13) y desciende hasta el traste 8 en 6.ª cuerda en Em armónica.',
           raw: [
              [4,10,'','Π'],[4,12,'','V'],[4,13,'','Π'],[5,10,'','V'],[5,12,'','Π'],[5,13,'','V'],[5,12,'','Π'],[5,10,'','V'],
              [4,13,'','Π'],[4,12,'','V'],[4,10,'','Π'],[4,13,'','V'],[4,12,'','Π'],[4,10,'','V'],
              [3,13,'','Π'],[3,10,'','V'],[3,9,'','Π'],[3,13,'','V'],[3,10,'','Π'],[3,9,'','V'],
              [2,12,'','Π'],[2,10,'','V'],[2,9,'','Π'],[2,12,'','V'],[2,10,'','Π'],[2,9,'','V'],
              [1,12,'','Π'],[1,11,'','V'],[0,11,'','Π'],[0,8,'','V'],[0,11,'','Π'],[0,12,'','V']
            ]
          },
          {
            title: 'Ej. 2 — Arpegios con Plumilla Alterna (Am – G · Pág. 1 · 70 BPM)',
            bpm: 70, triplet: false, fullLength: true,
            note: 'Púa alterna estricta en semicorcheas enlazando inversiones de Am (8-12-10-10-9-10-8-12) y G.',
            raw: [
              [0,8,'','Π'],[0,12,'','V'],[1,10,'','Π'],[2,10,'','V'],[3,9,'','Π'],[4,10,'','V'],[5,8,'','Π'],[5,12,'','V'],
              [5,8,'','Π'],[4,10,'','V'],[3,9,'','Π'],[2,10,'','V'],[1,12,'','Π'],[1,10,'','V'],[0,12,'','Π'],[0,8,'','V'],
              [0,10,'','Π'],[0,7,'','V'],[0,10,'','Π'],[1,10,'','V'],[2,9,'','Π'],[3,7,'','V'],[4,8,'','Π'],[5,7,'','V']
            ]
          },
          {
            title: 'Ej. 3 — Arpegios con Staccato (Pág. 2 · 80 BPM)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Arpegios neoclásicos en semicorcheas (comp. 12–14) con salto a posiciones agudas (Tr. 17–12).',
            raw: [
              [0,5,'','Π'],[0,8,'','V'],[1,7,'','Π'],[2,7,'','V'],[3,5,'','Π'],[3,7,'','V'],[3,9,'','Π'],[3,7,'','V'],
              [4,10,'','Π'],[5,8,'','V'],[5,10,'','Π'],[5,12,'','V'],[5,10,'','Π'],[5,8,'','V'],[4,12,'','Π'],[4,10,'','V'],
              [5,17,'','Π'],[5,12,'','V'],[4,13,'','Π'],[3,14,'','V'],[2,14,'','Π'],[1,15,'','V'],[1,12,'','Π'],[0,13,'','V']
            ]
          },
          {
            title: 'Ej. 4 — Estudio N.1 Moisés (Em – Bb°7 – Am – Em · Pág. 2 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Compases 18–21 exactos iniciando Em desde 5.ª cuerda tr. 7, Bb°7 en 4.ª tr. 8, Am y Em en tr. 12–15.',
            raw: [
              [1,7,'','Π'],[2,5,'','V'],[3,4,'','Π'],[4,5,'','V'],[5,3,'','Π'],[5,5,'','V'],[5,7,'','Π'],[5,3,'','V'],
              [2,8,'','Π'],[3,6,'','V'],[4,8,'','Π'],[4,5,'','V'],[5,6,'','Π'],[5,9,'','V'],[5,6,'','Π'],[4,8,'','V'],
              [0,8,'','Π'],[0,12,'','V'],[1,10,'','Π'],[2,10,'','V'],[3,9,'','Π'],[4,10,'','V'],[5,8,'','Π'],[5,12,'','V'],
              [5,15,'','Π'],[5,12,'','V'],[4,12,'','Π'],[3,12,'','V'],[2,14,'','Π'],[1,14,'','V'],[0,15,'','Π'],[0,12,'','V']
            ]
          },
          {
            title: 'Ej. 5 — Progresión en F Mayor: Arpegios con Plumilla Alterna (F – Gm – E°7 · Pág. 3 · 90 BPM)',
            bpm: 90, triplet: false, fullLength: true,
            note: 'Compases 32–34 exactos sobre F (13-17-15-15-14-13), Gm (18-15) y E°7.',
            raw: [
              [0,13,'','Π'],[0,17,'','V'],[1,15,'','Π'],[2,15,'','V'],[3,14,'','Π'],[4,13,'','V'],[5,13,'','Π'],[5,17,'','V'],
              [5,18,'','Π'],[5,15,'','V'],[4,15,'','Π'],[3,15,'','V'],[2,17,'','Π'],[1,17,'','V'],[0,18,'','Π'],[0,15,'','V'],
              [5,15,'','Π'],[5,12,'','V'],[4,14,'','Π'],[4,11,'','V'],[3,12,'','Π'],[3,9,'','V'],[2,11,'','Π'],[2,8,'','V']
            ]
          },
          {
            title: 'Ej. 6 — Ejercicio de Staccato (Pág. 4 · 120 BPM)',
            bpm: 120, triplet: false, fullLength: true,
            note: 'Descenso y ascenso escalar en staccato desde 1.ª a 6.ª cuerda (comp. 40–41).',
            raw: [
              [5,8,'','Π'],[5,7,'','V'],[5,5,'','Π'],[4,9,'','V'],[4,6,'','Π'],[4,5,'','V'],[4,9,'','Π'],[4,6,'','V'],
              [3,7,'','Π'],[3,5,'','V'],[3,4,'','Π'],[3,7,'','V'],[3,5,'','Π'],[3,4,'','V'],[2,7,'','Π'],[2,6,'','V'],
              [1,7,'','Π'],[1,5,'','V'],[1,3,'','Π'],[0,7,'','V'],[0,5,'','Π'],[0,3,'','V'],[0,4,'','Π'],[0,5,'','V']
            ]
          },
          {
            title: 'Speed Picking Lick with Ostinatos (Pág. 7 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Nota pedal aguda fija (traste 13 → 12 → 10) alternada con melodía descendente en 1.ª y 2.ª cuerda.',
            raw: [
              [5,12,'','Π'],[5,13,'','V'],[5,10,'','Π'],[5,13,'','V'],[5,8,'','Π'],[5,13,'','V'],[4,12,'','Π'],[5,13,'','V'],
              [4,10,'','Π'],[5,13,'','V'],[4,9,'','Π'],[5,13,'','V'],[4,10,'','Π'],[5,13,'','V'],[4,12,'','Π'],[5,13,'','V'],
              [5,10,'','Π'],[5,12,'','V'],[5,8,'','Π'],[5,12,'','V'],[5,7,'','Π'],[5,12,'','V'],[4,10,'','Π'],[5,12,'','V']
            ]
          },
          {
            title: 'Ejercicio de Plumilla Alterna sobre Progresión (Dm – E° – Am – Dm – Gm – C – F · Págs. 7–8 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Compases 84–86 en semicorcheas con púa alterna constante sobre Dm y E°.',
            raw: [
              [0,10,'','Π'],[0,13,'','V'],[1,12,'','Π'],[2,12,'','V'],[3,10,'','Π'],[4,10,'','V'],[5,10,'','Π'],[5,13,'','V'],
              [5,10,'','Π'],[4,10,'','V'],[3,10,'','Π'],[2,12,'','V'],[1,12,'','Π'],[0,13,'','V'],[0,12,'','Π'],[0,15,'','V'],
              [1,14,'','Π'],[2,13,'','V'],[3,12,'','Π'],[4,14,'','V'],[5,12,'','Π'],[5,15,'','V'],[5,12,'','Π'],[4,14,'','V']
            ]
          }
        ]
      },
      {
        id: 'sec-tech-olv2',
        tag: 'Moisés Olvera · Págs. 4–6 y 15',
        title: '11. Olvera: Sweep Picking Neoclásico (Ej. 7, 8, 9 y Do Mayor)',
        desc: 'Estudios de barrido con ligados (pull-off/hammer-on) en las cuerdas extremas y secuencias diatónicas completas.',
        exercises: [
          {
            title: 'Ej. 7 — Sweep Picking Exercise (Pág. 4 · 80 BPM)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Tríadas en 3 y 5 cuerdas (C y Dm en zona aguda Tr. 12–17) con pull-offs en 1.ª cuerda y retorno en 5.ª.',
            raw: [
              [5,15,'','V'],[5,12,'P'],[4,13,'','V'],[3,12,'','V'],[4,13,'','Π'],[5,12,'','Π'],[5,15,'H'],[5,12,'P'],
              [5,17,'','V'],[5,12,'P'],[4,13,'','V'],[3,12,'','V'],[2,14,'','V'],[1,15,'','V'],[2,14,'','Π'],[3,12,'','Π'],
              [5,17,'','V'],[5,13,'P'],[4,15,'','V'],[3,14,'','V'],[4,15,'','Π'],[5,13,'','Π'],[5,17,'H'],[5,13,'P']
            ]
          },
          {
            title: 'Ej. 8 — Sweep Picking Etude on Progression (Pág. 5 · 85 BPM)',
            bpm: 85, triplet: false, fullLength: true,
            note: 'Compás 53 exacto: inicia en Em desde 5.ª cuerda tr. 7 y asciende por el mástil.',
            raw: [
              [1,7,'','Π'],[2,5,'','Π'],[3,4,'','Π'],[4,5,'','Π'],[5,3,'','Π'],[5,5,'H'],[5,7,'H'],[5,3,'P'],
              [4,5,'','V'],[3,4,'','V'],[2,5,'','V'],[1,7,'','V'],[2,5,'','Π'],[3,4,'','Π'],[4,5,'','Π'],[5,3,'','Π'],
              [4,12,'','V'],[4,8,'P'],[3,9,'','V'],[2,9,'','V'],[1,10,'','V'],[0,12,'','V'],[0,7,'P'],[1,5,'','Π']
            ]
          },
          {
            title: 'Ej. 9 — Sweep Picking on Progression n.2 (Pág. 5 · 80 BPM)',
            bpm: 80, triplet: false, fullLength: true,
            note: 'Compás 59 exacto: barridos de 6 cuerdas en Am con hammer-ons en 6.ª y 1.ª cuerda.',
            raw: [
              [0,5,'','Π'],[0,8,'H'],[1,7,'','Π'],[2,7,'','Π'],[3,5,'','Π'],[4,5,'','Π'],[5,8,'','Π'],[5,12,'H'],
              [5,8,'P'],[4,5,'','V'],[3,5,'','V'],[2,7,'','V'],[1,7,'','V'],[0,8,'','V'],[0,5,'P'],[0,8,'H'],
              [0,8,'','Π'],[0,12,'H'],[1,10,'','Π'],[2,10,'','Π'],[3,9,'','Π'],[4,10,'','Π'],[5,8,'','Π'],[5,12,'H']
            ]
          },
          {
            title: 'Sweep Picking Completo en Do Mayor (Pág. 15 · Dm – Em – F – G – Am – B° – B° – Am – G – F – Em – Dm)',
            bpm: 85, triplet: false, fullLength: true,
            note: 'Recorrido diatónico completo de compases 187–192 (ascenso completo + descenso completo).',
            raw: [
              // Ascenso: Dm -> Em -> F -> G -> Am -> B° (8 notas c/u)
              [5,5,'','V'],[5,1,'P'],[4,3,'','V'],[3,2,'','V'],[2,3,'','V'],[1,5,'','V'],[2,3,'','Π'],[3,2,'','Π'],
              [5,7,'','V'],[5,3,'P'],[4,5,'','V'],[3,4,'','V'],[2,5,'','V'],[1,7,'','V'],[2,5,'','Π'],[3,4,'','Π'],
              [5,8,'','V'],[5,5,'P'],[4,6,'','V'],[3,5,'','V'],[2,7,'','V'],[1,8,'','V'],[2,7,'','Π'],[3,5,'','Π'],
              [5,10,'','V'],[5,7,'P'],[4,8,'','V'],[3,7,'','V'],[2,9,'','V'],[1,10,'','V'],[2,9,'','Π'],[3,7,'','Π'],
              [5,12,'','V'],[5,8,'P'],[4,10,'','V'],[3,9,'','V'],[2,10,'','V'],[1,12,'','V'],[2,10,'','Π'],[3,9,'','Π'],
              [5,13,'','V'],[5,10,'P'],[4,12,'','V'],[3,10,'','V'],[2,12,'','V'],[1,14,'','V'],[2,12,'','Π'],[3,10,'','Π'],
              // Descenso: B° -> Am -> G -> F -> Em -> Dm
              [5,10,'','Π'],[5,13,'H'],[5,10,'P'],[4,12,'','V'],[3,10,'','V'],[4,12,'','Π'],
              [5,8,'','Π'],[5,12,'H'],[5,8,'P'],[4,10,'','V'],[3,9,'','V'],[4,10,'','Π'],
              [5,7,'','Π'],[5,10,'H'],[5,7,'P'],[4,8,'','V'],[3,7,'','V'],[4,8,'','Π'],
              [5,5,'','Π'],[5,8,'H'],[5,5,'P'],[4,6,'','V'],[3,5,'','V'],[4,6,'','Π'],
              [5,3,'','Π'],[5,7,'H'],[5,3,'P'],[4,5,'','V'],[3,4,'','V'],[4,5,'','Π'],
              [5,1,'','Π'],[5,5,'H'],[5,1,'P'],[4,3,'','V'],[3,2,'','V'],[4,3,'','Π'],[5,2,'','Π']
            ]
          }
        ]
      },
      {
        id: 'sec-tech-olv3',
        tag: 'Moisés Olvera · Págs. 6–7, 9–10 y 13–15',
        title: '12. Olvera: Legato, Arpegios Simétricos (5/4), Tapping y Escalas',
        desc: 'Estudios de ligados en Kumoi, Pentatónica y Disminuida, arpegios simétricos extendidos a 280 BPM, tapping y recorridos escalares.',
        exercises: [
          {
            title: 'Ej. 10 — Legato Lick en Escala Japonesa Kumoi (Pág. 6 · Comp. 66 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Combina ligados fluidos de mano izquierda con tapping (T) en las notas agudas de la escala Kumoi (4.ª cuerda 7-9-10-14, 3.ª cuerda 8-7-8).',
           raw: [
              [0,6,'','Π'],[0,5,'P'],[0,6,'H'],[1,5,'','Π'],[1,7,'H'],[1,8,'H'],[1,12,'T'],[1,8,'P'],[1,7,'P'],[1,5,'P'],
              [0,6,'','Π'],[0,5,'P'],[0,6,'H'],[1,5,'','Π'],[1,7,'H'],[1,8,'H'],[2,7,'','Π'],[2,8,'H'],
              [3,7,'','Π'],[3,9,'H'],[3,10,'H'],[3,14,'T'],[3,10,'P'],[3,9,'P'],[3,7,'P'],
              [2,8,'','Π'],[2,7,'P'],[2,8,'H'],[3,7,'','Π'],[3,9,'H'],[3,10,'H'],[4,10,'','Π'],[4,11,'H'],
              [5,10,'','Π'],[5,12,'H'],[5,13,'H'],[5,17,'T'],[5,13,'P'],[5,12,'P'],[5,10,'P']
            ]
          },
          {
            title: 'Ejercicio de Ligados en Escala Pentatónica (Págs. 7 y 14 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Ligados ascendentes (H) y descendentes (P) de 6.ª a 1.ª cuerda en Am Pentatónica (0-3-5 / 5-8-10) con tapping en Tr. 17 y 15.',
            raw: [
              [0,0,'','Π'],[0,3,'H'],[0,5,'H'],[1,3,'','Π'],[1,5,'H'],[1,7,'H'],[2,5,'','Π'],[2,7,'H'],
              [3,5,'','Π'],[3,7,'H'],[3,9,'H'],[4,8,'','Π'],[4,10,'H'],[5,8,'','Π'],[5,10,'H'],[5,12,'H'],
              [5,17,'T'],[5,15,'P'],[5,12,'P'],[4,15,'','Π'],[4,13,'P'],[3,14,'','Π'],[3,12,'P'],[3,9,'P']
            ]
          },
          {
            title: 'Legato Lick — Arpegios Simétricos Extendidos (Pág. 9 · Compás 5/4 · 280 BPM)',
            bpm: 140, triplet: false, fullLength: true,
            note: 'Arpegios simétricos de 2 notas por cuerda + tapping en la 1.ª cuerda (Tr. 12–17–20 → 15–20–24 → 10–15–18 → 7–12–15).',
            raw: [
              [0,12,'','Π'],[0,17,'H'],[1,14,'','Π'],[2,12,'','Π'],[2,17,'H'],[3,14,'','Π'],[4,12,'','Π'],[4,17,'H'],
              [5,12,'','Π'],[5,17,'H'],[5,20,'T'],[5,17,'P'],[5,12,'P'],[4,17,'','V'],[4,12,'P'],[3,14,'','V'],
              [0,15,'','Π'],[0,20,'H'],[1,17,'','Π'],[2,15,'','Π'],[2,20,'H'],[3,17,'','Π'],[4,15,'','Π'],[4,20,'H'],[5,15,'','Π'],[5,20,'H'],[5,24,'T']
            ]
          },
          {
            title: 'Ejercicio de Tapping Lineal y Secuencial (Págs. 9–10 · 120 BPM)',
            bpm: 120, triplet: false, fullLength: true,
            note: 'Pág. 9: tapping pedal en traste 12 (TP) alternado con notas de la escala. Pág. 10: grupos de 3–4 notas (TP-H-H) en 4.ª, 3.ª, 2.ª y 1.ª cuerda.',
            raw: [
              [5,12,'T'],[5,0,'P'],[5,12,'T'],[5,8,'P'],[5,12,'T'],[5,7,'P'],[5,12,'T'],[5,5,'P'],
              [4,12,'T'],[4,8,'P'],[4,12,'T'],[4,7,'P'],[4,12,'T'],[4,0,'P'],[4,12,'T'],[4,4,'P'],
              [2,12,'T'],[2,4,'P'],[2,5,'H'],[2,7,'H'],[3,12,'T'],[3,4,'P'],[3,5,'H'],[3,7,'H'],
              [4,12,'T'],[4,5,'P'],[4,7,'H'],[4,8,'H'],[4,12,'T'],[4,8,'P'],[4,7,'P'],[4,5,'P']
            ]
          },
          {
            title: 'Ejercicio de Ligados en Escala Disminuida (Pág. 14 · Comp. 180 · 160 BPM)',
            bpm: 160, triplet: false, fullLength: true,
            note: 'Patrón simétrico desplazado por terceras menores (Tr. 7-4-7 → 5-8 → 6-9 → 7-10 → 9-12 → 10-13) y descenso exacto hasta 6.ª cuerda.',
            raw: [
              [0,7,'','Π'],[0,4,'P'],[0,7,'H'],[1,5,'','Π'],[1,8,'H'],[1,5,'P'],[2,6,'','Π'],[2,9,'H'],
              [2,6,'P'],[3,7,'','Π'],[3,10,'H'],[3,7,'P'],[4,9,'','Π'],[4,12,'H'],[4,9,'P'],[5,10,'','Π'],
              [5,13,'H'],[5,10,'P'],[5,12,'','Π'],[5,9,'P'],[4,10,'','Π'],[4,7,'P'],[3,9,'','Π'],[3,6,'P'],
              [2,8,'','Π'],[2,5,'P'],[1,7,'','Π'],[1,4,'P'],[0,7,'','Π'],[0,4,'P'],[0,5,'H']
            ]
          },
          {
            title: 'Ejercicio de Tapping en Escala Pentatónica (Pág. 15 · Comp. 182 · 180 BPM)',
            bpm: 180, triplet: true, fullLength: true,
            note: 'Tapping constante en el traste 12 (TP) bajando desde 1.ª a 6.ª cuerda y regresando.',
            raw: [
              [5,12,'T'],[5,5,'P'],[5,8,'H'],[5,10,'H'],[5,8,'P'],[5,5,'P'],
              [4,12,'T'],[4,5,'P'],[4,8,'H'],[4,10,'H'],[4,8,'P'],[4,5,'P'],
              [3,12,'T'],[3,5,'P'],[3,7,'H'],[3,9,'H'],[3,7,'P'],[3,5,'P'],
              [2,12,'T'],[2,5,'P'],[2,7,'H'],[2,10,'H'],[2,7,'P'],[2,5,'P']
            ]
          },
          {
            title: 'Ejercicio de Ligados en Escala Kumoi (Pág. 6 · Comp. 70–72 · 90 BPM)',
            bpm: 90, triplet: false, fullLength: true,
            note: 'Estudio completo de ligados en Kumoi con slide (sl.) en 4.ª cuerda y desplazamiento hasta el traste 22 en 1.ª cuerda.',
            raw: [
              [0,6,'','Π'],[0,5,'P'],[0,6,'H'],[1,5,'','Π'],[1,7,'H'],[1,5,'P'],[1,6,'H'],[1,7,'H'],
              [2,3,'','Π'],[2,7,'H'],[2,9,'H'],[2,7,'P'],[3,3,'','Π'],[3,7,'H'],[3,9,'H',{ slide:'legato' }],
              [3,7,'P'],[3,8,'H'],[3,7,'P'],[4,7,'','Π'],[4,9,'H'],[4,10,'H'],[4,11,'H'],
              [5,10,'','Π'],[5,12,'H'],[5,13,'H'],[5,17,'T'],[5,13,'P'],[5,12,'P'],[5,10,'P'],
              [5,13,'','Π'],[5,17,'H'],[5,18,'H'],[5,22,'T'],[5,18,'P'],[5,17,'P'],
              [4,18,'','Π'],[4,17,'P'],[4,22,'T'],[4,18,'P'],[4,17,'P'],[3,19,'','Π'],[3,15,'P'],[3,14,'P']
            ]
          },
          {
            title: 'Recorridos Neoclásicos de Escalas en TAB (Págs. 13–14 · Kumoi [variante In Sen], Hirajoshi, Húngara, Frigia Esp., Armónica y Melódica)',
            bpm: 90, triplet: false, fullLength: true,
            note: 'Patrones exactos del cuadernillo (comp. 171–178): Kumoi en Am (1-b2-4-5-b6), Hirajoshi en Am (con sl. 13/17), Húngara Gitana en Em, Frigia Española en A, La Menor Armónica y La Menor Melódica.',
            raw: [
              // Comp. 171: Kumoi (Am · variante 1-b2-4-5-b6 de Olvera)
              [0,5,'','Π'],[0,6,'','V'],[1,5,'','Π'],[1,7,'','V'],[1,8,'','Π'],[2,7,'','V'],[2,8,'','Π'],[3,7,'','V'],
              [3,9,'','Π'],[3,10,'','V'],[4,10,'','Π'],[4,11,'','V'],[5,10,'','Π'],[5,12,'','V'],[5,13,'','Π',{ vib:true }],
              // Comp. 172: Hirajoshi (Am con slide 13/17)
              [0,5,'','Π'],[0,7,'','V'],[0,8,'','Π'],[1,7,'','V'],[1,8,'','Π'],[2,7,'','V'],[2,9,'','Π'],[2,10,'','V'],
              [3,9,'','Π'],[3,10,'','V'],[4,10,'','Π'],[4,12,'','V'],[4,13,'','Π'],[5,12,'','V'],[5,13,'','Π',{ slide:'legato' }],[5,17,'','V',{ vib:true }],
              // Comp. 173: Húngara Gitana (Em)
              [0,12,'','Π'],[0,14,'','V'],[0,15,'','Π'],[1,13,'','V'],[1,14,'','Π'],[1,15,'','V'],[2,13,'','Π'],[2,14,'','V'],
              [2,16,'','Π'],[3,12,'','V'],[3,15,'','Π'],[3,16,'','V'],[4,13,'','Π'],[4,16,'','V'],[4,17,'','Π'],[5,14,'','V'],[5,15,'','Π'],[5,18,'','V',{ vib:true }],
              // Comp. 174: Frigia Española (A)
              [0,5,'','Π'],[0,6,'','V'],[0,9,'','Π'],[1,5,'','V'],[1,7,'','Π'],[1,8,'','V'],[2,5,'','Π'],[2,7,'','V'],
              [2,8,'','Π'],[3,6,'','V'],[3,7,'','Π'],[3,9,'','V'],[4,6,'','Π'],[4,8,'','V'],[4,10,'','Π'],[5,6,'','V'],[5,9,'','Π'],[5,10,'','V',{ vib:true }],
              // Comp. 175: A Harmonic Minor
              [0,5,'','Π'],[0,7,'','V'],[0,8,'','Π'],[1,5,'','V'],[1,7,'','Π'],[1,8,'','V'],[2,6,'','Π'],[2,7,'','V'],
              [2,9,'','Π'],[3,5,'','V'],[3,7,'','Π'],[3,9,'','V'],[4,6,'','Π'],[4,9,'','V'],[4,10,'','Π'],[5,7,'','V'],[5,8,'','Π'],[5,10,'','V'],[5,12,'','Π'],[5,13,'','V',{ vib:true }],
              // Comp. 178: A Melodic Minor
              [0,5,'','Π'],[0,7,'','V'],[0,8,'','Π'],[1,5,'','V'],[1,7,'','Π'],[1,9,'','V'],[2,6,'','Π'],[2,7,'','V'],
              [2,9,'','Π'],[3,5,'','V'],[3,7,'','Π'],[3,9,'','V'],[4,7,'','Π'],[4,9,'','V'],[4,10,'','Π'],[5,5,'','V'],[5,7,'','Π'],[5,8,'','V',{ vib:true }]
            ]
          }
        ]
      },
      {
        id: 'sec-tech-olv4',
        tag: 'Moisés Olvera · Págs. 10–13',
        title: '13. Olvera: Licks de Combinación de Técnicas (Sweep + Staccato + Legato + Tapping)',
        desc: 'Los cuatro estudios integradores finales del cuadernillo que enlazan barridos, púa alterna staccato, ligados y tapping en un solo fraseo.',
        exercises: [
          {
            title: 'Combinación 1 — Sweep Picking y Staccato (Pág. 10 · Comp. 138–144 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Los 7 compases completos de pág. 10: barridos de Am y Em (5 cuerdas), sweep agudo en Am/C (Tr. 12–15) y descenso staccato con nota pedal en 1.ª–2.ª cuerda hasta resolución en 3.ª cuerda tr. 9.',
            raw: OLVERA_COMB1_RAW
          },
          {
            title: 'Combinación 2 — Ligados, Arpegios y Sweep (Pág. 11 · Comp. 145–148 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Los 4 compases completos de pág. 11: ascenso legato desde 4.ª cuerda (10-9-10), sweeps enlazados hasta traste 20, arpegio Bdim/Am descendente y trino final con vibrato amplio.',
            raw: OLVERA_COMB2_RAW
          },
          {
            title: 'Combinación 3 — Staccato, Legatos y Sweep Picking (Págs. 11–12 · Comp. 149–154 · 95 BPM)',
            bpm: 95, triplet: false, fullLength: true,
            note: 'Los 6 compases completos de págs. 11–12: staccato ascendente (5-7-8 → 8-10-12 → 12-14-15), sweeps de Am/Em/Dm, barrido con tapping en Tr. 19 y Tr. 17, y ascenso legato final.',
            raw: OLVERA_COMB3_RAW
          },
          {
            title: 'Combinación 4 — Sweep Picking, Legato y Tapping (Págs. 12–13 · Comp. 155–170 · 100 BPM)',
            bpm: 100, triplet: false, fullLength: true,
            note: 'Estudio maestro completo de 16 compases (págs. 12–13): barridos de 6 cuerdas en Am/Em/C con cascadas de tapping progresivas en trastes 17, 15, 19, 20 y pináculo en traste 24 hasta resolución en 6.ª cuerda tr. 8.',
            raw: OLVERA_COMB4_RAW
          }
        ]
      }
    );

    const PETRUCCI_POWER_MUTATIONS = [
      ['C5',     '1 · 5',                'Power chord base (tónica y quinta).'],
      ['C5/G',   '5 · 1',                'Inversión con la 5.ª en el bajo para dar peso armónico.'],
      ['C(add9)','1 · 5 · 9',            'Dos power chords apilados (ej. B5 + F#5 = Badd9 sin 3.ª).'],
      ['Csus2',  '1 · 2 · 5',            'Añade la 2.ª mayor al power chord (sin 3.ª).'],
      ['Csus4',  '1 · 4 · 5',            'Añade la 4.ª justa al power chord (suspende la 3.ª).'],
      ['Cmaj7',  '1 · 3 · 5 · 7',        'Añade 3.ª mayor y 7.ª mayor para color abierto.'],
      ['Cm(9)',  '1 · b3 · 5 · 9',       'Añade 3.ª menor y 9.ª (muy usado por Petrucci en arpegios limpios).'],
      ['Cm11',   '1 · b3 · 5 · b7 · 11', 'Añade b3, b7 y 11.ª (frecuente con cuerdas al aire en guitarra limpia).']
    ];

    function renderTechniqueBook() {
      const root = document.getElementById('techniqueRoot');
      if (!root) return;

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCrespoKeyPc) || LATARSKI_KEYS[0];
      const wins = getCrespoWindowsForKey(keyObj.pc);
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';

      let html = TECH_SECTIONS.map(sec => {
        const exHtml = sec.exercises.map((ex, exIdx) => {
          const events = buildTechEvents(ex.raw, { triplet: !!ex.triplet, transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });
          const syncKey = `${sec.id}-ex-${exIdx}`;
          const chordDiagrams = renderExerciseChordDiagrams(events, isPiano);
          const pianoBoard = isHarmonica && !chordDiagrams
            ? renderHarmonicaExerciseBoard(events, keyObj.pc)
            : (isPiano && !chordDiagrams ? renderPianoExerciseKeyboard(events) : '');

          return `
            <div class="mb-6 last:mb-0 avoid-break" data-sync-scope="${syncKey}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h4 class="text-base font-extrabold text-slate-900">${ex.title}</h4>
                ${buildSongsterrTabBarHTML(syncKey, ex.bpm)}
              </div>
              <p class="text-xs text-slate-600 mb-2">${ex.note}</p>
              ${chordDiagrams}
              ${pianoBoard}
              <div class="staff-container mb-1.5">${renderExerciseStaffSVG(events, { triplet: ex.triplet })}</div>
              ${isHarmonica
                ? `<div class="piano-guide-block"><strong class="text-amber-800">Tablatura en Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label}):</strong>\n${formatHarmonicaGuideHTML(events, currentHarmonicaKeyPc)}</div>`
                : (isPiano
                  ? `<div class="piano-guide-block"><strong class="text-amber-800">Notas en Piano:</strong>\n${formatPianoGuide(events)}</div>`
                  : `<div class="tab-svg-wrap">${renderTabSVG(events, { triplet: ex.triplet, fullLength: !!ex.fullLength })}</div>`)}
            </div>
          `;
        }).join('');

        return `
          <section id="${sec.id}" class="lesson-card" data-part="5">
            <div class="border-b-2 border-amber-700 pb-2.5 mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p class="text-xs font-bold uppercase tracking-widest text-amber-700">${sec.tag}</p>
                <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${sec.title}</h3>
                <p class="text-sm text-slate-600 mt-1">${sec.desc}</p>
              </div>
              <span class="text-xs font-mono-tab font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">Tonalidad: ${keyObj.name}</span>
            </div>
            ${exHtml}
          </section>
        `;
      }).join('');

      // Módulo 14: Escalas Exóticas Neoclásicas (Generativas en 12 tonalidades) + Orquestación de Power Chords
      const exoticHtml = EXOTIC_SCALES_P5.map(sc => {
        const tones = transposeCrespoTones(sc.tones, keyObj.pc);
        const chordLabel = `${keyObj.sym}${sc.chord}`;
        const staffSvg = renderStructureStaffSVG(tones, chordLabel, new Set(sc.chordDegs), keyObj.pc);
        const visuals = isHarmonica
          ? `<div class="piano-wrap mb-2 avoid-break">${renderHarmonicaDiagramSVG({ harmonicaKeyPc: currentHarmonicaKeyPc, tones, rootPc: keyObj.pc, dark: oledMode, highlightIntervals })}</div>`
          : (isPiano
            ? `<div class="piano-wrap mb-2 avoid-break">${renderPianoKeyboardSVG({ startMidi: 48, endMidi: 48 + pianoOctaves * 12, activeNotes: getPianoScaleNotesInRange(tones, keyObj.pc, 48, 48 + pianoOctaves * 12) })}</div>`
            : `<div class="formulas-grid">${wins.map((w, idx) => `
              <div class="diagram-box">
                <div class="text-sm font-bold text-slate-900">Fórmula ${idx + 1} <span class="font-normal text-slate-500">(Tr. ${w[0]}–${w[1]} · ${toRoman(w[0])})</span></div>
                ${renderFretboardSVG(tones, w[0], w[1], keyObj.pc)}
              </div>
            `).join('')}</div>`);
        const exoStrip = buildFormulaTheoryStripHTML(tones, {
          isScale: true,
          keyName: keyObj.sym,
          label: sc.name,
          extraRightHtml: buildAudioBtnHTML({ midis: buildTonesPlayMidis(tones, keyObj.pc, 'scale'), mode: 'scale', label: 'Escuchar Escala', compact: true })
        });
        return `
          <div class="mb-7 last:mb-0">
            <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2 mb-3">
              <h4 class="text-xl font-bold text-slate-900">${sc.name} <span class="text-amber-700 font-mono-tab text-base ml-1">${chordLabel}</span></h4>
              <span class="text-xs font-semibold text-slate-500">${sc.origin} · ${keyObj.name}</span>
            </div>
            ${exoStrip}
            <div class="staff-container mb-3 avoid-break">${staffSvg}</div>
            ${visuals}
          </div>
        `;
      }).join('');

      html += `
        <section id="sec-tech-exotic" class="lesson-card" data-part="5">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-5">
            <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Módulo 14 · Moisés Olvera (Escalas Exóticas) &amp; Petrucci (Parte IX)</p>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">Escalas Exóticas Neoclásicas y Orquestación de Power Chords</h3>
            <p class="text-sm text-slate-600 mt-1">Las escalas exóticas y tablas se transponen automáticamente con el selector de tonalidad superior (${keyObj.name}).</p>
          </div>
          ${exoticHtml}

          <div class="mt-7 pt-5 border-t border-slate-200 avoid-break">
            <h4 class="text-lg font-extrabold text-slate-900 mb-2">Orquestación: Mutación de Power Chords (${keyObj.name} · Petrucci — Ej. 28 a 35)</h4>
            <p class="text-xs text-slate-600 mb-3">Toma una progresión simple de power chords con distorsión (Guitarra 1) y transforma cada acorde añadiendo 1 o 2 notas de color en arpegios limpios (Guitarra 2).</p>
            <div class="overflow-x-auto">
              <table class="w-full text-sm border-collapse border border-slate-200">
                <thead>
                  <tr class="bg-slate-100 text-slate-800">
                    <th class="border border-slate-200 px-3 py-2 text-left">Acorde</th>
                    <th class="border border-slate-200 px-3 py-2 text-left">Fórmula</th>
                    <th class="border border-slate-200 px-3 py-2 text-left">Aplicación / Color</th>
                    <th class="border border-slate-200 px-3 py-2 text-center no-print">Audio</th>
                  </tr>
                </thead>
                <tbody>
                  ${PETRUCCI_POWER_MUTATIONS.map(r => {
                    const chSym = transposeChordText(r[0], keyObj.pc, keyObj.preferFlats);
                    const chMidis = parseChordSymToMidis(chSym.split(' ')[0]);
                    return `<tr><td class="border border-slate-200 px-3 py-1.5 font-mono-tab font-bold text-amber-800">${chSym}</td><td class="border border-slate-200 px-3 py-1.5 font-mono-tab text-xs">${r[1]}</td><td class="border border-slate-200 px-3 py-1.5 text-xs">${r[2]}</td><td class="border border-slate-200 px-2 py-1.5 text-center no-print">${buildAudioBtnHTML({ midis: chMidis, mode: 'chord', label: 'Oír', compact: true })}</td></tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      `;

      root.innerHTML = html;
      applyViewModeVisibility();
    }
       /* =========================================================================
       9C. PARTE VI: CALENTAMIENTOS Y RUTINAS (6 PDFs INTEGRADOS)
       ========================================================================= */
    let activeWarmupRoutine = 'daily_express';
    let randomWarmupIds = [];

    // Generador exacto de tríadas diatónicas de 5 cuerdas para Sweep Picking en Re Mayor (compases 1–16)
    function genSweepD5(f5, f4, f3, f2, f1a, f1b, descending = false) {
      if (!descending) {
        return [
          [1,f5,'','Π'],[2,f4,'','Π'],[3,f3,'','Π'],[4,f2,'','Π'],[5,f1a,'','Π'],[5,f1b,'H'],
          [5,f1b,'','V'],[5,f1a,'P'],[4,f2,'','V'],[3,f3,'','V'],[2,f4,'','V'],[1,f5,'','V']
        ];
      }
      return [
        [5,f1b,'','V'],[5,f1a,'P'],[4,f2,'','V'],[3,f3,'','V'],[2,f4,'','V'],[1,f5,'','V'],
        [1,f5,'','Π'],[2,f4,'','Π'],[3,f3,'','Π'],[4,f2,'','Π'],[5,f1a,'','Π'],[5,f1b,'H']
      ];
    }

    // Generadores exactos para el 6.º cuaderno (Sweepfliping: Tríadas y Cuatríadas en 5.ª y 6.ª cuerda)
    function genSweepArp5(f5, f4, f3, f2, f1a, f1b) {
      return [
        [1,f5,'','Π'],[2,f4,'','Π'],[3,f3,'','Π'],[4,f2,'','Π'],[5,f1a,'','Π'],[5,f1b,'H'],
        [5,f1a,'P'],[4,f2,'','V'],[3,f3,'','V'],[2,f4,'','V'],[1,f5,'','V']
      ];
    }

    function genSweepArp6(f6, f5, f4, f3, f2, f1a, f1b) {
      return [
        [0,f6,'','Π'],[1,f5,'','Π'],[2,f4,'','Π'],[3,f3,'','Π'],[4,f2,'','Π'],[5,f1a,'','Π'],[5,f1b,'H'],
        [5,f1a,'P'],[4,f2,'','V'],[3,f3,'','V'],[2,f4,'','V'],[1,f5,'','V'],[0,f6,'','V']
      ];
    }
    
    function pmAlt(arr, dur = 0.25, startDown = true) {
      let p = startDown ? 0 : 1;
      return arr.map(it => {
        if (it && !Array.isArray(it) && it.rest) return it;
        const [s, f, tech = '', extra = {}] = it;
        const pick = (tech === 'H' || tech === 'P' || tech === 'T') ? '' : (p++ % 2 === 0 ? 'Π' : 'V');
        return [s, f, tech, pick, { durBeats: dur, ...extra }];
      });
    }

    function pmPick(arr, defaultDur = 0.25) {
      return arr.map(it => {
        if (it && !Array.isArray(it) && it.rest) return it;
        const [s, f, pick = '', tech = '', extra = {}] = it;
        return [s, f, tech, pick, { durBeats: defaultDur, ...extra }];
      });
    }

    function pmPat(arr, pickCycle, dur = 1 / 6) {
      return arr.map(([s, f, tech = '', extra = {}], i) => [s, f, tech, pickCycle[i % pickCycle.length], { durBeats: dur, ...extra }]);
    }

    function genScaleSeq4(scaleNotes, asc = true, endDur = 2) {
      const seq = [];
      for (let i = 0; i <= scaleNotes.length - 3; i++) {
        seq.push(scaleNotes[i], scaleNotes[i + 1], scaleNotes[i + 2], scaleNotes[i]);
      }
      const last = asc ? scaleNotes[scaleNotes.length - 2] : scaleNotes[scaleNotes.length - 1];
      if (last) seq.push([last[0], last[1], '', { durBeats: endDur }]);
      return pmAlt(seq, 0.25);
    }

    function genTripletScaleSeq(scaleNotes, inverted = false, endRoot = null) {
      const seq = [];
      for (let i = 0; i <= scaleNotes.length - 3; i++) {
        if (!inverted) seq.push(scaleNotes[i], scaleNotes[i + 1], scaleNotes[i + 2]);
        else seq.push(scaleNotes[i + 2], scaleNotes[i + 1], scaleNotes[i]);
      }
      if (endRoot) seq.push([endRoot[0], endRoot[1], '', { durBeats: 1 }]);
      return pmAlt(seq, 1 / 3);
    }

    const WARMUP_EXERCISES = [
      // ==================== 1. WARM-UP AND CROSS-PICKING (#1 al #7 COMPLETOS) ====================
      {
        id: 'wu_cp_1', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#1 · Comp. 1–4)',
        title: '#1. Skip a String — Ascenso y Descenso Completo (1-4-2-3)',
        bpm: 80, mins: 3, triplet: false,
        note: 'Practicar primero todo con púa abajo (Π) y luego púa alterna estricta. Recorre las 6 cuerdas subiendo (6ª→4ª→5ª→3ª→4ª→2ª→3ª→1ª) y bajando (1ª→3ª→2ª→4ª→3ª→5ª→4ª→6ª).',
        raw: [0,2,1,3,2,4,3,5, 5,3,4,2,3,1,2,0].flatMap(s => [[s,1,'','Π'],[s,4,'','V'],[s,2,'','Π'],[s,3,'','V']])
      },
      {
        id: 'wu_cp_2', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#2 · Comp. 5–10)',
        title: '#2. Pivot & Skip a String — Ascenso y Descenso Completo (1-4-2-3)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Pivote exacto 1(grave)-4(aguda)-2(grave)-3(aguda) saltando una cuerda intermedia en ascenso (6ª↔4ª, 5ª↔3ª, 4ª↔2ª, 3ª↔1ª) y descenso.',
        raw: [[0,2],[1,3],[2,4],[3,5],[5,3],[4,2],[3,1],[2,0]].flatMap(([a,b]) => [
          [a,1,'','Π'],[b,4,'','V'],[a,2,'','Π'],[b,3,'','V']
        ])
      },
      {
        id: 'wu_cp_3', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#3 · Comp. 11–16)',
        title: '#3. Cross-Picking en Sol (Down, Down, Up & Alternate Pick)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Mantén el acorde de G abierto (3-2-0-0-3-3). Ciclos de 3 cuerdas con patrón Π-Π-V subiendo de 6.ª a 1.ª, regresando y resolviendo en G.',
        raw: [
          ...[0,1,2,3].flatMap(() => [[0,3,'','Π'],[1,2,'','Π'],[2,0,'','V']]),
          ...[0,1,2,3].flatMap(() => [[1,2,'','Π'],[2,0,'','Π'],[3,0,'','V']]),
          ...[0,1,2,3].flatMap(() => [[2,0,'','Π'],[3,0,'','Π'],[4,3,'','V']]),
          ...[0,1,2,3].flatMap(() => [[3,0,'','Π'],[4,3,'','Π'],[5,3,'','V']]),
          [4,3,'','Π'],[3,0,'','Π'],[2,0,'','V'],[4,3,'','Π'],[3,0,'','Π'],[2,0,'','V'],
          [3,0,'','Π'],[2,0,'','Π'],[1,2,'','V'],[3,0,'','Π'],[2,0,'','Π'],[1,2,'','V'],
          [2,0,'','Π'],[1,2,'','Π'],[0,3,'','V'],[2,0,'','Π'],[1,2,'','Π'],[0,3,'','V'],
          { chord: [[0,3],[1,2],[2,0],[3,0],[4,3],[5,3]], tech: 'G' }
        ]
      },
      {
        id: 'wu_cp_4', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#4 · Comp. 17–20)',
        title: '#4. Cross-Picking en Sol (Down, Up, Up)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Patrón exacto Π-V-V (4ª:0 → 2ª:3 → 3ª:0 y 3ª:0 → 1ª:3 → 2ª:3) descendiendo hasta graves y resolviendo en el acorde G completo.',
        raw: [
          ...[0,1,2,3].flatMap(() => [[2,0,'','Π'],[4,3,'','V'],[3,0,'','V']]),
          ...[0,1,2,3].flatMap(() => [[3,0,'','Π'],[5,3,'','V'],[4,3,'','V']]),
          [2,0,'','Π'],[4,3,'','V'],[3,0,'','V'],[2,0,'','Π'],[4,3,'','V'],[3,0,'','V'],
          [1,2,'','Π'],[3,0,'','V'],[2,0,'','V'],[1,2,'','Π'],[3,0,'','V'],[2,0,'','V'],
          ...[0,1,2,3].flatMap(() => [[0,3,'','Π'],[2,0,'','V'],[1,2,'','V']]),
          { chord: [[0,3],[1,2],[2,0],[3,0],[4,3],[5,3]], tech: 'G' }
        ]
      },
      {
        id: 'wu_cp_5', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#5 · Comp. 21–24)',
        title: '#5. Unísono en Sol (4.ª Cuerda Tr. 5 vs 3.ª al Aire)',
        bpm: 95, mins: 2, triplet: false,
        note: 'Control de púa y timbre tocando la misma nota Sol en dos cuerdas contiguas (5-0-0-5-0-0...), resolviendo en G.',
        raw: [
          [2,5,'','Π'],[3,0,'','V'],[3,0,'','Π'],[2,5,'','V'],[3,0,'','Π'],[3,0,'','V'],[2,5,'','Π'],[3,0,'','V'],
          [3,0,'','Π'],[2,5,'','V'],[3,0,'','Π'],[3,0,'','V'],[2,5,'','Π'],[3,0,'','V'],[3,0,'','Π'],[2,5,'','V'],
          [3,0,'','Π'],[2,5,'','V'],[3,0,'','Π'],[3,0,'','V'],[2,5,'','Π'],[3,0,'','V'],[3,0,'','Π'],[2,5,'','V'],
          { chord: [[0,3],[1,2],[2,0],[3,0],[4,3],[5,3]], tech: 'G' }
        ]
      },
      {
        id: 'wu_cp_6', cat: 'crosspicking', source: 'Warm-Up & Cross-Picking (#6 y #7 · Comp. 25–28)',
        title: '#6 (D-D-D-U) y #7 (U-U-U-D) — Arpegio G en 4 Cuerdas (6ª, 4ª, 3ª, 1ª)',
        bpm: 95, mins: 3, triplet: false,
        note: '#6: barrido ascendente Π-Π-Π-V (y púa alterna). #7: barrido descendente V-V-V-Π (y púa alterna iniciando hacia arriba).',
        raw: [
          [0,3,'','Π'],[2,0,'','Π'],[3,0,'','Π'],[5,3,'','V'],[0,3,'','Π'],[2,0,'','Π'],[3,0,'','Π'],[5,3,'','V'],
          [0,3,'','Π'],[2,0,'','Π'],[3,0,'','Π'],[5,3,'','V'],[0,3,'','Π'],[2,0,'','Π'],[3,0,'','Π'],[5,3,'','V'],
          [5,3,'','V'],[3,0,'','V'],[2,0,'','V'],[0,3,'','Π'],[5,3,'','V'],[3,0,'','V'],[2,0,'','V'],[0,3,'','Π'],
          [5,3,'','V'],[3,0,'','V'],[2,0,'','V'],[0,3,'','Π'],[5,3,'','V'],[3,0,'','V'],[2,0,'','V'],[0,3,'','Π']
        ]
      },

      // ==================== 2. SHRED GUITAR EXERCISES 1 (EX. 1 AL EX. 6 COMPLETOS) ====================
      {
        id: 'wu_shred_1', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 1 · Pág. 1)',
        title: 'Shred Ex. 1 — Celdas de 4 Notas (1.ª, 2.ª y 3.ª Cuerda + Bajada Final)',
        bpm: 110, mins: 3, triplet: false,
        note: 'Los 9 compases reales de Ex. 1: 12-10-8-10 (1ª y 2ª), 8-7-5-7 (1ª), 6-5-3-5 (2ª), 14-12-10-12 (2ª y 3ª), 13-12-10-12 (1ª) y descenso final a 2ª tr. 13.',
        raw: [
          ...[0,1].flatMap(() => [[5,12,'','Π'],[5,10,'P'],[5,8,'P'],[5,10,'H']]),
          ...[0,1].flatMap(() => [[4,12,'','Π'],[4,10,'P'],[4,8,'P'],[4,10,'H']]),
          ...[0,1].flatMap(() => [[5,8,'','Π'],[5,7,'P'],[5,5,'P'],[5,7,'H']]),
          ...[0,1].flatMap(() => [[4,6,'','Π'],[4,5,'P'],[4,3,'P'],[4,5,'H']]),
          ...[0,1].flatMap(() => [[4,14,'','Π'],[4,12,'P'],[4,10,'P'],[4,12,'H']]),
          ...[0,1].flatMap(() => [[3,14,'','Π'],[3,12,'P'],[3,10,'P'],[3,12,'H']]),
          ...[0,1].flatMap(() => [[5,13,'','Π'],[5,12,'P'],[5,10,'P'],[5,12,'H']]),
          [5,15,'','Π'],[5,13,'P'],[5,12,'P'],[4,15,'','V'],[5,13,'','Π'],[5,12,'P'],[4,15,'','V'],[4,13,'P'],
          [5,12,'','Π'],[4,15,'','V'],[4,13,'P'],[3,14,'','Π'],[4,15,'','V'],[4,13,'P'],[4,12,'P'],[3,12,'','Π'],[4,13,'','V',{ durBeats:2 }]
        ]
      },
      {
        id: 'wu_shred_2', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 2 · Pág. 1)',
        title: 'Shred Ex. 2 — Secuencia Ascendente en 1.ª/2.ª/3.ª Cuerda y Resolución',
        bpm: 110, mins: 3, triplet: false,
        note: 'Compases exactos de Ex. 2: 12-8-10-8 / 13-10-12-10 / 15-12-13-12 (1ª) → 13-10-12-13 (2ª) → 10-12-14-16-14 (3ª) → 13-15-17-15-12-13-15-12 (1ª) → 13 (2ª).',
        raw: [
          [5,12,'','Π'],[5,8,'P'],[5,10,'H'],[5,8,'P'], [5,13,'','Π'],[5,10,'P'],[5,12,'H'],[5,10,'P'],
          [5,15,'','Π'],[5,12,'P'],[5,13,'H'],[5,12,'P'], [4,13,'','Π'],[4,10,'P'],[4,12,'H'],[4,13,'H'],
          [3,10,'','Π'],[3,12,'H'],[3,14,'H'],[3,10,'P'],[3,12,'H'],[3,14,'H'],[3,16,'H'],[3,14,'P'],
          [5,13,'','Π'],[5,15,'H'],[5,17,'H'],[5,15,'P'],[5,12,'','Π'],[5,13,'H'],[5,15,'H'],[5,12,'P'],
          [4,13,'','Π',{ durBeats:2 }]
        ]
      },
      {
        id: 'wu_shred_3', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 3 · Pág. 2)',
        title: 'Shred Ex. 3 — Legato en 1.ª/2.ª Cuerda + Final en Tresillos',
        bpm: 115, mins: 3, triplet: false,
        note: 'Bucle de ligados subiendo a 15-12-13-12 en 1.ª y 2.ª cuerda, regreso a 12-8-10-8 y cierre melódico exacto en tresillos.',
        raw: [
          [5,12,'','Π'],[5,8,'P'],[5,10,'H'],[5,8,'P'], [5,12,'','Π'],[5,8,'P'],[5,10,'H'],[5,8,'P'],
          [5,13,'','Π'],[5,10,'P'],[5,12,'H'],[5,10,'P'], [5,13,'','Π'],[5,10,'P'],[5,12,'H'],[5,10,'P'],
          [5,15,'','Π'],[5,12,'P'],[5,13,'H'],[5,12,'P'], [5,15,'','Π'],[5,12,'P'],[5,13,'H'],[5,12,'P'],
          [4,15,'','Π'],[4,12,'P'],[4,13,'H'],[4,12,'P'], [4,15,'','Π'],[4,12,'P'],[4,13,'H'],[4,12,'P'],
          [5,13,'','Π'],[5,10,'P'],[5,12,'H'],[5,10,'P'], [5,12,'','Π'],[5,8,'P'],[5,10,'H'],[5,8,'P'],
          [4,10,'','Π'],[4,12,'H'],[4,13,'H'],[5,10,'','Π'],[5,13,'H'],[5,12,'P'],[5,8,'','Π'],[5,7,'P'],[4,8,'','Π'],[3,7,'','Π'],[4,8,'','Π'],[5,7,'','Π'],[5,5,'','Π',{ durBeats:2 }]
        ]
      },
      {
        id: 'wu_shred_4', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 4 · Pág. 2)',
        title: 'Shred Ex. 4 — Pedal 12-15-12 y Escalada Neoclásica en 3.ª–1.ª Cuerda',
        bpm: 115, mins: 3, triplet: false,
        note: 'Alterna 12-15-12 (1ª) con pedal en 2.ª (Tr. 15 y 14), trino en 2.ª Tr. 12, pedal en 3.ª Tr. 11 (F#) y escalada final 12-14-15-17.',
        raw: [
          ...[0,1,2,3].flatMap(() => [[5,12,'','Π'],[5,15,'H'],[5,12,'P'],[4,15,'','V']]),
          [5,14,'','Π'],[4,12,'','V'],[4,12,'','Π'],[4,12,'','V'],[4,13,'','Π'],[4,12,'','V'],[4,12,'','Π'],[4,12,'','V'],
          [5,14,'','Π'],[4,12,'','V'],[4,12,'','Π'],[4,12,'','V'],[4,13,'','Π'],[4,12,'','V'],[4,12,'','Π'],[4,12,'','V'],
          ...[0,1,2,3].flatMap(() => [[5,12,'','Π'],[5,15,'H'],[5,12,'P'],[4,14,'','V']]),
          [4,12,'','Π'],[3,11,'','V'],[4,12,'','Π'],[3,11,'','V'],[4,13,'','Π'],[3,11,'','V'],[4,15,'','Π'],[3,11,'','V'],
          [5,12,'','Π'],[4,12,'','V'],[5,14,'','Π'],[4,12,'','V'],[5,15,'','Π'],[4,12,'','V'],[5,17,'','Π'],[4,15,'','V']
        ]
      },
      {
        id: 'wu_shred_5', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 5 · Comp. 22–23)',
        title: 'Shred Ex. 5 — Descenso y Ascenso Neoclásico en Am',
        bpm: 110, mins: 3, triplet: false,
        note: 'Descenso en 1.ª a 4.ª cuerda (12-8 → 11-12-11-5 → 9-5-9-5) seguido de ascenso en 4.ª, 3.ª y 2.ª cuerda.',
        raw: [
          [5,12,'','Π'],[5,8,'','V'],[4,12,'','Π'],[5,8,'','V'],[5,12,'','Π'],[5,8,'','V'],[4,12,'','Π'],[4,8,'','V'],
          [3,11,'','Π'],[3,12,'','V'],[3,11,'','Π'],[3,5,'','V'],[2,9,'','Π'],[2,5,'','V'],[2,9,'','Π'],[2,5,'','V'],
          [2,4,'','Π'],[2,5,'','V'],[2,7,'','Π'],[3,4,'','V'],[2,5,'','Π'],[2,7,'','V'],[3,4,'','Π'],[3,5,'','V'],
          [3,7,'','Π'],[4,5,'','V'],[3,7,'','Π'],[4,7,'','V'],[4,5,'','Π']
        ]
      },
      {
        id: 'wu_shred_6', cat: 'shred', source: 'Shred Guitar Exercises (Ex. 6 · Comp. 24–25)',
        title: 'Shred Ex. 6 — Arpegio y Melodía Cromática en Em',
        bpm: 110, mins: 3, triplet: false,
        note: 'Ascenso desde 5.ª cuerda (Tr. 12–14) hasta fraseo cromático en 1.ª cuerda (12-15-12-14-15-14-12-14-11-12).',
        raw: [
          [1,12,'','Π'],[1,14,'','V'],[2,12,'','Π'],[3,12,'','V'],[2,12,'','Π'],[2,14,'','V'],[3,12,'','Π'],[5,12,'','V'],
          [5,15,'','Π'],[5,14,'','V'],[4,15,'','Π'],[4,12,'','V'],[5,12,'','Π'],[4,15,'','V'],[4,12,'','Π'],[3,13,'','V'],
          [3,14,'','Π'],[4,12,'','V'],[4,13,'','Π'],[5,12,'','V'],[5,15,'','Π'],[5,12,'','V'],[5,14,'','Π'],[5,15,'','V'],
          [5,14,'','Π'],[5,12,'','V'],[5,14,'','Π'],[5,11,'','V'],[5,12,'','Π']
        ]
      },

      // ==================== 3. SWEEP PICKING EXERCISE EN RE MAYOR (COMPASES 1–16 COMPLETOS) ====================
      {
        id: 'wu_sweep_1', cat: 'sweep', source: 'Sweep Picking Exercise (Comp. 1–4)',
        title: 'Sweep Diatónico en Re Mayor — Parte 1: D → Em → F#m → G',
        bpm: 110, mins: 4, triplet: true,
        note: 'Meta original: 150 BPM. Barrido ascendente (Π) de 5.ª a 1.ª cuerda + hammer-on y regreso (V) hasta 5.ª cuerda.',
        raw: [
          ...genSweepD5(5,4,2,3,2,5, false),
          ...genSweepD5(7,5,4,5,3,7, false),
          ...genSweepD5(9,7,6,7,5,9, false),
          ...genSweepD5(10,9,7,8,7,10, false)
        ]
      },
      {
        id: 'wu_sweep_2', cat: 'sweep', source: 'Sweep Picking Exercise (Comp. 5–8)',
        title: 'Sweep Diatónico en Re Mayor — Parte 2: A → Bm → C#ø → D + Tap 22',
        bpm: 110, mins: 4, triplet: true,
        note: 'Continúa el ascenso hasta el traste 17 y remata con tapping en el traste 22 (nota D aguda) con pull-off.',
        raw: [
          ...genSweepD5(12,11,9,10,9,12, false),
          ...genSweepD5(14,12,11,12,10,14, false),
          ...genSweepD5(16,14,12,14,12,15, false),
          [1,17,'','Π'],[2,16,'','Π'],[3,14,'','Π'],[4,15,'','Π'],[5,14,'','Π'],[5,17,'H'],[5,22,'T'],[5,17,'P']
        ]
      },
      {
        id: 'wu_sweep_3', cat: 'sweep', source: 'Sweep Picking Exercise (Comp. 9–12)',
        title: 'Sweep Diatónico en Re Mayor — Parte 3 (Descenso): D → C#ø → Bm → A',
        bpm: 110, mins: 4, triplet: true,
        note: 'Invierte el patrón: inicia con barrido descendente (V) desde 1.ª a 5.ª cuerda y sube (Π) para enlazar el siguiente acorde.',
        raw: [
          ...genSweepD5(17,16,14,15,14,17, true),
          ...genSweepD5(16,14,12,14,12,15, true),
          ...genSweepD5(14,12,11,12,10,14, true),
          ...genSweepD5(12,11,9,10,9,12, true)
        ]
      },
      {
        id: 'wu_sweep_4', cat: 'sweep', source: 'Sweep Picking Exercise (Comp. 13–16)',
        title: 'Sweep Diatónico en Re Mayor — Parte 4 (Descenso Final): G → F#m → Em → D',
        bpm: 110, mins: 4, triplet: true,
        note: 'Cierre completo del estudio descendiendo hasta resolver en la nota D (5.ª cuerda, traste 5).',
        raw: [
          ...genSweepD5(10,9,7,8,7,10, true),
          ...genSweepD5(9,7,6,7,5,9, true),
          ...genSweepD5(7,5,4,5,3,7, true),
          [5,5,'','V'],[5,2,'P'],[4,3,'','V'],[3,2,'','V'],[2,4,'','V'],[1,5,'','V'],
          [1,5,'','Π',{ ghost:true, durBeats:1.5 }]
        ]
      },

      // ==================== 4. ULTIMATE LEGATO FULL (7 POSICIONES COMPLETAS · 77 COMPASES) ====================
      {
        id: 'wu_uleg_1', cat: 'legato', source: 'Ultimate Legato Full (Pos. 1 · Comp. 1–11)',
        title: 'Ultimate Legato — Posición 1 Completa (Tr. 1–7 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Ascenso (H-H-P-P-H-H) y descenso (P-P-H-H-P-P) completos. Al final haz slide (/) de traste 1 a 3 en 6.ª cuerda para enlazar Posición 2.',
        raw: [
          [0,1,'','Π'],[0,3,'H'],[0,5,'H'],
          [1,2,'','Π'],[1,3,'H'],[1,5,'H'],[1,3,'P'],[1,2,'P'],[1,3,'H'],[1,5,'H'],
          [2,2,'','Π'],[2,3,'H'],[2,5,'H'],[2,3,'P'],[2,2,'P'],[2,3,'H'],[2,5,'H'],
          [3,2,'','Π'],[3,4,'H'],[3,5,'H'],[3,4,'P'],[3,2,'P'],[3,4,'H'],[3,5,'H'],
          [4,3,'','Π'],[4,5,'H'],[4,6,'H'],[4,5,'P'],[4,3,'P'],[4,5,'H'],[4,6,'H'],
          [5,3,'','Π'],[5,5,'H'],[5,7,'H'],[5,5,'P'],[5,3,'P'],
          [4,6,'','Π'],[4,5,'P'],[4,3,'P'],[4,5,'H'],[4,6,'H'],[4,5,'P'],[4,3,'P'],
          [3,5,'','Π'],[3,4,'P'],[3,2,'P'],[3,4,'H'],[3,5,'H'],[3,4,'P'],[3,2,'P'],
          [2,5,'','Π'],[2,3,'P'],[2,2,'P'],[2,3,'H'],[2,5,'H'],[2,3,'P'],[2,2,'P'],
          [1,5,'','Π'],[1,3,'P'],[1,2,'P'],[1,3,'H'],[1,5,'H'],[1,3,'P'],[1,2,'P'],
          [0,5,'','Π'],[0,3,'P'],[0,1,'P']
        ]
      },
      {
        id: 'wu_uleg_2', cat: 'legato', source: 'Ultimate Legato Full (Pos. 2 · Comp. 12–22)',
        title: 'Ultimate Legato — Posición 2 Completa (Tr. 3–8 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Enlaza con slide (/) de traste 3 a 5 en 6.ª cuerda hacia Posición 3.',
        raw: (function () {
          const f = [[3,5,7],[3,5,7],[3,5,7],[4,5,7],[5,6,8],[5,7,8]];
          const o = [[0,3,'','Π'],[0,5,'H'],[0,7,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,5,'','Π'],[5,7,'H'],[5,8,'H'],[5,7,'P'],[5,5,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,7,'','Π'],[0,5,'P'],[0,3,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_3', cat: 'legato', source: 'Ultimate Legato Full (Pos. 3 · Comp. 23–33)',
        title: 'Ultimate Legato — Posición 3 Completa (Tr. 5–10 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Enlaza con slide (/) de traste 5 a 7 en 6.ª cuerda hacia Posición 4.',
        raw: (function () {
          const f = [[5,7,8],[5,7,8],[5,7,9],[5,7,9],[6,8,10],[7,8,10]];
          const o = [[0,5,'','Π'],[0,7,'H'],[0,8,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,7,'','Π'],[5,8,'H'],[5,10,'H'],[5,8,'P'],[5,7,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,8,'','Π'],[0,7,'P'],[0,5,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_4', cat: 'legato', source: 'Ultimate Legato Full (Pos. 4 · Comp. 34–44)',
        title: 'Ultimate Legato — Posición 4 Completa (Tr. 7–12 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Enlaza con slide (/) de traste 7 a 8 en 6.ª cuerda hacia Posición 5.',
        raw: (function () {
          const f = [[7,8,10],[7,8,10],[7,9,10],[7,9,10],[8,10,12],[8,10,12]];
          const o = [[0,7,'','Π'],[0,8,'H'],[0,10,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,8,'','Π'],[5,10,'H'],[5,12,'H'],[5,10,'P'],[5,8,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,10,'','Π'],[0,8,'P'],[0,7,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_5', cat: 'legato', source: 'Ultimate Legato Full (Pos. 5 · Comp. 45–55)',
        title: 'Ultimate Legato — Posición 5 Completa (Tr. 8–13 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Enlaza con slide (/) de traste 8 a 10 en 6.ª cuerda hacia Posición 6.',
        raw: (function () {
          const f = [[8,10,12],[8,10,12],[9,10,12],[9,10,12],[10,12,13],[10,12,13]];
          const o = [[0,8,'','Π'],[0,10,'H'],[0,12,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,10,'','Π'],[5,12,'H'],[5,13,'H'],[5,12,'P'],[5,10,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,12,'','Π'],[0,10,'P'],[0,8,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_6', cat: 'legato', source: 'Ultimate Legato Full (Pos. 6 · Comp. 56–66)',
        title: 'Ultimate Legato — Posición 6 Completa (Tr. 10–15 · Ascenso y Descenso)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Enlaza con slide (/) de traste 10 a 12 en 6.ª cuerda hacia Posición 7.',
        raw: (function () {
          const f = [[10,12,13],[10,12,14],[10,12,14],[10,12,14],[12,13,15],[12,13,15]];
          const o = [[0,10,'','Π'],[0,12,'H'],[0,13,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,12,'','Π'],[5,13,'H'],[5,15,'H'],[5,13,'P'],[5,12,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,13,'','Π'],[0,12,'P'],[0,10,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_7', cat: 'legato', source: 'Ultimate Legato Full (Pos. 7 · Comp. 67–77)',
        title: 'Ultimate Legato — Posición 7 Completa (Tr. 12–17 · Ascenso y Descenso Final)',
        bpm: 120, mins: 3, triplet: false,
        note: 'Última posición del recorrido completo (Tr. 12–17), resolviendo en la 6.ª cuerda traste 12.',
        raw: (function () {
          const f = [[12,13,15],[12,14,15],[12,14,15],[12,14,16],[13,15,17],[13,15,17]];
          const o = [[0,12,'','Π'],[0,13,'H'],[0,15,'H']];
          for (let s = 1; s <= 4; s++) o.push([s,f[s][0],'','Π'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H']);
          o.push([5,13,'','Π'],[5,15,'H'],[5,17,'H'],[5,15,'P'],[5,13,'P']);
          for (let s = 4; s >= 1; s--) o.push([s,f[s][2],'','Π'],[s,f[s][1],'P'],[s,f[s][0],'P'],[s,f[s][1],'H'],[s,f[s][2],'H'],[s,f[s][1],'P'],[s,f[s][0],'P']);
          o.push([0,15,'','Π'],[0,13,'P'],[0,12,'P']);
          return o;
        })()
      },
      {
        id: 'wu_uleg_slides', cat: 'legato', source: 'Ultimate Legato Full (Slides Comp. 11, 22, 33, 44, 55, 66)',
        title: 'Ultimate Legato — Cadena de Slides de Enlace (Pos. 1 → Pos. 7)',
        bpm: 120, mins: 2, triplet: false,
        note: 'Conecta cada posición con su slide (/) en 6.ª cuerda: 1/3 → 3/5 → 5/7 → 7/8 → 8/10 → 10/12.',
        raw: [
          [0,1,'','Π',{ slide:'legato' }],[0,3,'','H'],
          [0,3,'','Π',{ slide:'legato' }],[0,5,'','H'],
          [0,5,'','Π',{ slide:'legato' }],[0,7,'','H'],
          [0,7,'','Π',{ slide:'legato' }],[0,8,'','H'],
          [0,8,'','Π',{ slide:'legato' }],[0,10,'','H'],
          [0,10,'','Π',{ slide:'legato' }],[0,12,'','H']
        ]
      },

      // ==================== 5. ZOTZIN LEGATO TECHNICAL EXERCISES (PÁGS. 1–4 COMPLETAS) ====================
      {
        id: 'wu_zot_1', cat: 'legato', source: 'Zotzin Legato (Pág. 1 · Filas 1–2)',
        title: 'Zotzin Pág. 1A — Celdas de 3 Notas en Tresillos (Ascendente y Descendente)',
        bpm: 95, mins: 3, triplet: true,
        note: 'Los 8 compases completos de las filas 1 y 2 en 2.ª y 1.ª cuerda (5-6-8 / 5-7-8 ascendentes y 8-6-5 / 8-7-5 descendentes).',
        raw: [
          [4,5,'','Π'],[4,6,'H'],[4,8,'H'],[5,5,'','Π'],[4,8,'P'],[4,6,'P'],
          [4,5,'','Π'],[4,7,'H'],[4,8,'H'],[5,5,'','Π'],[4,8,'P'],[4,7,'P'],
          [4,5,'','Π'],[4,6,'H'],[4,8,'H'],[5,5,'','Π'],[5,6,'H'],[5,8,'H'],
          [4,5,'','Π'],[4,7,'H'],[4,8,'H'],[5,5,'','Π'],[5,7,'H'],[5,8,'H'],
          [5,8,'','Π'],[5,6,'P'],[5,5,'P'],[4,8,'','Π'],[5,5,'H'],[5,6,'H'],
          [5,8,'','Π'],[5,7,'P'],[5,5,'P'],[4,8,'','Π'],[5,5,'H'],[5,7,'H'],
          [5,8,'','Π'],[5,6,'P'],[5,5,'P'],[4,8,'','Π'],[4,6,'P'],[4,5,'P'],
          [5,8,'','Π'],[5,7,'P'],[5,5,'P'],[4,8,'','Π'],[4,7,'P'],[4,5,'P']
        ]
      },
      {
        id: 'wu_zot_2', cat: 'legato', source: 'Zotzin Legato (Pág. 1 · Filas 3–4)',
        title: 'Zotzin Pág. 1B — Saltos 5-8-5-7 (2ª→3ª) / Apertura 1-5-3-5 (2ª) / Cruces 6ª–5ª y 2ª–1ª',
        bpm: 95, mins: 3, triplet: false,
        note: 'Patrones exactos de las filas 3 y 4: 5-8-5-7-5 (2ª) → 8 (3ª), 1-5-3-5 y 5-1-3-1 en 2.ª cuerda, más los cruces de la fila 4.',
        raw: [
          [4,5,'','Π'],[4,8,'H'],[4,5,'P'],[4,7,'H'],[4,5,'P'],[3,8,'','Π'],
          [4,5,'','Π'],[4,8,'H'],[4,5,'P'],[4,6,'H'],[4,5,'P'],[3,8,'','Π'],
          [4,1,'','Π'],[4,5,'H'],[4,3,'P'],[4,5,'H'],[4,1,'P'],[4,5,'H'],[4,3,'P'],[4,5,'H'],
          [4,5,'','Π'],[4,1,'P'],[4,3,'H'],[4,1,'P'],[4,5,'H'],[4,1,'P'],[4,3,'H'],[4,1,'P'],
          [0,1,'','Π'],[0,3,'H'],[0,5,'H'],[1,2,'','Π'],[1,3,'H'],[1,5,'H'],
          [4,5,'','Π'],[4,6,'H'],[4,8,'H'],[5,5,'','Π'],[5,7,'H'],[5,8,'H'],
          [5,8,'','Π'],[5,7,'P'],[5,5,'P'],[4,8,'','Π'],[4,5,'P'],[4,6,'H'],
          [5,8,'','Π'],[5,7,'P'],[5,5,'P'],[4,5,'','Π'],[4,6,'H'],[4,8,'H']
        ]
      },
      {
        id: 'wu_zot_3', cat: 'legato', source: 'Zotzin Legato (Pág. 1 · Filas 5–6)',
        title: 'Zotzin Pág. 1C — Semicorcheas en Cuerdas Graves (6.ª–5.ª y 5.ª–4.ª)',
        bpm: 95, mins: 3, triplet: false,
        note: 'Los 8 compases completos de las filas 5 y 6: 1-3-5, 3-5-7, 5-7-8, 2-3-5, 7-8-10 y cierre descendente 3-2-5-3-1-3-5-2.',
        raw: [
          [0,1,'','Π'],[0,3,'H'],[0,5,'H'],[1,2,'','Π'],[1,3,'H'],[1,2,'P'],[0,5,'','Π'],[0,3,'P'],
          [0,3,'','Π'],[0,5,'H'],[0,7,'H'],[1,3,'','Π'],[1,5,'H'],[1,3,'P'],[0,7,'','Π'],[0,5,'P'],
          [0,5,'','Π'],[0,7,'H'],[0,8,'H'],[1,5,'','Π'],[1,7,'H'],[1,5,'P'],[0,8,'','Π'],[0,7,'P'],
          [1,2,'','Π'],[1,3,'H'],[1,5,'H'],[2,2,'','Π'],[2,3,'H'],[2,2,'P'],[1,5,'','Π'],[1,3,'P'],
          [1,3,'','Π'],[1,5,'H'],[1,7,'H'],[2,3,'','Π'],[2,5,'H'],[2,3,'P'],[1,7,'','Π'],[1,5,'P'],
          [1,5,'','Π'],[1,7,'H'],[1,8,'H'],[2,5,'','Π'],[2,7,'H'],[2,5,'P'],[1,8,'','Π'],[1,7,'P'],
          [1,7,'','Π'],[1,8,'H'],[1,10,'H'],[2,7,'','Π'],[2,9,'H'],[2,7,'P'],[1,10,'','Π'],[1,8,'P'],
          [1,3,'','Π'],[1,2,'P'],[0,5,'','Π'],[0,3,'P'],[0,1,'P'],[0,3,'H'],[0,5,'H'],[1,2,'','Π']
        ]
      },
      {
        id: 'wu_zot_2p_top', cat: 'legato', source: 'Zotzin Legato (Pág. 2 · Filas 1–2)',
        title: 'Zotzin Pág. 2A — Semicorcheas en 3.ª–4.ª Cuerda (5-3 / 7-5-3-5-7) + Ascenso 5-6-7-8',
        bpm: 95, mins: 3, triplet: false,
        note: 'Los 7 compases superiores de Pág. 2 cruzando entre 3.ª y 4.ª cuerda y rematando con cromático 5-6-7-8 en 2.ª y 1.ª.',
        raw: [
          [3,5,'','Π'],[3,3,'P'],[2,7,'','Π'],[2,5,'P'],[2,3,'P'],[2,5,'H'],[2,7,'H'],[3,3,'','Π'],
          [3,7,'','Π'],[3,5,'P'],[2,8,'','Π'],[2,7,'P'],[2,5,'P'],[2,7,'H'],[2,8,'H'],[3,5,'','Π'],
          [3,8,'','Π'],[3,7,'P'],[2,10,'','Π'],[2,8,'P'],[2,7,'P'],[2,8,'H'],[2,10,'H'],[3,7,'','Π'],
          [3,5,'','Π'],[3,3,'P'],[2,7,'','Π'],[2,5,'P'],[2,3,'P'],[2,5,'H'],[2,7,'H'],[3,3,'','Π'],
          [3,7,'','Π'],[3,5,'P'],[2,8,'','Π'],[2,7,'P'],[2,5,'P'],[2,7,'H'],[2,8,'H'],[3,5,'','Π'],
          [3,9,'','Π'],[3,7,'P'],[2,10,'','Π'],[2,8,'P'],[2,7,'P'],[2,8,'H'],[2,10,'H'],[3,7,'','Π'],
          [4,5,'','Π'],[4,6,'H'],[4,7,'H'],[4,8,'H'],[5,5,'','Π'],[5,6,'H'],[5,7,'H'],[5,8,'H']
        ]
      },
      {
        id: 'wu_zot_4', cat: 'legato', source: 'Zotzin Legato (Págs. 2 abajo y 3 arriba · Seisillos)',
        title: 'Zotzin Págs. 2B–3A — Estiramientos en Seisillos en 3.ª–2.ª Cuerda (8-12-13 y 10-13-15)',
        bpm: 90, mins: 4, triplet: true,
        note: 'Digitaciones 1-3-4 (8-12-13) y 1-2-4 (10-13-15) en 3.ª cuerda cruzando a 2.ª cuerda (8, 10, 12 y variación con 11, 10).',
        raw: [
          [3,8,'','Π'],[3,12,'H'],[3,13,'H'],[4,8,'','Π'],[3,13,'P'],[3,12,'P'],
          [3,8,'','Π'],[3,12,'H'],[3,13,'H'],[4,8,'','Π'],[3,13,'P'],[3,12,'P'],
          [3,10,'','Π'],[3,13,'H'],[3,15,'H'],[4,10,'','Π'],[3,15,'P'],[3,13,'P'],
          [3,10,'','Π'],[3,13,'H'],[3,15,'H'],[4,12,'','Π'],[3,15,'P'],[3,13,'P'],
          [3,10,'','Π'],[3,13,'H'],[3,15,'H'],[4,11,'','Π'],[3,15,'P'],[3,13,'P'],
          [3,10,'','Π'],[3,13,'H'],[3,15,'H'],[4,10,'','Π'],[3,15,'P'],[3,13,'P']
        ]
      },
      {
        id: 'wu_zot_5', cat: 'legato', source: 'Zotzin Legato (Págs. 3 abajo y 4 · Tresillos y Cromático)',
        title: 'Zotzin Págs. 3B–4 — Independencia (5-8-10 / 12-10-7 / 13-12-8) + Cromático 1-2-3',
        bpm: 95, mins: 4, triplet: false,
        note: 'Patrones exactos de págs. 3 y 4: estiramiento 1-2-4 en 4ª→3ª (5-8-10), descenso 4-2-1 en 2ª→3ª y 2ª→1ª (12-10-7), 4-3-1 (13-12-8) y cromático 1-2-3 (3ª:5-6-7 / 2ª:4-5-6 / 1ª:3-4-5).',
        raw: [
          [3,5,'','Π'],[3,8,'H'],[3,10,'H'],[4,5,'','Π'],[3,10,'P'],[3,8,'P'],
          [3,5,'','Π'],[3,8,'H'],[3,10,'H'],[4,5,'','Π'],[3,10,'P'],[3,8,'P'],
          [3,5,'','Π'],[3,8,'H'],[3,10,'H'],[4,7,'','Π'],[3,10,'P'],[3,8,'P'],
          [4,12,'','Π'],[4,10,'P'],[4,7,'P'],[3,12,'','Π'],[4,7,'H'],[4,10,'H'],
          [4,8,'','Π'],[4,10,'H'],[4,12,'H'],[5,7,'','Π'],[4,12,'P'],[4,10,'P'],
          [4,13,'','Π'],[4,12,'P'],[4,8,'P'],[3,13,'','Π'],[4,8,'H'],[4,12,'H'],
          [4,10,'','Π'],[4,12,'H'],[4,13,'H'],[5,8,'','Π'],[4,13,'P'],[4,12,'P'],
          [3,5,'','Π'],[3,6,'','V'],[3,7,'','Π'],[4,4,'','V'],[4,5,'','Π'],[4,6,'','V'],[5,3,'','Π'],[5,4,'','V'],
          [5,5,'','Π'],[5,4,'','V'],[5,3,'','Π'],[4,6,'','V'],[4,5,'','Π'],[4,4,'','V'],[3,7,'','Π'],[3,6,'','V']
        ]
      },

      // ==================== 6. TÉCNICAS DE ARTICULACIÓN 7: SWEEP PICKING (SWEEPFLIPING · 3 PÁGS.) ====================
      {
        id: 'wu_sf_1', cat: 'sweep', source: 'Sweepfliping — Técnicas 7 (Ej. 1 · Pág. 1)',
        title: 'Sweepfliping Ej. 1 — Arpegio Básico de D Mayor (Fundamental en 5.ª Cuerda)',
        bpm: 95, mins: 3, triplet: true,
        note: 'Barrido Π bajando de 5.ª a 1.ª cuerda, ligado H-P-H-P en 1.ª cuerda (tr. 2 y 5) y regreso V hasta resolver en D (5.ª tr. 5).',
        raw: [
          [1,5,'','Π'],[2,4,'','Π'],[3,2,'','Π'],[4,3,'','Π'],[5,2,'','Π'],[5,5,'H'],[5,2,'P'],[5,5,'H'],[5,2,'P'],
          [4,3,'','V'],[3,2,'','V'],[2,4,'','V'],[1,5,'','V'],
          [1,5,'','Π'],[2,4,'','Π'],[3,2,'','Π'],[4,3,'','Π'],[5,2,'','Π'],[5,5,'H'],[5,2,'P'],[5,5,'H'],[5,2,'P'],
          [4,3,'','V'],[3,2,'','V'],[2,4,'','V'],[1,5,'','V']
        ]
      },
      {
        id: 'wu_sf_2', cat: 'sweep', source: 'Sweepfliping — Técnicas 7 (Ej. 2 · Pág. 2)',
        title: 'Sweepfliping Ej. 2 — Todos los Arpegios Diatónicos de D Mayor (12/8)',
        bpm: 100, mins: 4, triplet: true,
        note: 'Subida completa de los 8 acordes de Re Mayor (D – Em – F#m – G – A – Bm – C#° – D) en compás 12/8; practicar también en descenso.',
        raw: [
          ...genSweepArp5(5,4,2,3,2,5),
          ...genSweepArp5(7,5,4,5,3,7),
          ...genSweepArp5(9,7,6,7,5,9),
          ...genSweepArp5(10,9,7,8,7,10),
          ...genSweepArp5(12,11,9,10,9,12),
          ...genSweepArp5(14,12,11,12,10,14),
          ...genSweepArp5(16,14,12,14,12,15),
          ...genSweepArp5(17,16,14,15,14,17)
        ]
      },
      {
        id: 'wu_sf_3', cat: 'sweep', source: 'Sweepfliping — Técnicas 7 (Ej. 3 y Ej. 4 · Pág. 3)',
        title: 'Sweepfliping Ej. 3–4 — Cuatríadas Diatónicas de C Mayor (Forma A, 5.ª Cuerda)',
        bpm: 90, mins: 4, triplet: false,
        note: 'Las 4 especies (Maj7, m7, 7, m7b5) aplicadas en orden a toda la escala de Do Mayor (Cmaj7 – Dm7 – Em7 – Fmaj7 – G7 – Am7 – Bm7b5 – Cmaj7).',
        raw: [
          ...genSweepArp5(3,5,4,5,3,7),   // Cmaj7
          ...genSweepArp5(5,7,5,6,5,8),   // Dm7
          ...genSweepArp5(7,9,7,8,7,10),  // Em7
          ...genSweepArp5(8,10,9,10,8,12),// Fmaj7
          ...genSweepArp5(10,12,10,12,10,13), // G7
          ...genSweepArp5(12,14,12,13,12,15), // Am7
          ...genSweepArp5(14,15,14,15,13,17), // Bm7b5
          ...genSweepArp5(15,17,16,17,15,19)  // Cmaj7 (8va)
        ]
      },
      {
        id: 'wu_sf_4', cat: 'sweep', source: 'Sweepfliping — Técnicas 7 (Ej. 5 y Ej. 6 · Pág. 3)',
        title: 'Sweepfliping Ej. 5–6 — Tríadas y Cuatríadas Forma E en Sol (6.ª Cuerda)',
        bpm: 90, mins: 4, triplet: false,
        note: 'Tríadas (G, Gm, Gdim) y Cuatríadas (Gmaj7, G7, Gm7, Gm7b5) con fundamental en 6.ª cuerda traste 3 (Forma E).',
        raw: [
          ...genSweepArp6(3,5,5,4,3,3,7), // G Mayor
          ...genSweepArp6(3,5,5,3,3,3,6), // Gm
          [0,3,'','Π'],[1,4,'','Π'],[2,5,'','Π'],[3,3,'','Π'],[4,2,'','Π'],[3,3,'','V'],[2,5,'','V'],[1,4,'','V'],[0,3,'','V'], // Gdim
          ...genSweepArp6(3,5,4,4,3,3,7), // Gmaj7
          ...genSweepArp6(3,5,3,4,3,3,6), // G7
          ...genSweepArp6(3,5,3,3,3,3,6), // Gm7
          ...genSweepArp6(3,4,3,3,2,3,6)  // Gm7b5
        ]
      }
      ,
      // ==================== 7. NIVEL INICIAL: GUITAR LIONS & MIGUITARRA ELÉCTRICA ====================
      {
        id: 'wu_gl_1', cat: 'crosspicking', source: 'Guitar Lions · Técnica 1 (Preliminar nº1)',
        title: 'Preliminar nº1 — Púa Alterna con Cuerdas al Aire (0-1-2-0)',
        bpm: 60, mins: 5, triplet: false,
        note: 'Meta: 40–80 BPM (5–15 min). Sube de 6.ª a 1.ª cuerda y regresa de 1.ª a 6.ª manteniendo púa alterna estricta (Π V).',
        raw: [0,1,2,3,4,5,5,4,3,2,1,0].flatMap(s => [[s,0,'','Π',{durBeats:0.5}],[s,1,'','V',{durBeats:0.5}],[s,2,'','Π',{durBeats:0.5}],[s,0,'','V',{durBeats:0.5}]])
      },
      {
        id: 'wu_gl_2', cat: 'crosspicking', source: 'Guitar Lions · Técnica 1 (Preliminar nº2)',
        title: 'Preliminar nº2 — Independencia 1-2-3 con Cuerda al Aire (0-1-2-3)',
        bpm: 60, mins: 5, triplet: false,
        note: 'Meta: 40–80 BPM. Patrón 0-1-2-3 de 6.ª a 1.ª cuerda y regreso descendente en corcheas.',
        raw: [0,1,2,3,4,5,5,4,3,2,1,0].flatMap(s => [[s,0,'','Π',{durBeats:0.5}],[s,1,'','V',{durBeats:0.5}],[s,2,'','Π',{durBeats:0.5}],[s,3,'','V',{durBeats:0.5}]])
      },
      {
        id: 'wu_gl_3', cat: 'crosspicking', source: 'Guitar Lions · Técnica 1 (Preliminar nº3)',
        title: 'Preliminar nº3 — Apertura Dedos 2 y 3 (TAB real: 0-2-3-0)',
        bpm: 60, mins: 5, triplet: false,
        note: 'Meta: 40–80 BPM. El encabezado del PDF indica 0234, pero la tablatura y partitura ejecutan 0-2-3-0 en las 6 cuerdas.',
        raw: [0,1,2,3,4,5,5,4,3,2,1,0].flatMap(s => [[s,0,'','Π',{durBeats:0.5}],[s,2,'','V',{durBeats:0.5}],[s,3,'','Π',{durBeats:0.5}],[s,0,'','V',{durBeats:0.5}]])
      },
      {
        id: 'wu_mge_1', cat: 'crosspicking', source: 'MiGuitarraEléctrica · Digitación (Ej. 1)',
        title: 'Digitación Base 1-2-3-4 / 4-3-2-1 (Púa-Contrapúa)',
        bpm: 55, mins: 3, triplet: false,
        note: 'Recorre de 6.ª a 1.ª cuerda con dedos 1-2-3-4 y regresa de 1.ª a 6.ª con 4-3-2-1.',
        raw: [
          ...[0,1,2,3,4,5].flatMap(s => [[s,1,'','Π'],[s,2,'','V'],[s,3,'','Π'],[s,4,'','V']]),
          ...[5,4,3,2,1,0].flatMap(s => [[s,4,'','Π'],[s,3,'','V'],[s,2,'','Π'],[s,1,'','V']])
        ]
      },
      {
        id: 'wu_mge_2', cat: 'crosspicking', source: 'MiGuitarraEléctrica · Digitación (Ej. 2)',
        title: 'Descenso Desde Meñique 4-3-2-1 + Desplazamiento (Tr. 1 → Tr. 12)',
        bpm: 55, mins: 3, triplet: false,
        note: 'Baja de 6.ª a 1.ª con 4-3-2-1 y desplaza un traste hacia el agudo (5-4-3-2) repitiendo hasta el traste 12.',
        raw: [
          ...[0,1,2,3,4,5].flatMap(s => [[s,4,'','Π'],[s,3,'','V'],[s,2,'','Π'],[s,1,'','V']]),
          ...[0,1,2,3,4,5].flatMap(s => [[s,5,'','Π'],[s,4,'','V'],[s,3,'','Π'],[s,2,'','V']])
        ]
      },
      {
        id: 'wu_mge_3', cat: 'crosspicking', source: 'MiGuitarraEléctrica · Digitación (Ej. 3)',
        title: 'Permutación Cruzada 1-3-2-4 / 4-2-3-1',
        bpm: 55, mins: 3, triplet: false,
        note: 'Independencia de anular y corazón alternando 1-3-2-4 en ascenso y 4-2-3-1 en descenso.',
        raw: [
          ...[0,1,2,3,4,5].flatMap(s => [[s,1,'','Π'],[s,3,'','V'],[s,2,'','Π'],[s,4,'','V']]),
          ...[5,4,3,2,1,0].flatMap(s => [[s,4,'','Π'],[s,2,'','V'],[s,3,'','Π'],[s,1,'','V']])
        ]
      },
      {
        id: 'wu_mge_4', cat: 'crosspicking', source: 'MiGuitarraEléctrica · Digitación (Ej. 4)',
        title: 'Resistencia Exclusiva en 1.ª Cuerda (1-2-3-4-4-3-2-1)',
        bpm: 55, mins: 3, triplet: false,
        note: 'Se muestran los bloques 1–4 a 4–7 sobre la 1.ª cuerda; continúa subiendo traste a traste hasta el 12.',
        raw: [0,1,2,3].flatMap(sh => [
          [5,1+sh,'','Π'],[5,2+sh,'','V'],[5,3+sh,'','Π'],[5,4+sh,'','V'],
          [5,4+sh,'','Π'],[5,3+sh,'','V'],[5,2+sh,'','Π'],[5,1+sh,'','V']
        ])
      },

      // ==================== 8. ÁNGEL CANDELARIA: CÓMO PRACTICAR ESCALAS (PATRÓN #4 EN C MAYOR) ====================
      {
        id: 'wu_cand_1', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Pág. 4)',
        title: 'Patrón #4 en Terceras + Estrategia Círculo de Quintas',
        bpm: 80, mins: 3, triplet: false,
        note: 'Tras dominar el Patrón #4 (trastes 7–10), transpónlo por el Círculo de Quintas: C → F → Bb → Eb → Ab → Db → Gb → B → E → A → D → G.',
        raw: [
          [0,8],[1,7],[0,10],[1,8],[1,7],[1,10],[1,8],[2,7],
          [1,10],[2,9],[2,7],[2,10],[2,9],[3,7],[2,10],[3,9],
          [3,7],[3,10],[3,9],[4,8],[3,10],[4,10],[4,8],[5,7],
          [4,10],[5,8],[5,7],[5,10],[5,8,'','',{durBeats:2}]
        ].map((it, i) => Array.isArray(it) && it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', { durBeats: 0.5 }] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },
      {
        id: 'wu_cand_2', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Pág. 4)',
        title: 'Patrón #4 en Cuartas (Tr. 7–10)',
        bpm: 80, mins: 3, triplet: false,
        note: 'Saltos de 4.ª diatónica dentro del Patrón #4 de Do Mayor.',
        raw: [
          [0,8],[1,8],[0,10],[1,10],[1,7],[2,7],[1,8],[2,9],
          [1,10],[2,10],[2,7],[3,7],[2,9],[3,9],[2,10],[3,10],
          [3,7],[4,8],[3,9],[4,10],[3,10],[5,7],[4,8],[5,8],
          [4,10],[5,10],[5,8,'','',{durBeats:3}]
        ].map((it, i) => it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', { durBeats: 0.5 }] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },
      {
        id: 'wu_cand_3', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Pág. 4)',
        title: 'Patrón #4 en Quintas (Tr. 7–10)',
        bpm: 80, mins: 3, triplet: false,
        note: 'Saltos amplios de 5.ª diatónica para precisión de púa y salto de cuerda.',
        raw: [
          [0,8],[1,10],[0,10],[2,7],[1,7],[2,9],[1,8],[2,10],
          [1,10],[3,7],[2,7],[3,9],[2,9],[3,10],[2,10],[4,8],
          [3,7],[4,10],[3,9],[5,7],[3,10],[5,8],[4,8],[5,10],
          [5,8,'','',{durBeats:4}]
        ].map((it, i) => it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', { durBeats: 0.5 }] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },
      {
        id: 'wu_cand_4', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Pág. 4)',
        title: 'Patrón #4 en Sextas (Tr. 7–10)',
        bpm: 80, mins: 3, triplet: false,
        note: 'Intervalos de 6.ª diatónica cruzando cuerdas no contiguas.',
        raw: [
          [0,8],[2,7],[0,10],[2,9],[1,7],[2,10],[1,8],[3,7],
          [1,10],[3,9],[2,7],[3,10],[2,9],[4,8],[2,10],[4,10],
          [3,7],[5,7],[3,9],[5,8],[3,10],[5,10],[5,8,'','',{durBeats:2}]
        ].map((it, i) => it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', { durBeats: 0.5 }] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },
      {
        id: 'wu_cand_5', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Pág. 5)',
        title: 'Patrón #4 — Secuencia de 3 Notas (Tresillos / 6/8)',
        bpm: 84, mins: 3, triplet: true,
        note: 'Grupos ascendentes de 3 notas consecutivas a lo largo de las 6 cuerdas.',
        raw: [
          [0,8],[0,10],[1,7], [0,10],[1,7],[1,8],
          [1,7],[1,8],[1,10], [1,8],[1,10],[2,7],
          [1,10],[2,7],[2,9], [2,7],[2,9],[2,10],
          [2,9],[2,10],[3,7], [2,10],[3,7],[3,9],
          [3,7],[3,9],[3,10], [3,9],[3,10],[4,8],
          [3,10],[4,8],[4,10], [4,8],[4,10],[5,7],
          [4,10],[5,7],[5,8], [5,7],[5,8],[5,10],
          [5,8,'','',{durBeats:1.5}]
        ].map((it, i) => it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V'] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },
      {
        id: 'wu_cand_6', cat: 'crosspicking', source: 'Ángel Candelaria · Cómo Practicar Escalas (Págs. 5–6)',
        title: 'Patrón #4 — Secuencia de 4 Notas (4/4)',
        bpm: 84, mins: 3, triplet: false,
        note: 'Grupos ascendentes de 4 notas; practicar en corcheas y luego en semicorcheas.',
        raw: [
          [0,8],[0,10],[1,7],[1,8], [0,10],[1,7],[1,8],[1,10],
          [1,7],[1,8],[1,10],[2,7], [1,8],[1,10],[2,7],[2,9],
          [1,10],[2,7],[2,9],[2,10], [2,7],[2,9],[2,10],[3,7],
          [2,9],[2,10],[3,7],[3,9], [2,10],[3,7],[3,9],[3,10],
          [3,7],[3,9],[3,10],[4,8], [3,9],[3,10],[4,8],[4,10],
          [3,10],[4,8],[4,10],[5,7], [4,8],[4,10],[5,7],[5,8],
          [4,10],[5,7],[5,8],[5,10], [5,8,'','',{durBeats:2}]
        ].map((it, i) => it.length === 2 ? [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', { durBeats: 0.5 }] : [it[0], it[1], '', i % 2 === 0 ? 'Π' : 'V', it[4]])
      },

      // ==================== 9. GUSTAVO RIPA: GUITARRA CON ALMA (P-I-M-A & CARLEVARO) ====================
      {
        id: 'wu_ripa_1', cat: 'crosspicking', source: 'Gustavo Ripa · Técnicas Básicas #1 (Págs. 3–6)',
        title: 'Arpegios Básicos al Aire (1: p-i-m-a · 2: p-a-m-i · 3: 6/8 p-i-m-a-m-i · 4: 6/8 p-a-m-i-m-a)',
        bpm: 70, mins: 4, triplet: false,
        note: 'Lento, parejo en sonido y regular en el tiempo. El pulgar (p) alterna bajos 6.ª → 5.ª → 4.ª → 5.ª sobre cuerdas agudas al aire.',
        raw: [
          // 1. p-i-m-a (4/4)
          ...[0,1,2,1].flatMap(b => [[b,0,'','p',{durBeats:0.5}],[3,0,'','i',{durBeats:0.5}],[4,0,'','m',{durBeats:0.5}],[5,0,'','a',{durBeats:0.5}]]),
          // 2. p-a-m-i (4/4)
          ...[0,1,2,1].flatMap(b => [[b,0,'','p',{durBeats:0.5}],[5,0,'','a',{durBeats:0.5}],[4,0,'','m',{durBeats:0.5}],[3,0,'','i',{durBeats:0.5}]]),
          // 3. p-i-m-a-m-i (6/8)
          ...[0,1,2,1].flatMap(b => [[b,0,'','p',{durBeats:1/3}],[3,0,'','i',{durBeats:1/3}],[4,0,'','m',{durBeats:1/3}],[5,0,'','a',{durBeats:1/3}],[4,0,'','m',{durBeats:1/3}],[3,0,'','i',{durBeats:1/3}]]),
          // 4. p-a-m-i-m-a (6/8)
          ...[0,1,2,1].flatMap(b => [[b,0,'','p',{durBeats:1/3}],[5,0,'','a',{durBeats:1/3}],[4,0,'','m',{durBeats:1/3}],[3,0,'','i',{durBeats:1/3}],[4,0,'','m',{durBeats:1/3}],[5,0,'','a',{durBeats:1/3}]])
        ]
      },
      {
        id: 'wu_ripa_2', cat: 'crosspicking', source: 'Gustavo Ripa · Técnicas Básicas #1 (Págs. 4–6)',
        title: 'Coordinación Izquierda–Derecha (Trastes 1–4 en 6.ª, 5.ª y 4.ª Cuerda)',
        bpm: 65, mins: 5, triplet: false,
        note: 'Mismos arpegios pisando dedos 1-2-3-4 en los trastes 1-2-3-4 de las bordonas (6.ª, 5.ª, 4.ª y regreso).',
        raw: [
          ...[0,1,2].flatMap(b => [1,2,3,4].flatMap(f => [[b,f,'','p',{durBeats:0.5}],[3,0,'','i',{durBeats:0.5}],[4,0,'','m',{durBeats:0.5}],[5,0,'','a',{durBeats:0.5}]])),
          ...[1,2,3,4].flatMap(f => [[1,f,'','p',{durBeats:0.5}],[5,0,'','a',{durBeats:0.5}],[4,0,'','m',{durBeats:0.5}],[3,0,'','i',{durBeats:0.5}]])
        ]
      },
      {
        id: 'wu_ripa_3', cat: 'crosspicking', source: 'Gustavo Ripa · Síntesis Carlevaro (Págs. 8–10)',
        title: 'Carlevaro — Apoyos Básicos Simultáneos (P/a, P/m y P/i · Fórmulas 1–4)',
        bpm: 66, mins: 5, triplet: false,
        note: 'Toca un acorde disminuido móvil en mano izquierda (subiendo por trastes 1→5) mientras ejecutas las 4 fórmulas de apoyo simultáneo P/a, P/m y P/i.',
        raw: [
          // P/a fórmulas 1–2
          { chord: [[0,0],[5,0]], durBeats: 0.5, tech: 'P/a (1)', pick: 'p/a' }, [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          { chord: [[1,0],[5,0]], durBeats: 0.5, pick: 'p/a' }, [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          { chord: [[0,0],[5,0]], durBeats: 0.5, tech: 'P/a (2)', pick: 'p/a' }, [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}],
          { chord: [[1,0],[5,0]], durBeats: 0.5, pick: 'p/a' }, [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}],
          // P/m fórmulas 1–2
          { chord: [[0,0],[4,0]], durBeats: 0.5, tech: 'P/m (1)', pick: 'p/m' }, [3,0,'','i',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          { chord: [[1,0],[4,0]], durBeats: 0.5, pick: 'p/m' }, [3,0,'','i',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          { chord: [[0,0],[4,0]], durBeats: 0.5, tech: 'P/m (2)', pick: 'p/m' }, [5,0,'','a',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}],
          { chord: [[1,0],[4,0]], durBeats: 0.5, pick: 'p/m' }, [5,0,'','a',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}],
          // P/i fórmulas 1–2
          { chord: [[0,0],[3,0]], durBeats: 0.5, tech: 'P/i (1)', pick: 'p/i' }, [4,0,'','m',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}],
          { chord: [[1,0],[3,0]], durBeats: 0.5, pick: 'p/i' }, [4,0,'','m',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}],
          { chord: [[0,0],[3,0]], durBeats: 0.5, tech: 'P/i (2)', pick: 'p/i' }, [5,0,'','a',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}],
          { chord: [[1,0],[3,0]], durBeats: 0.5, pick: 'p/i' }, [5,0,'','a',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], [5,0,'','a',{durBeats:0.5}]
        ]
      },
      
      {
        id: 'wu_ripa_4', cat: 'crosspicking', source: 'Gustavo Ripa · Síntesis Carlevaro (Págs. 11–18)',
        title: 'Carlevaro — Apoyos Dobles Series 1, 2 y 3 (P/a en Corcheas 1–3, 1–2 y 1–4)',
        bpm: 66, mins: 5, triplet: false,
        note: 'El pulgar golpea 2 veces en la misma bordona (6–6, 5–5, 4–4, 5–5). Serie 1: pulgar en corcheas 1 y 3 · Serie 2: en 1 y 2 · Serie 3: en 1 y 4.',
        raw: [
          // Serie 1 (pág. 11 · P/a Fórm. 1: pulgar en corcheas 1 y 3)
          { chord: [[0,0],[5,0]], durBeats: 0.5, tech: 'Serie 1 (1–3)', pick: 'p/a' }, [3,0,'','i',{durBeats:0.5}],
          { chord: [[0,0],[4,0]], durBeats: 0.5, pick: 'p/m' }, [3,0,'','i',{durBeats:0.5}],
          { chord: [[1,0],[5,0]], durBeats: 0.5, pick: 'p/a' }, [3,0,'','i',{durBeats:0.5}],
          { chord: [[1,0],[4,0]], durBeats: 0.5, pick: 'p/m' }, [3,0,'','i',{durBeats:0.5}],
          // Serie 2 (pág. 14 · P/a Fórm. 1: pulgar en corcheas 1 y 2)
          { chord: [[0,0],[5,0]], durBeats: 0.5, tech: 'Serie 2 (1–2)', pick: 'p/a' },
          { chord: [[0,0],[3,0]], durBeats: 0.5, pick: 'p/i' }, [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          { chord: [[1,0],[5,0]], durBeats: 0.5, pick: 'p/a' },
          { chord: [[1,0],[3,0]], durBeats: 0.5, pick: 'p/i' }, [4,0,'','m',{durBeats:0.5}], [3,0,'','i',{durBeats:0.5}],
          // Serie 3 (pág. 17 · P/a Fórm. 1: pulgar en corcheas 1 y 4)
          { chord: [[0,0],[5,0]], durBeats: 0.5, tech: 'Serie 3 (1–4)', pick: 'p/a' },
          [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], { chord: [[0,0],[3,0]], durBeats: 0.5, pick: 'p/i' },
          { chord: [[1,0],[5,0]], durBeats: 0.5, pick: 'p/a' },
          [3,0,'','i',{durBeats:0.5}], [4,0,'','m',{durBeats:0.5}], { chord: [[1,0],[3,0]], durBeats: 0.5, pick: 'p/i' }
        ]
      },

      // ==================== 10. RASGUEO FLAMENCO (BUSCADORES DE LA GUITARRA / PITUQUETE) ====================
      {
        id: 'wu_flam_1', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Alegrías — Combinación 1 (Pinza) y Combinación 2 (Arrastrado)',
        bpm: 96, mins: 4,
        note: 'Notación: ↑ rasgueo e→E (hacia arriba) · ↓ rasgueo E→e (hacia abajo) · x golpe en tapa.',
        patterns: [
          {
            label: 'Combinación 1 (Pinza)',
            steps: [
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'m',d:'↑'},
              {f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'i',d:'↑',x:true},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Combinación 2 (Arrastrado)',
            steps: [
              {f:'c',d:'↓'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'c',d:'↑'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'i',d:'↑',x:true},{f:'i',d:'↓'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_2', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Tientos — Combinación 1 (Arrastrado + Cierre) y Combinación 2 (Muñeca)',
        bpm: 72, mins: 3,
        note: 'Pulso lento y pesado característico de los Tientos.',
        patterns: [
          {
            label: 'Combinación 1 (Arrastrado) + Cierre',
            steps: [
              {f:'i',d:'↑'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},
              {f:'i',d:'↑',x:true,note:'cierre'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Combinación 2 (Muñeca)',
            steps: [
              {f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_3', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Malagueñas — Combinación 1 (Muñeca y Pinza a-m)',
        bpm: 84, mins: 3,
        note: 'Incluye agrupación simultánea (a-m) y remate con pulgar (p).',
        patterns: [
          {
            label: 'Parte 1 (Muñeca)',
            steps: [
              {f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},
              {f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑',x:true},{f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'}
            ]
          },
          {
            label: 'Parte 2 (a-m)',
            steps: [
              {f:'a-m',d:'↑'},{f:'p',d:'↓'},{f:'i',d:'↑',x:true},{f:'p',d:'↓'},
              {f:'a-m',d:'↑'},{f:'i',d:'↑',x:true},{f:'p',d:'↓'},{f:'a-m',d:'↑'},{f:'p',d:'↑',note:'abanico p'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_4', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Tangos — Combinaciones 1 (Arrastrado), 2 (Pinza) y 3 (Muñeca)',
        bpm: 100, mins: 4,
        note: 'Compás binario flamenco con cierres, detalle en C7 y golpe superior del golpeador.',
        patterns: [
          {
            label: 'Combinación 1 (Arrastrado · x3 + Cierre)',
            steps: [
              {f:'x',d:'●',x:true},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'i',d:'↑',x:true,note:'cierre'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Combinación 2 (Pinza · x3 + Detalle en C7)',
            steps: [
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'i',d:'↑',note:'en C7'},{f:'i',d:'↓'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↑'}
            ]
          },
          {
            label: 'Combinación 3 (Muñeca · x2 + Cierre)',
            steps: [
              {f:'p',d:'↑'},{f:'a-m',d:'↑'},{f:'p',d:'↑'},{f:'p',d:'↓'},{f:'a-m',d:'↑'},{f:'p',d:'↑'},{f:'p',d:'↓'},
              {f:'i',d:'↑',x:true,note:'golpe sup.'},{f:'p',d:'↓'},{f:'a',d:'↑'},{f:'i',d:'↑'},{f:'p',d:'↓'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_5', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Soleá — Combinación 1 (Pinza), Combinación 2 (Arrastrado) y Cierre',
        bpm: 80, mins: 4,
        note: 'Compás de 12 tiempos con acento tradicional (3, 6, 8, 10, 12).',
        patterns: [
          {
            label: 'Combinación 1 (Pinza)',
            steps: [
              {f:'a',d:'↑'},{f:'c',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'i',d:'↑',x:true},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Combinación 2 (Arrastrado)',
            steps: [
              {f:'i',d:'↓'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Cierre (Pinza)',
            steps: [
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'m',d:'↑'},{f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_6', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Seguiriyas — Combinación 1 (Arrastrado) y Combinación 2 (Pinza)',
        bpm: 88, mins: 3,
        note: 'Patrón corto de 3 dedos y secuencia larga (x2) sobre el compás de Seguiriya.',
        patterns: [
          {
            label: 'Combinación 1 (Arrastrado)',
            steps: [{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'}]
          },
          {
            label: 'Combinación 2 (Pinza · x2)',
            steps: [
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑',x:true},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑',x:true},
              {f:'a',d:'↑'},{f:'m',d:'↑',x:true},{f:'i',d:'↑'},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},{f:'c',d:'↑'},{f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'}
            ]
          }
        ]
      },
      {
        id: 'wu_flam_7', kind: 'flamencoStrum', cat: 'crosspicking',
        source: 'Buscadores de la Guitarra · Rasgueo Flamenco',
        title: 'Bulerías — Combinaciones 1 y 2 (Arrastrado + Variación Corta)',
        bpm: 130, mins: 4,
        note: 'Acentos con golpe (x) en la combinación 1 y variación corta a-m-i-i.',
        patterns: [
          {
            label: 'Combinación 1 (Arrastrado)',
            steps: [
              {f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'i',d:'↑',x:true},{f:'i',d:'↓'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          },
          {
            label: 'Combinación 2 + Variación Corta',
            steps: [
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'a',d:'↑'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'},
              {f:'a',d:'↑',note:'var. corta'},{f:'m',d:'↑'},{f:'i',d:'↑'},{f:'i',d:'↓'}
            ]
          }
        ]
      },
      // ==================== 11. PABLO MENDOZA: CALENTAMIENTO (PÁGS. 1–4 · EJ. 1–20) ====================
      {
        id: 'wu_pm_1', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 1 · Ej. 1)',
        title: 'Ej. 1 — Escala Ascendente y Descendente en 5.ª–4.ª Cuerda',
        bpm: 60, mins: 3, triplet: true,
        note: 'Comienza en 60 BPM subiendo de 5 en 5 durante al menos 3 minutos. Púa alterna estricta (Π V) con acentos (>).',
        raw: pmAlt([[1,5],[1,7],[1,8],[2,4],[2,5],[2,7],[1,7],[1,8],[1,10],[2,5],[2,7],[2,9],[1,8],[1,10],[1,12],[2,7],[2,9],[2,10],[2,9],[2,10],[2,12],[2,10],[2,9],[2,7]], 1/6)
      },
      {
        id: 'wu_pm_2', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 1 · Ej. 2)',
        title: 'Ej. 2 — Modales y Menor Armónica (5.ª, 4.ª y 3.ª Cuerda)',
        bpm: 60, mins: 3, triplet: true,
        note: 'Cruza entre 5.ª, 4.ª y 3.ª cuerda rematando con descenso armónico A(9-6-5) → G(8-7-5).',
        raw: pmAlt([[1,8],[1,7],[1,5],[1,7],[1,8],[1,10],[2,7],[2,8],[2,10],[3,8],[3,10],[3,12],[2,7],[2,8],[2,10],[3,8],[3,7],[3,5],[1,9],[1,6],[1,5],[3,8],[3,7],[3,5]], 1/6)
      },
      {
        id: 'wu_pm_3', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 1 · Ej. 3)',
        title: 'Ej. 3 — Desplazamiento Diagonal Ascendente y Descendente',
        bpm: 60, mins: 3, triplet: true,
        note: 'Sube desde traste 7 hasta 13 y regresa en grupos de tresillos/seisillos.',
        raw: pmAlt([[1,7],[1,9],[1,10],[2,7],[2,9],[2,10],[1,9],[1,10],[1,12],[2,9],[2,10],[2,12],[3,10],[3,12],[3,13],[2,9],[2,10],[2,12],[3,8],[3,10],[3,12],[2,7],[2,9],[2,10]], 1/6)
      },
      {
        id: 'wu_pm_4', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 1 · Ej. 4)',
        title: 'Ej. 4 — Cambio de Posición en 4.ª y 5.ª Cuerda (Tr. 4–12)',
        bpm: 60, mins: 3, triplet: true,
        note: 'Combina posición abierta/media (8–12) con descenso hacia traste 4–5 y resolución.',
        raw: pmAlt([[1,8],[1,10],[1,12],[2,8],[2,10],[2,12],[2,10],[2,8],[2,7],[2,8],[2,7],[2,5],[2,4],[2,5],[2,7],[2,5],[2,7],[2,8],[1,6],[1,8],[1,10],[2,7],[2,9],[2,10]], 1/6)
      },
      {
        id: 'wu_pm_5', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 1 · Ej. 5)',
        title: 'Ej. 5 — Giro Menor Armónica (A: 7-5-4) y Retorno',
        bpm: 60, mins: 3, triplet: true,
        note: 'Sube por 5-7-8 en 5.ª y 4.ª cuerda, baja hasta A:4 y regresa hasta A:10-8-7.',
        raw: pmAlt([[1,5],[1,7],[1,8],[2,5],[2,7],[2,8],[2,7],[2,5],[2,3],[1,7],[1,5],[1,4],[1,5],[1,7],[1,8],[2,5],[2,7],[2,8],[2,10],[2,8],[2,7],[1,10],[1,8],[1,7]], 1/6)
      },
      {
        id: 'wu_pm_6', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 2 · Ej. 6)',
        title: 'Ej. 6 — Registro Agudo (3.ª, 2.ª y 1.ª Cuerda · Tr. 9–15)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Combina semicorcheas en posición alta (10–15) con remate en tresillos descendentes.',
        raw: pmAlt([[3,9],[3,11],[3,12],[4,10],[4,12],[4,13],[5,10],[5,12],[5,13],[5,10],[4,12],[4,13],[4,15],[4,10],[5,13],[5,12],[5,10],[4,13],[4,12],[4,10]], 0.25)
      },
      {
        id: 'wu_pm_7', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 2 · Ej. 7)',
        title: 'Ej. 7 — Cruce 4.ª–3.ª Cuerda y Tresillos Ascendentes (Tr. 9–15)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Alterna 4.ª y 3.ª cuerda en semicorcheas y acelera en tresillos cromáticos/modales.',
        raw: pmAlt([[2,9],[2,12],[3,11],[3,12],[3,9],[3,11],[2,12],[3,9],[2,11],[2,12],[2,14],[2,12],[2,14],[2,15],[3,11],[3,12],[3,14],[3,12],[3,14],[3,15]], 0.25)
      },
      {
        id: 'wu_pm_8', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 2 · Ej. 8)',
        title: 'Ej. 8 — Motivos Cromáticos en Tresillos sobre 3.ª y 2.ª Cuerda',
        bpm: 60, mins: 3, triplet: true,
        note: 'Alterna 9-11-12 y 8-11-12 en 3.ª cuerda antes de subir a 2.ª (9-11-12-14).',
        raw: pmAlt([[3,9],[3,11],[3,12],[3,8],[3,11],[3,12],[3,9],[3,11],[3,12],[3,8],[3,11],[3,12],[4,9],[4,11],[4,12],[4,14],[4,12],[4,11],[3,12],[3,11]], 1/6)
      },
      {
        id: 'wu_pm_9', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 2 · Ej. 9)',
        title: 'Ej. 9 — Pivote Descendente 2.ª ↔ 3.ª Cuerda (Tr. 9–15)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Desciende cromáticamente el punto de apoyo en 3.ª cuerda (11 → 10 → 9) manteniendo la figura en 2.ª.',
        raw: pmAlt([[4,12],[4,15],[4,14],[4,15],[3,11],[4,15],[4,14],[4,15],[3,10],[4,13],[4,12],[4,13],[3,9],[4,13],[4,12],[4,13]], 0.25)
      },
      {
        id: 'wu_pm_10', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 2 · Ej. 10)',
        title: 'Ej. 10 — Posición Alta 3.ª, 2.ª y 1.ª Cuerda (Tr. 15–21)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Trabajo de limpieza en trastes agudos con poco espacio entre trastes (15–21).',
        raw: pmAlt([[3,16],[3,18],[3,20],[4,18],[4,19],[4,21],[4,16],[4,17],[4,18],[4,19],[3,15],[3,17],[3,18],[4,18],[4,19],[4,21],[5,18],[5,19],[5,20],[5,21]], 0.25)
      },
      {
        id: 'wu_pm_11', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 3 · Ej. 11)',
        title: 'Ej. 11 — Estiramiento Progresivo de Dedo Índice en 2.ª Cuerda (14→11)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Mantén 15-16-17 fijos mientras el índice abre progresivamente: 14 → 13 → 12 → 11.',
        raw: pmAlt([[4,14],[4,15],[4,16],[4,17],[4,13],[4,15],[4,16],[4,17],[4,12],[4,15],[4,16],[4,17],[4,11],[4,15],[4,16],[4,17]], 0.25)
      },
      {
        id: 'wu_pm_12', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 3 · Ej. 12)',
        title: 'Ej. 12 — Estiramiento Progresivo de Meñique en 2.ª Cuerda (17→20)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Mantén 14-15-16 fijos mientras el meñique abre progresivamente: 17 → 18 → 19 → 20.',
        raw: pmAlt([[4,14],[4,15],[4,16],[4,17],[4,14],[4,15],[4,16],[4,18],[4,14],[4,15],[4,16],[4,19],[4,14],[4,15],[4,16],[4,20]], 0.25)
      },
      {
        id: 'wu_pm_13', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 3 · Ej. 13)',
        title: 'Ej. 13 — Saltos de Cuerda con Estiramiento (3.ª/4.ª ↔ 1.ª/2.ª)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Alterna bloques de 16-18 en 3.ª/4.ª cuerda contra 20-21 en 1.ª/2.ª cuerda.',
        raw: pmAlt([[3,16],[3,18],[5,20],[5,21],[2,16],[2,18],[5,20],[5,21],[3,16],[3,18],[4,20],[4,21],[2,16],[2,18],[4,20],[4,21]], 0.25)
      },
      {
        id: 'wu_pm_14', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 3 · Ej. 14)',
        title: 'Ej. 14 — Digitación 1-2-3-4 en Octavas Altas (Tr. 12–22)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Apertura 12-14-15-17 en 3.ª y 2.ª cuerda seguida de 17-19-20-22 en 3.ª y 1.ª cuerda.',
        raw: pmAlt([[3,12],[3,14],[3,15],[3,17],[4,12],[4,14],[4,15],[4,17],[3,17],[3,19],[3,20],[3,22],[5,17],[5,19],[5,20],[5,22]], 0.25)
      },
      {
        id: 'wu_pm_15', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 3 · Ej. 15)',
        title: 'Ej. 15 — Fluidez en Seisillos sobre 5.ª y 4.ª Cuerda (Tr. 12–20)',
        bpm: 60, mins: 3, triplet: true,
        note: 'Desplazamientos horizontales continuos en la 4.ª cuerda (12 a 20).',
        raw: pmAlt([[1,15],[1,17],[1,18],[2,14],[2,15],[2,17],[2,15],[2,17],[2,18],[2,14],[2,15],[2,17],[2,15],[2,17],[2,18],[2,17],[2,18],[2,20],[2,14],[2,15],[2,17],[2,12],[2,14],[2,15]], 1/6)
      },
      {
        id: 'wu_pm_16', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 4 · Ej. 16)',
        title: 'Ej. 16 — Alternancia Púa Estricta entre 3.ª y 2.ª Cuerda (Tr. 12–17)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Respeta los acentos en cada pulso (Π V Π V) cruzando de 3.ª a 2.ª cuerda en los trastes 13 y 12.',
        raw: pmAlt([[3,13],[3,15],[3,17],[4,13],[3,17],[4,12],[3,17],[3,15],[3,13],[3,15],[3,17],[4,13],[3,17],[4,12],[3,17],[3,15]], 0.25)
      },
      {
        id: 'wu_pm_17', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 4 · Ej. 17)',
        title: 'Ej. 17 — Simetría Cromática con Estiramiento (Tr. 15–20)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Motivo 15-18-17-20-17-18-19-20 en 3.ª y luego en 2.ª cuerda.',
        raw: pmAlt([[3,15],[3,18],[3,17],[3,20],[3,17],[3,18],[3,19],[3,20],[4,15],[4,18],[4,17],[4,20],[4,17],[4,18],[4,19],[4,20]], 0.25)
      },
      {
        id: 'wu_pm_18', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 4 · Ej. 18)',
        title: 'Ej. 18 — Permutación Descendente 4-1-3-1 (Tr. 14–20)',
        bpm: 60, mins: 3, triplet: false,
        note: 'Celdas 18-15-17-14 en 3.ª cuerda y 20-17-18-15 en 2.ª cuerda.',
        raw: pmAlt([[3,18],[3,15],[3,17],[3,14],[3,18],[3,15],[3,17],[3,14],[4,20],[4,17],[4,18],[4,15],[4,20],[4,17],[4,18],[4,15]], 0.25)
      },
      {
        id: 'wu_pm_19', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 4 · Ej. 19)',
        title: 'Ej. 19 — Secuencia Modal Descendente/Ascendente (1.ª, 2.ª y 3.ª)',
        bpm: 60, mins: 3, triplet: true,
        note: 'Recorre de 1.ª a 3.ª cuerda y regresa en tresillos/seisillos.',
        raw: pmAlt([[5,17],[5,15],[5,14],[4,17],[4,15],[4,14],[4,12],[4,14],[4,15],[5,12],[5,14],[5,15],[5,14],[5,12],[5,10],[4,14],[4,12],[4,11],[3,14],[3,12],[3,11],[4,15],[4,14],[4,12]], 1/6)
      },
      {
        id: 'wu_pm_20', cat: 'shred', source: 'Pablo Mendoza · Calentamiento (Pág. 4 · Ej. 20)',
        title: 'Ej. 20 — Registro Agudo en Bordonas (6.ª y 5.ª Cuerda · Tr. 16–22)',
        bpm: 60, mins: 3, triplet: true,
        note: 'Combina seisillos en 6.ª/5.ª cuerda con remate cromático 18-19-20-21 en 5.ª cuerda.',
        raw: pmAlt([[0,18],[0,19],[0,21],[0,19],[0,21],[0,22],[1,16],[1,19],[1,20],[1,19],[1,20],[1,22],[0,17],[0,19],[0,20],[0,16],[0,17],[0,19],[1,18],[1,19],[1,20],[1,21]], 1/6)
      },

      // ==================== 12. PABLO MENDOZA: PARTE I — SWEEPS / ARRASTRE (PÁGS. 5–9 · EJ. 21–30) ====================
      {
        id: 'wu_pm_21', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 5 · Ej. 21)',
        title: 'Ej. 21 — Sweep de 2 Cuerdas (4.ª y 3.ª Cuerda · 2 Compases)',
        bpm: 70, mins: 4, triplet: true,
        note: 'Mano derecha semi-abierta (semi palm-mute). Comienza en 70 BPM subiendo de 5 en 5. Patrón: Π Π V.',
        raw: pmPat([[2,5],[3,6],[3,8],[2,5],[3,6],[3,8],[2,5],[3,5],[3,8],[2,5],[3,5],[3,8],[2,4],[3,5],[3,8],[2,4],[3,5],[3,8],[2,4],[3,4],[3,7],[2,4],[3,4],[3,7],[2,3],[3,4],[3,7],[2,3],[3,4],[3,7],[2,3],[3,4],[3,6],[2,3],[3,4],[3,6],[2,3],[3,3],[3,6],[2,3],[3,3],[3,6],[2,4],[3,3],[3,6],[2,4],[3,3],[3,7]], ['Π','Π','V'], 1/6)
      },
      {
        id: 'wu_pm_22', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 5 · Ej. 22)',
        title: 'Ej. 22 — Sweep Diatónico de 2 Cuerdas (Dm – E° – F – Gm – Am – Bb – C – Dm)',
        bpm: 70, mins: 4, triplet: true,
        note: 'Arpegios diatónicos en 2.ª y 1.ª cuerda subiendo todo el mástil con barrido Π Π V.',
        raw: pmPat([[4,3],[5,1],[5,5],[4,3],[5,1],[5,5],[4,5],[5,3],[5,6],[4,5],[5,3],[5,6],[4,6],[5,5],[5,8],[4,6],[5,5],[5,8],[4,8],[5,6],[5,10],[4,8],[5,6],[5,10],[4,10],[5,8],[5,12],[4,10],[5,8],[5,12],[4,11],[5,10],[5,13],[4,11],[5,10],[5,13],[4,13],[5,12],[5,15],[4,13],[5,12],[5,15],[4,15],[5,13],[5,17],[4,15],[5,13],[5,17]], ['Π','Π','V'], 1/6)
      },
      {
        id: 'wu_pm_23', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 6 · Ej. 23)',
        title: 'Ej. 23 — Sweep de 3 Cuerdas (4.ª, 3.ª y 2.ª Cuerda · Π Π Π V V V)',
        bpm: 70, mins: 4, triplet: true,
        note: 'Barrido continuo de 3 cuerdas bajando (Π Π Π) y subiendo (V V V) en tresillos.',
        raw: pmPat([[2,5],[3,7],[4,8],[4,5],[3,7],[2,8],[2,9],[3,11],[4,12],[4,9],[3,11],[2,12],[2,9],[3,7],[4,6],[4,9],[3,7],[2,6],[2,6],[3,4],[4,3],[4,6],[3,4],[2,3],[2,6],[3,7],[4,9],[4,6],[3,7],[2,9],[2,12],[3,11],[4,9],[4,12],[3,11],[2,9],[2,9],[3,7],[4,6],[4,9],[3,7],[2,6],[2,3],[3,4],[4,6],[4,3],[3,4],[2,6]], ['Π','Π','Π','V','V','V'], 1/3)
      },
      {
        id: 'wu_pm_24', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 6 · Ej. 24)',
        title: 'Ej. 24 — Sweep de 3 Cuerdas en Seisillos (Em – F#° – D – Em – D – C – D – F#°)',
        bpm: 70, mins: 4, triplet: true,
        note: 'Tríadas sobre 3.ª, 2.ª y 1.ª cuerda en seisillos (Π Π Π V V V).',
        raw: pmPat([[3,4],[4,5],[5,3],[5,7],[5,3],[4,5],[3,5],[4,7],[5,5],[5,8],[5,5],[4,7],[3,7],[4,7],[5,7],[5,10],[5,7],[4,7],[3,4],[4,5],[5,3],[5,7],[5,3],[4,5],[3,2],[4,3],[5,2],[5,5],[5,2],[4,3],[3,5],[4,5],[5,5],[5,8],[5,5],[4,5],[3,7],[4,7],[5,7],[5,10],[5,7],[4,7],[3,5],[4,7],[5,5],[5,8],[5,5],[4,7]], ['Π','Π','Π','V','V','V'], 1/6)
      },
      {
        id: 'wu_pm_25', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 7 · Ej. 25)',
        title: 'Ej. 25 — Sweep de 4 Cuerdas con Ligados en 1.ª Cuerda',
        bpm: 70, mins: 4, triplet: false,
        note: 'Barrido Π de 4.ª a 1.ª cuerda, ligado H/P en 1.ª y retorno V en las cuerdas agudas.',
        raw: pmPick([
          [2,15,'Π'],[3,14,'Π'],[4,15,'Π'],[5,13,'Π'],[5,17,'V'],[5,13,'P'],[4,15,'V'],[3,14,'V'],
          [2,14,'Π'],[3,12,'Π'],[4,13,'Π'],[5,12,'Π'],[5,15,'V'],[5,12,'P'],[4,13,'V'],[3,12,'V'],
          [2,12,'Π'],[3,11,'Π'],[4,12,'Π'],[5,10,'Π'],[5,14,'V'],[5,10,'P'],[4,12,'V'],[3,11,'V'],
          [2,11,'Π'],[3,9,'Π'],[4,10,'Π'],[5,9,'Π'],[5,12,'V'],[5,9,'P'],[4,10,'V'],[3,9,'V']
        ], 0.25)
      },
      {
        id: 'wu_pm_26', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 7 · Ej. 26)',
        title: 'Ej. 26 — Sweep de 4 Cuerdas (Em – Dm – C – B° – Am – B°)',
        bpm: 70, mins: 4, triplet: false,
        note: 'Progresión descendente completa en 4 cuerdas resolviendo en Am y B°.',
        raw: pmPick([
          [2,17,'Π'],[3,16,'Π'],[4,17,'Π'],[5,15,'Π'],[5,19,'V'],[5,15,'P'],[4,17,'V'],[3,16,'V'],
          [2,15,'Π'],[3,14,'Π'],[4,15,'Π'],[5,13,'Π'],[5,17,'V'],[5,13,'P'],[4,15,'V'],[3,14,'V'],
          [2,14,'Π'],[3,12,'Π'],[4,13,'Π'],[5,12,'Π'],[5,15,'V'],[5,12,'P'],[4,13,'V'],[3,12,'V'],
          [2,12,'Π'],[3,10,'Π'],[4,12,'Π'],[5,10,'Π'],[5,13,'V'],[5,10,'P'],[4,12,'V'],[3,10,'V'],
          [2,10,'Π'],[3,9,'Π'],[4,10,'Π'],[5,8,'Π'],[5,12,'V'],[5,8,'P'],[4,10,'V'],[3,9,'V'],
          [2,12,'Π'],[3,10,'Π'],[4,12,'Π'],[5,10,'Π'],[5,13,'V'],[5,10,'P'],[4,12,'V'],[3,10,'V']
        ], 0.25)
      },
      {
        id: 'wu_pm_27', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 7 · Ej. 27)',
        title: 'Ej. 27 — Sweep de 5 Cuerdas en Quintillos (F#m – D7/F#)',
        bpm: 70, mins: 4, triplet: false,
        note: '5 notas por pulso (quintillos): Π Π Π Π Π en ascenso y V V V V V en descenso.',
        raw: pmPat([[1,9],[2,7],[3,6],[4,7],[5,5],[5,9],[5,5],[4,7],[3,6],[2,7],[1,9],[2,7],[3,5],[4,7],[5,5],[5,8],[5,5],[4,7],[3,5],[2,7],[1,9],[2,7],[3,6],[4,7],[5,5],[5,9],[5,5],[4,7],[3,6],[2,7],[1,9],[2,7],[3,5],[4,7],[5,5],[5,8],[5,5],[4,7],[3,5],[2,7]], ['Π','Π','Π','Π','Π','V','V','V','V','V'], 0.2)
      },
      {
        id: 'wu_pm_28', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 8 · Ej. 28)',
        title: 'Ej. 28 — Sweep de 5 Cuerdas (Gb – Dbm – A – Abm | Gb – Dbm – Eb – Dbm)',
        bpm: 70, mins: 4, triplet: false,
        note: 'Desplazamientos amplios en quintillos a lo largo del diapasón (trastes 6 al 18).',
        raw: pmPat([
          [1,9],[2,8],[3,6],[4,7],[5,6],[5,9],[5,6],[4,7],[3,6],[2,8],
          [1,16],[2,14],[3,13],[4,14],[5,12],[5,16],[5,12],[4,14],[3,13],[2,14],
          [1,12],[2,11],[3,9],[4,10],[5,9],[5,12],[5,9],[4,10],[3,9],[2,11],
          [1,11],[2,9],[3,8],[4,9],[5,7],[5,11],[5,7],[4,9],[3,8],[2,9],
          [1,9],[2,8],[3,6],[4,7],[5,6],[5,9],[5,6],[4,7],[3,6],[2,8],
          [1,16],[2,14],[3,13],[4,14],[5,12],[5,16],[5,12],[4,14],[3,13],[2,14],
          [1,18],[2,17],[3,15],[4,16],[5,15],[5,18],[5,15],[4,16],[3,15],[2,17],
          [1,16],[2,14],[3,13],[4,14],[5,12],[5,16],[5,12],[4,14],[3,13],[2,14]
        ], ['Π','Π','Π','Π','Π','V','V','V','V','V'], 0.2)
      },
      {
        id: 'wu_pm_29', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Pág. 8 · Ej. 29)',
        title: 'Ej. 29 — Sweep de 6 Cuerdas (C#m y B/G#m)',
        bpm: 70, mins: 4, triplet: false,
        note: 'Barrido completo de 6.ª a 1.ª cuerda empezando con V Π en 6.ª cuerda y retorno.',
        raw: pmPick([
          [0,9,'V'],[0,12,'Π'],[1,11,'Π'],[2,9,'Π'],[3,9,'Π'],[4,9,'Π'],[5,9,'Π'],[5,12,'V'],[5,9,'Π'],[4,9,'V'],[3,9,'V'],[2,9,'V'],[1,11,'V'],[0,12,'V'],[0,9,'Π'],[0,12,'V'],
          [0,7,'Π'],[1,6,'Π'],[1,9,'V'],[2,9,'Π'],[3,8,'Π'],[4,7,'Π'],[5,7,'Π'],[5,11,'V'],[5,7,'Π'],[4,7,'V'],[3,8,'V'],[2,9,'V'],[1,9,'V'],[1,6,'Π'],[0,7,'V'],[1,6,'Π']
        ], 0.25)
      },
      {
        id: 'wu_pm_30', cat: 'sweep', source: 'Pablo Mendoza · Parte I: Sweeps (Págs. 8–9 · Ej. 30)',
        title: 'Ej. 30 — Sweep de 6 Cuerdas (E/Db → F#m/Eb → G#/F → A#m/F)',
        bpm: 70, mins: 5, triplet: false,
        note: 'Enlace avanzado de 6 cuerdas con cambio cromático en el retorno agudo.',
        raw: pmPick([
          [0,12,'V'],[0,16,'Π'],[1,14,'Π'],[2,14,'Π'],[3,13,'Π'],[4,12,'Π'],[5,12,'Π'],[5,15,'V'],[5,16,'Π'],[5,13,'V'],[4,14,'V'],[3,15,'V'],[2,16,'V'],[1,16,'V'],[1,13,'Π'],[0,14,'V'],
          [0,14,'Π'],[0,17,'V'],[1,16,'Π'],[2,16,'Π'],[3,14,'Π'],[4,14,'Π'],[5,14,'Π'],[5,17,'V'],[5,18,'Π'],[5,15,'V'],[4,16,'V'],[3,15,'V'],[2,17,'V'],[1,18,'V'],[1,15,'Π'],[0,16,'V'],
          [0,16,'V'],[0,20,'Π'],[1,18,'Π'],[2,18,'Π'],[3,17,'Π'],[4,16,'Π'],[5,16,'Π'],[5,19,'V'],[5,20,'Π'],[5,17,'V'],[4,18,'V'],[3,17,'V'],[2,19,'V'],[1,20,'V'],[1,17,'Π'],[0,18,'V'],
          [0,18,'V'],[0,21,'Π'],[1,20,'Π'],[2,20,'Π'],[3,18,'Π'],[4,18,'Π'],[5,18,'Π'],[5,21,'V'],[5,20,'Π'],[5,17,'V'],[4,18,'V'],[3,17,'V'],[2,19,'V'],[1,20,'V'],[1,17,'Π']
        ], 0.25)
      },

      // ==================== 13. PABLO MENDOZA: PARTE II — ARRASTRE CON ESCALAS (PÁGS. 9–10 · EJ. 31–38) ====================
      {
        id: 'wu_pm_31', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 9 · Ej. 31)',
        title: 'Ej. 31 — Arrastre en Escalas (Bb Mayor / G Menor · Tr. 6–11)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Economy picking: reduce hasta 3/4 de movimiento en mano derecha (Π V Π Π V Π Π...).',
        raw: pmPick([[0,6,'Π'],[0,8,'V'],[0,10,'Π'],[1,6,'Π'],[1,8,'V'],[1,10,'Π'],[2,7,'Π'],[2,8,'V'],[2,10,'Π'],[3,7,'Π'],[3,8,'V'],[3,10,'Π'],[4,8,'Π'],[4,10,'V'],[4,11,'Π'],[5,8,'Π'],[5,10,'V'],[4,11,'V'],[4,10,'Π'],[4,8,'V'],[3,10,'V'],[3,8,'Π'],[3,7,'V'],[2,10,'V'],[2,8,'Π'],[2,7,'V'],[1,10,'V'],[1,8,'Π'],[1,6,'V'],[0,10,'V'],[0,8,'Π'],[0,6,'V']], 0.25)
      },
      {
        id: 'wu_pm_32', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 9 · Ej. 32)',
        title: 'Ej. 32 — Arrastre en Escalas (Posición Tr. 8–13)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Asimétrico 1-3-3-1-2-2 con arrastre continuo en los cambios de cuerda.',
        raw: pmPick([[0,12,'Π'],[1,9,'Π'],[1,10,'V'],[1,12,'Π'],[2,9,'Π'],[2,10,'V'],[2,12,'Π'],[3,10,'Π'],[4,12,'Π'],[4,13,'V'],[5,10,'Π'],[5,12,'V'],[4,13,'V'],[4,12,'Π'],[4,10,'V'],[3,12,'V'],[3,10,'Π'],[3,9,'V'],[2,12,'V'],[2,10,'Π'],[2,9,'V'],[1,12,'V'],[1,11,'Π'],[1,8,'V'],[1,11,'Π'],[1,12,'V'],[2,9,'Π'],[2,10,'V'],[2,12,'Π'],[3,9,'Π'],[3,10,'V'],[3,13,'Π']], 0.25)
      },
      {
        id: 'wu_pm_33', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 9 · Ej. 33)',
        title: 'Ej. 33 — Arrastre en Posición Aguda (Tr. 15–21)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Desplazamientos con economy picking entre trastes 15 y 21.',
        raw: pmPick([[0,15,'V'],[0,18,'Π'],[1,15,'Π'],[1,17,'V'],[1,20,'Π'],[2,17,'Π'],[3,16,'Π'],[3,20,'V'],[3,21,'Π'],[4,18,'Π'],[4,21,'V'],[5,18,'Π'],[5,15,'V'],[4,16,'V'],[3,15,'V'],[2,17,'V'],[2,15,'Π'],[1,18,'V'],[1,17,'Π'],[1,15,'V'],[0,18,'V'],[1,15,'Π'],[1,17,'V'],[1,18,'Π'],[2,15,'Π'],[2,17,'V'],[2,20,'Π'],[3,19,'Π'],[4,18,'V'],[5,16,'Π'],[5,20,'V'],[5,18,'Π']], 0.25)
      },
      {
        id: 'wu_pm_34', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 10 · Ej. 34)',
        title: 'Ej. 34 — Arrastre en Menor Armónica / Alterada (Tr. 6–11)',
        bpm: 80, mins: 4, triplet: false,
        note: '3 notas por cuerda ascendentes y descendentes con barrido en cada cambio.',
        raw: pmPick([[0,6,'Π'],[0,8,'V'],[0,9,'Π'],[1,6,'Π'],[1,8,'V'],[1,9,'Π'],[2,7,'Π'],[2,8,'V'],[2,10,'Π'],[3,6,'Π'],[3,8,'V'],[3,10,'Π'],[4,7,'Π'],[4,10,'V'],[4,11,'Π'],[5,8,'Π'],[5,9,'V'],[4,11,'V'],[4,10,'Π'],[4,7,'V'],[3,10,'V'],[3,8,'Π'],[3,6,'V'],[2,10,'V'],[2,8,'Π'],[2,7,'V'],[1,9,'V'],[1,8,'Π'],[1,6,'V'],[0,9,'V'],[0,8,'Π'],[0,7,'V']], 0.25)
      },
      {
        id: 'wu_pm_35', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 10 · Ej. 35)',
        title: 'Ej. 35 — Arrastre Diagonal (Tr. 5–9)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Enlace diagonal descendente y retorno con púa económica.',
        raw: pmPick([[0,6,'Π'],[0,8,'V'],[0,9,'Π'],[1,6,'Π'],[1,7,'V'],[1,9,'Π'],[2,5,'Π'],[2,7,'V'],[2,8,'Π'],[3,5,'Π'],[3,6,'V'],[3,8,'Π'],[4,5,'Π'],[4,7,'V'],[4,8,'Π'],[5,5,'Π'],[5,6,'V'],[4,8,'V'],[4,7,'Π'],[4,5,'V'],[3,8,'V'],[3,6,'Π'],[3,5,'V'],[2,8,'V'],[2,7,'Π'],[2,5,'V'],[1,9,'V'],[1,7,'Π'],[1,6,'V'],[0,9,'V'],[0,8,'Π'],[0,7,'V']], 0.25)
      },
      {
        id: 'wu_pm_36', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 10 · Ej. 36)',
        title: 'Ej. 36 — Arrastre en A Menor / Modo Dórico (Tr. 5–10)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Secuencia completa 6.ª a 1.ª cuerda y regreso con descenso en 6.ª.',
        raw: pmPick([[0,5,'Π'],[0,7,'V'],[0,8,'Π'],[1,5,'Π'],[1,7,'V'],[1,8,'Π'],[2,6,'Π'],[2,7,'V'],[2,9,'Π'],[3,5,'Π'],[3,7,'V'],[3,9,'Π'],[4,6,'Π'],[4,9,'V'],[4,10,'Π'],[5,7,'Π'],[5,8,'V'],[4,10,'V'],[4,9,'Π'],[4,6,'V'],[3,9,'V'],[3,7,'Π'],[3,5,'V'],[2,9,'V'],[2,7,'Π'],[2,6,'V'],[1,8,'V'],[1,7,'Π'],[1,5,'V'],[0,8,'V'],[0,7,'Π'],[0,6,'V']], 0.25)
      },
      {
        id: 'wu_pm_37', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 10 · Ej. 37)',
        title: 'Ej. 37 — Arpegio Escalar Extendido con Arrastre (Tr. 12–17)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Saltos internos y ligadura de economía en la zona media-alta (trastes 12–17).',
        raw: pmPick([[0,12,'Π'],[0,15,'V'],[1,12,'Π'],[1,14,'V'],[1,17,'Π'],[2,14,'Π'],[3,13,'Π'],[3,17,'V'],[3,15,'Π'],[3,12,'V'],[2,14,'V'],[1,16,'V'],[1,14,'Π'],[1,12,'V'],[0,14,'V'],[0,12,'Π'],[0,15,'V'],[1,12,'Π'],[1,14,'V'],[1,17,'Π'],[2,14,'Π'],[3,12,'Π'],[3,14,'V'],[3,16,'Π'],[4,15,'Π'],[5,12,'Π'],[5,15,'V'],[4,15,'V'],[4,17,'Π']], 0.25)
      },
      {
        id: 'wu_pm_38', cat: 'shred', source: 'Pablo Mendoza · Parte II: Economy Picking (Pág. 10 · Ej. 38)',
        title: 'Ej. 38 — Arrastre en La Menor Natural (Tr. 5–10)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Patrón simétrico en 5.ª posición con economy picking limpio.',
        raw: pmPick([[0,5,'Π'],[0,7,'V'],[0,8,'Π'],[1,5,'Π'],[1,7,'V'],[1,9,'Π'],[2,5,'Π'],[2,7,'V'],[2,9,'Π'],[3,5,'Π'],[3,7,'V'],[3,9,'Π'],[4,7,'Π'],[4,8,'V'],[4,10,'Π'],[5,7,'Π'],[5,8,'V'],[4,10,'V'],[4,8,'Π'],[4,7,'V'],[3,9,'V'],[3,7,'Π'],[3,5,'V'],[2,9,'V'],[2,7,'Π'],[2,5,'V'],[1,9,'V'],[1,7,'Π'],[1,5,'V'],[0,8,'V'],[0,7,'Π'],[0,6,'V']], 0.25)
      },

      // ==================== 14. PABLO MENDOZA: PARTE III — CROMÁTICOS (PÁGS. 11–12 · EJ. 39–42) ====================
      {
        id: 'wu_pm_39', cat: 'shred', source: 'Pablo Mendoza · Parte III: Cromáticos (Pág. 11 · Ej. 39)',
        title: 'Ej. 39 — Cromático Horizontal en 6.ª y 5.ª Cuerda (Tr. 7–13)',
        bpm: 80, mins: 3, triplet: false,
        note: 'Desplazamientos horizontales con acentos (>) cada 4 notas en la 5.ª cuerda.',
        raw: pmAlt([[0,9],[0,10],[0,11],[0,12],[1,9],[1,10],[1,11],[1,12],[1,13],[1,12],[1,11],[1,10],[1,9],[1,10],[1,11],[1,12],[1,11],[1,10],[1,9],[1,8],[1,7],[1,8],[1,9],[1,10],[1,11],[1,10],[1,9],[1,8],[1,9],[1,10],[1,11],[1,12]], 0.25)
      },
      {
        id: 'wu_pm_40', cat: 'shred', source: 'Pablo Mendoza · Parte III: Cromáticos (Pág. 11 · Ej. 40)',
        title: 'Ej. 40 — Escalada Cromática Diagonal (6.ª a 2.ª Cuerda · Tr. 12–20)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Asciende de 6.ª a 2.ª cuerda desplazando un traste por grupo y regresa al traste 13.',
        raw: pmAlt([
          [0,12],[0,13],[0,14],[0,15],[1,12],[1,13],[1,14],[1,15],[1,16],[1,15],[1,14],[1,13],[1,14],[1,15],[1,16],[1,17],
          [2,14],[2,15],[2,16],[2,17],[3,14],[3,15],[3,16],[3,17],[3,18],[3,17],[3,16],[3,15],[3,16],[3,17],[3,18],[3,19],
          [4,16],[4,17],[4,18],[4,19],[4,20],[4,19],[4,18],[4,17],[3,20],[3,19],[3,18],[3,17],[2,20],[2,19],[2,18],[2,17],
          [1,17],[1,16],[1,15],[1,14],[0,17],[0,16],[0,15],[0,14],[0,12],[0,13],[0,14],[0,15],[0,16],[0,15],[0,14],[0,13]
        ], 0.25)
      },
      {
        id: 'wu_pm_41', cat: 'shred', source: 'Pablo Mendoza · Parte III: Cromáticos (Págs. 11–12 · Ej. 41)',
        title: 'Ej. 41 — Zig-Zag Cromático Ascendente y Descendente (6.ª ↔ 1.ª)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Alterna direcciones (ascenso en 6.ª, descenso en 5.ª, ascenso en 4.ª...) subiendo hasta 1.ª cuerda y regresando.',
        raw: pmAlt([
          [0,4],[0,5],[0,6],[0,7],[1,8],[1,7],[1,6],[1,5],[2,6],[2,7],[2,8],[2,9],[3,10],[3,9],[3,8],[3,7],
          [4,8],[4,9],[4,10],[4,11],[5,12],[5,11],[5,10],[5,9],[4,8],[4,9],[4,10],[4,11],[3,10],[3,9],[3,8],[3,7],
          [2,6],[2,7],[2,8],[2,9],[1,8],[1,7],[1,6],[1,5],[0,4],[0,5],[0,6],[0,7],[0,6],[0,5],[0,4],[0,3]
        ], 0.25)
      },
      {
        id: 'wu_pm_42', cat: 'shred', source: 'Pablo Mendoza · Parte III: Cromáticos (Pág. 12 · Ej. 42)',
        title: 'Ej. 42 — Gran Estudio Cromático Completo (Tr. 13–21 · 3 Compases)',
        bpm: 80, mins: 5, triplet: false,
        note: 'Recorrido cromático completo de 6.ª a 1.ª cuerda (trastes 13 a 21) y descenso continuo hasta 6.ª cuerda traste 14.',
        raw: pmAlt([
          [0,13],[0,14],[0,15],[0,16],[1,13],[1,14],[1,15],[1,16],[2,13],[2,14],[2,15],[2,16],[2,17],[2,16],[2,15],[2,14],[2,15],[2,16],[2,17],[2,18],[3,15],[3,16],[3,17],[3,18],[4,15],[4,16],[4,17],[4,18],[4,19],[4,18],[4,17],[4,16],
          [4,17],[4,18],[4,19],[4,20],[5,17],[5,18],[5,19],[5,20],[5,21],[5,20],[5,19],[5,18],[4,21],[4,20],[4,19],[4,18],[3,21],[3,20],[3,19],[3,18],[2,21],[2,20],[2,19],[2,18],[2,17],[2,18],[2,19],[2,20],[2,19],[2,18],[2,17],[2,16],
          [1,19],[1,18],[1,17],[1,16],[1,15],[1,16],[1,17],[1,18],[1,19],[1,18],[1,17],[1,16],[1,15],[1,16],[1,17],[1,18],[1,19],[1,18],[1,17],[1,16],[1,15],[1,16],[1,17],[1,18],[1,17],[1,16],[1,15],[1,14],[0,17],[0,16],[0,15],[0,14]
        ], 0.25)
      }
    ,
      // ==================== PABLO MENDOZA: PARTE III (CONT. PÁGS. 12–14 · EJ. 43–50) ====================
      {
        id: 'wu_pm_43', cat: 'shred', source: 'Pablo Mendoza · Parte III: Acentuación (Pág. 12 · Ej. 43)',
        title: 'Ej. 43 — Diagonal Cromática con Acentos cada 4 Notas',
        bpm: 80, mins: 3, triplet: false,
        note: 'Descenso diagonal en 3.ª y 4.ª cuerda acentuando la 1.ª semicorchea de cada pulso (>).',
        raw: pmAlt([[3,9],[3,7],[2,9],[2,7],[3,7],[3,6],[2,7],[2,6],[3,6],[3,3],[2,6],[2,4],[3,3],[3,2],[2,4],[2,3]], 0.25)
      },
      {
        id: 'wu_pm_44', cat: 'shred', source: 'Pablo Mendoza · Parte III: Acentuación (Pág. 12 · Ej. 44)',
        title: 'Ej. 44 — Diagonal Cromática: Variación de Acento en 3.ª Semicorchea',
        bpm: 80, mins: 3, triplet: false,
        note: 'Misma digitación diagonal desplazando el acento (>) dentro del grupo de cuatro notas.',
        raw: pmAlt([[3,9],[3,7],[2,9],[2,7],[3,7],[3,6],[2,7],[2,6],[3,6],[3,3],[2,6],[2,4],[3,3],[3,2],[2,4],[2,3]], 0.25)
      },
      {
        id: 'wu_pm_45', cat: 'shred', source: 'Pablo Mendoza · Parte III: Acentuación (Pág. 13 · Ej. 45)',
        title: 'Ej. 45 — Diagonal Cromática: Variación de Acento en 2.ª Semicorchea',
        bpm: 80, mins: 3, triplet: false,
        note: 'Acentúa (>) la 2.ª semicorchea (púa arriba V) manteniendo relajada la mano izquierda.',
        raw: pmAlt([[4,9],[4,7],[3,9],[3,7],[4,7],[4,6],[3,7],[3,6],[4,6],[4,3],[3,6],[3,4],[4,3],[4,2],[3,4],[3,3]], 0.25)
      },
      {
        id: 'wu_pm_46', cat: 'shred', source: 'Pablo Mendoza · Parte III: Acentuación (Pág. 13 · Ej. 46)',
        title: 'Ej. 46 — Diagonal Cromática: Variación de Acento en 4.ª Semicorchea',
        bpm: 80, mins: 3, triplet: false,
        note: 'Acentúa (>) la 4.ª semicorchea de cada pulso para igualar fuerza entre púa abajo y arriba.',
        raw: pmAlt([[4,9],[4,7],[3,9],[3,7],[4,7],[4,6],[3,7],[3,6],[4,6],[4,3],[3,6],[3,4],[4,3],[4,2],[3,4],[3,3]], 0.25)
      },
      {
        id: 'wu_pm_47', cat: 'shred', source: 'Pablo Mendoza · Parte III: Acentuación (Pág. 13 · Ej. 47)',
        title: 'Ej. 47 — Diagonal Cromática en Corcheas con Acento por Tiempo',
        bpm: 90, mins: 3, triplet: false,
        note: 'Misma línea cromática en corcheas acentuando los tiempos fuertes.',
        raw: pmAlt([[4,9],[4,7],[3,9],[3,7],[4,7],[4,6],[3,7],[3,6],[4,6],[4,3],[3,6],[3,4],[4,3],[4,2],[3,4],[3,3]], 0.5)
      },
      {
        id: 'wu_pm_48', cat: 'shred', source: 'Pablo Mendoza · Parte III: Intensidad (Pág. 13 · Ej. 48)',
        title: 'Ej. 48 — Incremento y Decremento Gradual de Velocidad (3.ª Cuerda)',
        bpm: 85, mins: 4, triplet: false,
        note: 'Aumenta gradualmente de semicorcheas a fusas y vuelve a bajar manteniendo limpieza.',
        raw: [
          ...pmAlt([[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7]], 0.25),
          ...pmAlt([[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7],[3,9],[3,10],[3,9],[3,7]], 0.125),
          ...pmAlt([[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9]], 0.25),
          ...pmAlt([[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9],[3,10],[3,12],[3,10],[3,9]], 0.125)
        ]
      },
      {
        id: 'wu_pm_49', cat: 'shred', source: 'Pablo Mendoza · Parte III: Intensidad (Pág. 13 · Ej. 49)',
        title: 'Ej. 49 — Seisillos de Intensidad en 3.ª Cuerda (17–14–16 y 5–2–4)',
        bpm: 85, mins: 4, triplet: true,
        note: 'Repite cada celda de seisillos subiendo y bajando gradualmente la velocidad.',
        raw: pmAlt([
          [3,17],[3,14],[3,16],[3,17],[3,16],[3,14],[3,17],[3,14],[3,16],[3,17],[3,16],[3,14],
          [3,5],[3,2],[3,4],[3,5],[3,4],[3,2],[3,5],[3,2],[3,4],[3,5],[3,4],[3,2]
        ], 1/6)
      },
      {
        id: 'wu_pm_50', cat: 'shred', source: 'Pablo Mendoza · Parte III: Intensidad (Pág. 14 · Ej. 50)',
        title: 'Ej. 50 — Escalada Cromática Continua en 3.ª Cuerda (Tr. 9 → 19)',
        bpm: 90, mins: 4, triplet: false,
        note: 'Sube por módulos de 4 notas (9-10-11-12 → 16-17-18-19) aumentando y bajando intensidad.',
        raw: pmAlt([
          [3,9],[3,10],[3,11],[3,12],[3,10],[3,11],[3,12],[3,13],[3,11],[3,12],[3,13],[3,14],[3,12],[3,13],[3,14],[3,15],
          [3,13],[3,14],[3,15],[3,16],[3,14],[3,15],[3,16],[3,17],[3,15],[3,16],[3,17],[3,18],[3,16],[3,17],[3,18],[3,19]
        ], 0.25)
      },

      // ==================== 15. PABLO MENDOZA: PARTE IV — TAPPING (PÁGS. 14–16 · EJ. 51–57) ====================
      {
        id: 'wu_pm_51', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping (Págs. 14–15 · Ej. 51)',
        title: 'Ej. 51 — Tapping Clásico en Todas las Cuerdas (6.ª → 1.ª → 6.ª)',
        bpm: 90, mins: 4, triplet: true,
        note: 'Patrón T(19)-P(12)-H(15) y T(20)-P(12)-H(15) subiendo por las 6 cuerdas y descendiendo.',
        raw: [
          ...[0,1,2,3,4,5,4,3,2,1,0].flatMap(s => [
            [s,19,'T','',{durBeats:1/3}],[s,12,'P','',{durBeats:1/3}],[s,15,'H','',{durBeats:1/3}],
            [s,20,'T','',{durBeats:1/3}],[s,12,'P','',{durBeats:1/3}],[s,15,'H','',{durBeats:1/3}]
          ]),
          [0,20,'T','',{durBeats:1}]
        ]
      },
      {
        id: 'wu_pm_52', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping (Pág. 15 · Ej. 52)',
        title: 'Ej. 52 — Tapping con Cambio de Mano Izquierda (3.ª, 4.ª y 2.ª Cuerda)',
        bpm: 90, mins: 4, triplet: true,
        note: 'Alterna 19(T)-12-15 con 19(T)-10-14 bajando de 3.ª a 4.ª, subiendo a 2.ª y volviendo a 3.ª.',
        raw: [3,2,4,3].flatMap(s => [
          [s,19,'T','',{durBeats:1/3}],[s,12,'P','',{durBeats:1/3}],[s,15,'H','',{durBeats:1/3}],
          [s,19,'T','',{durBeats:1/3}],[s,10,'P','',{durBeats:1/3}],[s,14,'H','',{durBeats:1/3}],
          [s,19,'T','',{durBeats:1/3}],[s,12,'P','',{durBeats:1/3}],[s,15,'H','',{durBeats:1/3}],
          [s,19,'T','',{durBeats:1/3}],[s,10,'P','',{durBeats:1/3}],[s,14,'H','',{durBeats:1/3}]
        ])
      },
      {
        id: 'wu_pm_53', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping (Pág. 15 · Ej. 53)',
        title: 'Ej. 53 — Slide Tapping en 3.ª Cuerda (17/18)',
        bpm: 84, mins: 3, triplet: true,
        note: 'Tapping 17 → 12 → 15 → 17 → slide a 18 (5:3) → 17 → 15 → 12.',
        raw: [0,1].flatMap(() => [
          [3,17,'T','',{durBeats:1/3}],[3,12,'P','',{durBeats:1/3}],[3,15,'H','',{durBeats:1/3}],
          [3,17,'T','',{durBeats:0.2,tupletLabel:'5:3',slide:'legato'}],[3,18,'T','',{durBeats:0.2}],[3,17,'P','',{durBeats:0.2}],[3,15,'P','',{durBeats:0.2}],[3,12,'P','',{durBeats:0.2}]
        ])
      },
      {
        id: 'wu_pm_54', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping (Págs. 15–16 · Ej. 54)',
        title: 'Ej. 54 — Arpegios Descendentes con Tapping en Traste 12 (Seisillos)',
        bpm: 84, mins: 4, triplet: true,
        note: 'Pivote fijo con tap en 12 sobre 2.ª y 3.ª cuerda bajando por trastes 7-9 → 4-7 → 2-4.',
        raw: [0,1].flatMap(() => [
          [4,12,'T','',{durBeats:1/6,tupletLabel:'6'}],[4,7,'P','',{durBeats:1/6}],[4,9,'H','',{durBeats:1/6}],[3,12,'T','',{durBeats:1/6}],[3,7,'P','',{durBeats:1/6}],[3,9,'H','',{durBeats:1/6}],
          [4,12,'T','',{durBeats:1/6,tupletLabel:'6'}],[4,4,'P','',{durBeats:1/6}],[4,7,'H','',{durBeats:1/6}],[3,12,'T','',{durBeats:1/6}],[3,4,'P','',{durBeats:1/6}],[3,7,'H','',{durBeats:1/6}],
          [4,12,'T','',{durBeats:1/6,tupletLabel:'6'}],[4,2,'P','',{durBeats:1/6}],[4,4,'H','',{durBeats:1/6}],[3,12,'T','',{durBeats:1/6}],[3,2,'P','',{durBeats:1/6}],[3,4,'H','',{durBeats:1/6}],
          [3,12,'T','',{durBeats:0.25}],[3,4,'P','',{durBeats:0.25}],[3,5,'H','',{durBeats:0.25}],[3,9,'H','',{durBeats:0.25}],
          [4,12,'T','',{durBeats:0.25}],[4,4,'P','',{durBeats:0.25}],[4,6,'H','',{durBeats:0.25}],[4,7,'H','',{durBeats:0.25}]
        ])
      },
      {
        id: 'wu_pm_55', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping (Pág. 16 · Ej. 55)',
        title: 'Ej. 55 — Septillo de Tapping Simétrico (17-11-14-17-19-17-14)',
        bpm: 84, mins: 3, triplet: false,
        note: 'Grupo de 7 notas en 3.ª cuerda combinando dos dedos de mano derecha (17 y 19).',
        raw: [0,1].flatMap(() => [
          [3,17,'T','',{durBeats:1/7,tupletLabel:'7'}],[3,11,'P','',{durBeats:1/7}],[3,14,'H','',{durBeats:1/7}],[3,17,'T','',{durBeats:1/7}],[3,19,'T','',{durBeats:1/7}],[3,17,'P','',{durBeats:1/7}],[3,14,'P','',{durBeats:1/7}]
        ])
      },
      {
        id: 'wu_pm_56', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping Avanzado (Pág. 16 · Ej. 56)',
        title: 'Ej. 56 — Tapping Avanzado Multi-Dedo (Medio y Anular · Tr. 9 → 14)',
        bpm: 84, mins: 4, triplet: true,
        note: 'En mano derecha: dedo medio (□) en 3.ª cuerda y anular (△) en 4.ª cuerda, subiendo cromáticamente.',
        raw: [0,1,2,3,4,5].flatMap(sh => [
          [3,9+sh,'T','',{durBeats:1/3,tech:'m'}],[3,5+sh,'P','',{durBeats:1/3}],[3,7+sh,'H','',{durBeats:1/3}],
          [2,9+sh,'T','',{durBeats:1/3,tech:'a'}],[2,5+sh,'P','',{durBeats:1/3}],[2,7+sh,'H','',{durBeats:1/3}]
        ])
      },
      {
        id: 'wu_pm_57', cat: 'legato', source: 'Pablo Mendoza · Parte IV: Tapping Avanzado (Pág. 16 · Ej. 57)',
        title: 'Ej. 57 — Tapping de 4 Dedos de Mano Derecha (i-m-a-c · Tr. 11-12-14-16)',
        bpm: 80, mins: 4, triplet: true,
        note: 'Mano derecha golpea con índice (11), medio (12), anular (14) y meñique (16) sobre 2-4 en mano izquierda.',
        raw: [11,12,14,16,14,12,11,12].flatMap((tf, idx) => [
          [3,tf,'T','',{durBeats:1/6,tech:['i','m','a','c','a','m','i','m'][idx]}],[3,2,'P','',{durBeats:1/6}],[3,4,'H','',{durBeats:1/6}]
        ])
      },

      // ==================== 16. PABLO MENDOZA: PARTE V — LEGATOS (PÁGS. 17–18 · EJ. 58–62) ====================
      {
        id: 'wu_pm_58', cat: 'legato', source: 'Pablo Mendoza · Parte V: Legatos (Pág. 17 · Ej. 58)',
        title: 'Ej. 58 — Resistencia Completa en Legato (6.ª a 1.ª Cuerda · Tr. 3-5-7)',
        bpm: 85, mins: 4, triplet: false,
        note: 'Solo púa Π al iniciar cada cuerda. En 1.ª cuerda mantén el trino continuo de fusas/semicorcheas.',
        raw: [
          ...[0,1,2,3,4].flatMap(s => [[s,3,'','Π'],[s,5,'H'],[s,7,'H'],[s,5,'P'],[s,3,'P'],[s,5,'H'],[s,7,'H']]),
          [5,3,'','Π'],[5,5,'H'],[5,7,'H'],[5,5,'P'],[5,3,'P'],[5,5,'H'],[5,7,'H'],[5,3,'P'],[5,5,'H'],
          [5,7,'H'],[5,5,'P'],[5,3,'P'],[5,5,'H'],[5,7,'H'],[5,3,'P'],[5,5,'H'],[5,7,'H'],[5,5,'P'],[5,3,'P'],[5,5,'H'],[5,7,'H'],[5,5,'P'],[5,3,'P'],[5,5,'H'],[5,7,'H'],[5,5,'P']
        ]
      },
      {
        id: 'wu_pm_59', cat: 'legato', source: 'Pablo Mendoza · Parte V: Legatos (Pág. 17 · Ej. 59)',
        title: 'Ej. 59 — Seisillos Descendentes en Legato (1.ª a 6.ª Cuerda · Tr. 9-5-7)',
        bpm: 85, mins: 4, triplet: true,
        note: 'Púa Π al comienzo y descenso continuo hasta el traste 1 en 6.ª cuerda.',
        raw: [
          [5,9,'','Π',{durBeats:1/6}],[5,5,'P','',{durBeats:1/6}],[5,7,'H','',{durBeats:1/6}],[5,9,'H','',{durBeats:1/6}],[5,7,'P','',{durBeats:1/6}],[5,5,'P','',{durBeats:1/6}],
          ...[4,3,2,1].flatMap(s => [[s,9,'P','',{durBeats:1/6}],[s,5,'P','',{durBeats:1/6}],[s,7,'H','',{durBeats:1/6}],[s,9,'H','',{durBeats:1/6}],[s,7,'P','',{durBeats:1/6}],[s,5,'P','',{durBeats:1/6}]]),
          [0,9,'P','',{durBeats:1/6}],[0,5,'P','',{durBeats:1/6}],[0,7,'H','',{durBeats:1/6}],[0,9,'H','',{durBeats:1/6}],[0,7,'P','',{durBeats:1/6}],[0,5,'P','',{durBeats:1/6}],
          [0,7,'H','',{durBeats:1/6}],[0,3,'P','',{durBeats:1/6}],[0,5,'H','',{durBeats:1/6}],[0,7,'H','',{durBeats:1/6}],[0,5,'P','',{durBeats:1/6}],[0,3,'P','',{durBeats:1/6}],
          [0,5,'H','',{durBeats:1/6}],[0,1,'P','',{durBeats:1/6}],[0,3,'H','',{durBeats:1/6}],[0,5,'H','',{durBeats:1/6}],[0,3,'P','',{durBeats:1/6}],[0,1,'P','',{durBeats:1/6}]
        ]
      },
      {
        id: 'wu_pm_60', cat: 'legato', source: 'Pablo Mendoza · Parte V: Legatos (Págs. 17–18 · Ej. 60)',
        title: 'Ej. 60 — Septillos 7:4 en Legato (12-10-8-7-8-10-12 en 6 Cuerdas)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Alterna púa Π y V al cambiar de cuerda; el resto ligado. Resuelve en 6.ª traste 5.',
        raw: [
          ...[5,4,3,2,1,0].flatMap((s, idx) => {
            const pk = idx % 2 === 0 ? 'Π' : 'V';
            return [
              [s,12,'',pk,{durBeats:1/7,tupletLabel:'7:4'}],[s,10,'P','',{durBeats:1/7}],[s,8,'P','',{durBeats:1/7}],
              [s,7,'P','',{durBeats:1/7}],[s,8,'H','',{durBeats:1/7}],[s,10,'H','',{durBeats:1/7}],[s,12,'H','',{durBeats:1/7}]
            ];
          }),
          [0,5,'','Π',{durBeats:2}]
        ]
      },
      {
        id: 'wu_pm_61', cat: 'legato', source: 'Pablo Mendoza · Parte V: Legatos (Pág. 18 · Ej. 61)',
        title: 'Ej. 61 — Decillo 10:8 con Triple Tapping y Slide en 3.ª Cuerda',
        bpm: 76, mins: 3, triplet: false,
        note: 'Combina legato ascendente (5-8-10), tres taps cromáticos (11-12-11) y descenso ligado con slide 5→4.',
        raw: [
          [3,5,'','Π',{durBeats:0.2,tupletLabel:'10:8'}],[3,8,'H','',{durBeats:0.2}],[3,10,'H','',{durBeats:0.2}],
          [3,11,'T','',{durBeats:0.2}],[3,12,'T','',{durBeats:0.2}],[3,11,'T','',{durBeats:0.2}],
          [3,10,'P','',{durBeats:0.2}],[3,8,'P','',{durBeats:0.2}],[3,5,'P','',{durBeats:0.2,slide:'legato'}],[3,4,'','',{durBeats:0.2}]
        ]
      },
      {
        id: 'wu_pm_62', cat: 'legato', source: 'Pablo Mendoza · Parte V: Legatos (Pág. 18 · Ej. 62)',
        title: 'Ej. 62 — Seisillos Tapping + Legato en 3.ª Cuerda (17/19/21 → 14-9-8-9-14)',
        bpm: 84, mins: 4, triplet: true,
        note: 'Tap en 17 → 19 → 21 → 19 regresando siempre al patrón ligado 14-9-8-9-14.',
        raw: [17,19,21,19].flatMap(tf => [
          [3,tf,'T','',{durBeats:1/6,tupletLabel:'6'}],[3,14,'P','',{durBeats:1/6}],[3,9,'P','',{durBeats:1/6}],
          [3,8,'P','',{durBeats:1/6}],[3,9,'H','',{durBeats:1/6}],[3,14,'H','',{durBeats:1/6}]
        ])
      },

      // ==================== 17. PABLO MENDOZA: PARTE VI — INTERVALOS Y SECUENCIAS (PÁGS. 18–27 · EJ. 63–84) ====================
      {
        id: 'wu_pm_63', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Intervalos (Págs. 18–19 · Ej. 63)',
        title: 'Ej. 63 — Escala A Dorian en Intervalos de 3.as (Am7 · Ascenso y Descenso)',
        bpm: 85, mins: 4, triplet: false,
        note: 'Recorre toda la posición en 3.as diatónicas ascendentes y descendentes con púa alterna.',
        raw: pmAlt([
          [0,5],[1,3],[0,7],[1,5],[1,3],[1,7],[1,5],[2,4],[1,7],[2,5],[2,4],[2,7],[2,5],[3,4],[2,7],[3,5],
          [3,4],[3,7],[3,5],[4,5],[3,7],[4,7],[4,5],[4,8],[4,7],[5,5],[4,8],[5,7],[5,5],[5,8],[5,7],[5,10],
          [5,8],[5,5],[5,7],[4,8],[5,5],[4,7],[4,8],[4,5],[4,7],[3,7],[4,5],[3,5],[3,7],[3,4],[3,5],[2,7],
          [3,4],[2,5],[2,7],[2,4],[2,5],[1,7],[2,4],[1,5],[1,7],[1,3],[1,5],[0,7],[1,3],[0,5],[0,7],[0,3]
        ], 0.25)
      },
      {
        id: 'wu_pm_64', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Intervalos (Pág. 19 · Ej. 64)',
        title: 'Ej. 64 — Escala A Dorian en Intervalos de 4.as (Am7 · Ascenso y Descenso)',
        bpm: 85, mins: 4, triplet: false,
        note: 'Saltos de 4.ª diatónica cruzando cuerdas contiguas.',
        raw: pmAlt([
          [0,5],[1,5],[0,7],[1,7],[1,3],[2,4],[1,5],[2,5],[1,7],[2,7],[2,4],[3,4],[2,5],[3,5],[2,7],[3,7],
          [3,4],[4,5],[3,5],[4,7],[3,7],[4,8],[4,5],[5,5],[4,7],[5,7],[4,8],[5,8],[5,5],[5,10],[5,7],[5,12],
          [5,10],[5,5],[5,8],[4,8],[5,7],[4,7],[5,5],[4,5],[4,8],[3,7],[4,7],[3,5],[4,5],[3,4],[3,7],[2,7],
          [3,5],[2,5],[3,4],[2,4],[2,7],[1,7],[2,5],[1,5],[2,4],[1,3],[1,7],[0,7],[1,5],[0,5],[1,3],[0,3]
        ], 0.25)
      },
      {
        id: 'wu_pm_65', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Intervalos (Pág. 19 · Ej. 65)',
        title: 'Ej. 65 — Arpegio de Cm7 en Intervalos de 5.as',
        bpm: 80, mins: 3, triplet: false,
        note: 'Saltos amplios de 5.ª sobre las notas de Cm7 (C – Eb – G – Bb).',
        raw: pmAlt([
          [0,8],[1,10],[0,11],[2,8],[1,10],[2,10],[1,13],[3,8],[2,10],[3,12],[2,13],[4,11],[3,12],[4,13],[3,15],[5,11],
          [5,15],[4,13],[5,11],[3,15],[4,13],[3,12],[4,11],[2,13],[3,12],[2,10],[3,8],[1,13],[2,10],[1,10],[2,8],[0,11]
        ], 0.25)
      },
      {
        id: 'wu_pm_66', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Intervalos (Págs. 19–20 · Ej. 66)',
        title: 'Ej. 66 — Escala C Mixolydian en Intervalos de 6.as (C7)',
        bpm: 80, mins: 4, triplet: false,
        note: 'Intervalos de 6.ª saltando una cuerda intermedia en ascenso y descenso.',
        raw: pmAlt([
          [0,8],[2,7],[0,10],[2,8],[1,7],[2,10],[1,8],[3,7],[1,10],[3,9],[2,7],[3,10],[2,8],[4,8],[2,10],[4,10],
          [3,7],[4,11],[3,9],[5,8],[3,10],[5,10],[4,8],[5,12],[4,10],[5,13],[5,12],[4,8],[5,10],[3,10],[5,8],[3,9],
          [4,11],[3,7],[4,10],[2,10],[4,8],[2,8],[3,10],[2,7],[3,9],[1,10],[3,7],[1,8],[2,10],[1,7],[2,8],[0,10],
          [2,7],[1,10],[0,8],[0,6],[1,8],[1,10],[2,7],[1,8],[2,7],[1,10],[2,7],[1,8],[1,10],[0,8],[0,5]
        ], 0.25)
      },
      {
        id: 'wu_pm_67', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 20 · Ej. 67)',
        title: 'Ej. 67 — 1.ª Secuencia Ascendente en C Mayor (Grupos de 4)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Secuencia ascendente 1-2-3-1 en Posición 1 de Do Mayor (E6:8 → e:8).',
        raw: genScaleSeq4([[0,8],[1,5],[1,7],[1,8],[2,5],[2,7],[2,9],[3,5],[3,7],[4,5],[4,6],[4,8],[5,5],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_68', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 20 · Ej. 68)',
        title: 'Ej. 68 — 2.ª Secuencia Ascendente en C Mayor (Posición Media)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Secuencia ascendente 1-2-3-1 en trastes 7–10 de Do Mayor.',
        raw: genScaleSeq4([[0,8],[0,10],[1,7],[1,8],[1,10],[2,7],[2,9],[2,10],[3,7],[3,9],[4,8],[4,10],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_69', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 21 · Ej. 69)',
        title: 'Ej. 69 — 1.ª Secuencia Ascendente en C Menor Melódica',
        bpm: 90, mins: 3, triplet: false,
        note: 'Posición 1 de Do Menor Melódica (C-D-Eb-F-G-A-B) en secuencia de 4 notas.',
        raw: genScaleSeq4([[0,8],[1,5],[1,6],[1,8],[2,5],[2,7],[2,9],[3,5],[3,7],[3,8],[4,6],[4,8],[5,5],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_70', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 21 · Ej. 70)',
        title: 'Ej. 70 — 2.ª Secuencia Ascendente en C Menor Melódica',
        bpm: 90, mins: 3, triplet: false,
        note: 'Posición media (trastes 6–10) de Do Menor Melódica.',
        raw: genScaleSeq4([[0,8],[0,10],[1,6],[1,8],[1,10],[2,7],[2,9],[2,10],[3,7],[3,8],[3,10],[4,8],[4,10],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_71', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Págs. 21–22 · Ej. 71)',
        title: 'Ej. 71 — 1.ª Secuencia Ascendente en C Menor Armónica',
        bpm: 90, mins: 3, triplet: false,
        note: 'Posición 1 de Do Menor Armónica (C-D-Eb-F-G-Ab-B) destacando el salto de 2.ª aumentada Ab–B.',
        raw: genScaleSeq4([[0,8],[1,5],[1,6],[1,8],[2,5],[2,6],[2,9],[3,5],[3,7],[3,8],[4,6],[4,8],[5,4],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_72', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 22 · Ej. 72)',
        title: 'Ej. 72 — 2.ª Secuencia Ascendente en C Menor Armónica',
        bpm: 90, mins: 3, triplet: false,
        note: 'Posición media (trastes 6–10) de Do Menor Armónica.',
        raw: genScaleSeq4([[0,8],[0,10],[1,6],[1,8],[1,10],[2,6],[2,9],[2,10],[3,7],[3,8],[3,10],[4,8],[4,9],[5,7],[5,8],[5,10]], true, 2)
      },
      {
        id: 'wu_pm_73', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 22 · Ej. 73)',
        title: 'Ej. 73 — 1.ª Secuencia Descendente en C Mayor (Desde e:13)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso en secuencia de 4 notas desde F6 (traste 13) hasta C3 (6.ª traste 8).',
        raw: genScaleSeq4([[5,13],[5,12],[5,10],[4,13],[4,12],[4,10],[3,12],[3,10],[3,9],[2,12],[2,10],[2,9],[1,12],[1,10],[1,8],[0,12],[0,10],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_74', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 23 · Ej. 74)',
        title: 'Ej. 74 — 2.ª Secuencia Descendente en C Mayor (Desde e:8)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso en secuencia de 4 notas desde C6 (1.ª traste 8) hasta C3.',
        raw: genScaleSeq4([[5,8],[5,7],[5,5],[4,8],[4,6],[4,5],[3,7],[3,5],[3,4],[2,7],[2,5],[1,8],[1,7],[1,5],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_75', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 23 · Ej. 75)',
        title: 'Ej. 75 — 1.ª Secuencia Descendente en C Menor Melódica (Desde e:13)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso de Do Menor Melódica desde traste 13.',
        raw: genScaleSeq4([[5,13],[5,11],[5,10],[4,13],[4,12],[4,10],[3,12],[3,10],[3,8],[2,12],[2,10],[2,9],[1,12],[1,10],[1,8],[0,11],[0,10],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_76', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 23 · Ej. 76)',
        title: 'Ej. 76 — 2.ª Secuencia Descendente en C Menor Melódica (Desde e:8)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso de Do Menor Melódica en posición media-baja.',
        raw: genScaleSeq4([[5,8],[5,7],[5,5],[4,8],[4,6],[4,4],[3,7],[3,5],[3,4],[2,7],[2,5],[1,8],[1,6],[1,5],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_77', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 24 · Ej. 77)',
        title: 'Ej. 77 — 1.ª Secuencia Descendente en C Menor Armónica (Desde e:13)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso de Do Menor Armónica desde traste 13 hasta 6.ª traste 8.',
        raw: genScaleSeq4([[5,13],[5,11],[5,10],[4,13],[4,12],[4,9],[3,12],[3,10],[3,8],[2,12],[2,10],[2,9],[1,11],[1,10],[1,8],[0,11],[0,10],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_78', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 24 · Ej. 78)',
        title: 'Ej. 78 — 2.ª Secuencia Descendente en C Menor Armónica (Desde e:8)',
        bpm: 90, mins: 3, triplet: false,
        note: 'Descenso de Do Menor Armónica desde 1.ª traste 8.',
        raw: genScaleSeq4([[5,8],[5,7],[5,4],[4,8],[4,6],[4,4],[3,7],[3,5],[3,4],[2,6],[2,5],[1,8],[1,6],[1,5],[0,8]], false, 1)
      },
      {
        id: 'wu_pm_79', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Tresillos (Págs. 24–25 · Ej. 79)',
        title: 'Ej. 79 — Variaciones en Tresillos Ascenso y Descenso con G Ionian',
        bpm: 95, mins: 4, triplet: true,
        note: 'Inicia con púa V Π en G Ionian (trastes 2–5): secuencia diatónica de 3 notas ascendente y descendente.',
        raw: (() => {
          const gPos = [[0,3],[0,5],[1,2],[1,3],[1,5],[2,2],[2,4],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],[5,2],[5,3],[5,5]];
          return [...genTripletScaleSeq(gPos, false), ...genTripletScaleSeq([...gPos].reverse(), false)];
        })()
      },
      {
        id: 'wu_pm_80', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Tresillos (Pág. 25 · Ej. 80)',
        title: 'Ej. 80 — Variaciones en Tresillos G Ionian (Giro Inicial 5-3-5)',
        bpm: 95, mins: 4, triplet: true,
        note: 'Mismo recorrido de G Ionian iniciando con el primer tresillo invertido (5-3-5) y cierre en E6:3.',
        raw: (() => {
          const gPos = [[0,3],[0,5],[1,2],[1,3],[1,5],[2,2],[2,4],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],[5,2],[5,3],[5,5]];
          const asc = genTripletScaleSeq(gPos, false);
          asc[0] = [0,5,'','V',{durBeats:1/3}]; asc[1] = [0,3,'','Π',{durBeats:1/3}]; asc[2] = [0,5,'','V',{durBeats:1/3}];
          return [...asc, ...genTripletScaleSeq([...gPos].reverse(), false, [0,3])];
        })()
      },
      {
        id: 'wu_pm_81', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Tresillos (Pág. 26 · Ej. 81)',
        title: 'Ej. 81 — Variaciones en Tresillos G Ionian (Celdas Invertidas 3-2-1)',
        bpm: 95, mins: 4, triplet: true,
        note: 'Cada tresillo ascendente invierte su dirección interna (B-A-G | C-B-A | D-C-B...) y regresa invirtiendo en ascenso.',
        raw: (() => {
          const gPos = [[0,3],[0,5],[1,2],[1,3],[1,5],[2,2],[2,4],[2,5],[3,2],[3,4],[3,5],[4,3],[4,5],[5,2],[5,3],[5,5]];
          return [...genTripletScaleSeq(gPos, true), ...genTripletScaleSeq([...gPos].reverse(), true, [0,3])];
        })()
      },
      {
        id: 'wu_pm_82', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Scale Sequence (Pág. 26 · Ej. 82)',
        title: 'Ej. 82 — C Ionian en Semicorcheas (Arpegios y Enlaces en 7.ª Pos.)',
        bpm: 90, mins: 4, triplet: false,
        note: 'Patrón quebrado sobre C Ionian recorriendo desde E6:8 hasta e:8 y regresando.',
        raw: pmAlt([
          [0,8],[1,10],[2,9],[0,10],[1,7],[1,10],[2,9],[1,8],[1,7],[1,10],[2,7],[2,10],[1,10],[2,7],[2,10],[3,9],
          [2,7],[2,10],[3,9],[4,8],[2,9],[2,10],[3,9],[4,10],[2,10],[3,9],[4,8],[5,7],[4,8],[4,10],[5,8],[5,7],
          [4,10],[4,8],[3,10],[4,8],[4,10],[3,9],[2,10],[3,7],[3,9],[3,7],[2,10],[2,7],[1,10],[2,7],[2,10],[2,9],
          [2,10],[2,7],[1,8],[1,10],[1,7],[1,10],[0,10],[1,8],[1,7],[1,10],[0,8,'','',{durBeats:2}]
        ], 0.25)
      },
      {
        id: 'wu_pm_83', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Tresillos (Pág. 27 · Ej. 83)',
        title: 'Ej. 83 — C Ionian en Tresillos (1-3-7 Ascendente / 7-3-1 Descendente)',
        bpm: 90, mins: 4, triplet: true,
        note: 'Delinea tríadas sin 5.ª (1-3-7) por toda la escala de Do Mayor en tresillos.',
        raw: pmAlt([
          [0,8],[1,7],[2,9],[0,10],[1,8],[2,10],[1,7],[1,10],[3,7],[1,8],[2,7],[3,9],
          [1,10],[2,9],[3,10],[2,7],[2,10],[4,8],[2,9],[3,7],[4,10],[2,10],[3,9],[5,7],
          [3,7],[3,10],[5,8],[3,9],[4,8],[5,10],[5,8],[4,8],[3,10],[5,7],[3,9],[2,10],
          [4,10],[3,7],[2,9],[4,8],[2,10],[2,7],[3,10],[2,9],[1,10],[3,9],[2,7],[1,8],
          [3,7],[1,10],[1,7],[2,10],[1,8],[0,10],[2,9],[1,7],[0,8],[0,8,'','',{durBeats:1}]
        ], 1/3)
      },
      {
        id: 'wu_pm_84', cat: 'crosspicking', source: 'Pablo Mendoza · Parte VI: Tresillos (Pág. 27 · Ej. 84)',
        title: 'Ej. 84 — C Ionian en Tresillos Invertidos (7-3-1 Ascendente)',
        bpm: 90, mins: 4, triplet: true,
        note: 'Invierte cada celda de 1-3-7 a 7-3-1 en todo el recorrido ascendente y descendente.',
        raw: pmAlt([
          [2,9],[1,7],[0,8],[2,10],[1,8],[0,10],[3,7],[1,10],[1,7],[3,9],[2,7],[1,8],
          [3,10],[2,9],[1,10],[4,8],[2,10],[2,7],[4,10],[3,7],[2,9],[5,7],[3,9],[2,10],
          [5,8],[3,10],[3,7],[5,10],[4,8],[3,9],[5,8],[3,10],[3,7],[5,7],[3,9],[2,10],
          [4,10],[3,7],[2,9],[4,8],[2,10],[2,7],[3,10],[2,9],[1,10],[3,9],[2,7],[1,8],
          [3,7],[1,10],[1,7],[2,10],[1,8],[0,10],[2,9],[1,7],[0,8],[0,8,'','',{durBeats:1}]
        ], 1/3)
      }
    ];

    const WARMUP_ROUTINES = [
      { id: 'daily_express', name: '⚡ Diaria Express (13 min)',       desc: '1 ejercicio por área: saltos de cuerda, legato, shred y sweep.', ids: ['wu_cp_1', 'wu_uleg_1', 'wu_shred_1', 'wu_sweep_1'] },
      {
        id: 'daily_full',
        name: '🔥 Diaria Completa (28 min)',
        desc: 'Calentamiento integral cubriendo cross-picking, legato de mástil, Zotzin, shred, sweep diatónico y cuatríadas.',
        ids: [
          'wu_cp_1', 'wu_cp_3', 'wu_cp_4', 'wu_cp_5',
          'wu_uleg_1', 'wu_uleg_slides', 'wu_zot_2p_top', 'wu_zot_4', 'wu_zot_5',
          'wu_shred_1', 'wu_shred_3', 'wu_shred_4',
          'wu_sweep_1', 'wu_sweep_3', 'wu_sf_3'
        ]
      },
      { id: 'focus_pick',         name: '🎯 Cross-Picking & Púa (#1–#7)',      desc: 'Cuaderno completo Warm-Up & Cross-Picking (ejercicios #1 al #7).', ids: ['wu_cp_1', 'wu_cp_2', 'wu_cp_3', 'wu_cp_4', 'wu_cp_5', 'wu_cp_6'] },
      { id: 'focus_uleg',         name: '🖐️ Ultimate Legato (Pos. 1–7)',       desc: 'Las 7 posiciones completas (77 compases) de Ultimate Legato Exercise.', ids: ['wu_uleg_1', 'wu_uleg_2', 'wu_uleg_3', 'wu_uleg_4', 'wu_uleg_5', 'wu_uleg_6', 'wu_uleg_7', 'wu_uleg_slides'] },
      { id: 'focus_zotzin',       name: '💪 Zotzin Technical Legato (4 p.)',   desc: 'Todos los ejercicios de resistencia, apertura e independencia de Zotzin (págs. 1–4).', ids: ['wu_zot_1', 'wu_zot_2', 'wu_zot_3', 'wu_zot_2p_top', 'wu_zot_4', 'wu_zot_5'] },
      { id: 'focus_shred',        name: '🚀 Shred Guitar (Ex. 1–6)',           desc: 'Los 6 estudios completos de Shred Guitar Exercises 1.', ids: ['wu_shred_1', 'wu_shred_2', 'wu_shred_3', 'wu_shred_4', 'wu_shred_5', 'wu_shred_6'] },
      { id: 'focus_sweep',        name: '🌊 Sweep Diatónico Re Mayor (16c)',   desc: 'Los 16 compases completos (ascenso, Tap 22 y descenso) en Re Mayor.', ids: ['wu_sweep_1', 'wu_sweep_2', 'wu_sweep_3', 'wu_sweep_4'] },
      { id: 'focus_sweepfliping', name: '✨ Sweep Tríadas y Cuatríadas (Ej.1–6)', desc: 'Cuaderno Técnicas de Articulación 7 (D Mayor 12/8, Cuatríadas C Mayor Forma A y Forma E en G).', ids: ['wu_sf_1', 'wu_sf_2', 'wu_sf_3', 'wu_sf_4'] },
      { id: 'focus_beginner', name: '🌱 Nivel Inicial (Guitar Lions + MiGuitarra)', desc: '3 preliminares de Guitar Lions (012, 0123, 0230) + 4 ejercicios de digitación de MiGuitarraEléctrica.', ids: ['wu_gl_1', 'wu_gl_2', 'wu_gl_3', 'wu_mge_1', 'wu_mge_2', 'wu_mge_3', 'wu_mge_4'] },
      { id: 'focus_candelaria', name: '📐 Intervalos y Secuencias (Candelaria)', desc: '6 estudios en Patrón #4 de C Mayor (3.as, 4.as, 5.as, 6.as y secuencias de 3 y 4 notas) + Círculo de Quintas.', ids: ['wu_cand_1', 'wu_cand_2', 'wu_cand_3', 'wu_cand_4', 'wu_cand_5', 'wu_cand_6'] },
      { id: 'focus_ripa', name: '🎼 Mano Derecha p-i-m-a y Carlevaro (Ripa)', desc: 'Arpegios básicos al aire, coordinación izquierda-derecha y Síntesis Carlevaro (P/a, P/m, P/i Series 1–3).', ids: ['wu_ripa_1', 'wu_ripa_2', 'wu_ripa_3', 'wu_ripa_4'] },
      { id: 'focus_flamenco', name: '💃 Rasgueo Flamenco (7 Palos)', desc: 'Alegrías, Tientos, Malagueñas, Tangos, Soleá, Seguiriyas y Bulerías con flechas, dedos y golpes sincronizados.', ids: ['wu_flam_1', 'wu_flam_2', 'wu_flam_3', 'wu_flam_4', 'wu_flam_5', 'wu_flam_6', 'wu_flam_7'] },
      { id: 'pm_warm',    name: '🔥 Mendoza 0: Calentamiento (Ej. 1–20)',           desc: '20 estudios de púa alterna y acentos en escalas modales/armónicas (60+ BPM).', ids: Array.from({length:20}, (_,i)=>`wu_pm_${i+1}`) },
      { id: 'pm_sweeps',  name: '🌊 Mendoza I: Sweeps / Arrastre (Ej. 21–30)',       desc: 'Progresión completa de sweep picking desde 2 hasta 6 cuerdas (70+ BPM).', ids: Array.from({length:10}, (_,i)=>`wu_pm_${i+21}`) },
      { id: 'pm_economy', name: '💨 Mendoza II: Arrastre con Escalas (Ej. 31–38)',   desc: '8 estudios de economy picking reduciendo 3/4 de movimiento en mano derecha.', ids: Array.from({length:8}, (_,i)=>`wu_pm_${i+31}`) },
      { id: 'pm_chrom',   name: '⚡ Mendoza III: Cromáticos e Intensidad (Ej. 39–50)',desc: 'Cromáticos diagonales, desplazamientos de acentos (>) y control de velocidad.', ids: Array.from({length:12}, (_,i)=>`wu_pm_${i+39}`) },
      { id: 'pm_tap',     name: '👆 Mendoza IV: Tapping a Dos Manos (Ej. 51–57)',   desc: 'Desde tapping clásico en 6 cuerdas hasta slide tapping y tapping multi-dedo (i-m-a-c).', ids: Array.from({length:7}, (_,i)=>`wu_pm_${i+51}`) },
      { id: 'pm_legato',  name: '🖐️ Mendoza V: Legatos Avanzados (Ej. 58–62)',     desc: 'Resistencia 3-5-7, seisillos, septillos 7:4 y decillo 10:8 con triple tap.', ids: Array.from({length:5}, (_,i)=>`wu_pm_${i+58}`) },
      { id: 'pm_seq',     name: '📐 Mendoza VI: Intervalos y Secuencias (Ej. 63–84)',desc: 'Intervalos (3.as–6.as), secuencias en Mayor/Melódica/Armónica y variaciones en tresillos.', ids: Array.from({length:22}, (_,i)=>`wu_pm_${i+63}`) },
      { id: 'random',             name: '🎲 Generar Sesión Aleatoria',         desc: 'Combina automáticamente 1 ejercicio de cada categoría para variar tu rutina diaria.', ids: [] },
      { id: 'all',                name: `📚 Catálogo Completo (${WARMUP_EXERCISES.length} bloques)`, desc: 'Todos los ejercicios completos de los 6 cuadernos de calentamiento.', ids: WARMUP_EXERCISES.map(e => e.id) }
    ];

    function generateRandomWarmupIds() {
      const cats = ['crosspicking', 'legato', 'shred', 'sweep'];
      randomWarmupIds = cats.map(c => {
        const pool = WARMUP_EXERCISES.filter(e => e.cat === c);
        return pool[Math.floor(Math.random() * pool.length)].id;
      });
    }
    function renderFlamencoWarmupBlock(ex, idx, syncKey) {
      let colCounter = 0;
      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCrespoKeyPc) || LATARSKI_KEYS[0];
      const baseChord = buildTonesPlayMidis([{ semi: 0 }, { semi: 4 }, { semi: 7 }, { semi: 12 }], (4 + keyObj.pc) % 12, 'chord');
      const altChord = buildTonesPlayMidis([{ semi: 0 }, { semi: 4 }, { semi: 7 }, { semi: 12 }], (5 + keyObj.pc) % 12, 'chord');
      const rowsHtml = (ex.patterns || []).map((pat, pIdx) => `
        <div class="mb-3 last:mb-0">
          <div class="text-xs font-bold text-amber-800 mb-1.5">${pat.label}</div>
          <div class="flex flex-wrap gap-1.5">
            ${pat.steps.map((st, sIdx) => {
              const cIdx = colCounter++;
              const isGolpe = !!st.x;
              const chordUse = (pIdx % 2 === 1 && sIdx >= pat.steps.length / 2) ? altChord : baseChord;
              const stepMidis = isGolpe ? [chordUse[0]] : (st.d === '↑' ? [...chordUse].reverse() : chordUse);
              return `
                <span class="piano-step inline-flex flex-col items-center justify-center min-w-[38px] px-2 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-center font-mono-tab"
                  style="cursor:pointer;"
                  data-col-idx="${cIdx}" data-dur-beats="0.5" data-is-rest="0" data-midis="${stepMidis.join(',')}"${isGolpe ? ' data-percussive="1"' : ''}>
                  <span class="text-xs font-extrabold">${st.f}</span>
                  <span class="text-base leading-none my-0.5">${st.d}</span>
                  <span class="text-[10px] font-bold ${st.x ? 'text-red-600' : 'text-slate-400'}">${st.x ? '×' : (st.note || '·')}</span>
                </span>
              `;
            }).join('')}
          </div>
        </div>
      `).join('');

      return `
        <div id="sec-wu-${ex.id}" data-sync-scope="${syncKey}" class="mb-7 last:mb-0 pb-6 border-b border-dashed border-slate-200 last:border-b-0 avoid-break">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-amber-700">Bloque ${idx + 1} · ${ex.source} · ~${ex.mins} min</span>
              <h4 class="text-lg font-extrabold text-slate-900">${ex.title}</h4>
            </div>
            ${buildSongsterrTabBarHTML(syncKey, ex.bpm, { playLabel: 'Escuchar Rasgueo' })}
          </div>
          <p class="text-xs text-slate-600 mb-3">${ex.note}</p>
          ${rowsHtml}
        </div>
      `;
    }

    function renderWarmupsBook() {
      const root = document.getElementById('warmupsRoot');
      const btnsEl = document.getElementById('warmupRoutineBtns');
      const metaEl = document.getElementById('warmupSessionMeta');
      if (!root || !btnsEl) return;

      if (activeWarmupRoutine === 'random' && !randomWarmupIds.length) {
        generateRandomWarmupIds();
      }

      const routine = WARMUP_ROUTINES.find(r => r.id === activeWarmupRoutine) || WARMUP_ROUTINES[0];
      const selectedIds = routine.id === 'random' ? randomWarmupIds : routine.ids;
      const exercises = selectedIds.map(id => WARMUP_EXERCISES.find(e => e.id === id)).filter(Boolean);
      const totalMins = exercises.reduce((s, e) => s + (e.mins || 3), 0);

      btnsEl.innerHTML = WARMUP_ROUTINES.map(r => {
        const act = r.id === activeWarmupRoutine;
        return `<button type="button" data-warmup-routine="${r.id}" class="px-3 py-1.5 rounded-lg text-xs border transition ${act ? 'bg-amber-700 text-white border-amber-700 font-bold shadow-sm' : 'bg-white text-slate-700 border-slate-300 hover:border-amber-600'}">${r.name}</button>`;
      }).join('');

      if (metaEl) {
        metaEl.textContent = `${exercises.length} ejercicios · ~${totalMins} min estimados`;
      }

      const keyObj = LATARSKI_KEYS.find(k => k.pc === currentCrespoKeyPc) || LATARSKI_KEYS[0];
      const isPiano = currentInstrument === 'piano';
      const isHarmonica = currentInstrument === 'harmonica';

      root.innerHTML = `
        <section id="sec-warmup-session" class="lesson-card" data-part="6">
          <div class="border-b-2 border-amber-700 pb-2.5 mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-amber-700">Sesión Activa · ~${totalMins} minutos · Tonalidad: ${keyObj.name}</p>
              <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${routine.name}</h3>
              <p class="text-sm text-slate-600 mt-1">${routine.desc}</p>
            </div>
            ${routine.id === 'random' ? `<button type="button" data-warmup-routine="random" class="no-print px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition">🔄 Mezclar Otra Rutina</button>` : ''}
          </div>

          ${exercises.map((ex, idx) => {
            const syncKey = `wu-${routine.id}-${ex.id}-${idx}`;
            if (ex.kind === 'flamencoStrum') {
              return renderFlamencoWarmupBlock(ex, idx, syncKey);
            }
            const events = buildTechEvents(ex.raw, { triplet: !!ex.triplet, transposePc: keyObj.pc, preferFlats: keyObj.preferFlats });
            const chordDiagrams = renderExerciseChordDiagrams(events, isPiano);
            const pianoBoard = isHarmonica && !chordDiagrams
              ? renderHarmonicaExerciseBoard(events, keyObj.pc)
              : (isPiano && !chordDiagrams ? renderPianoExerciseKeyboard(events) : '');

            return `
              <div id="sec-wu-${ex.id}" data-sync-scope="${syncKey}" class="mb-7 last:mb-0 pb-6 border-b border-dashed border-slate-200 last:border-b-0 avoid-break">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-amber-700">Bloque ${idx + 1} · ${ex.source} · ~${ex.mins} min</span>
                    <h4 class="text-lg font-extrabold text-slate-900">${ex.title}</h4>
                  </div>
                  ${buildSongsterrTabBarHTML(syncKey, ex.bpm)}
                </div>
                <p class="text-xs text-slate-600 mb-2">${ex.note}</p>
                ${chordDiagrams}
                ${pianoBoard}
                <div class="staff-container mb-1.5">${renderExerciseStaffSVG(events, { triplet: ex.triplet })}</div>
                ${isHarmonica
                  ? `<div class="piano-guide-block"><strong class="text-amber-800">Tablatura en Armónica (${getHarmonicaKeyOption(currentHarmonicaKeyPc).label}):</strong>\n${formatHarmonicaGuideHTML(events, currentHarmonicaKeyPc)}</div>`
                  : (isPiano
                    ? `<div class="piano-guide-block"><strong class="text-amber-800">Notas en Piano:</strong>\n${formatPianoGuide(events)}</div>`
                    : `<div class="tab-svg-wrap">${renderTabSVG(events, { triplet: ex.triplet, fullLength: true })}</div>`)}
              </div>
            `;
          }).join('')}
          ${routine.id.startsWith('pm_') || routine.id === 'all' ? `
            <div class="mt-6 pt-5 border-t-2 border-amber-700 avoid-break">
              <h4 class="text-lg font-extrabold text-slate-900 mb-2">Glosario de Símbolos — Pablo Mendoza (Págs. 28–30)</h4>
              <p class="text-xs text-slate-600 mb-3">Recuerda masajear manos, antebrazos y hombros al menos 4 minutos antes de practicar y usar púas duras (1.14 mm a 2–3 mm).</p>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div class="bg-slate-50 border border-slate-200 rounded-lg p-3"><strong>Acentos (&gt;) y Picking:</strong> <code>Π</code> púa hacia abajo · <code>V</code> púa hacia arriba · <code>&gt;</code> acento marcado sobre la nota.</div>
                <div class="bg-slate-50 border border-slate-200 rounded-lg p-3"><strong>Legatos, Sweeps y Repeticiones:</strong> ligaduras curvas <code>H</code>/<code>P</code> · arrastre continuo en cuerdas adyacentes · <code>%</code> repite compás · <code>/ / /</code> repite grupo anterior.</div>
                <div class="bg-slate-50 border border-slate-200 rounded-lg p-3"><strong>Tapping y Slide Tapping:</strong> <code>T</code> tap mano derecha (<code>17/18</code> con slide) · Tapping avanzado: <code>⬠</code> índice · <code>□</code> medio · <code>△</code> anular · <code>◇</code> meñique.</div>
              </div>
            </div>
          ` : ''}
        </section>
      `;

      applyViewModeVisibility();
    }



    
    



        function applyViewModeVisibility() {
    if (activePart === 4) return;
    const containerMap = { 1: 'part1Container', 2: 'part2Container', 3: 'part3Container', 5: 'part5Container', 6: 'part6Container', 7: 'part7Container', 8: 'part8Container', 9: 'part9Container' };

    const containerId = containerMap[activePart];
    const activeId = currentSectionByPart[activePart];
    document.querySelectorAll(`#${containerId} section.lesson-card`).forEach(sec => {
      if (viewMode === 'all') {
        sec.classList.remove('hidden');
      } else {
        sec.classList.toggle('hidden', sec.id !== activeId);
      }
    });

    if (activePart === 8 && viewMode === 'single') {
      const activeSec = document.getElementById(activeId);
      if (activeSec) {
        activeSec.querySelectorAll('.coch-mode-visuals').forEach(hydrateCochraneVisualNode);
      }
    }

    if (activePart === 3 && viewMode === 'single') {
      const activeSec = document.getElementById(activeId);
      if (activeSec) {
        activeSec.querySelectorAll('.chord-bible-body').forEach(hydrateChordBibleNode);
      }
    }

    if (activePart === 9 && viewMode === 'single') {
      const activeSec = document.getElementById(activeId);
      if (activeSec) {
        activeSec.querySelectorAll('.p9-stage').forEach(hydratePart9Stage);
      }
    }
  }











        let activeSyncState = {
      key: null,
      bpm: null,
      step: 0,
      events: []
    };

    function clearLiveHighlights() {
      document.querySelectorAll('.tab-col-active').forEach(el => el.classList.remove('tab-col-active'));
      document.querySelectorAll('.piano-step-active').forEach(el => el.classList.remove('piano-step-active'));
      document.querySelectorAll('.piano-key-active').forEach(el => el.classList.remove('piano-key-active'));
    }

    function syncMetroButtonsUI() {
      document.querySelectorAll('[data-metro-sync-key]').forEach(btn => {
        const isActive = activeSyncState.key && btn.dataset.metroSyncKey === activeSyncState.key;
        btn.classList.toggle('metro-synced-btn', !!isActive);
      });
    }

        function applyLiveBeatHighlight(beatIdx, detail = {}) {
      clearLiveHighlights();
      if (detail.isRest) return;
      const evs = activeSyncState.events;
      if (!evs || !evs.length) return;

      const idx = typeof detail.eventIndex === 'number'
        ? (detail.eventIndex % evs.length)
        : (activeSyncState.step % evs.length);
      const ev = evs[idx];
      if (!ev) return;
      activeSyncState.step = idx + 1;

      const scopeKey = activeSyncState.key;
      const scope = scopeKey ? document.querySelector(`[data-sync-scope="${scopeKey}"]`) : document;
      if (!scope) return;

      scope.querySelectorAll(`.tab-col[data-col-idx="${idx}"]`).forEach(el => el.classList.add('tab-col-active'));
      scope.querySelectorAll(`.piano-step[data-col-idx="${idx}"]`).forEach(el => el.classList.add('piano-step-active'));

            const midis = Array.isArray(detail.activeMidis) && detail.activeMidis.length
        ? detail.activeMidis
        : (ev.chord ? ev.chord : [ev]).map(n => n.midi).filter(m => typeof m === 'number');
      midis.forEach(m => {
        scope.querySelectorAll(`[data-piano-midi="${m}"], [data-harmonica-midi="${m}"]`).forEach(el => el.classList.add('piano-key-active'));
      });

    }

    if (typeof window !== 'undefined') {
      window.addEventListener('metro:tick', e => {
        const d = e.detail || {};
        const beatIdx = typeof d.beatIdx === 'number' ? d.beatIdx : 0;
        applyLiveBeatHighlight(beatIdx, d);
      });

      window.addEventListener('metro:stop', () => {
        clearLiveHighlights();
      });
    }
        function buildTimelineFromScope(scope, fallbackLen) {
      if (!scope) return null;
      const cols = Array.from(scope.querySelectorAll('.tab-col[data-col-idx]'));
      const nodes = cols.length ? cols : Array.from(scope.querySelectorAll('.piano-step[data-col-idx]'));
      if (!nodes.length) return null;

      let cursor = 0;
      const items = nodes.map(el => {
        const idx = Number(el.dataset.colIdx);
        const dur = Number(el.dataset.durBeats) > 0 ? Number(el.dataset.durBeats) : 0.5;
        const isRest = el.dataset.isRest === '1';
        const midis = (el.dataset.midis || '').split(',').map(Number).filter(Number.isFinite);
        const entry = { idx, startBeat: cursor, endBeat: cursor + dur, durBeats: dur, isRest, midis };
        cursor = entry.endBeat;
        return entry;
      });
      return { items, totalBeats: Math.max(cursor, 0.25) };

    }
      





    const REPO_PDF_RESOURCES = [
      {
        section: 'Parte I · Crespo',
        part: 1,
        title: 'Escalas y Arpegios — Néstor Crespo',
        file: 'Escalas_y_Arpegios_Nestor_Crespo_261217_123250_ee98fdce.pdf',
        url: '/assets/aistudio/Escalas_y_Arpegios_Nestor_Crespo_261217_123250_ee98fdce.pdf',
        downloadName: 'Escalas-y-Arpegios-Nestor-Crespo.pdf',
      },
      {
        section: 'Parte II · Latarski',
        part: 2,
        title: 'Arpeggios for Guitar — Don Latarski',
        file: 'Don-Latarski-Arpeggios-for-Guitar-_pdf_261217_123316_caa3625d.pdf',
        url: '/assets/aistudio/Don-Latarski-Arpeggios-for-Guitar-_pdf_261217_123316_caa3625d.pdf',
        downloadName: 'Don-Latarski-Arpeggios-for-Guitar.pdf',
      },
      {
        section: 'Parte III · Acordes',
        part: 3,
        title: 'The 150 Essential Chords',
        file: 'The150EssentialChords_662e8714.pdf',
        url: '/assets/aistudio/The150EssentialChords_662e8714.pdf',
        downloadName: 'The-150-Essential-Chords.pdf',
      },
      {
        section: 'Parte III · Acordes',
        part: 3,
        title: 'FaChords Guitar Chords — The Essential Reference',
        file: 'fachords-chords-ebook_6c0a4ccb.pdf',
        url: '/assets/aistudio/fachords-chords-ebook_6c0a4ccb.pdf',
        downloadName: 'FaChords-Guitar-Chords-eBook.pdf',
      },
      {
        section: 'Parte V · Técnica',
        part: 5,
        title: 'John Petrucci — Rock Discipline',
        file: '22._John_Petrucci_-_Rock_Discipline_338dc007.pdf',
        url: '/assets/aistudio/22._John_Petrucci_-_Rock_Discipline_338dc007.pdf',
        downloadName: 'John-Petrucci-Rock-Discipline.pdf',
      },
      {
        section: 'Parte V · Técnica',
        part: 5,
        title: 'Moisés Olvera — Neoclassical Shred Guitar Techniques',
        file: 'IMSLP588345-PMLP946639-Neoclassical_Shred_Guitar_Techniques_7bf88685.pdf',
        url: '/assets/aistudio/IMSLP588345-PMLP946639-Neoclassical_Shred_Guitar_Techniques_7bf88685.pdf',
        downloadName: 'Moises-Olvera-Neoclassical-Shred-Guitar-Techniques.pdf',
      },
      {
        section: 'Parte VI · Calentamientos',
        part: 6,
        title: 'Warm-Up and Cross-Picking Exercises',
        file: 'Warm-Up-and-Cross-Picking-Exercises_8e98a42e.pdf',
        url: '/assets/aistudio/Warm-Up-and-Cross-Picking-Exercises_8e98a42e.pdf',
        downloadName: 'Warm-Up-and-Cross-Picking-Exercises.pdf',
      },
      {
        section: 'Parte VI · Calentamientos',
        part: 6,
        title: 'Ultimate Legato Exercise (Full)',
        file: 'Legato_Warmup_Full_bf7882bc.pdf',
        url: '/assets/aistudio/Legato_Warmup_Full_bf7882bc.pdf',
        downloadName: 'Ultimate-Legato-Exercise-Full.pdf',
      },
      {
        section: 'Parte VI · Calentamientos',
        part: 6,
        title: 'Shred Guitar Exercises 1 (Full Score)',
        file: 'Shred-Guitar-Exercises-Full-Score_8218d183.pdf',
        url: '/assets/aistudio/Shred-Guitar-Exercises-Full-Score_8218d183.pdf',
        downloadName: 'Shred-Guitar-Exercises-Full-Score.pdf',
      },
      {
        section: 'Parte VI · Calentamientos',
        part: 6,
        title: 'Legato / Technical Exercises (ZOTZinMusic)',
        file: 'Legato-Exercises_bd58b8b1.pdf',
        url: '/assets/aistudio/Legato-Exercises_bd58b8b1.pdf',
        downloadName: 'Legato-Technical-Exercises-Zotzin.pdf',
      },
      {
        section: 'Parte VI · Calentamientos',
        part: 6,
        title: 'Sweep Picking Exercise (D Major)',
        file: 'Sweet_Picking_Exercise_ea0a963c.pdf',
        url: '/assets/aistudio/Sweet_Picking_Exercise_ea0a963c.pdf',
        downloadName: 'Sweep-Picking-Exercise-D-Major.pdf',
      },
      {
        section: 'Parte VII · Scale Patterns',
        part: 7,
        title: 'Scale Patterns for Guitar — Don Latarski',
        file: 'pdf-latarski-scale-patterns-pdf_compress_63287261.pdf',
        url: '/assets/aistudio/pdf-latarski-scale-patterns-pdf_compress_63287261.pdf',
        downloadName: 'Don-Latarski-Scale-Patterns-for-Guitar.pdf',
      },
     {
        section: 'Parte VIII · Enciclopedia Cochrane',
        part: 8,
        title: 'Arpeggio & Scale Resources: A Guitar Encyclopedia — Rich Cochrane',
        file: 'Scale-and-Arpeggio-Resources--A-Guitar-Encyclopedia.pdf',
        url: '/assets/aistudio/Scale-and-Arpeggio-Resources--A-Guitar-Encyclopedia.pdf',
        downloadName: 'Rich-Cochrane-Arpeggio-and-Scale-Resources-Guitar-Encyclopedia.pdf',
      },
      {
        section: 'Parte IX · Embellecimientos & Órbitas',
        part: 9,
        title: 'The Progressive Guitarist: Chord Embellishments — Don Latarski (1990)',
        file: 'pdf-p-classtruncatedtext-module-lineclamped-85ulhh-style-max-lines5chord-embellishments-the-progr-don-latarski-p_compress.pdf',
        url: '/assets/aistudio/pdf-p-classtruncatedtext-module-lineclamped-85ulhh-style-max-lines5chord-embellishments-the-progr-don-latarski-p_compress.pdf',
        downloadName: 'Don-Latarski-Chord-Embellishments.pdf',
      },
      {
        section: 'Parte X · Libro 1',
        part: 10,
        title: 'Metal Guitar Chop Shop — Joe Stump (Berklee Press, 2014)',
        file: 'pdf-joe-stump-metal-guitar-chop-shop_compress_95347df6.pdf',
        url: '/assets/aistudio/pdf-joe-stump-metal-guitar-chop-shop_compress_95347df6.pdf',
        downloadName: 'Joe-Stump-Metal-Guitar-Chop-Shop.pdf',
      },
      {
        section: 'Parte X · Libro 2',
        part: 10,
        title: 'Guitar Sweep Picking & Arpeggios — Joe Stump (Berklee Press, 2017)',
        file: 'pdf-404302606-guitar-sweep-picking-arpeggios-pdfpdf_compress.pdf',
        url: '/assets/aistudio/pdf-404302606-guitar-sweep-picking-arpeggios-pdfpdf_compress.pdf',
        downloadName: 'Joe-Stump-Guitar-Sweep-Picking-and-Arpeggios.pdf',
      },
      {
        section: 'Parte XI · Libro base 1',
        part: 11,
        title: 'The Progressive Guitarist: Practical Theory for Guitar — Don Latarski (1993)',
        file: 'pdf-div-class-2qs3tf-truncatedtext-module-wrapper-fg1km9p-classtruncatedtext-module-lineclamped-85ulhh-style-max-lines5don-latarski-practical-theory-for-guitar-pdf-p-div_compress.pdf',
        url: '/assets/aistudio/pdf-div-class-2qs3tf-truncatedtext-module-wrapper-fg1km9p-classtruncatedtext-module-lineclamped-85ulhh-style-max-lines5don-latarski-practical-theory-for-guitar-pdf-p-div_compress.pdf',
        downloadName: 'Don-Latarski-Practical-Theory-for-Guitar.pdf',
      },
      {
        section: 'Parte XI · Libro base 2',
        part: 11,
        title: 'Hal Leonard Guitar Method: Music Theory — Tom Kolb (2005)',
        file: 'pdf-lma-tom-kolb-music-theory-for-guitarists_compress.pdf',
        url: '/assets/aistudio/pdf-lma-tom-kolb-music-theory-for-guitarists_compress.pdf',
        downloadName: 'Tom-Kolb-Music-Theory-for-Guitarists.pdf',
      },
      {
        section: 'Parte XII · Libro base',
        part: 12,
        title: 'Connecting Chords with Linear Harmony — Bert Ligon (Hal Leonard, 1996)',
        file: 'pdf-connecting-chords-with-linear-harmony-bert-ligonpdf_compress.pdf',
        url: '/assets/aistudio/pdf-connecting-chords-with-linear-harmony-bert-ligonpdf_compress.pdf',
        downloadName: 'Bert-Ligon-Connecting-Chords-with-Linear-Harmony.pdf',
      },
      {
        section: 'Parte XIII · Modern Method (Vol. 1)',
        part: 13,
        title: 'A Modern Method for Guitar, Volume 1 — William G. Leavitt',
        file: 'ilide.info-leavitt-william-a-modern-method-for-guitar-volume-1-pr_4d160df754c46de9e66d599dc3ee0bc4_a0d46eee.pdf',
        url: '/assets/aistudio/ilide.info-leavitt-william-a-modern-method-for-guitar-volume-1-pr_4d160df754c46de9e66d599dc3ee0bc4_a0d46eee.pdf',
        downloadName: 'A-Modern-Method-for-Guitar-Volume-1-William-Leavitt.pdf',
      },
      {
        section: 'Parte XIII · Modern Method (Vol. 2)',
        part: 13,
        title: 'A Modern Method for Guitar, Volume 2 — William G. Leavitt',
        file: 'pdf-berklee-guitarra-2_compress_48a1dd87.pdf',
        url: '/assets/aistudio/pdf-berklee-guitarra-2_compress_48a1dd87.pdf',
        downloadName: 'A-Modern-Method-for-Guitar-Volume-2-William-Leavitt.pdf',
      },
      {
        section: 'Parte XIII · Modern Method (Vol. 3)',
        part: 13,
        title: 'A Modern Method for Guitar, Volume 3 — William G. Leavitt',
        file: 'pdf-a-modern-method-for-guitar-berklee-3-pdf_compress_374cd256.pdf',
        url: '/assets/aistudio/pdf-a-modern-method-for-guitar-berklee-3-pdf_compress_374cd256.pdf',
        downloadName: 'A-Modern-Method-for-Guitar-Volume-3-William-Leavitt.pdf',
      },
    ];



    

/* =========================================================================
   REACT BRIDGE & MODULE EXPORTS
   ========================================================================= */
export function setEngineState(patch = {}) {
  if (patch.instrument !== undefined) {
    currentInstrument =
      patch.instrument === "piano"
        ? "piano"
        : (patch.instrument === "bass"
          ? "bass"
          : (patch.instrument === "harmonica" ? "harmonica" : "guitar"));
  }
  if (patch.harmonicaKeyPc !== undefined) {
    currentHarmonicaKeyPc = ((Number(patch.harmonicaKeyPc) % 12) + 12) % 12;
  }
  if (patch.bassStrings !== undefined) {
    const n = Number(patch.bassStrings);
    currentBassStrings = (n === 5 || n === 6) ? n : 4;
  }
  if (patch.tuningId !== undefined) {
    applyTuning(patch.tuningId);
  } else if (patch.instrument !== undefined || patch.bassStrings !== undefined) {
    applyTuning(currentTuningId);
  }
  if (patch.pianoOctaves !== undefined) pianoOctaves = patch.pianoOctaves === 3 ? 3 : 2;
  if (patch.activePart !== undefined) activePart = patch.activePart;
  if (patch.viewMode !== undefined) viewMode = patch.viewMode === "single" ? "single" : "all";
  if (patch.oledMode !== undefined) oledMode = !!patch.oledMode;
  if (patch.showL20Answers !== undefined) showL20Answers = !!patch.showL20Answers;
  if (patch.keyPc !== undefined) {
    const pc = ((Number(patch.keyPc) % 12) + 12) % 12;
    currentCrespoKeyPc = pc;
    currentLatarskiKeyPc = pc;
    currentChordsKeyPc = pc;
    currentScalePatternsKeyPc = pc;
    currentCochraneKeyPc = pc;
    currentEmbellishKeyPc = pc;
    fbState.crespoKeyPc = pc;
    fbState.chordKeyPc = pc;
  }
  if (patch.highlightIntervals) {
    highlightIntervals.third = !!patch.highlightIntervals.third;
    highlightIntervals.fifth = !!patch.highlightIntervals.fifth;
    highlightIntervals.seventh = !!patch.highlightIntervals.seventh;
  }
  if (patch.activeSectionId !== undefined && activePart !== 4) {
    currentSectionByPart[activePart] = patch.activeSectionId;
  }
  if (patch.chordsFamilyFilter !== undefined) {
    chordsBookState.familyFilter = patch.chordsFamilyFilter;
  }
  if (patch.warmupRoutine !== undefined) {
    activeWarmupRoutine = patch.warmupRoutine;
    if (activeWarmupRoutine === "random" && patch.regenerateRandom) generateRandomWarmupIds();
  }
  if (patch.cochranePatch) {
    Object.assign(cochraneState, patch.cochranePatch);
  }
  if (patch.notation !== undefined) {
    currentNotation = patch.notation === "solfege" ? "solfege" : "anglo";
  }
}

export function getEngineSnapshot() {
  return {
    currentTuningId,
    STRING_NAMES: [...STRING_NAMES],
    STRING_OPEN_MIDI: [...STRING_OPEN_MIDI],
    currentInstrument,
    currentBassStrings,
    pianoOctaves,
    harmonicaKeyPc: currentHarmonicaKeyPc,
    activePart,
    viewMode,
    oledMode,
    showL20Answers,
    activeWarmupRoutine,
    chordsFamilyFilter: chordsBookState.familyFilter,
    cochraneState: { ...cochraneState },
    highlightIntervals: { ...highlightIntervals },
    keyPc: currentCrespoKeyPc,
    notation: currentNotation
  };
}

export function getSidebarEntriesForPart(partNum, keyPc = 0) {
  const keyObj = LATARSKI_KEYS.find(k => k.pc === keyPc) || LATARSKI_KEYS[0];
  const dispKey = formatNoteName(keyObj.sym, currentNotation);
  if (partNum === 1) {
    return [
      { id: "sec-cover", label: "Portada · Néstor Crespo" },
      ...CRESPO_LESSONS.map(l => ({ id: `sec-lesson-${l.num}`, label: `Lección ${l.num} · ${l.title}` })),
      { id: "sec-lesson-20", label: "Lección 20 · Cuadro Maestro y Ej. 20" },
      { id: "sec-appendix", label: "Apéndice · 55 Tracks de Audio" }
    ];
  }
  if (partNum === 2) {
    return [
      { id: "sec-latarski-cover", label: "Portada · Don Latarski (37 Acordes)" },
      ...LATARSKI_CHORDS.map(c => ({ id: `sec-latarski-${c.page}`, label: `p.${c.page} · ${formatChordSymbol(`${keyObj.sym}${c.sym}`, currentNotation)} (${c.name})` }))
    ];
  }
  if (partNum === 3) {
    return [
      { id: "sec-chords-cover", label: "Portada · Biblioteca de Acordes" },
      { id: "sec-chords-open", label: "1. Acordes Abiertos Esenciales" },
      { id: "sec-chords-movable", label: `2. Cejillas y Formas E / A (${dispKey})` },
      { id: "sec-chords-tnv", label: `3. Three-Note Voicings (${dispKey})` },
      { id: "sec-chords-inkey", label: `4. Acordes de la Tonalidad (${dispKey})` },
      { id: "sec-chords-gallery", label: `5. Biblia Completa (${CHORD_LIBRARY_CATALOG.length} Especies · ${dispKey})` },
      { id: "sec-chords-tensions", label: "6. Tensiones, Superposición y Armonía Melódica" },
      { id: "sec-chords-formulas", label: "7. Tabla Maestra de Fórmulas" }
    ];
  }
  if (partNum === 5) {
    return [
      { id: "sec-tech-cover", label: "Portada · Técnica & Shred" },
      ...TECH_SECTIONS.map(s => ({ id: s.id, label: s.title })),
      { id: "sec-tech-exotic", label: "14. Escalas Exóticas y Power Chords" }
    ];
  }
  if (partNum === 6) {
    return [
      { id: "sec-warmup-cover", label: "Portada · Selector de Rutinas" },
      ...WARMUP_ROUTINES.map(r => ({ id: `wu-rt-${r.id}`, label: r.name }))
    ];
  }
  if (partNum === 7) {
    return [
      { id: "sec-scales-cover", label: "Portada · Scale Patterns (Latarski)" },
      ...LATARSKI_SCALE_PATTERNS.map(s => ({ id: `sec-${s.id}`, label: `p.${s.page} · ${s.name}` })),
      { id: "sec-scales-fernandez", label: "Complemento · Jorge Fernández (Eneáfona)" },
      { id: "sec-scales-appendix", label: "Apéndice · Chord/Scale Chart (p.68–71)" }
    ];
  }
  if (partNum === 8) {
    return [
      { id: "sec-cochrane-cover", label: "Portada · Enciclopedia Cochrane" },
      ...COCHRANE_BOOK_GROUPS.map(g => ({ id: `sec-coch-${g.id}`, label: g.name })),
      { id: "sec-cochrane-super", label: "Superposiciones (Cap. 3.7 y 8)" },
      { id: "sec-cochrane-cycles", label: "Ciclos Parker / Coltrane y Tablas" }
    ];
  }
  if (partNum === 9) {
    return [
      { id: "sec-embellish-cover", label: "Portada · Embellecimientos & Órbitas" },
      ...EMBELLISH_SECTIONS.map(s => ({ id: s.id, label: s.title })),
      { id: "sec-orbits-theory", label: "Bloque II · Teoría de Órbitas" },
      ...CHORD_ORBITS_40.map(o => ({ id: `sec-orbit-${o.page}`, label: `p.${o.page} · Órbita ${formatChordSymbol(`${keyObj.sym}${o.sym}`, currentNotation)} (${o.name})` }))
    ];
  }
  return [];
}

export function renderActiveBookIntoDOM(partNum) {
  activePart = partNum;
  if (partNum === 1) renderAllLessons();
  else if (partNum === 2) renderLatarskiBook();
  else if (partNum === 3) renderChordsBook();
  else if (partNum === 5) renderTechniqueBook();
  else if (partNum === 6) renderWarmupsBook();
  else if (partNum === 7) renderScalePatternsBook();
  else if (partNum === 8) { cochraneNeedsRender = true; renderCochraneBook(); }
  else if (partNum === 9) { part9NeedsRender = true; renderPart9Book(); }
  applyViewModeVisibility();
}

export function hydrateSectionIfNeeded(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  el.querySelectorAll(".coch-mode-visuals").forEach(hydrateCochraneVisualNode);
  el.querySelectorAll(".chord-bible-body").forEach(hydrateChordBibleNode);
  el.querySelectorAll(".p9-stage").forEach(hydratePart9Stage);
}

export function triggerMetroSyncForButton(btn) {
  const bpmVal = Number(btn.dataset.loadMetroBpm);
  const syncKey = btn.dataset.metroSyncKey || null;
  const autoStart = btn.dataset.metroAuto === "1";
  let events = [];
  let scope = null;
  if (syncKey) {
    scope = document.querySelector(`[data-sync-scope="${syncKey}"]`);
    if (scope) {
      const cols = Array.from(scope.querySelectorAll(".tab-col[data-col-idx]"));
      if (cols.length) {
        events = cols.map(c => ({ idx: Number(c.dataset.colIdx) }));
      } else {
        const steps = Array.from(scope.querySelectorAll(".piano-step[data-col-idx]"));
        events = steps.map(s => ({ idx: Number(s.dataset.colIdx) }));
      }
    }
  }
  const timeline = buildTimelineFromScope(scope, events.length);
  activeSyncState = { key: syncKey, bpm: bpmVal, step: 0, events, timeline };
  syncMetroButtonsUI();
  window.dispatchEvent(new CustomEvent("metro:setSequence", {
    detail: { bpm: bpmVal, autoStart, timeSig: [4, 4], timeline }
  }));
}

export function toggleL20AnswersInEngine() {
  showL20Answers = !showL20Answers;
  renderAllLessons();
  return showL20Answers;
}

export function setChordsFamilyInEngine(fam) {
  chordsBookState.familyFilter = fam || "all";
  renderChordsBook();
}

export function setWarmupRoutineInEngine(routineId) {
  activeWarmupRoutine = routineId;
  if (activeWarmupRoutine === "random") generateRandomWarmupIds();
  renderWarmupsBook();
}

export function setCochraneActionInEngine(action, value, extra) {
  if (action === "chapter") {
    cochraneState.chapterId = value;
    const grp = COCHRANE_BOOK_GROUPS.find(g => g.ch === value);
    if (grp) { cochraneState.groupId = grp.id; cochraneState.modeIdx = 0; }
    renderCochraneBook();
  } else if (action === "mode") {
    cochraneState.modeIdx = parseInt(value, 10) || 0;
    renderCochraneBook();
  } else if (action === "pickGroup") {
    const grp = COCHRANE_BOOK_GROUPS.find(g => g.id === value);
    if (grp) {
      cochraneState.chapterId = grp.ch;
      cochraneState.groupId = grp.id;
      cochraneState.modeIdx = Math.min(parseInt(extra || "0", 10) || 0, grp.modes.length - 1);
      renderCochraneBook();
    }
  } else if (action === "superOffset") {
    cochraneState.superOffset = parseInt(value, 10) || 0;
    renderCochraneBook();
  } else if (action === "cycle") {
    cochraneState.cycleTab = value;
    renderCochraneBook();
  }
}

export {
  TUNINGS,
  BASS_TUNINGS,
  getTuningsForInstrument,
  getActiveTuningObj,
  LATARSKI_KEYS,
  CRESPO_LESSONS,
  CRESPO_FLAT_ITEMS,
  TRACKS_PROG,
  LATARSKI_CHORDS,
  LATARSKI_SCALES,
  CHORD_LIBRARY_CATALOG,
  CHORD_PROGRESSIONS,
  SHAPE_PALETTE,
  TRIAD_STRING_SETS,
  LATARSKI_SCALE_PATTERNS,
  JORGE_FERNANDEZ_SCALES,
  COCHRANE_BOOK_GROUPS,
  EMBELLISH_SECTIONS,
  CHORD_ORBITS_40,
  TECH_SECTIONS,
  WARMUP_ROUTINES,
  REPO_PDF_RESOURCES,
  applyTuning,
  toRoman,
  getSvgTheme,
  getNotePillColors,
  buildTransposedTones,
  transposeCrespoTones,
  transposeCrespoChordLabel,
  getCrespoWindowsForKey,
  getWindowNotes,
  getLatarskiFiveForms,
  buildExactLatarskiVoicing,
  buildChordVoicing,
  buildOpenVoicing,
  buildTriadVoicings,
  buildBarreVoicings,
  buildSeventhVoicings,
  buildPowerChordVoicings,
  getChordBuilderObj,
  getPianoScaleNotesInRange,
  buildPianoInversionNotes,
  renderPianoKeyboardSVG,
  renderStructureStaffSVG,
  renderRhythmStaffSVG,
  renderNoteCircleSVG,
  getCochraneCagedWindows,
  parseCochraneDegrees,
  binToSemis,
  getCochraneSpelling,
  applyViewModeVisibility,
  clearLiveHighlights,
  formatStepStructure,
  buildTonesPlayMidis,
  parseChordSymToMidis
};
