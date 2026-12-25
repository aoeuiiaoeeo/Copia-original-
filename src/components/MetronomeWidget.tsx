import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Square, Timer, Volume2, VolumeX } from 'lucide-react';
import { InstrumentType } from '../engine/workbookEngine';
import { playChordStrum, playMidiNote, stopTabPlayback } from '../engine/audioSynth';

const MIN_BPM = 20;
const MAX_BPM = 300;
const SLIDER_MIN = 40;
const SLIDER_MAX = 240;

type SubdivMode = '1' | '2' | '3' | '4' | 'real';

interface TimelineItem {
  idx: number;
  startBeat: number;
  endBeat: number;
  durBeats: number;
  isRest: boolean;
  midis: number[];
}

interface SequenceTimeline {
  items: TimelineItem[];
  totalBeats: number;
}

interface MetronomeWidgetProps {
  instrument?: InstrumentType;
}

export const MetronomeWidget: React.FC<MetronomeWidgetProps> = ({ instrument = 'guitar' }) => {
  const [bpm, setBpmState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('guitar_book_metro_bpm');
      const n = saved ? Number(saved) : 120;
      return Number.isFinite(n) ? Math.max(MIN_BPM, Math.min(MAX_BPM, Math.round(n))) : 120;
    } catch {
      return 120;
    }
  });

  const [collapsed, setCollapsedState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('guitar_book_metro_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const [subdiv, setSubdiv] = useState<SubdivMode>('1');
  const [editingBpm, setEditingBpm] = useState(false);
  const [bpmDraft, setBpmDraft] = useState(String(bpm));
  const [pulseBall, setPulseBall] = useState(false);
  const [soundNotes, setSoundNotes] = useState(true);
  const [activeLabel, setActiveLabel] = useState<string>('');

  const bpmRef = useRef(bpm);
  const isPlayingRef = useRef(false);
  const collapsedRef = useRef(collapsed);
  const subdivRef = useRef<SubdivMode>(subdiv);
  const soundNotesRef = useRef(soundNotes);
  const instrumentRef = useRef<InstrumentType>(instrument);
  const activeScopeKeyRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentBeatRef = useRef(0);
  const nextNoteTimeRef = useRef(0);
  const timerIdRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const seqTimelineRef = useRef<SequenceTimeline | null>(null);
  const seqBeatCursorRef = useRef(0);
  const lastVisualTimeRef = useRef(0);
  const lastEmittedIdxRef = useRef(-1);

  useEffect(() => {
    collapsedRef.current = collapsed;
  }, [collapsed]);

  useEffect(() => {
    subdivRef.current = subdiv;
  }, [subdiv]);

  useEffect(() => {
    soundNotesRef.current = soundNotes;
  }, [soundNotes]);

  useEffect(() => {
    instrumentRef.current = instrument;
  }, [instrument]);

  const setCollapsed = useCallback((val: boolean) => {
    setCollapsedState(val);
    try {
      localStorage.setItem('guitar_book_metro_collapsed', val ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, []);

  const setBpm = useCallback((val: number, broadcast = true) => {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return;
    const ctx = audioCtxRef.current;
    if (isPlayingRef.current && ctx && lastVisualTimeRef.current > 0 && ctx.currentTime > lastVisualTimeRef.current) {
      seqBeatCursorRef.current += (ctx.currentTime - lastVisualTimeRef.current) * (bpmRef.current / 60);
      lastVisualTimeRef.current = ctx.currentTime;
    }
    const clamped = Math.max(MIN_BPM, Math.min(MAX_BPM, n));
    bpmRef.current = clamped;
    setBpmState(clamped);
    try {
      localStorage.setItem('guitar_book_metro_bpm', String(clamped));
    } catch {
      // ignore
    }
    if (broadcast) {
      window.dispatchEvent(
        new CustomEvent('metro:bpmChange', {
          detail: { bpm: clamped, scopeKey: activeScopeKeyRef.current },
        })
      );
    }
  }, []);

  const stopMetronome = useCallback((emitStop = true) => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastVisualTimeRef.current = 0;
    lastEmittedIdxRef.current = -1;
    setActiveBeat(-1);
    if (emitStop) {
      window.dispatchEvent(
        new CustomEvent('metro:stop', {
          detail: { scopeKey: activeScopeKeyRef.current },
        })
      );
    }
  }, []);

  const startMetronome = useCallback(() => {
    stopTabPlayback();
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    isPlayingRef.current = true;
    setIsPlaying(true);
    currentBeatRef.current = 0;
    nextNoteTimeRef.current = ctx.currentTime + 0.05;
    seqBeatCursorRef.current = 0;
    lastEmittedIdxRef.current = -1;
    lastVisualTimeRef.current = nextNoteTimeRef.current;

    const scheduleNote = (beatIdx: number, time: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(beatIdx === 0 ? 1150 : 820, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.exponentialRampToValueAtTime(beatIdx === 0 ? 0.45 : 0.28, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.05);

      const delayMs = Math.max(0, (time - ctx.currentTime) * 1000);
      window.setTimeout(() => {
        if (!isPlayingRef.current) return;
        const tl = seqTimelineRef.current;
        if (!tl || !tl.items.length) {
          window.dispatchEvent(
            new CustomEvent('metro:tick', {
              detail: { beatIdx, scopeKey: activeScopeKeyRef.current },
            })
          );
        }
        setActiveBeat(beatIdx);
        if (beatIdx === 0 && collapsedRef.current) {
          setPulseBall(true);
          window.setTimeout(() => setPulseBall(false), 120);
        }
      }, delayMs);
    };

    const scheduler = () => {
      const ahead = 0.1;
      while (nextNoteTimeRef.current < ctx.currentTime + ahead) {
        scheduleNote(currentBeatRef.current, nextNoteTimeRef.current);
        nextNoteTimeRef.current += 60.0 / bpmRef.current;
        currentBeatRef.current = (currentBeatRef.current + 1) % 4;
      }
    };

    if (timerIdRef.current !== null) window.clearInterval(timerIdRef.current);
    timerIdRef.current = window.setInterval(scheduler, 25);

    const visualLoop = () => {
      if (!isPlayingRef.current) return;
      const tl = seqTimelineRef.current;
      if (tl && tl.items.length && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        if (now >= lastVisualTimeRef.current) {
          seqBeatCursorRef.current += (now - lastVisualTimeRef.current) * (bpmRef.current / 60);
          lastVisualTimeRef.current = now;

          let found: TimelineItem | null = null;
          if (subdivRef.current === 'real') {
            const total = Math.max(tl.totalBeats || 0.25, 0.25);
            const pos = seqBeatCursorRef.current % total;
            found = tl.items.find((it) => pos >= it.startBeat && pos < it.endBeat) || tl.items[0];
          } else {
            const notesPerBeat = Number(subdivRef.current) || 1;
            const stepIdx = Math.floor(seqBeatCursorRef.current * notesPerBeat) % tl.items.length;
            found = tl.items[stepIdx];
          }

          if (found && found.idx !== lastEmittedIdxRef.current) {
            lastEmittedIdxRef.current = found.idx;
            if (soundNotesRef.current && !found.isRest && found.midis && found.midis.length) {
              if (found.midis.length === 1) {
                playMidiNote(found.midis[0], instrumentRef.current, 0, 0.55);
              } else {
                playChordStrum(found.midis, instrumentRef.current, 0);
              }
            }
            window.dispatchEvent(
              new CustomEvent('metro:tick', {
                detail: {
                  scopeKey: activeScopeKeyRef.current,
                  beatIdx: currentBeatRef.current,
                  eventIndex: found.idx,
                  isRest: !!found.isRest,
                  activeMidis: found.midis || [],
                },
              })
            );
          }
        }
      }
      rafIdRef.current = requestAnimationFrame(visualLoop);
    };

    if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(visualLoop);
  }, []);

  useEffect(() => {
    const onSetBpm = (e: Event) => {
      const d = (e as CustomEvent).detail;
      const targetBpm = typeof d === 'object' && d !== null ? d.bpm : d;
      if (targetBpm) {
        setBpm(Number(targetBpm), false);
        setCollapsed(false);
        if (typeof d === 'object' && d.label) {
          setActiveLabel(String(d.label));
        }
        if (typeof d === 'object' && d.autoStart && !isPlayingRef.current) {
          startMetronome();
        }
      }
    };

    const onSetSequence = (e: Event) => {
      const d = (e as CustomEvent).detail || {};
      if (d.bpm) setBpm(Number(d.bpm), false);
      seqTimelineRef.current =
        d.timeline && Array.isArray(d.timeline.items) ? d.timeline : null;
      activeScopeKeyRef.current = typeof d.scopeKey === 'string' ? d.scopeKey : null;
      setActiveLabel(typeof d.label === 'string' ? d.label : '');
      if (d.subdiv && ['1', '2', '3', '4', 'real'].includes(d.subdiv)) {
        setSubdiv(d.subdiv as SubdivMode);
        subdivRef.current = d.subdiv as SubdivMode;
      }
      setCollapsed(false);
      if (isPlayingRef.current) {
        stopMetronome(false);
        startMetronome();
      } else if (d.autoStart) {
        startMetronome();
      }
    };

    const onStopRequest = () => {
      if (isPlayingRef.current) {
        stopMetronome(true);
      } else {
        window.dispatchEvent(
          new CustomEvent('metro:stop', {
            detail: { scopeKey: activeScopeKeyRef.current },
          })
        );
      }
    };

    const onSongsterrState = (e: Event) => {
      const detail = (e as CustomEvent<{ playing?: boolean }>).detail;
      if (detail?.playing && isPlayingRef.current) {
        stopMetronome(true);
      }
    };

    window.addEventListener('metro:setBpm', onSetBpm);
    window.addEventListener('metro:setSequence', onSetSequence);
    window.addEventListener('metro:stopRequest', onStopRequest);
    window.addEventListener('songsterr:state', onSongsterrState);
    return () => {
      window.removeEventListener('metro:setBpm', onSetBpm);
      window.removeEventListener('metro:setSequence', onSetSequence);
      window.removeEventListener('metro:stopRequest', onStopRequest);
      window.removeEventListener('songsterr:state', onSongsterrState);
      stopMetronome(false);
    };
  }, [setBpm, setCollapsed, startMetronome, stopMetronome]);

  const handleSubdivClick = (mode: SubdivMode) => {
    setSubdiv(mode);
    subdivRef.current = mode;
    if (isPlayingRef.current && audioCtxRef.current) {
      seqBeatCursorRef.current = 0;
      lastEmittedIdxRef.current = -1;
      lastVisualTimeRef.current = nextNoteTimeRef.current;
    }
  };

  const commitBpm = () => {
    if (bpmDraft.trim() !== '') setBpm(Number(bpmDraft));
    setEditingBpm(false);
  };

  const sliderClamped = Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, bpm));
  const sliderPct = ((sliderClamped - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100;

  if (collapsed) {
    return (
      <div className="no-print fixed bottom-5 right-5 z-50">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Abrir metrónomo"
          aria-label="Abrir metrónomo"
          className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#140e28]/92 backdrop-blur-xl text-violet-300 border shadow-xl shadow-black/45 transition hover:scale-105 cursor-pointer ${
            pulseBall
              ? 'border-rose-400 shadow-[0_0_18px_rgba(244,63,94,0.65)]'
              : 'border-violet-400/30 hover:border-violet-300/70'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span className="font-mono-tab text-xs font-bold text-white">{bpm}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 w-[276px] rounded-3xl bg-[#130d26]/92 backdrop-blur-xl text-violet-50 border border-violet-400/25 shadow-2xl shadow-black/60 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-violet-300/80">
            Metrónomo
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((b) => (
              <span
                key={b}
                className={`w-2 h-2 rounded-full transition-transform duration-75 ${
                  activeBeat === b
                    ? b === 0
                      ? 'bg-rose-400 scale-125 shadow-[0_0_10px_rgba(244,63,94,0.9)]'
                      : 'bg-cyan-400 scale-115 shadow-[0_0_8px_rgba(34,211,238,0.75)]'
                    : 'bg-violet-900/80'
                }`}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSoundNotes((s) => !s)}
            title={soundNotes ? 'Silenciar notas del ejercicio' : 'Sonar notas del ejercicio con el metrónomo'}
            aria-label={soundNotes ? 'Silenciar notas del ejercicio' : 'Sonar notas del ejercicio'}
            className={`p-1.5 rounded-full border transition cursor-pointer ${
              soundNotes
                ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                : 'bg-[#1b1335] border-violet-400/15 text-violet-400/60 hover:text-violet-200'
            }`}
          >
            {soundNotes ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Minimizar metrónomo"
            aria-label="Minimizar metrónomo"
            className="p-1.5 rounded-full bg-[#1b1335] border border-violet-400/15 text-violet-300 hover:text-white hover:border-violet-400/50 transition cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Synced exercise caption */}
      {activeLabel && (
        <div className="mb-2 -mt-1 truncate text-[10px] font-medium text-violet-200/90">
          {activeLabel}
        </div>
      )}

      {/* Main BPM & Play Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={() => setBpm(bpm - 5)}
          className="h-8 px-2.5 rounded-full bg-[#1b1335] border border-violet-400/20 hover:border-violet-400/55 text-violet-100 font-mono-tab text-xs font-bold transition cursor-pointer"
        >
          -5
        </button>

        <div className="flex items-baseline justify-center gap-1 min-w-[74px]">
          {editingBpm ? (
            <input
              type="number"
              min={MIN_BPM}
              max={MAX_BPM}
              autoFocus
              value={bpmDraft}
              onChange={(e) => setBpmDraft(e.target.value)}
              onBlur={commitBpm}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitBpm();
                if (e.key === 'Escape') setEditingBpm(false);
              }}
              className="w-16 text-center font-mono-tab text-lg font-extrabold text-violet-200 bg-[#1b1335] border border-violet-400 rounded-lg py-0.5 focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setBpmDraft(String(bpm));
                setEditingBpm(true);
              }}
              title="Haz clic para escribir un BPM exacto"
              className="font-mono-tab text-2xl font-extrabold text-white hover:text-violet-300 transition leading-none cursor-pointer"
            >
              {bpm}
            </button>
          )}
          <span className="text-[10px] font-bold text-violet-300/70 uppercase">BPM</span>
        </div>

        <button
          type="button"
          onClick={() => setBpm(bpm + 5)}
          className="h-8 px-2.5 rounded-full bg-[#1b1335] border border-violet-400/20 hover:border-violet-400/55 text-violet-100 font-mono-tab text-xs font-bold transition cursor-pointer"
        >
          +5
        </button>

        <button
          type="button"
          onClick={() => (isPlaying ? stopMetronome() : startMetronome())}
          className={`h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-bold text-white transition cursor-pointer ${
            isPlaying
              ? 'bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-900/40'
              : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:brightness-110 shadow-md shadow-violet-900/40'
          }`}
        >
          {isPlaying ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
          <span>{isPlaying ? 'Stop' : 'Play'}</span>
        </button>
      </div>

      {/* BPM Slider */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-[10px] font-mono-tab text-violet-300/65 mb-1">
          <span>40</span>
          <span>Tempo: {bpm} BPM</span>
          <span>240</span>
        </div>
        <input
          type="range"
          min={SLIDER_MIN}
          max={SLIDER_MAX}
          value={sliderClamped}
          onChange={(e) => setBpm(Number(e.target.value))}
          aria-label="Selector de BPM"
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-violet-400"
          style={{
            background: `linear-gradient(to right, #8b5cf6 0%, #38bdf8 ${sliderPct}%, #271d45 ${sliderPct}%, #271d45 100%)`,
          }}
        />
      </div>

      {/* Presets */}
      <div className="grid grid-cols-4 gap-1.5 mb-2">
        {[60, 90, 120, 160].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setBpm(p)}
            className={`h-7 rounded-full font-mono-tab text-xs font-semibold border transition cursor-pointer ${
              bpm === p
                ? 'bg-violet-500/30 border-violet-400/70 text-violet-100'
                : 'bg-[#1b1335] border-violet-400/15 text-violet-200/80 hover:border-violet-400/50'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Subdivisions */}
      <div className="grid grid-cols-5 gap-1">
        {(
          [
            { id: '1', label: '×1', title: '1 nota por clic (Negras)' },
            { id: '2', label: '×2', title: '2 notas por clic (Corcheas)' },
            { id: '3', label: '×3', title: '3 notas por clic (Tresillos)' },
            { id: '4', label: '×4', title: '4 notas por clic (Semicorcheas)' },
            { id: 'real', label: 'Real', title: 'Duración real del ejercicio' },
          ] as { id: SubdivMode; label: string; title: string }[]
        ).map((s) => (
          <button
            key={s.id}
            type="button"
            title={s.title}
            onClick={() => handleSubdivClick(s.id)}
            className={`h-7 rounded-full font-mono-tab text-[11px] font-semibold border transition cursor-pointer ${
              subdiv === s.id
                ? 'bg-violet-500/30 border-violet-400/70 text-violet-100'
                : 'bg-[#1b1335] border-violet-400/15 text-violet-300/75 hover:text-white hover:border-violet-400/45'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
};
