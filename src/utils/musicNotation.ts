// Global Musical Notation Engine: Anglo ("C D E") <-> Conservatory Solfège ("Do Re Mi")
// Keeps all internal music-theory math pitch-class/Anglo-safe while formatting every visible
// note, chord, tuning, fretboard label, staff label, and 3D WebGL texture cleanly.

export type NoteNotation = 'anglo' | 'solfege';

const STORAGE_KEY = 'guitar_workbook_notation_v1';

const SHARP_ANGLO = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_ANGLO = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

const SHARP_SOLFEGE = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'] as const;
const FLAT_SOLFEGE = ['Do', 'Reb', 'Re', 'Mib', 'Mi', 'Fa', 'Solb', 'Sol', 'Lab', 'La', 'Sib', 'Si'] as const;

const LETTER_TO_SOLFEGE: Record<string, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

const LOWER_LETTER_TO_SOLFEGE: Record<string, string> = {
  c: 'do',
  d: 're',
  e: 'mi',
  f: 'fa',
  g: 'sol',
  a: 'la',
  b: 'si',
};

const SOLFEGE_TO_LETTER: Record<string, string> = {
  do: 'C',
  re: 'D',
  mi: 'E',
  fa: 'F',
  sol: 'G',
  la: 'A',
  si: 'B',
};

type Listener = (n: NoteNotation) => void;
const listeners = new Set<Listener>();

function readInitialNotation(): NoteNotation {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'solfege' || saved === 'anglo') return saved;
    }
  } catch {
    // ignore storage restrictions
  }
  return 'anglo';
}

let currentNotation: NoteNotation = readInitialNotation();

export function getCurrentNotation(): NoteNotation {
  return currentNotation;
}

export function setCurrentNotation(next: NoteNotation): void {
  if (next !== 'anglo' && next !== 'solfege') return;
  if (currentNotation === next) return;
  currentNotation = next;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  } catch {
    // ignore storage restrictions
  }
  listeners.forEach((fn) => {
    try {
      fn(next);
    } catch {
      // ignore listener errors
    }
  });
}

export function subscribeNotation(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Formats a chromatic pitch class (0..11) into Anglo or Solfège.
 */
export function formatPitchClass(
  pc: number,
  preferFlats = false,
  notation: NoteNotation = currentNotation,
): string {
  const idx = ((Math.round(pc) % 12) + 12) % 12;
  if (notation === 'solfege') {
    return preferFlats ? FLAT_SOLFEGE[idx] : SHARP_SOLFEGE[idx];
  }
  return preferFlats ? FLAT_ANGLO[idx] : SHARP_ANGLO[idx];
}

/**
 * Normalizes a single pitch token (e.g. "C", "F#", "Bb", "E♭", "G♯", "Cb", "E#", "B#", "Fb",
 * "F𝄪", "Fx", "F##", "B𝄫", "Bbb", "C4", "F#3", "e", "F#/Gb", "C# / Db", "C · C# · D").
 * Leaves non-note tokens untouched.
 */
export function formatNoteName(
  raw: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!raw || notation === 'anglo') return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  // Multi-line labels (e.g. "C·C#\nD" or "F#\nGb")
  if (trimmed.includes('\n')) {
    return trimmed
      .split('\n')
      .map((line) => formatNoteName(line, notation))
      .join('\n');
  }

  // Cluster separator "·" (e.g. "C · C# · D" or "C·C#")
  if (trimmed.includes('·')) {
    return trimmed
      .split('·')
      .map((part) => {
        const lead = part.match(/^\s*/)?.[0] ?? '';
        const trail = part.match(/\s*$/)?.[0] ?? '';
        return `${lead}${formatNoteName(part.trim(), notation)}${trail}`;
      })
      .join('·');
  }

  // Enharmonic slash pair (e.g. "F#/Gb", "C# / Db", "D# / Eb")
  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length === 2) {
      const p0 = parts[0].trim();
      const p1 = parts[1].trim();
      const m0 = matchSingleNote(p0);
      const m1 = matchSingleNote(p1);
      if (m0 && m1) {
        const sep = trimmed.includes(' / ') ? ' / ' : '/';
        return `${convertMatchedNote(m0)}${sep}${convertMatchedNote(m1)}`;
      }
    }
  }

  // Single note (uppercase or lowercase high-e string like "e", optional accidental + optional octave)
  const single = matchSingleNote(trimmed);
  if (single) {
    return convertMatchedNote(single);
  }

  return raw;
}

interface MatchedNote {
  letter: string;
  acc: string;
  octave: string;
}

// Accidentals supported: ##, bb, 𝄪, 𝄫, x, #, ♯, b, ♭, ♮
const SINGLE_NOTE_RE = /^([A-Ga-g])(##|bb|𝄪|𝄫|x|#|♯|b|♭|♮)?(-?\d)?$/;

function matchSingleNote(token: string): MatchedNote | null {
  const m = token.match(SINGLE_NOTE_RE);
  if (!m) return null;
  const [, letter, acc = '', octave = ''] = m;
  // Lowercase single letter without accidental/octave is only treated as a note for guitar strings
  // (e.g. "e", "b", "g", "d", "a", "c", "f") when called explicitly via formatNoteName / formatTuningStrings.
  return { letter, acc, octave };
}

function convertMatchedNote(m: MatchedNote): string {
  const base =
    m.letter === m.letter.toLowerCase()
      ? LOWER_LETTER_TO_SOLFEGE[m.letter] ?? m.letter
      : LETTER_TO_SOLFEGE[m.letter] ?? m.letter;
  return `${base}${m.acc}${m.octave}`;
}

/**
 * Formats a chord symbol (e.g. "Cm7", "G7sus4(b9)", "Dø", "Eb°7", "CΔ(5+)", "A/C#",
 * "C / Am", "F#m/Gbm", "Bbmaj7#11", "Csus2", "Dm7b5", "E7alt", "Gadd9", "C5", "C", "Am")
 * cleanly into Solfège without touching non-musical prose words.
 */
const CHORD_TOKEN_RE =
  /^([A-G])(##|bb|𝄪|𝄫|x|#|♯|b|♭)?((?:maj|min|dim|aug|sus|add|alt|dom|ø|°|Δ|△|m|M|\+|-|0|2|4|5|6|7|9|11|13|\(|\)|#|♯|b|♭|\/[A-G](?:##|bb|𝄪|𝄫|x|#|♯|b|♭)?)*)$/;

// Strict guard for single chord tokens so normal words like "A", "E", "De", "En", "El", "Do" aren't corrupted
const STRICT_CHORD_SUFFIX_RE =
  /^(?:(?:maj|min|dim|aug|sus|add|alt|ø|°|Δ|△|m|M|\+|5|6|7|9|11|13)(?:[0-9+#♯b♭()°øΔ△a-zA-Z-]*))$/;

function formatSingleChordToken(token: string, allowBareNote: boolean): string {
  const t = token.trim();
  if (!t) return token;

  // Handle slash bass chords: e.g. "A/C#", "Dm7/G", "F#m/Gbm"
  if (t.includes('/')) {
    const slashParts = t.split('/');
    if (slashParts.length === 2) {
      const left = slashParts[0].trim();
      const right = slashParts[1].trim();
      const leftMatch = left.match(CHORD_TOKEN_RE);
      const rightNote = right.match(/^([A-G])(##|bb|𝄪|𝄫|x|#|♯|b|♭)?(m|min|dim|aug|°|ø|Δ|7|maj7)?$/);
      if (leftMatch && rightNote) {
        const convLeft = formatSingleChordToken(left, true);
        const convRight = formatSingleChordToken(right, true);
        const sep = t.includes(' / ') ? ' / ' : '/';
        return `${convLeft}${sep}${convRight}`;
      }
    }
  }

  const m = t.match(CHORD_TOKEN_RE);
  if (!m) return token;
  const [, letter, acc = '', suffix = ''] = m;

  // Reject normal English/Spanish words that accidentally start with A-G (like "A", "E", "Al", "En", "Be", "Do")
  // If suffix is non-empty, validate it looks like a genuine chord suffix.
  if (suffix) {
    if (!STRICT_CHORD_SUFFIX_RE.test(suffix)) {
      return token;
    }
  } else if (!allowBareNote && !acc) {
    return token;
  }

  const solf = LETTER_TO_SOLFEGE[letter] ?? letter;
  return `${solf}${acc}${suffix}`;
}

export function formatChordSymbol(
  symbol: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!symbol || notation === 'anglo') return symbol;
  const trimmed = symbol.trim();
  if (!trimmed) return symbol;

  if (trimmed.includes('\n')) {
    return trimmed
      .split('\n')
      .map((line) => formatChordSymbol(line, notation))
      .join('\n');
  }

  // Cluster notation "C · C# · D"
  if (trimmed.includes('·')) {
    return trimmed
      .split('·')
      .map((part) => {
        const lead = part.match(/^\s*/)?.[0] ?? '';
        const trail = part.match(/\s*$/)?.[0] ?? '';
        return `${lead}${formatChordSymbol(part.trim(), notation)}${trail}`;
      })
      .join('·');
  }

  // Spaced pair like "C / Am" or "F# / Gb"
  if (trimmed.includes(' / ')) {
    return trimmed
      .split(' / ')
      .map((part) => formatChordSymbol(part.trim(), notation))
      .join(' / ');
  }

  // Comma- or arrow-separated chord lists like "Cmaj7 – Am7 – Dm7 – G7" or "C, G, Am, F"
  if (/[–—→|,]/.test(trimmed) || /\s-\s/.test(trimmed)) {
    return formatProgressionText(trimmed, notation);
  }

  // Space-separated chords like "C Am F G"
  if (trimmed.includes(' ')) {
    const tokens = trimmed.split(/(\s+)/);
    const nonSpace = tokens.filter((tk) => tk.trim().length > 0);
    const allLookLikeChords = nonSpace.every(
      (tk) => tk === '|' || tk === '–' || tk === '-' || tk === '→' || Boolean(tk.match(CHORD_TOKEN_RE)),
    );
    if (allLookLikeChords) {
      return tokens
        .map((tk) => (tk.trim() ? formatSingleChordToken(tk, true) : tk))
        .join('');
    }
  }

  return formatSingleChordToken(trimmed, true);
}

/**
 * Formats a chord progression or short list of chord/note tokens (e.g. "Dm7 – G7 – Cmaj7",
 * "C | Am | F | G", "A/C# → D → E7") while keeping separators and Roman numerals untouched.
 */
export function formatProgressionText(
  text: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!text || notation === 'anglo') return text;

  // Split preserving delimiters
  const parts = text.split(/(\s+|[|,–—→()[\]])/);
  return parts
    .map((part) => {
      if (!part || /^(\s+|[|,–—→()[\]])$/.test(part)) return part;
      // Preserve Roman numerals (I, II, III, IV, V, VI, VII, bII, #IV, ii7, V7, etc.)
      if (/^[#b♯♭]?(?:III|II|IV|VII|VI|I|V|iii|ii|iv|vii|vi|i|v)(?:°|ø|o|\+|m|maj|dim|aug|sus|add|7|9|11|13|6|5|4|2)*$/.test(part)) {
        return part;
      }
      return formatSingleChordToken(part, true);
    })
    .join('');
}

/**
 * Formats an array of tuning string names, preserving lowercase distinction for high strings
 * (e.g. ['E','A','D','G','B','e'] -> ['Mi','La','Re','Sol','Si','mi']).
 */
export function formatTuningStrings(
  strings: readonly string[],
  notation: NoteNotation = currentNotation,
): string[] {
  if (notation === 'anglo') return [...strings];
  return strings.map((s) => formatNoteName(s, notation));
}

/**
 * Formats a key selector option cleanly for both languages and notations.
 * e.g. pc=0 ->
 *   es + anglo:   "C (Do)" -> wait: when user explicitly toggles Anglo vs Solfège,
 *   anglo:        "C" / "C# / Db"  (or "C (Mayor)" in dropdown)
 *   solfege:      "Do" / "Do# / Reb"
 */
const KEY_BASE_ANGLO = [
  'C',
  'C# / Db',
  'D',
  'D# / Eb',
  'E',
  'F',
  'F# / Gb',
  'G',
  'G# / Ab',
  'A',
  'A# / Bb',
  'B',
] as const;

const KEY_BASE_SOLFEGE = [
  'Do',
  'Do# / Reb',
  'Re',
  'Re# / Mib',
  'Mi',
  'Fa',
  'Fa# / Solb',
  'Sol',
  'Sol# / Lab',
  'La',
  'La# / Sib',
  'Si',
] as const;

export function formatKeyLabel(
  pc: number,
  notation: NoteNotation = currentNotation,
): string {
  const idx = ((Math.round(pc) % 12) + 12) % 12;
  return notation === 'solfege' ? KEY_BASE_SOLFEGE[idx] : KEY_BASE_ANGLO[idx];
}

/**
 * Formats a pitch range like "C3–C5" -> "Do3–Do5" or "E1–G4" -> "Mi1–Sol4".
 */
export function formatNoteRange(
  range: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!range || notation === 'anglo') return range;
  return range.replace(/\b([A-G])(#|♯|b|♭)?(-?\d)\b/g, (_match, letter, acc = '', oct) => {
    const solf = LETTER_TO_SOLFEGE[letter] ?? letter;
    return `${solf}${acc}${oct}`;
  });
}

/**
 * Parses either an Anglo note name ("C#", "Bb", "E", "F𝄪") OR a Solfège note name
 * ("Do#", "Sib", "Mi", "Solb", "Fa𝄪") back to canonical Anglo letter + accidental
 * so staff/MIDI engines always compute exact diatonic steps regardless of notation mode.
 */
export function parseAnyNoteName(noteStr: string): { letter: string; acc: string } {
  if (!noteStr) return { letter: 'C', acc: '' };
  const clean = noteStr.trim().replace(/\d+$/, '');
  const solfMatch = clean.match(/^(Do|Re|Mi|Fa|Sol|La|Si)(##|bb|𝄪|𝄫|x|#|♯|b|♭|♮)?$/i);
  if (solfMatch) {
    const letter = SOLFEGE_TO_LETTER[solfMatch[1].toLowerCase()] ?? 'C';
    const rawAcc = solfMatch[2] ?? '';
    return { letter, acc: normalizeAccidentalAscii(rawAcc) };
  }
  const angloMatch = clean.match(/^([A-G])(##|bb|𝄪|𝄫|x|#|♯|b|♭|♮)?$/i);
  if (angloMatch) {
    const letter = angloMatch[1].toUpperCase();
    const rawAcc = angloMatch[2] ?? '';
    return { letter, acc: normalizeAccidentalAscii(rawAcc) };
  }
  return { letter: 'C', acc: '' };
}

function normalizeAccidentalAscii(acc: string): string {
  if (acc === '♯') return '#';
  if (acc === '♭') return 'b';
  if (acc === '𝄪' || acc === 'x') return '##';
  if (acc === '𝄫') return 'bb';
  if (acc === '♮') return '';
  return acc;
}

/**
 * Safely converts standalone musical note tokens inside a short label like "Tónica: C" or
 * "Nota C#" or "C mayor" when in Solfège mode. Only converts explicit musical contexts.
 */
export function formatShortMusicLabel(
  label: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!label || notation === 'anglo') return label;
  // Direct single note or chord check first
  const directNote = formatNoteName(label, notation);
  if (directNote !== label) return directNote;
  const directChord = formatChordSymbol(label, notation);
  if (directChord !== label) return directChord;
  return label;
}

/**
 * Formats a scale title that starts with an Anglo root pitch (e.g. "C Major / Ionian (#1)",
 * "F# Pentatónica Menor", "Bb Melodic Minor") into Solfège without touching the scale name.
 */
export function formatScaleTitle(
  title: string,
  notation: NoteNotation = currentNotation,
): string {
  if (!title || notation === 'anglo') return title;
  return title.replace(
    /^([A-G](?:##|bb|𝄪|𝄫|#|♯|b|♭)?)(\s+)/,
    (_m, root: string, sp: string) => `${formatNoteName(root, notation)}${sp}`,
  );
}

