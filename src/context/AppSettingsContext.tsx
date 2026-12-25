import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getSeoMetaForRoute, tLabel, type AppLocale } from '../i18n/dictionary';
import { applyDomLocale } from '../i18n/domTranslator';
import {
  getCurrentNotation,
  setCurrentNotation,
  subscribeNotation,
  type NoteNotation,
} from '../utils/musicNotation';
import { extractLocaleFromPath } from '../utils/urlRouter';

interface InitialI18nPayload {
  locale?: AppLocale;
  part?: number | null;
  siteName?: string;
  title?: string;
  description?: string;
  ssrInjected?: boolean;
}

declare global {
  interface Window {
    __INITIAL_I18N__?: InitialI18nPayload;
  }
}

const LOCALE_STORAGE_KEY = 'guitar_workbook_locale_v1';

function detectInitialLocale(): AppLocale {
  if (typeof window === 'undefined') return 'es';
  // 1. Explicit URL prefix (/en/... or /es/...) always wins
  const fromPath = extractLocaleFromPath(window.location.pathname);
  if (fromPath) return fromPath;
  // 2. Server-injected SSR payload
  const fromSsr = window.__INITIAL_I18N__?.locale;
  if (fromSsr === 'en' || fromSsr === 'es') return fromSsr;
  // 3. Stored preference
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore storage restrictions
  }
  return 'es';
}

interface AppSettingsContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  toggleLocale: () => void;
  notation: NoteNotation;
  setNotation: (next: NoteNotation) => void;
  toggleNotation: () => void;
  t: (esText: string, explicitEn?: string) => string;
  syncDocumentMeta: (part: number | null) => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export const AppSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<AppLocale>(() => detectInitialLocale());
  const [notation, setNotationState] = useState<NoteNotation>(() => getCurrentNotation());

  // Sync notation with global store (so non-React engines can also read/subscribe)
  useEffect(() => {
    return subscribeNotation((next) => setNotationState(next));
  }, []);

  // Apply <html lang> + reversible DOM translation whenever locale changes
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore
    }
    applyDomLocale(locale);
  }, [locale]);

  // Listen for browser back/forward navigating between /es/... and /en/...
  useEffect(() => {
    const onPopState = () => {
      const fromPath = extractLocaleFromPath(window.location.pathname);
      if (fromPath) {
        setLocaleState((prev) => (prev === fromPath ? prev : fromPath));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setLocale = useCallback((next: AppLocale) => {
    if (next !== 'es' && next !== 'en') return;
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'es' ? 'en' : 'es'));
  }, []);

  const setNotation = useCallback((next: NoteNotation) => {
    setCurrentNotation(next);
    setNotationState(next);
  }, []);

  const toggleNotation = useCallback(() => {
    setNotationState((prev) => {
      const next: NoteNotation = prev === 'anglo' ? 'solfege' : 'anglo';
      setCurrentNotation(next);
      return next;
    });
  }, []);

  const t = useCallback(
    (esText: string, explicitEn?: string) => tLabel(esText, locale, explicitEn),
    [locale],
  );

  const syncDocumentMeta = useCallback(
    (part: number | null) => {
      if (typeof document === 'undefined') return;
      const seo = getSeoMetaForRoute(locale, part);
      document.title = seo.title;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', seo.description);
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', seo.title);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', seo.description);
    },
    [locale],
  );

  const value = useMemo<AppSettingsContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      notation,
      setNotation,
      toggleNotation,
      t,
      syncDocumentMeta,
    }),
    [locale, setLocale, toggleLocale, notation, setNotation, toggleNotation, t, syncDocumentMeta],
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
};

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) {
    throw new Error('useAppSettings must be used within AppSettingsProvider');
  }
  return ctx;
}
