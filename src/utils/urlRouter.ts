import type { AppLocale } from '../i18n/dictionary';

export interface ParsedRoute {
  part: number | null;
  sectionSlug: string | null;
}

export interface LocalizedParsedRoute extends ParsedRoute {
  locale: AppLocale | null;
}

export interface RouteEntryLike {
  id: string;
  label: string;
}

export const PART_SLUGS: Record<number, string> = {
  1: 'escalas-y-arpegios',
  2: 'arpeggios-latarski',
  3: 'biblioteca-de-acordes',
  4: 'diapason-completo',
  5: 'tecnica-y-shred',
  6: 'calentamientos-y-rutinas',
  7: 'scale-patterns',
  8: 'enciclopedia-cochrane',
  9: 'embellecimientos-y-orbitas',
  10: 'joe-stump',
  11: 'teoria-musical-integral',
  12: 'armonia-lineal',
  13: 'modern-method',
  14: 'pitch-trainer',
  15: 'circulo-de-quintas',
};

const PART_ALIASES: Record<string, number> = {
  // Part 1: Néstor Crespo
  'escalas-y-arpegios': 1,
  'scales-and-arpeggios': 1,
  scales: 1,
  'escalas-arpegios': 1,
  escalas: 1,
  'nestor-crespo': 1,
  crespo: 1,
  'parte-1': 1,
  'parte-i': 1,
  // Part 2: Latarski Arpeggios
  'arpeggios-latarski': 2,
  arpeggios: 2,
  arpegios: 2,
  'arpegios-latarski': 2,
  'parte-2': 2,
  'parte-ii': 2,
  // Part 3: Biblioteca de Acordes
  'biblioteca-de-acordes': 3,
  'chord-library': 3,
  'biblioteca-acordes': 3,
  acordes: 3,
  chords: 3,
  'parte-3': 3,
  'parte-iii': 3,
  // Part 4: Diapasón Completo / Teclado Completo
  'diapason-completo': 4,
  'complete-fretboard': 4,
  diapason: 4,
  'teclado-completo': 4,
  teclado: 4,
  explorador: 4,
  fretboard: 4,
  'armonica-completa': 4,
  'parte-4': 4,
  'parte-iv': 4,
  // Part 5: Técnica & Shred
  'tecnica-y-shred': 5,
  'technique-and-shred': 5,
  'tecnica-shred': 5,
  tecnica: 5,
  shred: 5,
  petrucci: 5,
  'rock-discipline': 5,
  olvera: 5,
  'parte-5': 5,
  'parte-v': 5,
  // Part 6: Calentamientos & Rutinas
  'calentamientos-y-rutinas': 6,
  'warmups-and-routines': 6,
  'calentamientos-rutinas': 6,
  calentamientos: 6,
  rutinas: 6,
  warmup: 6,
  flamenco: 6,
  'parte-6': 6,
  'parte-vi': 6,
  // Part 7: Scale Patterns
  'scale-patterns': 7,
  'patrones-de-escalas': 7,
  'patrones-escalas': 7,
  latarski: 7,
  fernandez: 7,
  'parte-7': 7,
  'parte-vii': 7,
  // Part 8: Enciclopedia Cochrane
  'enciclopedia-cochrane': 8,
  'cochrane-encyclopedia': 8,
  cochrane: 8,
  enciclopedia: 8,
  'parte-8': 8,
  'parte-viii': 8,
  // Part 9: Embellecimientos & Órbitas
  'embellecimientos-y-orbitas': 9,
  'embellishments-and-orbits': 9,
  'embellecimientos-orbitas': 9,
  embellecimientos: 9,
  orbitas: 9,
  orbits: 9,
  'chord-orbits': 9,
  'chord-embellishments': 9,
  'parte-9': 9,
  'parte-ix': 9,
  // Part 10: Joe Stump
  'joe-stump': 10,
  stump: 10,
  'chop-shop': 10,
  'sweep-picking': 10,
  metal: 10,
  'parte-10': 10,
  'parte-x': 10,
  // Part 11: Teoría Musical Integral
  'teoria-musical-integral': 11,
  'music-theory': 11,
  'teoria-musical': 11,
  teoria: 11,
  educacion: 11,
  'tom-kolb': 11,
  'parte-11': 11,
  'parte-xi': 11,
  // Part 12: Armonía Lineal (Ligon)
  'armonia-lineal': 12,
  ligon: 12,
  'bert-ligon': 12,
  'linear-harmony': 12,
  'parte-12': 12,
  'parte-xii': 12,
  // Part 13: Modern Method (Leavitt)
  'modern-method': 13,
  leavitt: 13,
  'william-leavitt': 13,
  berklee: 13,
  'parte-13': 13,
  'parte-xiii': 13,
  // Part 14: Pitch Trainer
  'pitch-trainer': 14,
  'entrenamiento-auditivo': 14,
  'ear-training': 14,
  oido: 14,
  'parte-14': 14,
  'parte-xiv': 14,
  // Part 15: Círculo de Quintas, Tonnetz & Spiral Array
  'circulo-de-quintas': 15,
  'circle-of-fifths': 15,
  'circulo-quintas': 15,
  quintas: 15,
  tonnetz: 15,
  'tonnetz-torus': 15,
  torus: 15,
  'spiral-array': 15,
  espiral: 15,
  'geometria-armonica': 15,
  'harmonic-geometry': 15,
  'parte-15': 15,
  'parte-xv': 15,
};

const REVERSE_PART_SLUGS: Record<string, number> = {
  ...Object.fromEntries(Object.entries(PART_SLUGS).map(([p, s]) => [s, Number(p)])),
  ...PART_ALIASES,
};

export function slugifyText(input: string): string {
  return String(input || '')
    .replace(/[Δδ]/g, 'maj7')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ø/g, 'm7b5')
    .replace(/°/g, 'dim')
    .replace(/&/g, ' y ')
    .replace(/·/g, ' ')
    .replace(/ª/g, 'a')
    .replace(/º/g, 'o')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getPartSlug(part: number): string {
  return PART_SLUGS[part] || PART_SLUGS[1];
}

export function buildSectionSlug(
  sectionId?: string | null,
  sectionLabel?: string | null,
  defaultSectionId?: string | null
): string | null {
  if (!sectionId) return null;
  if (defaultSectionId && sectionId === defaultSectionId) return null;
  if (sectionId.endsWith('-cover') || sectionId === 'sec-cover') return null;

  const fromLabel = sectionLabel ? slugifyText(sectionLabel) : '';
  if (fromLabel) {
    // Keep URL concise and readable
    return fromLabel.length > 64 ? fromLabel.slice(0, 64).replace(/-+$/, '') : fromLabel;
  }
  return slugifyText(sectionId) || null;
}

export function extractLocaleFromPath(pathname: string): AppLocale | null {
  const clean = String(pathname || '/')
    .replace(/\?.*$/, '')
    .replace(/#.*$/, '')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');
  if (!clean) return null;
  const first = clean.split('/')[0].toLowerCase();
  if (first === 'es' || first === 'en') return first;
  return null;
}

export function stripLocalePrefix(pathname: string): string {
  const clean = String(pathname || '/')
    .replace(/\?.*$/, '')
    .replace(/#.*$/, '')
    .replace(/\/+/g, '/');
  const match = clean.match(/^\/(es|en)(\/|$)/i);
  if (!match) return clean || '/';
  const rest = clean.slice(match[1].length + 1);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

export function buildRoutePath(
  part: number,
  sectionId?: string | null,
  sectionLabel?: string | null,
  defaultSectionId?: string | null,
  locale?: AppLocale | null
): string {
  const partSlug = getPartSlug(part);
  const secSlug = buildSectionSlug(sectionId, sectionLabel, defaultSectionId);
  const base = secSlug ? `/${partSlug}/${secSlug}` : `/${partSlug}`;
  if (locale === 'es' || locale === 'en') {
    return `/${locale}${base}`;
  }
  return base;
}

export function buildLocalizedRoutePath(
  locale: AppLocale,
  part: number,
  sectionId?: string | null,
  sectionLabel?: string | null,
  defaultSectionId?: string | null
): string {
  return buildRoutePath(part, sectionId, sectionLabel, defaultSectionId, locale);
}

export function parseLocalizedRoutePath(pathname: string): LocalizedParsedRoute {
  const locale = extractLocaleFromPath(pathname);
  const stripped = stripLocalePrefix(pathname);
  const parsed = parseRoutePath(stripped);
  return {
    locale,
    part: parsed.part,
    sectionSlug: parsed.sectionSlug,
  };
}

export function parseRoutePath(pathname: string): ParsedRoute {
  let decoded = '/';
  try {
    decoded = decodeURIComponent(pathname || '/');
  } catch {
    decoded = pathname || '/';
  }

  let clean = decoded
    .replace(/\?.*$/, '')
    .replace(/#.*$/, '')
    .replace(/\/index\.html$/i, '')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');

  if (!clean) {
    return { part: null, sectionSlug: null };
  }

  const rawParts = clean.split('/').filter(Boolean);
  // Gracefully strip leading /es or /en locale prefix if present
  const parts =
    rawParts[0] && (rawParts[0].toLowerCase() === 'es' || rawParts[0].toLowerCase() === 'en')
      ? rawParts.slice(1)
      : rawParts;

  if (parts.length === 0) {
    return { part: null, sectionSlug: null };
  }

  const firstSlug = slugifyText(parts[0]);
  const matchedPart = REVERSE_PART_SLUGS[firstSlug] ?? null;
  const secondRaw = parts.length >= 2 ? parts.slice(1).join('/') : null;
  const sectionSlug = secondRaw ? slugifyText(secondRaw) : null;

  if (matchedPart !== null) {
    return { part: matchedPart, sectionSlug: sectionSlug || null };
  }

  // Fallback: single segment might match a known alias inside full phrase
  for (const [alias, partNum] of Object.entries(PART_ALIASES)) {
    if (firstSlug === alias || firstSlug.includes(alias)) {
      return { part: partNum, sectionSlug: sectionSlug || null };
    }
  }

  return { part: null, sectionSlug: null };
}

export function resolveSectionIdFromSlug(
  part: number,
  sectionSlug: string,
  entries: RouteEntryLike[]
): string | null {
  if (!sectionSlug || !entries.length) return null;
  const target = slugifyText(sectionSlug);
  if (!target) return null;

  // 1. Exact id or slugified id match
  for (const en of entries) {
    if (en.id.toLowerCase() === target || slugifyText(en.id) === target) {
      return en.id;
    }
  }

  // 2. Exact label slug match (or truncated 64-char match from buildSectionSlug)
  for (const en of entries) {
    const lblSlug = slugifyText(en.label);
    const truncated = lblSlug.length > 64 ? lblSlug.slice(0, 64).replace(/-+$/, '') : lblSlug;
    if (lblSlug === target || truncated === target) {
      return en.id;
    }
  }

  // 3. Prefix match on label or id slug
  for (const en of entries) {
    const lblSlug = slugifyText(en.label);
    const idSlug = slugifyText(en.id);
    if (lblSlug.startsWith(target) || idSlug.startsWith(target)) {
      return en.id;
    }
  }

  // 4. Special Part III chord bible deep links: /biblioteca-de-acordes/maj7 -> sec-chords-gallery
  if (part === 3 && entries.some((e) => e.id === 'sec-chords-gallery')) {
    if (target.includes('galeria') || target.includes('acorde')) {
      return 'sec-chords-gallery';
    }
  }

  // 5. Token/substring fallback on label
  const targetTokens = target.split('-').filter((t) => t.length >= 2);
  if (targetTokens.length > 0) {
    let bestId: string | null = null;
    let bestScore = 0;
    for (const en of entries) {
      const hay = `${slugifyText(en.label)} ${slugifyText(en.id)}`;
      const hits = targetTokens.filter((t) => hay.includes(t)).length;
      if (hits > bestScore) {
        bestScore = hits;
        bestId = en.id;
      }
    }
    if (bestId && bestScore >= Math.min(targetTokens.length, 2)) {
      return bestId;
    }
  }

  return null;
}
