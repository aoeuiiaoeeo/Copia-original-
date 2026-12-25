// 10-hole Richter Diatonic Harmonica Engine & SVG Diagram Renderer
import {
  formatNoteName,
  formatPitchClass,
  getCurrentNotation,
} from '../utils/musicNotation';

export interface HarmonicaKeyOption {
  id: string;
  pc: number;
  sym: string;
  label: string;
  name: string;
  shortName: string;
  rootMidi: number;
  preferFlats: boolean;
  common: boolean;
}

export const HARMONICA_KEYS: HarmonicaKeyOption[] = [
  { id: 'C', pc: 0, sym: 'C', label: 'Do (C)', name: 'Do (C) · Estándar', shortName: 'Do (C)', rootMidi: 60, preferFlats: false, common: true },
  { id: 'G', pc: 7, sym: 'G', label: 'Sol (G)', name: 'Sol (G) · Grave', shortName: 'Sol (G)', rootMidi: 55, preferFlats: false, common: true },
  { id: 'A', pc: 9, sym: 'A', label: 'La (A)', name: 'La (A) · Blues Mi', shortName: 'La (A)', rootMidi: 57, preferFlats: false, common: true },
  { id: 'D', pc: 2, sym: 'D', label: 'Re (D)', name: 'Re (D) · Blues La', shortName: 'Re (D)', rootMidi: 62, preferFlats: false, common: true },
  { id: 'F', pc: 5, sym: 'F', label: 'Fa (F)', name: 'Fa (F) · Aguda', shortName: 'Fa (F)', rootMidi: 65, preferFlats: true, common: true },
  { id: 'Bb', pc: 10, sym: 'Bb', label: 'Sib (Bb)', name: 'Sib (Bb)', shortName: 'Sib (Bb)', rootMidi: 58, preferFlats: true, common: true },
  { id: 'E', pc: 4, sym: 'E', label: 'Mi (E)', name: 'Mi (E)', shortName: 'Mi (E)', rootMidi: 64, preferFlats: false, common: false },
  { id: 'Eb', pc: 3, sym: 'Eb', label: 'Mib (Eb)', name: 'Mib (Eb)', shortName: 'Mib (Eb)', rootMidi: 63, preferFlats: true, common: false },
  { id: 'Ab', pc: 8, sym: 'Ab', label: 'Lab (Ab)', name: 'Lab (Ab)', shortName: 'Lab (Ab)', rootMidi: 56, preferFlats: true, common: false },
  { id: 'Db', pc: 1, sym: 'Db', label: 'Reb (Db)', name: 'Reb (Db)', shortName: 'Reb (Db)', rootMidi: 61, preferFlats: true, common: false },
  { id: 'B', pc: 11, sym: 'B', label: 'Si (B)', name: 'Si (B)', shortName: 'Si (B)', rootMidi: 59, preferFlats: false, common: false },
  { id: 'F#', pc: 6, sym: 'F#', label: 'Fa# (F#)', name: 'Fa# (F#)', shortName: 'Fa# (F#)', rootMidi: 66, preferFlats: false, common: false },
];

// Standard 10-hole Richter tuning semitone offsets from harp root
export const RICHTER_BLOW_OFFSETS: readonly number[] = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36];
export const RICHTER_DRAW_OFFSETS: readonly number[] = [2, 7, 11, 14, 17, 21, 23, 26, 29, 33];

export interface HarmonicaHoleNote {
  hole: number; // 1..10
  action: 'blow' | 'draw';
  bend: 0 | 1 | 2 | 3;
  overblow: boolean;
  offset: number; // semitones above rootMidi
  midi: number;
  pc: number;
  symbol: string; // e.g. '+4', '-4', "-4'", '4ob'
  arrowSymbol: string; // e.g. '↑4', '↓4', "↓4'", '↑4ob'
  tab: string; // alias for arrowSymbol used across exercise cards
  actionLabel: string; // e.g. 'Soplar 4', 'Aspirar 4', 'Aspirar 4 (bend -1 st)'
}

interface RawPitchSlot {
  hole: number;
  action: 'blow' | 'draw';
  bend: 0 | 1 | 2 | 3;
  overblow: boolean;
  offset: number;
  priority: number; // lower is preferred when multiple slots match the same pitch
}

const RICHTER_BEND_SLOTS: RawPitchSlot[] = [
  // Draw bends (holes 1-6 where draw > blow)
  { hole: 1, action: 'draw', bend: 1, overblow: false, offset: 1, priority: 20 },
  { hole: 2, action: 'draw', bend: 1, overblow: false, offset: 6, priority: 20 },
  { hole: 2, action: 'draw', bend: 2, overblow: false, offset: 5, priority: 24 },
  { hole: 3, action: 'draw', bend: 1, overblow: false, offset: 10, priority: 20 },
  { hole: 3, action: 'draw', bend: 2, overblow: false, offset: 9, priority: 24 },
  { hole: 3, action: 'draw', bend: 3, overblow: false, offset: 8, priority: 28 },
  { hole: 4, action: 'draw', bend: 1, overblow: false, offset: 13, priority: 18 },
  { hole: 6, action: 'draw', bend: 1, overblow: false, offset: 20, priority: 18 },
  // Blow bends (holes 8-10 where blow > draw)
  { hole: 8, action: 'blow', bend: 1, overblow: false, offset: 27, priority: 22 },
  { hole: 9, action: 'blow', bend: 1, overblow: false, offset: 30, priority: 22 },
  { hole: 10, action: 'blow', bend: 1, overblow: false, offset: 35, priority: 24 },
  { hole: 10, action: 'blow', bend: 2, overblow: false, offset: 34, priority: 28 },
  // Overblows / Overdraws (only used when no natural/bend exists for a chromatic note)
  { hole: 1, action: 'blow', bend: 0, overblow: true, offset: 3, priority: 50 },
  { hole: 4, action: 'blow', bend: 0, overblow: true, offset: 15, priority: 44 },
  { hole: 5, action: 'blow', bend: 0, overblow: true, offset: 18, priority: 44 },
  { hole: 6, action: 'blow', bend: 0, overblow: true, offset: 22, priority: 44 },
  { hole: 7, action: 'draw', bend: 0, overblow: true, offset: 25, priority: 52 },
  { hole: 9, action: 'draw', bend: 0, overblow: true, offset: 32, priority: 52 },
];

const ALL_RICHTER_SLOTS: RawPitchSlot[] = [
  ...RICHTER_BLOW_OFFSETS.map((offset, idx) => ({
    hole: idx + 1,
    action: 'blow' as const,
    bend: 0 as const,
    overblow: false,
    offset,
    // Prefer middle octave (holes 4-7), and prefer +3 vs -2 slight edge to -2 for blues or +3 for blow
    priority: idx >= 3 && idx <= 6 ? 1 : 3,
  })),
  ...RICHTER_DRAW_OFFSETS.map((offset, idx) => ({
    hole: idx + 1,
    action: 'draw' as const,
    bend: 0 as const,
    overblow: false,
    offset,
    priority: idx >= 3 && idx <= 6 ? 2 : 4,
  })),
  ...RICHTER_BEND_SLOTS,
];

export function pcToNoteName(pc: number, preferFlats = false): string {
  return formatPitchClass(pc, preferFlats, getCurrentNotation());
}

export function getHarmonicaKeyOption(harmonicaKeyPc: number): HarmonicaKeyOption {
  const norm = ((Math.round(harmonicaKeyPc) % 12) + 12) % 12;
  return HARMONICA_KEYS.find((k) => k.pc === norm) || HARMONICA_KEYS[0];
}

export function getHarmonicaPositionInfo(harmonicaKeyPc: number, songKeyPc: number): {
  position: number;
  label: string;
  shortLabel: string;
  style: string;
  styleHint: string;
} {
  const diff = (((songKeyPc - harmonicaKeyPc) % 12) + 12) % 12;
  const pos = ((diff * 7) % 12) + 1;
  if (pos === 1) {
    return {
      position: 1,
      label: '1.ª Posición (Straight · Mayor)',
      shortLabel: '1.ª Pos. Straight',
      style: 'Straight Harp · Folk / Mayor',
      styleHint: 'Melodías diatónicas y folk en modo mayor',
    };
  }
  if (pos === 2) {
    return {
      position: 2,
      label: '2.ª Posición (Cross Harp · Blues / Mixolidia)',
      shortLabel: '2.ª Pos. Cross',
      style: 'Cross Harp · Blues / Rock',
      styleHint: 'Blues, rock y fraseo aspirado con bendings',
    };
  }
  if (pos === 3) {
    return {
      position: 3,
      label: '3.ª Posición (Slant · Menor / Dórica)',
      shortLabel: '3.ª Pos. Slant',
      style: 'Slant Harp · Menor / Dórica',
      styleHint: 'Blues menor, jazz modal y sonoridad dórica',
    };
  }
  return {
    position: pos,
    label: `${pos}.ª Posición`,
    shortLabel: `${pos}.ª Pos.`,
    style: 'Posición avanzada',
    styleHint: 'Uso cromático con bendings y overblows',
  };
}

function formatSlot(slot: RawPitchSlot, rootMidi: number): HarmonicaHoleNote {
  const midi = rootMidi + slot.offset;
  const pc = ((midi % 12) + 12) % 12;
  const ticks = slot.bend === 1 ? "'" : slot.bend === 2 ? "''" : slot.bend === 3 ? "'''" : '';
  const sign = slot.action === 'blow' ? '+' : '-';
  const arrow = slot.action === 'blow' ? '↑' : '↓';
  let symbol: string;
  let arrowSymbol: string;
  let actionLabel: string;

  if (slot.overblow) {
    const tag = slot.action === 'blow' ? 'ob' : 'od';
    symbol = `${slot.hole}${tag}`;
    arrowSymbol = `${arrow}${slot.hole}${tag}`;
    actionLabel = `${slot.action === 'blow' ? 'Overblow' : 'Overdraw'} celda ${slot.hole}`;
  } else {
    symbol = `${sign}${slot.hole}${ticks}`;
    arrowSymbol = `${arrow}${slot.hole}${ticks}`;
    const verb = slot.action === 'blow' ? 'Soplar' : 'Aspirar';
    actionLabel =
      slot.bend > 0
        ? `${verb} celda ${slot.hole} (bend -${slot.bend} st)`
        : `${verb} celda ${slot.hole}`;
  }

  return {
    hole: slot.hole,
    action: slot.action,
    bend: slot.bend,
    overblow: slot.overblow,
    offset: slot.offset,
    midi,
    pc,
    symbol,
    arrowSymbol,
    tab: arrowSymbol,
    actionLabel,
  };
}

/**
 * Returns all 10 blow + 10 draw natural notes + bends for a given harmonica key.
 */
export function getHarmonicaLayout(harmonicaKeyPc: number): {
  keyObj: HarmonicaKeyOption;
  blow: HarmonicaHoleNote[];
  draw: HarmonicaHoleNote[];
  bends: HarmonicaHoleNote[];
} {
  const keyObj = getHarmonicaKeyOption(harmonicaKeyPc);
  const blow = RICHTER_BLOW_OFFSETS.map((offset, i) =>
    formatSlot({ hole: i + 1, action: 'blow', bend: 0, overblow: false, offset, priority: 1 }, keyObj.rootMidi)
  );
  const draw = RICHTER_DRAW_OFFSETS.map((offset, i) =>
    formatSlot({ hole: i + 1, action: 'draw', bend: 0, overblow: false, offset, priority: 2 }, keyObj.rootMidi)
  );
  const bends = RICHTER_BEND_SLOTS.map((s) => formatSlot(s, keyObj.rootMidi));
  return { keyObj, blow, draw, bends };
}

/**
 * Maps any sounding MIDI pitch to the cleanest playable 10-hole Richter harmonica tab cell.
 * Automatically folds MIDI into the harp's playable range [rootMidi, rootMidi + 36], preferring
 * natural blow/draw notes in the middle register before bends or overblows.
 */
export function mapMidiToHarmonicaTab(midi: number, harmonicaKeyPc: number): HarmonicaHoleNote {
  const keyObj = getHarmonicaKeyOption(harmonicaKeyPc);
  const minMidi = keyObj.rootMidi;
  const maxMidi = keyObj.rootMidi + 36;

  let folded = Math.round(midi);
  while (folded < minMidi) folded += 12;
  while (folded > maxMidi) folded -= 12;

  const targetOffset = folded - minMidi;

  // 1. Exact offset match first (preferring lowest priority number = natural blow/draw over bends)
  const exactMatches = ALL_RICHTER_SLOTS.filter((s) => s.offset === targetOffset).sort(
    (a, b) => a.priority - b.priority
  );
  if (exactMatches.length > 0 && exactMatches[0].priority < 40) {
    return formatSlot(exactMatches[0], minMidi);
  }

  // 2. Check octave-equivalent natural/bend slots if the exact octave required an overblow
  const targetPcOff = ((targetOffset % 12) + 12) % 12;
  const pcMatches = ALL_RICHTER_SLOTS.filter((s) => ((s.offset % 12) + 12) % 12 === targetPcOff)
    .sort((a, b) => {
      const aNatural = a.overblow ? 1 : 0;
      const bNatural = b.overblow ? 1 : 0;
      if (aNatural !== bNatural) return aNatural - bNatural;
      const distA = Math.abs(a.offset - targetOffset);
      const distB = Math.abs(b.offset - targetOffset);
      return a.priority + distA * 0.45 - (b.priority + distB * 0.45);
    });

  if (pcMatches.length > 0) {
    return formatSlot(pcMatches[0], minMidi);
  }

  // Fallback (unreachable since all 12 chromatic pitch classes exist in Richter slots)
  return formatSlot(ALL_RICHTER_SLOTS[3], minMidi);
}

/**
 * Maps an array of MIDI pitches (e.g. chord/arpeggio/scale) to deduplicated harmonica holes
 * preserving ascending pitch order.
 */
export function mapMidisToHarmonicaTabs(midis: number[], harmonicaKeyPc: number): HarmonicaHoleNote[] {
  const seen = new Set<string>();
  const out: HarmonicaHoleNote[] = [];
  midis.forEach((m) => {
    const mapped = mapMidiToHarmonicaTab(m, harmonicaKeyPc);
    const k = `${mapped.hole}-${mapped.action}-${mapped.bend}-${mapped.overblow ? 1 : 0}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(mapped);
    }
  });
  return out;
}

export interface HarmonicaToneInput {
  semi?: number;
  pc: number;
  deg: string;
  note: string;
  isRoot?: boolean;
}

export interface HarmonicaHighlightIntervals {
  third: boolean;
  fifth: boolean;
  seventh: boolean;
}

export interface RenderHarmonicaSVGOptions {
  harmonicaKeyPc: number;
  tones?: HarmonicaToneInput[];
  rootPc?: number;
  activeMidis?: number[];
  highlightMidis?: number[]; // currently playing / target notes
  confirmMidis?: number[]; // confirmed green notes (Pitch Trainer)
  highlightIntervals?: HarmonicaHighlightIntervals;
  darkMode?: boolean;
  compact?: boolean;
  preferFlats?: boolean;
  showAllNoteNames?: boolean;
  caption?: string;
  width?: number;
  height?: number;
}

function getHarmonicaIntervalCategory(deg: string): 'root' | 'third' | 'fifth' | 'seventh' | 'other' {
  const d = String(deg || '').trim();
  if (d === '1' || d === 'T' || d === 'R') return 'root';
  if (d === '3' || d === 'b3' || d === '#2') return 'third';
  if (d === '5' || d === 'b5' || d === '#5') return 'fifth';
  if (d === '7' || d === 'b7' || d === 'bb7' || d === 'maj7') return 'seventh';
  return 'other';
}

function resolveHarmonicaPillColors(
  deg: string,
  isRoot: boolean,
  isPlaying: boolean,
  isConfirm: boolean,
  hl: HarmonicaHighlightIntervals,
  darkMode: boolean
): { fill: string; stroke: string; textFill: string } {
  if (isConfirm) {
    return {
      fill: darkMode ? '#10b981' : '#059669',
      stroke: darkMode ? '#6ee7b7' : '#047857',
      textFill: '#ffffff',
    };
  }
  if (isPlaying) {
    return {
      fill: '#7c3aed',
      stroke: '#c4b5fd',
      textFill: '#ffffff',
    };
  }
  if (isRoot) {
    return {
      fill: darkMode ? '#db2777' : '#e11d48',
      stroke: darkMode ? '#f9a8d4' : '#be123c',
      textFill: '#ffffff',
    };
  }
  const cat = getHarmonicaIntervalCategory(deg);
  if (cat === 'third' && hl.third) {
    return { fill: '#0284c7', stroke: '#38bdf8', textFill: '#ffffff' };
  }
  if (cat === 'fifth' && hl.fifth) {
    return { fill: '#059669', stroke: '#34d399', textFill: '#ffffff' };
  }
  if (cat === 'seventh' && hl.seventh) {
    return { fill: '#7c3aed', stroke: '#a78bfa', textFill: '#ffffff' };
  }
  return darkMode
    ? { fill: '#1e1633', stroke: '#7c6aa8', textFill: '#f8f7ff' }
    : { fill: '#ffffff', stroke: '#6d5c99', textFill: '#18102b' };
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders a crisp, interactive 10-hole Richter diatonic harmonica diagram SVG.
 * Top row: ↑ Soplar (+), Middle comb: Holes 1–10, Bottom row: ↓ Aspirar (-),
 * plus a compact bend indicator strip when active scale/chord/exercise notes require bends.
 */
export function renderHarmonicaDiagramSVG(opts: RenderHarmonicaSVGOptions): string {
  const {
    harmonicaKeyPc,
    tones = [],
    rootPc = 0,
    activeMidis,
    highlightMidis = [],
    confirmMidis = [],
    highlightIntervals = { third: false, fifth: false, seventh: false },
    darkMode = false,
    compact = false,
    preferFlats,
    showAllNoteNames = false,
    caption,
  } = opts;

  const layout = getHarmonicaLayout(harmonicaKeyPc);
  const useFlats = preferFlats !== undefined ? preferFlats : layout.keyObj.preferFlats;

  const toneByPc = new Map<number, HarmonicaToneInput>();
  tones.forEach((t) => {
    const pc = ((t.pc % 12) + 12) % 12;
    if (!toneByPc.has(pc)) {
      toneByPc.set(pc, { ...t, pc, isRoot: t.isRoot ?? pc === ((rootPc % 12) + 12) % 12 });
    }
  });

  const activeMidiSet = activeMidis ? new Set(activeMidis.map((m) => Math.round(m))) : null;
  const activeSlotsFromMidis = activeMidis
    ? new Set(
        activeMidis.map((m) => {
          const mapped = mapMidiToHarmonicaTab(m, harmonicaKeyPc);
          return `${mapped.hole}-${mapped.action}-${mapped.bend}-${mapped.overblow ? 1 : 0}`;
        })
      )
    : null;
  const highlightSet = new Set(highlightMidis.map((m) => Math.round(m)));
  const confirmSet = new Set(confirmMidis.map((m) => Math.round(m)));

  const isSlotActive = (slot: HarmonicaHoleNote): boolean => {
    if (activeSlotsFromMidis) {
      const k = `${slot.hole}-${slot.action}-${slot.bend}-${slot.overblow ? 1 : 0}`;
      if (activeSlotsFromMidis.has(k)) return true;
      if (activeMidiSet && activeMidiSet.has(slot.midi) && !slot.overblow) return true;
      return false;
    }
    return toneByPc.has(slot.pc);
  };

  // Determine which bend slots should be displayed below/above each hole
  const activeDrawBendsByHole = new Map<number, HarmonicaHoleNote[]>();
  const activeBlowBendsByHole = new Map<number, HarmonicaHoleNote[]>();

  layout.bends.forEach((b) => {
    if (b.overblow && !activeSlotsFromMidis) {
      // Only display overblow if no natural/bend provides that pitch class in the scale
      const hasSimpler = [...layout.blow, ...layout.draw, ...layout.bends.filter((x) => !x.overblow)].some(
        (x) => x.pc === b.pc
      );
      if (hasSimpler) return;
    }
    if (isSlotActive(b)) {
      if (b.action === 'draw') {
        const list = activeDrawBendsByHole.get(b.hole) || [];
        list.push(b);
        activeDrawBendsByHole.set(b.hole, list);
      } else {
        const list = activeBlowBendsByHole.get(b.hole) || [];
        list.push(b);
        activeBlowBendsByHole.set(b.hole, list);
      }
    }
  });

  const hasBlowBends = activeBlowBendsByHole.size > 0;
  const maxDrawBends = Math.max(
    0,
    ...Array.from(activeDrawBendsByHole.values()).map((arr) => arr.length)
  );

  // Geometry
  const cellW = compact ? 56 : 70;
  const leftGutter = compact ? 76 : 92;
  const rightPad = 16;
  const topPad = caption ? 28 : 12;
  const blowBendH = hasBlowBends ? (compact ? 26 : 30) : 0;
  const rowH = compact ? 42 : 50;
  const combH = compact ? 32 : 36;
  const drawBendRowH = compact ? 26 : 30;
  const drawBendsH = maxDrawBends * drawBendRowH;
  const bottomPad = 14;

  const width = leftGutter + 10 * cellW + rightPad;
  const blowBendY = topPad;
  const blowRowY = blowBendY + blowBendH;
  const combY = blowRowY + rowH + 6;
  const drawRowY = combY + combH + 6;
  const drawBendY = drawRowY + rowH + 4;
  const height = drawBendY + drawBendsH + bottomPad;

  const uiFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const monoFont = "'JetBrains Mono', ui-monospace, monospace";

  // Palette (obsidian-lavender dark / frosted-lavender light)
  const bg = darkMode ? '#0f0a1f' : '#fbfaff';
  const border = darkMode ? '#332559' : '#dcd5f2';
  const combFill = darkMode ? '#1c1438' : '#efeafb';
  const combStroke = darkMode ? '#523d8a' : '#c4b5fd';
  const holeBg = darkMode ? '#090612' : '#ffffff';
  const holeStroke = darkMode ? '#433370' : '#c4b5fd';
  const holeTxt = darkMode ? '#f5f3ff' : '#1e103d';
  const blowTint = darkMode ? 'rgba(56, 189, 248, 0.08)' : 'rgba(14, 165, 233, 0.07)';
  const drawTint = darkMode ? 'rgba(167, 139, 250, 0.10)' : 'rgba(124, 58, 237, 0.06)';
  const blowLabelCol = darkMode ? '#38bdf8' : '#0369a1';
  const drawLabelCol = darkMode ? '#c4b5fd' : '#6d28d9';
  const mutedTxt = darkMode ? '#988db8' : '#645c7d';
  const inactiveCellBg = darkMode ? '#140f28' : '#f4f1fc';
  const inactiveCellStroke = darkMode ? '#291f48' : '#e5dff7';

  let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Armónica diatónica de 10 celdas en ${escapeXml(layout.keyObj.shortName)}" class="select-none block w-full h-auto">`;

  // Outer card frame
  svg += `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${bg}" stroke="${border}" stroke-width="1.4"/>`;

  // Optional caption
  if (caption) {
    svg += `<text x="16" y="20" font-family="${uiFont}" font-size="11.5" font-weight="800" fill="${mutedTxt}">${escapeXml(caption)}</text>`;
  }

  // Row backgrounds (Blow / Draw subtle tints)
  svg += `<rect x="${leftGutter - 4}" y="${blowRowY}" width="${10 * cellW + 8}" height="${rowH}" rx="10" fill="${blowTint}"/>`;
  svg += `<rect x="${leftGutter - 4}" y="${drawRowY}" width="${10 * cellW + 8}" height="${rowH}" rx="10" fill="${drawTint}"/>`;

  // Left row labels
  svg += `<text x="${leftGutter - 12}" y="${blowRowY + rowH / 2 - 5}" text-anchor="end" dominant-baseline="central" font-family="${uiFont}" font-size="${compact ? 11 : 12}" font-weight="800" fill="${blowLabelCol}">↑ Soplar</text>`;
  svg += `<text x="${leftGutter - 12}" y="${blowRowY + rowH / 2 + 10}" text-anchor="end" dominant-baseline="central" font-family="${monoFont}" font-size="9.5" font-weight="700" fill="${mutedTxt}">(+)</text>`;

  const harpSym = formatNoteName(layout.keyObj.sym, getCurrentNotation());
  svg += `<text x="${leftGutter - 12}" y="${combY + combH / 2}" text-anchor="end" dominant-baseline="central" font-family="${monoFont}" font-size="${harpSym.length >= 3 ? (compact ? 9.2 : 10) : (compact ? 10.5 : 11.5)}" font-weight="800" fill="${holeTxt}">Harp ${escapeXml(harpSym)}</text>`;

  svg += `<text x="${leftGutter - 12}" y="${drawRowY + rowH / 2 - 5}" text-anchor="end" dominant-baseline="central" font-family="${uiFont}" font-size="${compact ? 11 : 12}" font-weight="800" fill="${drawLabelCol}">↓ Aspirar</text>`;
  svg += `<text x="${leftGutter - 12}" y="${drawRowY + rowH / 2 + 10}" text-anchor="end" dominant-baseline="central" font-family="${monoFont}" font-size="9.5" font-weight="700" fill="${mutedTxt}">(-)</text>`;

  if (hasBlowBends) {
    svg += `<text x="${leftGutter - 12}" y="${blowBendY + blowBendH / 2}" text-anchor="end" dominant-baseline="central" font-family="${uiFont}" font-size="9.5" font-weight="700" fill="${mutedTxt}">Bend ↑</text>`;
  }
  if (maxDrawBends > 0) {
    svg += `<text x="${leftGutter - 12}" y="${drawBendY + drawBendRowH / 2}" text-anchor="end" dominant-baseline="central" font-family="${uiFont}" font-size="9.5" font-weight="700" fill="${mutedTxt}">Bend ↓</text>`;
  }

  // Harmonica metallic comb body
  svg += `<rect x="${leftGutter}" y="${combY}" width="${10 * cellW}" height="${combH}" rx="9" fill="${combFill}" stroke="${combStroke}" stroke-width="1.5"/>`;

  const circleR = compact ? 16.5 : 19.5;
  const activeNotation = getCurrentNotation();

  const renderNoteCell = (slot: HarmonicaHoleNote, cx: number, cy: number, isBend = false) => {
    const active = isSlotActive(slot);
    const isPlaying = highlightSet.has(slot.midi);
    const isConfirm = confirmSet.has(slot.midi);
    const tone = toneByPc.get(slot.pc);
    const noteLabel = tone ? formatNoteName(tone.note, activeNotation) : pcToNoteName(slot.pc, useFlats);
    const degLabel = tone ? tone.deg : '';
    const isRoot = tone ? !!tone.isRoot : slot.pc === ((rootPc % 12) + 12) % 12;

    if (isBend) {
      const colors = resolveHarmonicaPillColors(degLabel, isRoot, isPlaying, isConfirm, highlightIntervals, darkMode);
      const pw = cellW - 2;
      const ph = compact ? 21 : 24;
      const bendTxt = `${slot.arrowSymbol} ${noteLabel}${degLabel ? `·${degLabel}` : ''}`;
      const bendFs = bendTxt.length >= 9 ? (compact ? 6.9 : 7.6) : (compact ? 8.1 : 8.7);
      return `<g class="fb-note-hit" data-midi="${slot.midi}" data-harmonica-midi="${slot.midi}" data-note="${escapeXml(noteLabel)}" style="cursor:pointer;">
        <rect x="${(cx - pw / 2).toFixed(1)}" y="${(cy - ph / 2).toFixed(1)}" width="${pw}" height="${ph}" rx="7" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="1.5" stroke-dasharray="${slot.overblow ? '3 2' : ''}"/>
        <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${monoFont}" font-size="${bendFs}" font-weight="800" fill="${colors.textFill}">${escapeXml(bendTxt)}</text>
      </g>`;
    }

    if (!active && !isPlaying && !isConfirm) {
      const boxW = cellW - 10;
      const boxH = rowH - 10;
      const inactiveFs = noteLabel.length >= 4 ? (compact ? 8.8 : 9.6) : noteLabel.length >= 3 ? (compact ? 9.8 : 10.8) : (compact ? 11 : 12);
      return `<g class="fb-note-hit" data-midi="${slot.midi}" data-harmonica-midi="${slot.midi}" data-note="${escapeXml(noteLabel)}" style="cursor:pointer;" opacity="${showAllNoteNames ? '0.78' : '0.42'}">
        <rect x="${(cx - boxW / 2).toFixed(1)}" y="${(cy - boxH / 2).toFixed(1)}" width="${boxW}" height="${boxH}" rx="9" fill="${inactiveCellBg}" stroke="${inactiveCellStroke}" stroke-width="1"/>
        <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${inactiveFs}" font-weight="700" fill="${mutedTxt}">${escapeXml(noteLabel)}</text>
      </g>`;
    }

    const colors = resolveHarmonicaPillColors(degLabel, isRoot, isPlaying, isConfirm, highlightIntervals, darkMode);
    let inner = '';
    if (degLabel) {
      const degFs = degLabel.length >= 3 ? circleR * 0.52 : circleR * 0.62;
      const noteFs = noteLabel.length >= 4 ? circleR * 0.42 : noteLabel.length >= 3 ? circleR * 0.48 : noteLabel.length >= 2 ? circleR * 0.56 : circleR * 0.64;
      inner =
        `<text x="${cx.toFixed(1)}" y="${(cy - circleR * 0.34).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${degFs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${escapeXml(degLabel)}</text>` +
        `<text x="${cx.toFixed(1)}" y="${(cy + circleR * 0.36).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${noteFs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${escapeXml(noteLabel)}</text>`;
    } else {
      const fs = noteLabel.length >= 4 ? circleR * 0.52 : noteLabel.length >= 3 ? circleR * 0.6 : noteLabel.length >= 2 ? circleR * 0.72 : circleR * 0.84;
      inner = `<text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${uiFont}" font-size="${fs.toFixed(1)}" font-weight="800" fill="${colors.textFill}">${escapeXml(noteLabel)}</text>`;
    }

    const halo = isPlaying || isConfirm
      ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(circleR + 3.5).toFixed(1)}" fill="none" stroke="${colors.stroke}" stroke-width="2" stroke-opacity="0.65"/>`
      : '';

    return `<g class="fb-note-hit" data-midi="${slot.midi}" data-harmonica-midi="${slot.midi}" data-note="${escapeXml(noteLabel)}" data-deg="${escapeXml(degLabel)}" style="cursor:pointer;">
      ${halo}
      <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${circleR}" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="2"/>
      ${inner}
    </g>`;
  };

  for (let i = 0; i < 10; i++) {
    const holeNum = i + 1;
    const x0 = leftGutter + i * cellW;
    const cx = x0 + cellW / 2;

    // Comb hole chamber
    const chamberW = cellW - 14;
    const chamberH = combH - 8;
    svg += `<rect x="${(cx - chamberW / 2).toFixed(1)}" y="${(combY + 4).toFixed(1)}" width="${chamberW}" height="${chamberH}" rx="6" fill="${holeBg}" stroke="${holeStroke}" stroke-width="1.2"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="${(combY + combH / 2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="${monoFont}" font-size="${compact ? 12.5 : 13.5}" font-weight="800" fill="${holeTxt}">${holeNum}</text>`;

    // Blow note cell
    svg += renderNoteCell(layout.blow[i], cx, blowRowY + rowH / 2, false);

    // Draw note cell
    svg += renderNoteCell(layout.draw[i], cx, drawRowY + rowH / 2, false);

    // Optional Blow bends above row
    const bBends = activeBlowBendsByHole.get(holeNum) || [];
    bBends.slice(0, 1).forEach((b) => {
      svg += renderNoteCell(b, cx, blowBendY + blowBendH / 2, true);
    });

    // Optional Draw bends below row
    const dBends = activeDrawBendsByHole.get(holeNum) || [];
    dBends.forEach((b, bIdx) => {
      svg += renderNoteCell(b, cx, drawBendY + bIdx * drawBendRowH + drawBendRowH / 2, true);
    });
  }

  svg += `</svg>`;
  return svg;
}

export interface HarmonicaExerciseEventLike {
  isRest?: boolean;
  midi?: number;
  note?: string;
  deg?: string;
  tech?: string;
  durBeats?: number;
  chord?: Array<{ midi: number; note: string; deg?: string }>;
}

/**
 * Formats an exercise event sequence into interactive clickable blow/draw harmonica step pills
 * (mirrors formatPianoGuide so Songsterr playback & MetronomeWidget sync work automatically).
 */
export function formatHarmonicaGuideHTML(
  events: HarmonicaExerciseEventLike[],
  harmonicaKeyPc: number
): string {
  const rows: string[] = [];
  for (let i = 0; i < events.length; i += 8) {
    const slice = events.slice(i, i + 8);
    const cells = slice.map((ev, offset) => {
      const idx = i + offset;
      let label = '';
      if (ev.isRest) {
        label = 'R';
      } else if (ev.chord && ev.chord.length) {
        const tabs = mapMidisToHarmonicaTabs(
          ev.chord.map((n) => n.midi),
          harmonicaKeyPc
        )
          .slice(0, 3)
          .map((t) => t.arrowSymbol)
          .join('·');
        label = ev.tech ? `${ev.tech} [${tabs}]` : `[${tabs}]`;
      } else if (typeof ev.midi === 'number') {
        const tab = mapMidiToHarmonicaTab(ev.midi, harmonicaKeyPc);
        const formattedNote = ev.note ? formatNoteName(ev.note, getCurrentNotation()) : pcToNoteName(tab.pc);
        label = `${tab.arrowSymbol} (${formattedNote})`;
        if (ev.tech) label += ` ${ev.tech}`;
      }
      const dur = Number(ev.durBeats) > 0 ? Number(ev.durBeats) : 0.5;
      const isRest = ev.isRest ? '1' : '0';
      const midis = ev.isRest
        ? ''
        : (ev.chord ? ev.chord : [ev])
            .map((n) => n.midi)
            .filter((m): m is number => typeof m === 'number')
            .map((m) => mapMidiToHarmonicaTab(m, harmonicaKeyPc).midi)
            .join(',');
      const techAttr = ev.tech ? ` data-tech="${String(ev.tech).replace(/"/g, '')}"` : '';
      return `<span class="piano-step" style="cursor:pointer;" data-col-idx="${idx}" data-dur-beats="${dur}" data-is-rest="${isRest}" data-midis="${midis}"${techAttr}>${label}</span>`;
    });
    rows.push(`<div>${cells.join(' <span class="opacity-50">→</span> ')}</div>`);
  }
  return rows.join('');
}
