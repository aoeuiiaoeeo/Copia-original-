import type { BookCategory } from '../data/bookCatalog';

export type SearchItemKind =
  | 'module'
  | 'section'
  | 'chord'
  | 'scale'
  | 'orbit'
  | 'group'
  | 'study'
  | 'preset';

export interface SearchExplorerTarget {
  source:
    | 'crespo'
    | 'latarski'
    | 'scales'
    | 'cochrane'
    | 'orbits'
    | 'chords'
    | 'stump'
    | 'theory'
    | 'linear'
    | 'leavitt';
  mode?: string;
  idx?: number;
  itemId?: string;
}

export interface SearchItem {
  id: string;
  part: number;
  partRoman: string;
  partTitle: string;
  category: BookCategory;
  kind: SearchItemKind;
  title: string;
  subtitle: string;
  keywords: string;
  sectionId: string;
  routePath: string;
  highlightDomId?: string;
  warmupRoutineId?: string;
  pitchPresetId?: string;
  explorerTarget?: SearchExplorerTarget;
}

export type SearchFilterScope = 'all' | 'module' | BookCategory;

export interface RankedSearchResult {
  results: SearchItem[];
  total: number;
}

export function normalizeSearchText(input: string): string {
  return String(input || '')
    .replace(/[Δδ]/g, ' maj7 ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ø/g, ' m7b5 semidisminuido ')
    .replace(/°/g, ' dim disminuido ')
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/ª/g, 'a')
    .replace(/º/g, 'o')
    .replace(/·/g, ' ')
    .replace(/[–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function rankSearchItems(
  items: SearchItem[],
  query: string,
  scope: SearchFilterScope = 'all',
  limit = 48
): RankedSearchResult {
  const scoped = items.filter((it) => {
    if (scope === 'all') return true;
    if (scope === 'module') return it.kind === 'module';
    return it.category === scope;
  });

  const normQuery = normalizeSearchText(query);
  if (!normQuery) {
    const modulesFirst = scoped.filter((it) => it.kind === 'module');
    const rest = scope === 'all' ? [] : scoped.filter((it) => it.kind !== 'module');
    const combined = scope === 'all' ? modulesFirst : [...modulesFirst, ...rest];
    return {
      results: combined.slice(0, limit),
      total: combined.length,
    };
  }

  const tokens = normQuery.split(' ').filter(Boolean);
  const scored: Array<{ item: SearchItem; score: number }> = [];

  for (const item of scoped) {
    const nTitle = normalizeSearchText(item.title);
    const nSub = normalizeSearchText(item.subtitle);
    const nPart = normalizeSearchText(item.partTitle);
    const nKeys = normalizeSearchText(item.keywords);
    const haystack = `${nTitle} ${nSub} ${nPart} ${nKeys}`;

    let allMatch = true;
    for (const tok of tokens) {
      if (!haystack.includes(tok)) {
        allMatch = false;
        break;
      }
    }
    if (!allMatch) continue;

    let score = 0;
    if (nTitle === normQuery) score += 140;
    else if (nTitle.startsWith(normQuery)) score += 95;
    else if (nTitle.includes(normQuery)) score += 62;

    if (item.kind === 'module') score += 32;
    else if (item.kind === 'section' || item.kind === 'preset') score += 10;

    for (const tok of tokens) {
      if (nTitle.includes(tok)) {
        score += 24;
        if (new RegExp(`(^|\\s|[-/(])${escapeRegex(tok)}`).test(nTitle)) {
          score += 10;
        }
      } else if (nSub.includes(tok)) {
        score += 10;
      } else if (nPart.includes(tok)) {
        score += 8;
      } else if (nKeys.includes(tok)) {
        score += 5;
      }
    }

    // Slight preference for concise exact titles when scores tie
    score += Math.max(0, 12 - Math.floor(nTitle.length / 10));
    scored.push({ item, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.item.part !== b.item.part) return a.item.part - b.item.part;
    return a.item.title.localeCompare(b.item.title, 'es');
  });

  return {
    results: scored.slice(0, limit).map((s) => s.item),
    total: scored.length,
  };
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export function splitHighlightSegments(text: string, query: string): HighlightSegment[] {
  const rawTokens = String(query || '')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (!text || rawTokens.length === 0) {
    return [{ text, match: false }];
  }

  // Build accent-insensitive regex map for common Spanish vowels + n
  const accentize = (tok: string) =>
    tok
      .replace(/[aá]/gi, '[aá]')
      .replace(/[eé]/gi, '[eé]')
      .replace(/[ií]/gi, '[ií]')
      .replace(/[oó]/gi, '[oó]')
      .replace(/[uúü]/gi, '[uúü]')
      .replace(/[nñ]/gi, '[nñ]');

  const pattern = new RegExp(`(${rawTokens.map(accentize).join('|')})`, 'gi');
  const parts = text.split(pattern);
  if (parts.length <= 1) return [{ text, match: false }];

  const segments: HighlightSegment[] = [];
  parts.forEach((p, idx) => {
    if (!p) return;
    segments.push({ text: p, match: idx % 2 === 1 });
  });
  return segments;
}
