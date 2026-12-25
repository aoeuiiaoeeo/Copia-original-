import React, { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, FileText, Search, X } from 'lucide-react';
import { REPO_PDF_RESOURCES } from '../engine/workbookEngine';

interface PdfsModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPart?: (part: number) => void;
  onOpenPart10?: () => void;
  onOpenPart11?: () => void;
  onOpenPart12?: () => void;
  onOpenPart13?: () => void;
}

function resolvePdfHref(url: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${base}${normalized}`;
}

export const PdfsModal: React.FC<PdfsModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredAvailable = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REPO_PDF_RESOURCES;
    return REPO_PDF_RESOURCES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.section.toLowerCase().includes(q) ||
        r.downloadName.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#06030e]/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdfsModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white/95 dark:bg-[#130e24]/95 backdrop-blur-xl text-slate-900 dark:text-violet-50 border border-violet-200/80 dark:border-violet-400/25 shadow-2xl shadow-violet-950/30 overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-violet-100 dark:border-violet-400/15 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-violet-100/80 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-400/30 flex items-center justify-center text-violet-700 dark:text-violet-300">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 id="pdfsModalTitle" className="font-display text-base font-bold tracking-tight">
                PDFs y Libros de la Biblioteca
              </h2>
              <p className="text-xs text-slate-500 dark:text-violet-300/70">
                {REPO_PDF_RESOURCES.length} PDFs listos para ver y descargar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de PDFs"
            className="p-1.5 rounded-xl text-slate-500 dark:text-violet-300 hover:bg-violet-100/60 dark:hover:bg-violet-500/20 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-violet-100 dark:border-violet-400/15 bg-violet-50/45 dark:bg-[#0d091b]/60 shrink-0 space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-violet-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por autor, libro o archivo..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#191331] border border-violet-200/80 dark:border-violet-400/20 text-slate-900 dark:text-violet-50 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-violet-300/70">
            <strong>Ver</strong> abre el PDF directamente en una pestaña nueva con el visor nativo de tu navegador. <strong>Descargar</strong> guarda el archivo PDF en tu dispositivo.
          </p>
        </div>

        <div className="px-5 py-2 overflow-y-auto flex-1">
          {filteredAvailable.length > 0 ? (
            <div className="mb-3">
              <div className="pt-2 pb-1.5 flex items-center justify-between border-b border-violet-100 dark:border-violet-400/15">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  PDFs disponibles ({filteredAvailable.length})
                </span>
              </div>
              <div className="divide-y divide-violet-100/80 dark:divide-violet-400/10">
                {filteredAvailable.map((item) => {
                  const href = resolvePdfHref(item.url);
                  return (
                    <div
                      key={item.file}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                          {item.section}
                        </div>
                        <div className="font-semibold text-sm text-slate-900 dark:text-violet-50 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] font-mono-tab text-slate-500 dark:text-violet-300/65 truncate">
                          {item.downloadName}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900 dark:bg-violet-500/20 hover:bg-slate-800 dark:hover:bg-violet-500/30 text-white dark:text-violet-100 border border-transparent dark:border-violet-400/25 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Ver
                        </a>
                        <a
                          href={href}
                          download={item.downloadName}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-sm shadow-violet-600/25 transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-violet-300/70">
              No se encontraron documentos que coincidan con &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
