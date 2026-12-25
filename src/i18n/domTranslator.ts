// Reversible, non-destructive DOM translator for Spanish -> English.
// Architecture:
// - When locale === 'es': 100% dormant (0 observers, 0 overhead) and restores any previously translated nodes
//   from WeakMap originals so the Spanish base stays completely intact.
// - When locale === 'en': translates visible UI text nodes and selected accessibility/UI attributes
//   (placeholder, title, aria-label) using WeakMap caches and a rAF-batched MutationObserver.
// - Strictly skips data-no-translate="true", <canvas>, <script>, <style>, <code>, <pre>, <kbd>,
//   and musical symbol badges so notes/chords/SVG fretboards are never corrupted.

import { translateTextToEn, type AppLocale } from './dictionary';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CANVAS',
  'CODE',
  'PRE',
  'KBD',
  'TEXTAREA',
  'SVG',
]);

const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

// Store original Spanish text for every mutated node so ES restoration is exact & instant
const originalTextMap = new WeakMap<Text, { es: string; en: string }>();
const originalAttrMap = new WeakMap<Element, Map<string, { es: string; en: string }>>();

let activeLocale: AppLocale = 'es';
let observer: MutationObserver | null = null;
let rafId: number | null = null;
const pendingNodes = new Set<Node>();

function isInsideSkippedSubtree(node: Node | null): boolean {
  let curr: Node | null = node;
  while (curr && curr !== document.body && curr !== document.documentElement) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const el = curr as Element;
      if (SKIP_TAGS.has(el.tagName)) return true;
      if (el.getAttribute('data-no-translate') === 'true') return true;
    }
    curr = curr.parentNode;
  }
  return false;
}

function translateTextNode(textNode: Text): void {
  const current = textNode.nodeValue;
  if (!current || !current.trim()) return;
  if (isInsideSkippedSubtree(textNode.parentNode)) return;

  const existing = originalTextMap.get(textNode);
  if (existing) {
    // If React or workbookEngine replaced the nodeValue with fresh Spanish text, update stored ES
    if (current !== existing.en) {
      const nextEn = translateTextToEn(current);
      originalTextMap.set(textNode, { es: current, en: nextEn });
      if (nextEn !== current) {
        textNode.nodeValue = nextEn;
      }
    }
    return;
  }

  const nextEn = translateTextToEn(current);
  if (nextEn !== current) {
    originalTextMap.set(textNode, { es: current, en: nextEn });
    textNode.nodeValue = nextEn;
  }
}

function restoreTextNode(textNode: Text): void {
  const existing = originalTextMap.get(textNode);
  if (!existing) return;
  // Only restore if the node still holds our translated English string
  if (textNode.nodeValue === existing.en) {
    textNode.nodeValue = existing.es;
  }
  originalTextMap.delete(textNode);
}

function translateElementAttrs(el: Element): void {
  if (SKIP_TAGS.has(el.tagName) || el.getAttribute('data-no-translate') === 'true') return;
  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val || !val.trim()) continue;
    let map = originalAttrMap.get(el);
    const existing = map?.get(attr);
    if (existing) {
      if (val !== existing.en) {
        const nextEn = translateTextToEn(val);
        map!.set(attr, { es: val, en: nextEn });
        if (nextEn !== val) el.setAttribute(attr, nextEn);
      }
      continue;
    }
    const nextEn = translateTextToEn(val);
    if (nextEn !== val) {
      if (!map) {
        map = new Map();
        originalAttrMap.set(el, map);
      }
      map.set(attr, { es: val, en: nextEn });
      el.setAttribute(attr, nextEn);
    }
  }
}

function restoreElementAttrs(el: Element): void {
  const map = originalAttrMap.get(el);
  if (!map) return;
  map.forEach((entry, attr) => {
    if (el.getAttribute(attr) === entry.en) {
      el.setAttribute(attr, entry.es);
    }
  });
  originalAttrMap.delete(el);
}

function walkSubtree(root: Node, mode: 'translate' | 'restore'): void {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    if (mode === 'translate') translateTextNode(root as Text);
    else restoreTextNode(root as Text);
    return;
  }

  if (root.nodeType === Node.ELEMENT_NODE) {
    const el = root as Element;
    if (SKIP_TAGS.has(el.tagName)) return;
    if (mode === 'translate' && el.getAttribute('data-no-translate') === 'true') return;
    if (mode === 'translate') translateElementAttrs(el);
    else restoreElementAttrs(el);
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        if (SKIP_TAGS.has(el.tagName)) return NodeFilter.FILTER_REJECT;
        if (mode === 'translate' && el.getAttribute('data-no-translate') === 'true') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let current: Node | null = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      if (mode === 'translate') translateTextNode(current as Text);
      else restoreTextNode(current as Text);
    } else if (current.nodeType === Node.ELEMENT_NODE) {
      if (mode === 'translate') translateElementAttrs(current as Element);
      else restoreElementAttrs(current as Element);
    }
    current = walker.nextNode();
  }
}

function flushPending(): void {
  rafId = null;
  if (activeLocale !== 'en') {
    pendingNodes.clear();
    return;
  }
  const batch = Array.from(pendingNodes);
  pendingNodes.clear();
  for (const node of batch) {
    if (document.contains(node)) {
      walkSubtree(node, 'translate');
    }
  }
}

function scheduleNode(node: Node): void {
  pendingNodes.add(node);
  if (rafId === null) {
    rafId = window.requestAnimationFrame(flushPending);
  }
}

export function applyDomLocale(locale: AppLocale): void {
  if (typeof document === 'undefined' || !document.body) return;

  activeLocale = locale;

  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  pendingNodes.clear();

  const root = document.getElementById('root') || document.body;

  if (locale === 'es') {
    // Instantly restore any previously translated text/attributes back to original Spanish
    walkSubtree(root, 'restore');
    return;
  }

  // locale === 'en': run initial pass and attach lightweight rAF-batched observer
  walkSubtree(root, 'translate');

  observer = new MutationObserver((mutations) => {
    if (activeLocale !== 'en') return;
    for (const m of mutations) {
      if (m.type === 'characterData') {
        scheduleNode(m.target);
      } else if (m.type === 'childList') {
        m.addedNodes.forEach((n) => scheduleNode(n));
      } else if (m.type === 'attributes' && m.target.nodeType === Node.ELEMENT_NODE) {
        scheduleNode(m.target);
      }
    }
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label'],
  });
}

export function triggerDomRetranslate(): void {
  if (activeLocale === 'en' && typeof document !== 'undefined') {
    const root = document.getElementById('root') || document.body;
    if (root) scheduleNode(root);
  }
}
