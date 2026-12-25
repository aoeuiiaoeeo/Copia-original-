import React, { useState } from 'react';
import {
  ChevronDown,
  Dice5,
  FileText,
  Guitar,
  Moon,
  Music,
  PanelLeft,
  Piano,
  Printer,
  Search,
  Sun,
  Wind,
} from 'lucide-react';
import { BassStringCount, InstrumentType, LATARSKI_KEYS } from '../engine/workbookEngine';
import { BookModuleMeta } from '../data/bookCatalog';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatKeyLabel, formatNoteName } from '../utils/musicNotation';

const CostaRicaFlagIcon: React.FC = () => (
  <svg viewBox="0 0 24 18" className="w-5 h-3.5 rounded-[3px] shadow-xs ring-1 ring-black/15 shrink-0" aria-hidden="true">
    <rect width="24" height="18" fill="#002B7F" />
    <rect y="3" width="24" height="12" fill="#FFFFFF" />
    <rect y="6" width="24" height="6" fill="#CE1126" />
    <ellipse cx="7.2" cy="9" rx="1.6" ry="2.1" fill="#F5E6A8" stroke="#8C6D1F" strokeWidth="0.45" />
    <rect x="6.3" y="8.2" width="1.8" height="1.5" rx="0.4" fill="#3B82F6" />
  </svg>
);

const UkFlagIcon: React.FC = () => (
  <svg viewBox="0 0 24 18" className="w-5 h-3.5 rounded-[3px] shadow-xs ring-1 ring-black/15 shrink-0" aria-hidden="true">
    <clipPath id="uk-flag-clip">
      <rect width="24" height="18" rx="1.5" />
    </clipPath>
    <g clipPath="url(#uk-flag-clip)">
      <rect width="24" height="18" fill="#012169" />
      <path d="M0,0 L24,18 M24,0 L0,18" stroke="#FFFFFF" strokeWidth="3.6" />
      <path d="M0,0 L24,18 M24,0 L0,18" stroke="#C8102E" strokeWidth="1.5" />
      <path d="M12,0 V18 M0,9 H24" stroke="#FFFFFF" strokeWidth="5.4" />
      <path d="M12,0 V18 M0,9 H24" stroke="#C8102E" strokeWidth="3.2" />
    </g>
  </svg>
);

interface TopBarProps {
  activeBook: BookModuleMeta;
  instrument: InstrumentType;
  onInstrumentChange: (inst: InstrumentType) => void;
  bassStrings: BassStringCount;
  keyPc: number;
  onKeyPcChange: (pc: number) => void;
  onOpenSearch: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenPdfs: () => void;
  onRandomJump: () => void;
  onPrint: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeBook,
  instrument,
  onInstrumentChange,
  bassStrings,
  keyPc,
  onKeyPcChange,
  onOpenSearch,
  darkMode,
  onToggleDarkMode,
  sidebarOpen,
  onToggleSidebar,
  onOpenPdfs,
  onRandomJump,
  onPrint,
}) => {
  const [rolling, setRolling] = useState(false);
  const { locale, toggleLocale, notation } = useAppSettings();
  const isPiano = instrument === 'piano';
  const isBass = instrument === 'bass';
  const isHarmonica = instrument === 'harmonica';
  const activeKeyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) ?? LATARSKI_KEYS[0];
  const shortKeyLabel = formatNoteName(activeKeyObj.sym, notation);

  const handleDiceClick = () => {
    setRolling(true);
    onRandomJump();
    window.setTimeout(() => setRolling(false), 320);
  };

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-violet-200/75 dark:border-violet-400/20 bg-white/85 dark:bg-[#0d091a]/88 backdrop-blur-xl shadow-[0_1px_16px_rgba(91,33,182,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
      <div className="h-full max-w-full px-3 sm:px-5 flex items-center justify-between gap-2.5">
        {/* Zone 1: Sidebar toggle + Editorial Brand + Active Book Breadcrumb */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Ocultar biblioteca lateral' : 'Mostrar biblioteca lateral'}
            title={sidebarOpen ? 'Ocultar índice' : 'Mostrar índice'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-600 dark:text-violet-200/80 hover:bg-violet-50 dark:hover:bg-violet-500/15 border border-violet-200/80 dark:border-violet-400/25 bg-white/80 dark:bg-[#17112b]/80 transition shrink-0 cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-slate-50 truncate">
                Cuaderno de Estudio
              </span>
              <span className="hidden md:inline text-violet-300 dark:text-violet-700">/</span>
              <span className="hidden md:inline text-xs font-bold text-violet-700 dark:text-violet-300 truncate">
                Parte {activeBook.roman} ·{' '}
                {activeBook.part === 4
                  ? isPiano
                    ? 'Teclado Completo'
                    : isHarmonica
                    ? 'Armónica Completa'
                    : isBass
                    ? `Diapasón Bajo (${bassStrings}c)`
                    : activeBook.shortTitle
                  : activeBook.shortTitle}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-500 dark:text-violet-200/55 truncate">
              {activeBook.author} · {activeBook.stats}
            </p>
          </div>
        </div>

        {/* Zone 2: Core Musical Controls (Instrument, Global Key, View Scope) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Instrument Segmented Toggle (active shows icon + name; inactive shows icon only) */}
          <div
            role="group"
            aria-label="Instrumento"
            className="inline-flex items-center rounded-full bg-violet-50/90 dark:bg-[#151029]/95 p-0.5 border border-violet-200/80 dark:border-violet-400/25 text-xs font-semibold shadow-inner shadow-violet-900/5"
          >
            <button
              type="button"
              onClick={() => onInstrumentChange('guitar')}
              aria-label="Guitarra"
              title="Guitarra"
              className={`inline-flex items-center gap-1.5 rounded-full transition cursor-pointer ${
                instrument === 'guitar'
                  ? 'px-2.5 sm:px-3 py-1.5 bg-white dark:bg-violet-600/45 text-violet-800 dark:text-violet-100 shadow-xs ring-1 ring-violet-200/90 dark:ring-violet-400/40'
                  : 'px-2 py-1.5 text-slate-600 dark:text-violet-200/65 hover:text-violet-800 dark:hover:text-violet-100'
              }`}
            >
              <Guitar className="w-3.5 h-3.5 shrink-0" />
              {instrument === 'guitar' && <span className="hidden sm:inline">Guitarra</span>}
            </button>
            <button
              type="button"
              onClick={() => onInstrumentChange('bass')}
              aria-label="Bajo"
              title="Bajo"
              className={`inline-flex items-center gap-1.5 rounded-full transition cursor-pointer ${
                isBass
                  ? 'px-2.5 sm:px-3 py-1.5 bg-white dark:bg-violet-600/45 text-violet-800 dark:text-violet-100 shadow-xs ring-1 ring-violet-200/90 dark:ring-violet-400/40'
                  : 'px-2 py-1.5 text-slate-600 dark:text-violet-200/65 hover:text-violet-800 dark:hover:text-violet-100'
              }`}
            >
              <Music className="w-3.5 h-3.5 shrink-0" />
              {isBass && <span className="hidden sm:inline">Bajo</span>}
            </button>
            <button
              type="button"
              onClick={() => onInstrumentChange('piano')}
              aria-label="Piano"
              title="Piano"
              className={`inline-flex items-center gap-1.5 rounded-full transition cursor-pointer ${
                isPiano
                  ? 'px-2.5 sm:px-3 py-1.5 bg-white dark:bg-violet-600/45 text-violet-800 dark:text-violet-100 shadow-xs ring-1 ring-violet-200/90 dark:ring-violet-400/40'
                  : 'px-2 py-1.5 text-slate-600 dark:text-violet-200/65 hover:text-violet-800 dark:hover:text-violet-100'
              }`}
            >
              <Piano className="w-3.5 h-3.5 shrink-0" />
              {isPiano && <span className="hidden sm:inline">Piano</span>}
            </button>
            <button
              type="button"
              onClick={() => onInstrumentChange('harmonica')}
              aria-label="Armónica"
              title="Armónica"
              className={`inline-flex items-center gap-1.5 rounded-full transition cursor-pointer ${
                isHarmonica
                  ? 'px-2.5 sm:px-3 py-1.5 bg-white dark:bg-violet-600/45 text-violet-800 dark:text-violet-100 shadow-xs ring-1 ring-violet-200/90 dark:ring-violet-400/40'
                  : 'px-2 py-1.5 text-slate-600 dark:text-violet-200/65 hover:text-violet-800 dark:hover:text-violet-100'
              }`}
            >
              <Wind className="w-3.5 h-3.5 shrink-0" />
              {isHarmonica && <span className="hidden sm:inline">Armónica</span>}
            </button>
          </div>

          {/* Global Key Selector (compact bubble hugging active short note) */}
          <div
            title="Tonalidad"
            className="relative inline-flex items-center gap-1 rounded-full bg-violet-50/90 dark:bg-[#151029]/95 h-9 px-2.5 border border-violet-200/80 dark:border-violet-400/25 text-xs focus-within:ring-2 focus-within:ring-violet-500/40 shrink-0"
          >
            <span
              data-no-translate="true"
              className="text-violet-800 dark:text-sky-300 font-bold font-mono-tab text-xs leading-none whitespace-nowrap"
            >
              {shortKeyLabel}
            </span>
            <ChevronDown className="w-3 h-3 text-violet-500 dark:text-sky-300/80 shrink-0 pointer-events-none" />
            <select
              aria-label="Tonalidad global"
              data-no-translate="true"
              value={keyPc}
              onChange={(e) => onKeyPcChange(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              {LATARSKI_KEYS.map((k) => (
                <option key={k.pc} value={k.pc} className="bg-white dark:bg-[#130e24] text-slate-900 dark:text-slate-100">
                  {formatKeyLabel(k.pc, notation)}
                </option>
              ))}
            </select>
          </div>

          {/* Global Search Trigger (icon only) */}
          <button
            type="button"
            onClick={onOpenSearch}
            title="Buscar en toda la biblioteca"
            aria-label="Buscar en toda la biblioteca"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-violet-50/90 dark:bg-[#151029]/95 hover:bg-violet-100/90 dark:hover:bg-violet-500/20 border border-violet-200/80 dark:border-violet-400/25 text-violet-600 dark:text-violet-300 hover:text-violet-900 dark:hover:text-white transition shadow-inner shadow-violet-900/5 cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Zone 3: Random Jump + Language + Theme + PDFs + Print */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDiceClick}
            title="Ir a cualquier parte y apartado al azar"
            aria-label="Ir a cualquier parte y apartado al azar"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/20 border border-violet-200/80 dark:border-violet-400/25 bg-white/80 dark:bg-[#17112b]/80 transition cursor-pointer"
          >
            <Dice5
              className={`w-4 h-4 transition-transform duration-300 ${
                rolling ? 'rotate-180 scale-110' : ''
              }`}
            />
          </button>

          <button
            type="button"
            data-testid="lang-toggle-btn"
            data-no-translate="true"
            onClick={toggleLocale}
            title={locale === 'es' ? 'Español (CR) — Cambiar a English (UK)' : 'English (UK) — Switch to Español (CR)'}
            aria-label={locale === 'es' ? 'Cambiar idioma a inglés' : 'Switch language to Spanish'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-violet-50 dark:hover:bg-violet-500/20 border border-violet-200/80 dark:border-violet-400/25 bg-white/80 dark:bg-[#17112b]/80 transition cursor-pointer"
          >
            {locale === 'es' ? <CostaRicaFlagIcon /> : <UkFlagIcon />}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            title={darkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Nocturno'}
            aria-label={darkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Nocturno'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-700 dark:text-amber-300 hover:bg-violet-50 dark:hover:bg-violet-500/20 border border-violet-200/80 dark:border-violet-400/25 bg-white/80 dark:bg-[#17112b]/80 transition cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenPdfs}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-slate-700 dark:text-violet-100 hover:bg-violet-50 dark:hover:bg-violet-500/20 border border-violet-200/80 dark:border-violet-400/25 bg-white/80 dark:bg-[#17112b]/80 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-violet-600 dark:text-cyan-300" />
            <span className="hidden md:inline">PDFs</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            title="Imprimir"
            aria-label="Imprimir"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-500 hover:from-violet-500 hover:via-indigo-500 hover:to-blue-400 text-white transition shadow-md shadow-violet-600/25 dark:shadow-violet-600/35 cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
