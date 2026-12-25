import React, { useEffect, useRef } from 'react';
import { formatKeyLabel, type NoteNotation } from '../utils/musicNotation';
import {
  BassStringCount,
  CHORD_LIBRARY_CATALOG,
  InstrumentType,
  LATARSKI_KEYS,
  applyViewModeVisibility,
  hydrateSectionIfNeeded,
  renderActiveBookIntoDOM,
  setChordsFamilyInEngine,
  setCochraneActionInEngine,
  setWarmupRoutineInEngine,
  toggleL20AnswersInEngine,
  triggerMetroSyncForButton,
} from '../engine/workbookEngine';

import {
  TabPlaybackEvent,
  getActiveTabScope,
  playChordProgression,
  playChordStrum,
  playMidiNote,
  playScaleSequence,
  startTabPlayback,
  stopAllAudio,
  stopTabPlayback,
  updateActiveTabSettings,
} from '../engine/audioSynth';

interface BookStageProps {
  activePart: number;
  keyPc: number;
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc: number;
  viewMode: 'all' | 'single';
  darkMode: boolean;
  highlightKey: string;
  notation: NoteNotation;
  activeSectionId: string;
  onJumpToSection: (sectionId: string) => void;
  onKeyPcChange: (pc: number) => void;
  onOpenChordInExplorer: (typeId: string, pc: number, style: 'open' | 'triads' | 'barre' | 'seventh') => void;
  onOpenScaleInPart7?: (scaleId: string, rootPc: number) => void;
  onSidebarRefresh: () => void;
}

const escapeAttr = (val: string) =>
  typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
    ? CSS.escape(val)
    : val.replace(/"/g, '\\"');

const clearScopeHighlights = (scopeEl: Element | null) => {
  if (!scopeEl) return;
  scopeEl
    .querySelectorAll('.tab-col-active, .piano-step-active, .piano-key-active')
    .forEach((el) => el.classList.remove('tab-col-active', 'piano-step-active', 'piano-key-active'));
};

export const BookStage: React.FC<BookStageProps> = ({
  activePart,
  keyPc,
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc,
  viewMode,
  darkMode,
  highlightKey,
  notation,
  activeSectionId,
  onJumpToSection,
  onKeyPcChange,
  onOpenChordInExplorer,
  onOpenScaleInPart7,
  onSidebarRefresh,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];
  const displayKeyName = formatKeyLabel(keyObj.pc, notation);

  // Stop any playing audio when switching parts, instrument, key, or tuning, and on unmount
  useEffect(() => {
    stopAllAudio();
    return () => {
      stopAllAudio();
    };
  }, [activePart, instrument, bassStrings, keyPc, tuningId, harmonicaKeyPc]);

  // Keep Songsterr play/stop button visuals synced with global playback state
  useEffect(() => {
    const onPlayerState = (e: Event) => {
      const detail = (e as CustomEvent<{ scopeKey: string | null; playing: boolean }>).detail;
      const root = stageRef.current;
      if (!root) return;
      root.querySelectorAll<HTMLButtonElement>('[data-tab-play-key]').forEach((btn) => {
        if (!btn.dataset.origLabel && btn.textContent && !btn.textContent.includes('Detener')) {
          btn.dataset.origLabel = btn.textContent.trim();
        }
        const isThisPlaying = !!(detail?.playing && btn.dataset.tabPlayKey === detail.scopeKey);
        btn.classList.toggle('songsterr-playing-btn', isThisPlaying);
        btn.textContent = isThisPlaying
          ? '■ Detener'
          : btn.dataset.origLabel || (instrument === 'piano' ? '▶ Escuchar Secuencia' : instrument === 'harmonica' ? '▶ Escuchar Armónica' : '▶ Escuchar TAB');
      });
    };
    window.addEventListener('songsterr:state', onPlayerState);
    return () => window.removeEventListener('songsterr:state', onPlayerState);
  }, [instrument]);

  // Re-render the active book module into its dedicated DOM container whenever musical parameters change
  useEffect(() => {
    if (activePart === 4) return;
    renderActiveBookIntoDOM(activePart);
    if (viewMode === 'single' && activeSectionId) {
      hydrateSectionIfNeeded(activeSectionId);
    }
  }, [activePart, keyPc, instrument, bassStrings, tuningId, pianoOctaves, harmonicaKeyPc, viewMode, darkMode, highlightKey, notation, activeSectionId]);

  // Delegated click handler for all interactive buttons, Songsterr TAB player, and clickable notes inside the 8 book renderers
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element | null;
    if (!target) return;

    // 1. Universal Escuchar Audio buttons (scales, arpeggios, chords, progressions)
    const audioBtn = target.closest<HTMLElement>('[data-play-audio="1"]');
    if (audioBtn) {
      stopTabPlayback();
      const mode = audioBtn.dataset.playMode || 'scale';
      const raw = audioBtn.dataset.playMidis || '';
      if (mode === 'progression') {
        const chords = raw
          .split(';')
          .map((grp) =>
            grp
              .split(',')
              .map((v) => Number(v.trim()))
              .filter(Number.isFinite)
          )
          .filter((arr) => arr.length > 0);
        if (chords.length) playChordProgression(chords, instrument, 0.85);
      } else {
        const midis = raw
          .split(',')
          .map((v) => Number(v.trim()))
          .filter(Number.isFinite);
        if (midis.length) {
          if (mode === 'chord') {
            playChordStrum(midis, instrument, 0);
          } else {
            playScaleSequence(midis, instrument, 0.2);
          }
        }
      }
      return;
    }

    // 2. Songsterr TAB Play / Stop toggle
    const tabPlayBtn = target.closest<HTMLElement>('[data-tab-play-key]');
    if (tabPlayBtn && tabPlayBtn.dataset.tabPlayKey) {
      const scopeKey = tabPlayBtn.dataset.tabPlayKey;
      if (getActiveTabScope() === scopeKey) {
        stopTabPlayback();
        return;
      }
      const root = stageRef.current;
      if (!root) return;
      const scopeEl = root.querySelector(`[data-sync-scope="${escapeAttr(scopeKey)}"]`);
      if (!scopeEl) return;

      const tabCols = Array.from(scopeEl.querySelectorAll('.tab-col[data-col-idx]'));
      const stepEls = tabCols.length
        ? tabCols
        : Array.from(scopeEl.querySelectorAll('.piano-step[data-col-idx]'));

      const events: TabPlaybackEvent[] = stepEls.map((el, i) => {
        const idxAttr = el.getAttribute('data-col-idx');
        const idx = idxAttr !== null ? Number(idxAttr) : i;
        const durBeats = parseFloat(el.getAttribute('data-dur-beats') || '0.5') || 0.5;
        const isRest = el.getAttribute('data-is-rest') === '1';
        const midis = (el.getAttribute('data-midis') || '')
          .split(',')
          .map((s) => Number(s.trim()))
          .filter(Number.isFinite);
        return {
          idx: Number.isFinite(idx) ? idx : i,
          durBeats,
          isRest,
          midis,
          pm: el.getAttribute('data-pm') === '1',
          tech: el.getAttribute('data-tech') || undefined,
          bend: el.getAttribute('data-bend') || undefined,
          accent: el.getAttribute('data-accent') === '1',
          percussive: el.getAttribute('data-percussive') === '1',
        };
      });

      if (!events.length) return;

      const barEl = root.querySelector(`[data-tab-bar="${escapeAttr(scopeKey)}"]`);
      const bpm = Number(tabPlayBtn.dataset.tabBpm) || 100;
      const activeSpeedEl = barEl?.querySelector<HTMLElement>('[data-tab-speed].bg-amber-600');
      const speed = parseFloat(activeSpeedEl?.dataset.tabSpeed || '1') || 1;
      const loopEl = barEl?.querySelector<HTMLElement>('[data-tab-loop]');
      const loop = loopEl ? loopEl.dataset.tabLoop === '1' : true;
      const clickEl = barEl?.querySelector<HTMLElement>('[data-tab-click]');
      const click = clickEl ? clickEl.dataset.tabClick === '1' : false;

      startTabPlayback({
        scopeKey,
        events,
        bpm,
        speed,
        loop,
        click,
        instrument,
        onStep: (ev) => {
          clearScopeHighlights(scopeEl);
          scopeEl
            .querySelectorAll(`.tab-col[data-col-idx="${ev.idx}"]`)
            .forEach((c) => c.classList.add('tab-col-active'));
          scopeEl
            .querySelectorAll(`.piano-step[data-col-idx="${ev.idx}"]`)
            .forEach((c) => c.classList.add('piano-step-active'));
          if (!ev.isRest && ev.midis.length) {
            ev.midis.forEach((m) => {
              scopeEl
                .querySelectorAll(`[data-piano-midi="${m}"], [data-harmonica-midi="${m}"]`)
                .forEach((k) => k.classList.add('piano-key-active'));
            });
          }
        },
        onStop: () => {
          clearScopeHighlights(scopeEl);
        },
      });
      return;
    }

    // 3. Songsterr Speed buttons (0.5× / 0.75× / 1×)
    const speedBtn = target.closest<HTMLElement>('[data-tab-speed]');
    if (speedBtn && speedBtn.dataset.tabTarget) {
      const targetKey = speedBtn.dataset.tabTarget;
      const speed = parseFloat(speedBtn.dataset.tabSpeed || '1') || 1;
      const barEl = stageRef.current?.querySelector(`[data-tab-bar="${escapeAttr(targetKey)}"]`);
      barEl?.querySelectorAll<HTMLElement>('[data-tab-speed]').forEach((b) => {
        const active = b === speedBtn;
        b.classList.toggle('bg-amber-600', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('text-stone-600', !active);
        b.classList.toggle('dark:text-slate-300', !active);
      });
      if (getActiveTabScope() === targetKey) {
        updateActiveTabSettings({ speed });
      }
      return;
    }

    // 4. Songsterr Loop toggle
    const loopBtn = target.closest<HTMLElement>('[data-tab-loop]');
    if (loopBtn && loopBtn.dataset.tabTarget) {
      const targetKey = loopBtn.dataset.tabTarget;
      const nextLoop = loopBtn.dataset.tabLoop !== '1';
      loopBtn.dataset.tabLoop = nextLoop ? '1' : '0';
      loopBtn.classList.toggle('bg-amber-100', nextLoop);
      loopBtn.classList.toggle('dark:bg-amber-950/60', nextLoop);
      loopBtn.classList.toggle('border-amber-400', nextLoop);
      loopBtn.classList.toggle('dark:border-amber-700', nextLoop);
      loopBtn.classList.toggle('text-amber-900', nextLoop);
      loopBtn.classList.toggle('dark:text-amber-300', nextLoop);
      loopBtn.classList.toggle('bg-white', !nextLoop);
      loopBtn.classList.toggle('dark:bg-slate-900', !nextLoop);
      loopBtn.classList.toggle('border-stone-300', !nextLoop);
      loopBtn.classList.toggle('dark:border-slate-700', !nextLoop);
      loopBtn.classList.toggle('text-stone-600', !nextLoop);
      loopBtn.classList.toggle('dark:text-slate-400', !nextLoop);
      if (getActiveTabScope() === targetKey) {
        updateActiveTabSettings({ loop: nextLoop });
      }
      return;
    }

    // 5. Songsterr Click track toggle
    const clickBtn = target.closest<HTMLElement>('[data-tab-click]');
    if (clickBtn && clickBtn.dataset.tabTarget) {
      const targetKey = clickBtn.dataset.tabTarget;
      const nextClick = clickBtn.dataset.tabClick !== '1';
      clickBtn.dataset.tabClick = nextClick ? '1' : '0';
      clickBtn.classList.toggle('bg-amber-100', nextClick);
      clickBtn.classList.toggle('dark:bg-amber-950/60', nextClick);
      clickBtn.classList.toggle('border-amber-400', nextClick);
      clickBtn.classList.toggle('dark:border-amber-700', nextClick);
      clickBtn.classList.toggle('text-amber-900', nextClick);
      clickBtn.classList.toggle('dark:text-amber-300', nextClick);
      clickBtn.classList.toggle('bg-white', !nextClick);
      clickBtn.classList.toggle('dark:bg-slate-900', !nextClick);
      clickBtn.classList.toggle('border-stone-300', !nextClick);
      clickBtn.classList.toggle('dark:border-slate-700', !nextClick);
      clickBtn.classList.toggle('text-stone-600', !nextClick);
      clickBtn.classList.toggle('dark:text-slate-400', !nextClick);
      if (getActiveTabScope() === targetKey) {
        updateActiveTabSettings({ click: nextClick });
      }
      return;
    }

    const jumpBtn = target.closest<HTMLElement>('[data-jump-id]');
    if (jumpBtn && jumpBtn.dataset.jumpId) {
      onJumpToSection(jumpBtn.dataset.jumpId);
      return;
    }

    const metroBtn = target.closest<HTMLElement>('[data-load-metro-bpm]');
    if (metroBtn) {
      stopTabPlayback();
      triggerMetroSyncForButton(metroBtn);
      return;
    }

    const wuBtn = target.closest<HTMLElement>('[data-warmup-routine]');
    if (wuBtn && wuBtn.dataset.warmupRoutine) {
      stopAllAudio();
      setWarmupRoutineInEngine(wuBtn.dataset.warmupRoutine);
      onSidebarRefresh();
      return;
    }

    const quickKeyBtn = target.closest<HTMLElement>('[data-chords-quick-key]');
    if (quickKeyBtn && quickKeyBtn.dataset.chordsQuickKey !== undefined) {
      onKeyPcChange(parseInt(quickKeyBtn.dataset.chordsQuickKey, 10) || 0);
      return;
    }

    const openFbBtn = target.closest<HTMLElement>('[data-open-in-fb-chord]');
    if (openFbBtn && openFbBtn.dataset.openInFbChord) {
      const typeId = openFbBtn.dataset.openInFbChord;
      const chordKeyPc = parseInt(openFbBtn.dataset.openInFbKey || String(keyPc), 10) || 0;
      const style = (openFbBtn.dataset.openInFbStyle || 'triads') as 'open' | 'triads' | 'barre' | 'seventh';
      onOpenChordInExplorer(typeId, chordKeyPc, style);
      return;
    }

    const openScaleBtn = target.closest<HTMLElement>('[data-open-scale-part7]');
    if (openScaleBtn && openScaleBtn.dataset.openScalePart7 && onOpenScaleInPart7) {
      const scaleId = openScaleBtn.dataset.openScalePart7;
      const scaleRootPc = parseInt(openScaleBtn.dataset.openScaleKey || String(keyPc), 10) || 0;
      onOpenScaleInPart7(scaleId, scaleRootPc);
      return;
    }

    if (target.closest('#toggleAnswersBtn')) {
      toggleL20AnswersInEngine();
      return;
    }

    const famBtn = target.closest<HTMLElement>('[data-chords-fam]');
    if (famBtn) {
      setChordsFamilyInEngine(famBtn.dataset.chordsFam || 'all');
      return;
    }

    const cochChap = target.closest<HTMLElement>('[data-coch-chap]');
    if (cochChap && cochChap.dataset.cochChap) {
      setCochraneActionInEngine('chapter', cochChap.dataset.cochChap);
      return;
    }

    const cochMode = target.closest<HTMLElement>('[data-coch-mode]');
    if (cochMode && cochMode.dataset.cochMode !== undefined) {
      setCochraneActionInEngine('mode', cochMode.dataset.cochMode);
      return;
    }

    const cochPickGrp = target.closest<HTMLElement>('[data-coch-pick-group]');
    if (cochPickGrp && cochPickGrp.dataset.cochPickGroup) {
      setCochraneActionInEngine(
        'pickGroup',
        cochPickGrp.dataset.cochPickGroup,
        cochPickGrp.dataset.cochPickMode || '0'
      );
      onJumpToSection('sec-cochrane-explorer');
      return;
    }

    const cochSupOff = target.closest<HTMLElement>('[data-coch-super-off]');
    if (cochSupOff && cochSupOff.dataset.cochSuperOff !== undefined) {
      setCochraneActionInEngine('superOffset', cochSupOff.dataset.cochSuperOff);
      return;
    }

    const cochCyc = target.closest<HTMLElement>('[data-coch-cycle]');
    if (cochCyc && cochCyc.dataset.cochCycle) {
      setCochraneActionInEngine('cycle', cochCyc.dataset.cochCycle);
      return;
    }

    const jumpCochBtn = target.closest<HTMLElement>('[data-jump-coch-mode]');
    if (jumpCochBtn && jumpCochBtn.dataset.jumpCochMode) {
      const [gId, mIdx] = jumpCochBtn.dataset.jumpCochMode.split('::');
      const secId = `sec-coch-${gId}`;
      onJumpToSection(secId);
      requestAnimationFrame(() => {
        const modeEl =
          document.getElementById(`coch-mode-${gId}-${mIdx}`) || document.getElementById(secId);
        if (modeEl) {
          hydrateSectionIfNeeded(secId);
          modeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return;
    }

    // 6. Click any TAB column or Piano exercise step to hear that step immediately
    const stepCol = target.closest('.tab-col[data-midis], .piano-step[data-midis]');
    if (stepCol) {
      const isPerc = stepCol.getAttribute('data-percussive') === '1';
      const isRest = stepCol.getAttribute('data-is-rest') === '1';
      const midis = (stepCol.getAttribute('data-midis') || '')
        .split(',')
        .map((s) => Number(s.trim()))
        .filter(Number.isFinite);
      if (isPerc) {
        playMidiNote(48, instrument, 0, 0.1, { percussive: true, accent: true });
      } else if (!isRest && midis.length) {
        const art = {
          pm: stepCol.getAttribute('data-pm') === '1',
          tech: stepCol.getAttribute('data-tech') || undefined,
          bend: stepCol.getAttribute('data-bend') || undefined,
          accent: stepCol.getAttribute('data-accent') === '1',
        };
        if (midis.length === 1) {
          playMidiNote(midis[0], instrument, 0, 0.85, art);
        } else {
          playChordStrum(midis, instrument, 0);
        }
      }
      const cls = stepCol.classList.contains('tab-col') ? 'tab-col-active' : 'piano-step-active';
      stepCol.classList.add(cls);
      window.setTimeout(() => stepCol.classList.remove(cls), 260);
      return;
    }

    // 7. Click any SVG fretboard note dot, chord circle, orbit note, or piano key
    const midiEl = target.closest('[data-midi]');
    if (midiEl) {
      const midi = Number(midiEl.getAttribute('data-midi'));
      if (Number.isFinite(midi)) {
        playMidiNote(midi, instrument, 0, 1.05);
      }
      return;
    }
  };

  useEffect(() => {
    applyViewModeVisibility();
  }, [activePart, viewMode, activeSectionId]);

  return (
    <div ref={stageRef} onClick={handleClick} className="book-stage">
      {/* ==================== PARTE I: NÉSTOR CRESPO ==================== */}
      {activePart === 1 && (
        <div id="part1Container" className="w-full">
          <section id="sec-cover" className="lesson-card" data-part="1">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte I · Serie 20 &amp; 20 · Cuaderno de Trabajo
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                ESCALAS &amp; ARPEGIOS
              </h1>
              <p id="crespoCoverSubtitle" className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Basado en la obra original de <strong>Néstor Crespo</strong> — Edición Completa Adaptada en{' '}
                <strong>{displayKeyName}</strong>
              </p>
            </div>

            <div
              id="crespoStudyNote"
              className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-950 dark:text-amber-200 mb-5"
            >
              <strong>Cómo estudiar este cuaderno:</strong> Todos los diagramas, pentagramas y tablaturas están adaptados a la tonalidad de{' '}
              <strong>{displayKeyName}</strong> (puedes transponerlos arriba a cualquiera de las 12 tonalidades). Practica cada ejercicio primero en la{' '}
              <strong>Fórmula 1</strong> con metrónomo (respetando los rangos de BPM indicados) y luego transpórtalo a las cuatro fórmulas restantes, enlazando siempre por nota común o vecina.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1.5">
                  Bloque 1 · Fundamentos
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  L1 Mayor y Menor Antigua · L2 Arpegios Maj7 y 7 · L3 Arpegios m7 y ø · L4 Pentatónicas · L5 Blues · L6 Tríadas M/m · L7 Tríadas Aug/Dim.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1.5">
                  Bloque 2 · Modos Griegos
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  L8 Dórica y Mixolidia · L9 Lidia y Frigia · L10 Locria + Cuadro Resumen de los 7 Modos Griegos.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1.5">
                  Bloque 3 · Menor Arm. y Mel.
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  L11 Menor Armónica y Melódica · L12 Arpegios Δ(5+) y mΔ · L13 Lidia b7 · L14 Alterada · L15 Dórica b2 y Lidia Aug · L16 Mixolidia b6 y Locria #2.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1.5">
                  Bloque 4 · Simétricas y Tracks
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  L17 Disminuida · L18 Dominante Disminuida + Cuadro Simétricas · L19 Tonal y Tonal Aumentada · L20 Cuadro Maestro + 55 Tracks.
                </p>
              </div>
            </div>
          </section>
          <div id="crespoLessonsRoot" />
        </div>
      )}

      {/* ==================== PARTE II: DON LATARSKI ARPEGGIOS ==================== */}
      {activePart === 2 && (
        <div id="part2Container" className="w-full">
          <section id="sec-latarski-cover" className="lesson-card" data-part="2">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte II · The Progressive Guitarist Series (1990)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                ARPEGGIOS FOR GUITAR
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Adaptación fiel de la obra de <strong>Don Latarski</strong> — 37 Tipos de Acorde (Acorde → Arpegio → Escala / Modo) en{' '}
                <strong>{displayKeyName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">1. Forma de Acorde</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Voicing tocable en una nota por cuerda. Las cuerdas con <strong>X</strong> sobre la línea superior se silencian o no se pulsan.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">2. Arpegio (El Puente)</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Todas las notas del acorde en la misma ventana de 5 trastes, delineando la armonía con saltos interválicos.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">3. Escala / Modo</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  El patrón completo de escala o modo jazzístico emparejado por Latarski en esa misma posición del diapasón.
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-950 dark:text-amber-200 mb-5">
              <strong>Método de práctica (de izquierda a derecha):</strong> Toca primero la <strong>Forma de Acorde</strong>, inmediatamente después su{' '}
              <strong>Arpegio</strong> y por último la <strong>Escala / Modo</strong> completa en las 5 formas móviles. La cápsula en ámbar (tónica seleccionada) es tu nota de referencia para transportar cada figura a cualquier traste.
            </div>

            <div id="latarskiIndexGrid" className="grid grid-cols-1 md:grid-cols-2 gap-4" />
          </section>
          <div id="latarskiChordsRoot" />
        </div>
      )}

      {/* ==================== PARTE III: BIBLIOTECA DE ACORDES ==================== */}
      {activePart === 3 && (
        <div id="part3Container" className="w-full">
          <section id="sec-chords-cover" className="lesson-card" data-part="3">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte III · FaChords Guitar &amp; The 150 Essential Chords
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                BIBLIOTECA DE ACORDES
              </h1>
              <p id="chordsCoverSubtitle" className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Acordes abiertos, cejillas móviles (Forma E y A), acordes diatónicos de la tonalidad, galería completa de{' '}
                {CHORD_LIBRARY_CATALOG.length} especies y tabla maestra de fórmulas en <strong>{displayKeyName}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  1. Acordes Abiertos
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Posiciones fundamentales cerca de la cejuela (Mayores, Menores, 7, m7, maj7, sus2, sus4 y add9).
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  2. Cejillas Móviles (E y A)
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Formas transportables con tónica en 6.ª cuerda (Forma E) y 5.ª cuerda (Forma A) en las 12 tonalidades.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  3. Acordes de la Tonalidad
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Armonización diatónica completa (I – ii – iii – IV – V – vi – vii°) para componer y acompañar canciones.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  4. Galería y {CHORD_LIBRARY_CATALOG.length} Fórmulas
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Catálogo unificado de {CHORD_LIBRARY_CATALOG.length} especies (Mayores, Menores, Dominantes, Dism., Aum. y Power/Sus) conectado al Diapasón Completo.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5 text-xs">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  ¿Qué forma un acorde? (FaChords · Págs. 3–4)
                </h3>
                <p className="text-stone-700 dark:text-slate-300">
                  <strong>• Tónica (1):</strong> da nombre al acorde. <strong>• Tercera (3 / b3):</strong> decide si suena mayor (brillante) o menor (oscuro). <strong>• Quinta (5):</strong> aporta estabilidad.
                </p>
                <p className="text-stone-600 dark:text-slate-400">
                  Ejemplo: baja la 3.ª un traste en <strong>C</strong> (<code>E → Eb</code>) y obtienes <strong>Cm</strong>. Cuando ves la fórmula detrás de la forma, dejas de memorizar cajas aisladas.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  Carácter Sonoro por Familia (150 Essential · Pág. 3)
                </h3>
                <p className="text-stone-700 dark:text-slate-300">
                  <strong>Mayor:</strong> brillante y estable · <strong>Menor:</strong> oscuro y emotivo · <strong>Dominante (7):</strong> tensión que pide resolver (Blues/Jazz).
                </p>
                <p className="text-stone-600 dark:text-slate-400">
                  <strong>Disminuido:</strong> tenso e inestable · <strong>Aumentado:</strong> abierto y sin resolver · <strong>Sus2 / Sus4 / Power (5):</strong> sin 3.ª, ni mayor ni menor.
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-950 dark:text-amber-200">
              <strong>Cómo usar esta sección:</strong> «Deja de memorizar formas y empieza a entender la música.» Cada diagrama muestra el <strong>grado</strong> arriba y la <strong>nota</strong> abajo en cada cuerda (con <strong>X</strong> en cuerdas muteadas y franja de cejilla en acordes de barra). Puedes pulsar <strong>«Ver en Diapasón Completo»</strong> en cualquier especie para explorar sus inversiones y progresiones a lo largo de los 22 trastes.
            </div>
          </section>
          <div id="chordsBookRoot" />
        </div>
      )}

      {/* ==================== PARTE V: TÉCNICA & SHRED ==================== */}
      {activePart === 5 && (
        <div id="part5Container" className="w-full">
          <section id="sec-tech-cover" className="lesson-card" data-part="5">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte V · John Petrucci (Rock Discipline) &amp; Moisés Olvera (Neoclassical Shred)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                TÉCNICA &amp; SHRED
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Calentamiento, sincronización, velocidad con metrónomo, fragmentos, púa alterna, legato, tapping, sweep picking, escalas exóticas y orquestación de power chords — adaptado en{' '}
                <strong>{displayKeyName}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  1. Escalar / Lineal
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Subdivisiones (negras a fusas), cromatismos, fragmentos en 3 notas/cuerda y staccato neoclásico.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  2. Arpegios y Púa
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Saltos de cuerda, inside picking y arpegios con púa alterna sobre progresiones.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  3. Legato y Tapping
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Resistencia de mano izquierda, ligados en Kumoi/Pentatónica y patrones de tapping.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  4. Sweep y Exóticas
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Barridos en tríadas y mirror shapes, escalas japonesas/húngara y mutación de power chords.
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-950 dark:text-amber-200">
              <strong>Metodología de práctica:</strong> Divide tu sesión en los 4 bloques técnicos. Usa el botón <strong>⏱ Cargar BPM</strong> en cada ejercicio para ajustar el metrónomo flotante, sube de 8 en 8 BPM solo cuando la ejecución sea limpia y practica púa alterna iniciando tanto hacia abajo (<strong>Π</strong>) como hacia arriba (<strong>V</strong>).
            </div>
          </section>
          <div id="techniqueRoot" />
        </div>
      )}

      {/* ==================== PARTE VI: CALENTAMIENTOS & RUTINAS ==================== */}
      {activePart === 6 && (
        <div id="part6Container" className="w-full">
          <section id="sec-warmup-cover" className="lesson-card" data-part="6">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte VI · Rutinas Diarias y Específicas (6 Cuadernos Integrados)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                CALENTAMIENTOS &amp; RUTINAS
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Cross-Picking, Saltos de Cuerda, Ultimate Legato (Posiciones 1–7), Zotzin Technical Legato, Shred Guitar, Sweep Picking Diatónico en Re Mayor y Cuatríadas en Sweep (Formas A y E) — adaptado en{' '}
                <strong>{displayKeyName}</strong>.
              </p>
            </div>

            <div className="no-print bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                  Elegir Sesión de Calentamiento
                </span>
                <span id="warmupSessionMeta" className="text-xs font-bold text-amber-800 dark:text-amber-400" />
              </div>
              <div id="warmupRoutineBtns" className="flex flex-wrap gap-2" />
            </div>
          </section>
          <div id="warmupsRoot" />
        </div>
      )}

      {/* ==================== PARTE VII: SCALE PATTERNS ==================== */}
      {activePart === 7 && (
        <div id="part7Container" className="w-full">
          <section id="sec-scales-cover" className="lesson-card" data-part="7">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte VII · The Progressive Guitarist Series (1990)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                SCALE PATTERNS
              </h1>
              <p id="scalePatternsSubtitle" className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Adaptación completa de la obra de <strong>Don Latarski</strong> — 29 Escalas y Modos en 5 Posiciones + Guía Chord/Scale en{' '}
                <strong>{displayKeyName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">1. Fórmula y Notación</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Cada escala parte de la fórmula mayor (<code>1-2-3-4-5-6-7</code>) e indica sus alteraciones exactas, pentagrama y usos armónicos.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">2. Mapa del Mástil + 5 Patrones</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Visualización completa del diapasón y los <strong>5 patrones móviles</strong> (6 en Tonal) unidos por notas solapadas para deslizar sin saltos bruscos.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4">
                <h3 className="font-bold text-stone-900 dark:text-slate-100 mb-1">3. Uso Primario y Secundario</h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Incluye los acordes ideales de cada modo y la tabla maestra final (págs. 68–71) para improvisación Jazz, Rock y Blues.
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl p-4 text-sm text-amber-950 dark:text-amber-200 mb-5">
              <strong>Cómo usar esta sección (Don Latarski):</strong> Aprende primero los patrones individuales prestando atención a las{' '}
              <strong>tónicas en ámbar</strong> (nuestro oído orienta todo el sonido del modo hacia esa nota). Luego conecta dos o más patrones en terceras, cuartas o seisillos sobre un acorde grabado.
            </div>

            <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-4 text-xs text-stone-700 dark:text-slate-300 mb-5 space-y-2">
              <h3 className="text-sm font-bold text-stone-900 dark:text-slate-100">
                Introducción Teórica del Libro (Págs. 6–9)
              </h3>
              <p>
                <strong>Escala Cromática (12 semitonos):</strong>{' '}
                <code>C - C# - D - D# - E - F - F# - G - G# - A - A# - B</code>. Toda escala se define comparándola con la fórmula mayor{' '}
                <code>1-2-3-4-5-6-7</code> (<code>W W h W W W h</code>).
              </p>
              <p>
                <strong>Uso Primario vs. Secundario:</strong> En un uso <em>primario</em>, la tónica de la escala coincide con la del acorde (ej.{' '}
                <strong>G Ionian</strong> sobre <strong>Gmaj7</strong>). En un uso <em>secundario</em>, se superpone otra tónica (ej.{' '}
                <strong>D Major</strong> sobre <strong>Gmaj7</strong> produce un sonido <strong>Lidio</strong>).
              </p>
            </div>

            <div id="scalePatternsIndexGrid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" />
          </section>
          <div id="scalePatternsRoot" />
        </div>
      )}

      {/* ==================== PARTE VIII: ENCICLOPEDIA RICH COCHRANE ==================== */}
      {activePart === 8 && (
        <div id="part8Container" className="w-full">
          <section id="sec-cochrane-cover" className="lesson-card" data-part="8">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte VIII · Rich Cochrane · Big Noise Publishing (2.ª Ed. · 466 págs.)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                ARPEGGIO &amp; SCALE RESOURCES
              </h1>
              <p id="cochraneCoverSubtitle" className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Enciclopedia completa en <strong>{displayKeyName}</strong> — 2.ª Edición: Capítulos 1–22 + Apéndice A (Teoría, Tríadas CAGED, Pentatónicas, Heptatónicas, Melakatas, Octatónicas I–II, Nonatónicas, Hexatónicas y Superposiciones)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  1. Navegador del Libro (Cap. 4–22)
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Explora por Capítulo, Grupo y Modo con las 5 cajas CAGED, diapasón de 22 trastes, pentagrama y piano.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  2. Coscales y Reflexiones
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Salta con 1 clic a la escala complementaria (notas restantes) o a la reflexión espejo de cualquier grupo.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  3. Superposición (Cap. 3.7 y 8)
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Todas las tríadas, séptimas, add9/11, suspensiones y arpegios de 4 notas sobre las 12 raíces cromáticas.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  4. Ciclos y Apéndice A
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Ciclos de Parker / Coltrane / Quintas, escala de disonancia, Melakatas y todas las escalas omitidas (págs. 411–416).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5 text-xs">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  Cap. 1 · Teoría Básica de Escalas (Págs. 5–14)
                </h3>
                <p className="text-stone-700 dark:text-slate-300">
                  <strong>Gamut vs. Escala:</strong> un <em>gamut</em> es una selección de notas (ej. A C D E G); al fijar una <strong>tónica (root)</strong> cobra significado musical y se convierte en escala. <strong>Modos:</strong> son la misma secuencia circular de intervalos (<em>interval map</em>) empezando en otro punto.
                </p>
                <p className="text-stone-600 dark:text-slate-400 font-mono-tab">
                  <strong>Abreviaturas:</strong> s = 1 traste · t = 2 · mT = 3 · MT = 4 · Fo = 5 · Tr = 6 · Fi = 7
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5 space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  Cap. 2 · Marco CAGED y Playing Through Changes (Págs. 15–22)
                </h3>
                <p className="text-stone-700 dark:text-slate-300">
                  En este libro un <strong>arpegio</strong> tiene un máximo de 4 notas y sirve como esqueleto visual (5 formas <strong>C–A–G–E–D</strong>) sobre el cual se rellenan las escalas.
                </p>
                <p className="text-stone-600 dark:text-slate-400">
                  <strong>Playing Through Changes:</strong> aprende primero los acordes móviles en una posición, luego sus arpegios tríadicos en esa misma zona y después las escalas dentro de ese marco.
                </p>
              </div>
            </div>

            <div id="cochraneIndexGrid" className="space-y-3" />
          </section>
          <div id="cochraneRoot" />
        </div>
      )}

      {/* ==================== PARTE IX: EMBELLISHMENTS & CHORD ORBITS ==================== */}
      {activePart === 9 && (
        <div id="part9Container" className="w-full">
          <section id="sec-embellish-cover" className="lesson-card" data-part="9">
            <div className="pb-4 mb-5 border-b border-stone-200 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-1">
                Parte IX · Don Latarski · The Progressive Guitarist Series (1988–1990)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 dark:text-slate-50 tracking-tight">
                CHORD EMBELLISHMENTS &amp; CHORD ORBITS
              </h1>
              <p id="part9CoverSubtitle" className="text-sm sm:text-base text-stone-600 dark:text-slate-400 mt-1">
                Edición integral en <strong>{displayKeyName}</strong>: Harmonizaciones por intervalos, Conversión, Sustituciones y las{' '}
                <strong>40 Órbitas de Acordes</strong> con raíz real e implícita.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 text-sm">
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  1. Intervalos &amp; Conversión
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Intervalos simples y compuestos en 6.ª y 5.ª cuerda, los 7 patrones y teoría de conversión armónica.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  2. Harmonizaciones Escalares
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  3.as, 4.as, 5.as Hendrix, 5.as+7.as, 6.as, 10.as (&ldquo;Blackbird&rdquo;), Octava+10.a, Benson y Tríadas Barrocas en Mayor y Menor.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  3. Sustituciones &amp; Octavas
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Cuartas alteradas/McCoy Tyner/apiladas, Aug7 cada 2 trastes, Dim7 cada 3 trastes, Sus4, Maj6/Sus7 y Octavas Wes/Hendrix.
                </p>
              </div>
              <div className="bg-stone-50 dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 mb-1">
                  4. 40 Órbitas de Acordes
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Ciclos de 8 posiciones alrededor del mástil (↻ sube al puente · ↺ baja al clavijero) con Raíz Implícita (⊘) y comentarios.
                </p>
              </div>
            </div>

            <div id="embellishIndexGrid" className="space-y-3" />
          </section>
          <div id="embellishOrbitsRoot" />
        </div>
      )}
    </div>
  );
};
