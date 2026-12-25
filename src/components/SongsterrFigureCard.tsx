import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Repeat, Square, Timer, Volume2 } from 'lucide-react';
import {
  BassStringCount,
  InstrumentType,
  LATARSKI_KEYS,
  buildTonesPlayMidis,
  buildTransposedTones,
  formatStepStructure,
  getActiveTuningObj,
  getPianoScaleNotesInRange,
  renderPianoKeyboardSVG,
} from '../engine/workbookEngine';
import {
  TabPlaybackEvent,
  getActiveTabScope,
  playMidiNote,
  playScaleSequence,
  startTabPlayback,
  stopTabPlayback,
  updateActiveTabSettings,
} from '../engine/audioSynth';
import {
  STUMP_SCALES,
  StumpFigure,
  StumpTabStep,
  transposeChordText,
} from '../data/joeStumpTypes';
import {
  ClefType,
  buildStaffBeamGroups,
  buildStaffColumns,
  resolveKeySignature,
} from '../engine/staffNotation';
import {
  getHarmonicaKeyOption,
  getHarmonicaPositionInfo,
  mapMidiToHarmonicaTab,
  renderHarmonicaDiagramSVG,
} from '../engine/harmonicaEngine';
import { StaffScoreSVG, computeAlignedSystemStartX } from './StaffScoreSVG';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  formatChordSymbol,
  formatKeyLabel,
  formatNoteName,
  formatProgressionText,
} from '../utils/musicNotation';

// Raw Joe Stump TAB data uses standard guitar numbering: 0 = 1st string (high e4), 5 = 6th string (low E2)
const STD_GUITAR_HIGH_TO_LOW = [64, 59, 55, 50, 45, 40];
// Active tuning objects from workbookEngine are ALWAYS low-to-high (0 = lowest string E/B, N-1 = highest string e/G/C)
const DEFAULT_GUITAR_LOW_TO_HIGH = [40, 45, 50, 55, 59, 64];
const DEFAULT_GUITAR_STRINGS_LOW_TO_HIGH = ['E', 'A', 'D', 'G', 'B', 'e'];

const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

function midiToLabel(midi: number, preferFlats: boolean): string {
  const names = preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  const pc = ((midi % 12) + 12) % 12;
  const oct = Math.floor(midi / 12) - 1;
  return `${names[pc]}${oct}`;
}

interface ResolvedNote {
  /** Low-to-high index matching workbookEngine convention: 0 = lowest string (E/B), N-1 = highest string (e/G/C) */
  stringIdx: number;
  fret: number;
  midi: number;
  label: string;
  isRoot: boolean;
}

interface ResolvedCol {
  idx: number;
  durBeats: number;
  isRest: boolean;
  notes: ResolvedNote[];
  midis: number[];
  tech?: string;
  pick?: string;
  chord?: string;
  bar?: string | boolean;
  pm: boolean;
}

/**
 * Maps a raw guitar TAB note `[origStrHighToLow, origFret]` (0 = high e, 5 = low E)
 * into the active instrument & tuning (whose `tuningMidisLowToHigh` runs 0 = lowest string to N-1 = highest string),
 * applying pitch transposition `semiShift` and clean octave adaptation for Bass (4/5/6c) and Piano.
 */
function mapStepNotes(
  step: StumpTabStep,
  semiShift: number,
  instrument: InstrumentType,
  tuningMidisLowToHigh: number[],
  preferFlats: boolean,
  effectiveRootPc: number
): ResolvedNote[] {
  if (step.rest) return [];
  const rawList: [number, number][] = Array.isArray(step.n[0])
    ? (step.n as [number, number][])
    : [step.n as [number, number]];

  const numStrings = tuningMidisLowToHigh.length;
  const isBass = instrument === 'bass';

  return rawList.map(([origStr, origFret]) => {
    const safeOrigStr = Math.max(0, Math.min(5, origStr));
    const origMidi = STD_GUITAR_HIGH_TO_LOW[safeOrigStr] + origFret;
    let targetMidi = origMidi + semiShift;

    // Convert original guitar string (0=high e .. 5=low E) to low-to-high index (0=low E .. 5=high e)
    const origLowToHigh = 5 - safeOrigStr;

    if (isBass) {
      // Bring lead guitar melody cleanly into the bass instrument's playable register
      const lowBass = tuningMidisLowToHigh[0];
      const highBass = tuningMidisLowToHigh[numStrings - 1] + 22;
      targetMidi -= 12;
      while (targetMidi > highBass) targetMidi -= 12;
      while (targetMidi < lowBass) targetMidi += 12;
    } else if (instrument === 'piano') {
      // Keep piano melody in a clean, articulate treble/middle range
      while (targetMidi > 88) targetMidi -= 12;
      while (targetMidi < 40) targetMidi += 12;
    } else if (instrument === 'harmonica') {
      // Keep harmonica melody comfortably inside the 10-hole diatonic 3-octave register
      while (targetMidi > 96) targetMidi -= 12;
      while (targetMidi < 55) targetMidi += 12;
    }

    // Preferred string index in low-to-high convention
    const preferredStr = isBass
      ? Math.max(0, Math.min(numStrings - 1, Math.round((origLowToHigh / 5) * (numStrings - 1))))
      : Math.max(0, Math.min(numStrings - 1, origLowToHigh));

    let bestStr = preferredStr;
    let bestFret = targetMidi - tuningMidisLowToHigh[bestStr];

    // If out of playable fretboard bounds [0..24], find the most ergonomic string in this tuning
    if (bestFret < 0 || bestFret > 24) {
      let bestScore = Infinity;
      let found = false;
      for (let s = 0; s < numStrings; s++) {
        const f = targetMidi - tuningMidisLowToHigh[s];
        if (f >= 0 && f <= 24) {
          const score = Math.abs(s - preferredStr) * 4 + Math.abs(f - origFret) * 0.6;
          if (score < bestScore) {
            bestScore = score;
            bestStr = s;
            bestFret = f;
            found = true;
          }
        }
      }
      if (!found) {
        const lowestOpen = tuningMidisLowToHigh[0];
        const highestMax = tuningMidisLowToHigh[numStrings - 1] + 24;
        while (targetMidi < lowestOpen && targetMidi < 84) targetMidi += 12;
        while (targetMidi > highestMax && targetMidi > 24) targetMidi -= 12;
        bestScore = Infinity;
        for (let s = 0; s < numStrings; s++) {
          const f = targetMidi - tuningMidisLowToHigh[s];
          if (f >= 0 && f <= 24) {
            const score = Math.abs(s - preferredStr) * 4 + Math.abs(f - 9) * 0.5;
            if (score < bestScore) {
              bestScore = score;
              bestStr = s;
              bestFret = f;
            }
          }
        }
        bestFret = Math.max(0, Math.min(24, bestFret));
      }
    }

    const pc = ((targetMidi % 12) + 12) % 12;
    return {
      stringIdx: bestStr,
      fret: bestFret,
      midi: targetMidi,
      label: midiToLabel(targetMidi, preferFlats),
      isRoot: pc === effectiveRootPc,
    };
  });
}

interface RhythmSpec {
  groupSize: number;
  perRow: number;
  tupletLabel: string;
  doubleBeam: boolean;
  timeNum: string;
  timeDen: string;
}

function inferRhythmSpec(figure: StumpFigure, cols: ResolvedCol[]): RhythmSpec {
  const sub = (figure.subdivision || '').toLowerCase();
  const avgDur = cols.length
    ? cols.reduce((acc, c) => acc + c.durBeats, 0) / cols.length
    : 0.25;

  let timeNum = '4';
  let timeDen = '4';
  if (sub.includes('3/4')) {
    timeNum = '3';
    timeDen = '4';
  } else if (sub.includes('6/8')) {
    timeNum = '6';
    timeDen = '8';
  } else if (sub.includes('12/8')) {
    timeNum = '12';
    timeDen = '8';
  }

  if (sub.includes('seisillo') || (avgDur > 0.145 && avgDur < 0.19)) {
    return { groupSize: 6, perRow: 12, tupletLabel: '6', doubleBeam: true, timeNum, timeDen };
  }
  if (sub.includes('septillo') || (avgDur > 0.12 && avgDur <= 0.145)) {
    return { groupSize: 7, perRow: 14, tupletLabel: '7', doubleBeam: true, timeNum, timeDen };
  }
  if (sub.includes('quintillo') || (avgDur >= 0.19 && avgDur <= 0.215)) {
    return { groupSize: 5, perRow: 15, tupletLabel: '5', doubleBeam: true, timeNum, timeDen };
  }
  if (sub.includes('tresillo') || (avgDur >= 0.3 && avgDur <= 0.36)) {
    return { groupSize: 3, perRow: 12, tupletLabel: '3', doubleBeam: false, timeNum, timeDen };
  }
  if (sub.includes('semicorchea') || avgDur <= 0.28) {
    return { groupSize: 4, perRow: 16, tupletLabel: '', doubleBeam: true, timeNum, timeDen };
  }
  return { groupSize: 4, perRow: 16, tupletLabel: '', doubleBeam: false, timeNum, timeDen };
}

/**
 * Splits columns into multi-row wrapped systems (matching Parts I–IX `renderTabSVG`),
 * breaking cleanly on barlines whenever possible so measures stay whole and readable.
 */
function buildSystemChunks(columns: ResolvedCol[], maxPerRow: number): ResolvedCol[][] {
  if (!columns.length) return [];

  // Group columns into measures using explicit `col.bar` markers
  const hasExplicitBars = columns.some((c, i) => i > 0 && !!c.bar);
  if (hasExplicitBars) {
    const measures: ResolvedCol[][] = [];
    let current: ResolvedCol[] = [];
    columns.forEach((col, i) => {
      if (i > 0 && col.bar && current.length > 0) {
        measures.push(current);
        current = [];
      }
      current.push(col);
    });
    if (current.length > 0) measures.push(current);

    const chunks: ResolvedCol[][] = [];
    let row: ResolvedCol[] = [];
    for (const m of measures) {
      if (m.length > maxPerRow) {
        if (row.length > 0) {
          chunks.push(row);
          row = [];
        }
        for (let k = 0; k < m.length; k += maxPerRow) {
          chunks.push(m.slice(k, k + maxPerRow));
        }
      } else if (row.length + m.length > maxPerRow && row.length > 0) {
        chunks.push(row);
        row = [...m];
      } else {
        row.push(...m);
      }
    }
    if (row.length > 0) chunks.push(row);
    return chunks;
  }

  const chunks: ResolvedCol[][] = [];
  for (let i = 0; i < columns.length; i += maxPerRow) {
    chunks.push(columns.slice(i, i + maxPerRow));
  }
  return chunks;
}

export type NotationDisplayMode = 'both' | 'staff' | 'tab';

export interface SongsterrFigureCardProps {
  figure: StumpFigure;
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  pianoOctaves: 2 | 3;
  harmonicaKeyPc?: number;
  keyPc: number;
  transposeToGlobal: boolean;
  darkMode: boolean;
  defaultNotationMode?: NotationDisplayMode;
}

export const SongsterrFigureCard: React.FC<SongsterrFigureCardProps> = ({
  figure,
  instrument,
  bassStrings,
  tuningId,
  pianoOctaves,
  harmonicaKeyPc = 0,
  keyPc,
  transposeToGlobal,
  darkMode,
  defaultNotationMode = 'both',
}) => {
  const scopeKey = `stump-${figure.id}`;
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeColIdx, setActiveColIdx] = useState<number | null>(null);
  const [speed, setSpeed] = useState<0.5 | 0.75 | 1>(1);
  const [loop, setLoop] = useState(true);
  const [clickOn, setClickOn] = useState(false);
  const [metroSynced, setMetroSynced] = useState(false);
  const [customBpm, setCustomBpm] = useState<number | null>(null);
  const [notationMode, setNotationMode] = useState<NotationDisplayMode>(defaultNotationMode);

  const activeBpm = customBpm ?? figure.bpm;
  const isPlayingRef = useRef(false);
  const metroSyncedRef = useRef(false);
  const speedRef = useRef(speed);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    metroSyncedRef.current = metroSynced;
  }, [metroSynced]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    setCustomBpm(null);
  }, [figure.id]);

  useEffect(() => {
    setNotationMode(defaultNotationMode);
  }, [defaultNotationMode]);

  const { notation } = useAppSettings();
  const effectiveRootPc = transposeToGlobal ? keyPc : figure.origKeyPc;
  const keyObj = useMemo(
    () => LATARSKI_KEYS.find((k) => k.pc === effectiveRootPc) || LATARSKI_KEYS[0],
    [effectiveRootPc]
  );

  // Shortest musical transposition shift in [-5, +6]
  const semiShift = useMemo(() => {
    if (!transposeToGlobal) return 0;
    let d = ((keyPc - figure.origKeyPc) % 12 + 12) % 12;
    if (d > 6) d -= 12;
    return d;
  }, [transposeToGlobal, keyPc, figure.origKeyPc]);

  const scaleDef = STUMP_SCALES[figure.scaleId] || STUMP_SCALES.minor;
  const transposedTones = useMemo(
    () => buildTransposedTones(scaleDef.tones, effectiveRootPc, keyObj.preferFlats),
    [scaleDef.tones, effectiveRootPc, keyObj.preferFlats]
  );
  const stepStructure = useMemo(
    () => formatStepStructure(transposedTones, scaleDef.isScale),
    [transposedTones, scaleDef.isScale]
  );
  const formulaStr = useMemo(() => transposedTones.map((t) => t.deg).join(' – '), [transposedTones]);
  const notesStr = useMemo(
    () => transposedTones.map((t) => formatNoteName(t.note, notation)).join(' · '),
    [transposedTones, notation]
  );
  const transposedProg = useMemo(
    () =>
      figure.chordProg
        ? formatProgressionText(transposeChordText(figure.chordProg, semiShift, keyObj.preferFlats), notation)
        : undefined,
    [figure.chordProg, semiShift, keyObj.preferFlats, notation]
  );

  // Active tuning for Guitar or Bass (always low-to-high from workbookEngine)
  const activeTuning = useMemo(() => {
    void tuningId;
    void bassStrings;
    return getActiveTuningObj();
  }, [tuningId, bassStrings]);

  // Resolve TAB columns for active instrument, tuning, and transposition
  const columns: ResolvedCol[] = useMemo(() => {
    const tuningMidis = activeTuning?.midi?.length ? activeTuning.midi : DEFAULT_GUITAR_LOW_TO_HIGH;
    return figure.tab.map((step, idx) => {
      const notes = mapStepNotes(
        step,
        semiShift,
        instrument,
        tuningMidis,
        keyObj.preferFlats,
        effectiveRootPc
      );
      const techUpper = (step.t || '').toUpperCase();
      return {
        idx,
        durBeats: step.d ?? 0.25,
        isRest: !!step.rest || notes.length === 0,
        notes,
        midis: notes.map((x) => x.midi),
        tech: step.t,
        pick: step.p,
        chord: step.c
          ? formatChordSymbol(transposeChordText(step.c, semiShift, keyObj.preferFlats), notation)
          : undefined,
        bar: step.bar,
        pm: techUpper === 'PM',
      };
    });
  }, [figure.tab, activeTuning, semiShift, instrument, keyObj.preferFlats, effectiveRootPc, notation]);

  const rhythmSpec = useMemo(() => inferRhythmSpec(figure, columns), [figure, columns]);
  const systemChunks = useMemo(
    () => buildSystemChunks(columns, rhythmSpec.perRow),
    [columns, rhythmSpec.perRow]
  );

  // Listen to global Songsterr state so if another figure starts playing, this card resets cleanly
  useEffect(() => {
    const onState = (e: Event) => {
      const detail = (e as CustomEvent<{ scopeKey: string | null; playing: boolean }>).detail;
      if (!detail) return;
      if (detail.scopeKey === scopeKey) {
        setIsPlaying(detail.playing);
        if (!detail.playing) setActiveColIdx(null);
      } else if (detail.playing) {
        setIsPlaying(false);
        setActiveColIdx(null);
      }
    };
    window.addEventListener('songsterr:state', onState);
    return () => window.removeEventListener('songsterr:state', onState);
  }, [scopeKey]);

  // Two-way sync with floating MetronomeWidget (start/stop/tick/BPM slider changes)
  useEffect(() => {
    const onMetroSetSequence = (e: Event) => {
      const d = (e as CustomEvent<{ scopeKey?: string | null }>).detail;
      if (!d) return;
      if (d.scopeKey === scopeKey) {
        setMetroSynced(true);
      } else if (metroSyncedRef.current) {
        setMetroSynced(false);
        if (!isPlayingRef.current) setActiveColIdx(null);
      }
    };

    const onMetroTick = (e: Event) => {
      const d = (
        e as CustomEvent<{
          scopeKey?: string | null;
          eventIndex?: number;
          isRest?: boolean;
        }>
      ).detail;
      if (!d || d.scopeKey !== scopeKey) return;
      if (!metroSyncedRef.current) setMetroSynced(true);
      if (typeof d.eventIndex === 'number') {
        setActiveColIdx(d.isRest ? null : d.eventIndex);
      }
    };

    const onMetroStop = (e: Event) => {
      const d = (e as CustomEvent<{ scopeKey?: string | null }>).detail;
      if (!metroSyncedRef.current && d?.scopeKey !== scopeKey) return;
      setMetroSynced(false);
      if (!isPlayingRef.current) {
        setActiveColIdx(null);
      }
    };

    const onMetroBpmChange = (e: Event) => {
      const d = (e as CustomEvent<{ bpm?: number; scopeKey?: string | null }>).detail;
      if (!d || typeof d.bpm !== 'number' || d.scopeKey !== scopeKey) return;
      const base = Math.max(20, Math.min(300, Math.round(d.bpm / (speedRef.current || 1))));
      setCustomBpm(base);
    };

    window.addEventListener('metro:setSequence', onMetroSetSequence);
    window.addEventListener('metro:tick', onMetroTick);
    window.addEventListener('metro:stop', onMetroStop);
    window.addEventListener('metro:bpmChange', onMetroBpmChange);
    return () => {
      window.removeEventListener('metro:setSequence', onMetroSetSequence);
      window.removeEventListener('metro:tick', onMetroTick);
      window.removeEventListener('metro:stop', onMetroStop);
      window.removeEventListener('metro:bpmChange', onMetroBpmChange);
    };
  }, [scopeKey]);

  // Update active playback instrument/speed/loop/click in real time if playing
  useEffect(() => {
    if (isPlaying && getActiveTabScope() === scopeKey) {
      updateActiveTabSettings({
        instrument,
        speed,
        loop,
        click: clickOn,
      });
    }
  }, [isPlaying, scopeKey, instrument, speed, loop, clickOn]);

  // Stop if transposition or tuning changes mid-playback so pitches stay accurate
  useEffect(() => {
    if (getActiveTabScope() === scopeKey) {
      stopTabPlayback();
    }
    if (metroSyncedRef.current) {
      window.dispatchEvent(new CustomEvent('metro:stopRequest'));
    }
  }, [semiShift, tuningId, bassStrings, scopeKey]);

  const handleSpeedChange = useCallback(
    (nextSpeed: 0.5 | 0.75 | 1) => {
      setSpeed(nextSpeed);
      if (metroSyncedRef.current) {
        window.dispatchEvent(
          new CustomEvent('metro:setBpm', {
            detail: { bpm: Math.round(activeBpm * nextSpeed) },
          })
        );
      }
    },
    [activeBpm]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlaying && getActiveTabScope() === scopeKey) {
      isPlayingRef.current = false;
      stopTabPlayback();
      setIsPlaying(false);
      setActiveColIdx(null);
      return;
    }

    const events: TabPlaybackEvent[] = columns.map((col) => ({
      idx: col.idx,
      durBeats: col.durBeats,
      isRest: col.isRest,
      midis: col.midis,
      pm: col.pm,
      tech: col.tech,
      bend: col.tech && col.tech.toLowerCase().includes('b') ? 'full' : undefined,
      accent: !!col.bar,
    }));

    isPlayingRef.current = true;
    startTabPlayback({
      scopeKey,
      events,
      bpm: activeBpm,
      speed,
      loop,
      click: clickOn,
      instrument,
      onStep: (ev) => {
        setActiveColIdx(ev.idx);
      },
      onStop: () => {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setActiveColIdx(null);
      },
    });
    setIsPlaying(true);
  }, [isPlaying, scopeKey, columns, activeBpm, speed, loop, clickOn, instrument]);

  const handlePlayScale = useCallback(() => {
    const midis = buildTonesPlayMidis(
      transposedTones,
      effectiveRootPc,
      scaleDef.isScale ? 'scale' : 'arpeggio'
    );
    playScaleSequence(midis, instrument, scaleDef.isScale ? 0.19 : 0.22);
  }, [transposedTones, effectiveRootPc, scaleDef.isScale, instrument]);

  const handleSyncMetronome = useCallback(() => {
    if (metroSyncedRef.current) {
      window.dispatchEvent(new CustomEvent('metro:stopRequest'));
      return;
    }

    stopTabPlayback();
    setIsPlaying(false);

    let cursor = 0;
    const items = columns.map((col) => {
      const dur = col.durBeats > 0 ? col.durBeats : 0.5;
      const startBeat = cursor;
      cursor += dur;
      return {
        idx: col.idx,
        startBeat,
        endBeat: cursor,
        durBeats: dur,
        isRest: col.isRest,
        midis: col.midis,
      };
    });

    const effBpm = Math.round(activeBpm * speed);
    setMetroSynced(true);
    window.dispatchEvent(
      new CustomEvent('metro:setSequence', {
        detail: {
          bpm: effBpm,
          autoStart: true,
          scopeKey,
          label: `${figure.fig} · ${figure.title}`,
          subdiv: 'real',
          timeline: {
            items,
            totalBeats: Math.max(cursor, 0.25),
          },
        },
      })
    );
  }, [columns, activeBpm, speed, scopeKey, figure.fig, figure.title]);

  const handleColumnClick = useCallback(
    (col: ResolvedCol) => {
      if (col.isRest) return;
      setActiveColIdx(col.idx);
      col.midis.forEach((m, i) => {
        playMidiNote(m, instrument, i * 0.02, 0.75, {
          pm: col.pm,
          tech: col.tech,
        });
      });
      window.setTimeout(() => {
        setActiveColIdx((prev) => (prev === col.idx && !isPlaying ? null : prev));
      }, 360);
    },
    [instrument, isPlaying]
  );

  // Piano SVG markup when instrument === 'piano'
  const pianoSvgMarkup = useMemo(() => {
    if (instrument !== 'piano') return '';
    const startMidi = 48; // C3
    const octaves = pianoOctaves === 3 ? 3 : 2;
    const endMidi = startMidi + octaves * 12;
    const pNotes = getPianoScaleNotesInRange(transposedTones, effectiveRootPc, startMidi, endMidi);
    const activeMidis = activeColIdx !== null ? columns[activeColIdx]?.midis || [] : [];
    const highlightedNotes = pNotes.map((pn) => ({
      ...pn,
      isRoot: pn.isRoot || activeMidis.some((m) => ((m % 12) + 12) % 12 === pn.pc),
    }));
    return renderPianoKeyboardSVG({
      notes: highlightedNotes,
      startMidi,
      octaves,
      width: 660,
      height: 112,
      showLabels: true,
    });
  }, [instrument, pianoOctaves, transposedTones, effectiveRootPc, activeColIdx, columns, notation]);

  // Harmonica 10-hole interactive SVG markup when instrument === 'harmonica'
  const harmonicaSvgMarkup = useMemo(() => {
    if (instrument !== 'harmonica') return '';
    const activeMidis = activeColIdx !== null ? columns[activeColIdx]?.midis || [] : [];
    return renderHarmonicaDiagramSVG({
      harmonicaKeyPc,
      tones: transposedTones,
      rootPc: effectiveRootPc,
      highlightMidis: activeMidis,
      width: 720,
      height: 162,
      darkMode,
    });
  }, [instrument, harmonicaKeyPc, transposedTones, effectiveRootPc, activeColIdx, columns, darkMode, notation]);

  const harmonicaKeyOpt = useMemo(
    () => getHarmonicaKeyOption(harmonicaKeyPc),
    [harmonicaKeyPc]
  );
  const harmonicaPosInfo = useMemo(
    () => getHarmonicaPositionInfo(harmonicaKeyPc, effectiveRootPc),
    [harmonicaKeyPc, effectiveRootPc]
  );

  // Unified SVG palette matching Parts I–IX renderTabSVG (Obsidian-Purple / Lavender-Alabaster)
  const stringNamesLowToHigh = activeTuning?.strings?.length
    ? activeTuning.strings
    : DEFAULT_GUITAR_STRINGS_LOW_TO_HIGH;
  const nStr = stringNamesLowToHigh.length;

  const uiFont = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
  const sansFont = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  const tabBg = darkMode ? '#110d20' : '#ffffff';
  const lineCol = darkMode ? '#4b3f72' : '#9b91b8';
  const barCol = darkMode ? '#6d5e99' : '#6f658e';
  const labelCol = darkMode ? '#a89ec9' : '#574f72';
  const numCol = darkMode ? '#f6f3ff' : '#181329';
  const beamCol = darkMode ? '#d4ccf0' : '#352b54';
  const rootCol = darkMode ? '#f472b6' : '#e11d74';
  const chordCol = darkMode ? '#f5b963' : '#6d28d9';
  const pickCol = darkMode ? '#38bdf8' : '#0284c7';
  const techCol = darkMode ? '#c084fc' : '#7c3aed';

  // Helper to compute measure metadata for any chunked system array (TAB or Staff)
  const computeMeasureMeta = useCallback(
    (chunks: ResolvedCol[][]) => {
      let measureCounter = 1;
      const fallbackMeasureSize =
        rhythmSpec.groupSize === 3 ? 6 : rhythmSpec.groupSize === 6 ? 12 : 8;
      const hasExplicitBars = columns.some((c, i) => i > 0 && !!c.bar);

      return chunks.map((slice) => {
        const startMeasure =
          typeof slice[0]?.bar === 'string' && /^\d+$/.test(slice[0].bar)
            ? Number(slice[0].bar)
            : measureCounter;
        measureCounter = startMeasure + 1;

        const internalBars: { colInSlice: number; measureNum: number }[] = [];
        if (hasExplicitBars) {
          slice.forEach((col, i) => {
            if (i > 0 && col.bar) {
              const num =
                typeof col.bar === 'string' && /^\d+$/.test(col.bar)
                  ? Number(col.bar)
                  : measureCounter;
              internalBars.push({ colInSlice: i, measureNum: num });
              measureCounter = num + 1;
            }
          });
        } else {
          for (let m = fallbackMeasureSize; m < slice.length; m += fallbackMeasureSize) {
            internalBars.push({ colInSlice: m, measureNum: measureCounter });
            measureCounter++;
          }
        }

        return { startMeasure, internalBars };
      });
    },
    [columns, rhythmSpec.groupSize]
  );

  // Measure metadata for TAB rows
  const systemMeasureMeta = useMemo(
    () => computeMeasureMeta(systemChunks),
    [computeMeasureMeta, systemChunks]
  );

  // Wide continuous staff systems matching Néstor Crespo's renderExerciseStaffSVG (up to 24 notes per staff line)
  const staffPerRow = rhythmSpec.groupSize === 3 ? 18 : 24;
  const staffSystemChunks = useMemo(
    () => buildSystemChunks(columns, staffPerRow),
    [columns, staffPerRow]
  );
  const staffSystemMeasureMeta = useMemo(
    () => computeMeasureMeta(staffSystemChunks),
    [computeMeasureMeta, staffSystemChunks]
  );

  // Standard musical notation (Partitura / Pentagrama) specs
  const activeClef: ClefType = instrument === 'bass' ? 'bass' : 'treble';
  const keySig = useMemo(
    () => resolveKeySignature(effectiveRootPc, figure.scaleId, activeClef, keyObj.preferFlats),
    [effectiveRootPc, figure.scaleId, activeClef, keyObj.preferFlats]
  );

  const staffColumns = useMemo(() => {
    const barStartIndices = new Set<number>();
    let runningOffset = 0;
    systemChunks.forEach((slice, cIdx) => {
      if (runningOffset > 0) barStartIndices.add(runningOffset);
      systemMeasureMeta[cIdx]?.internalBars.forEach((b) => {
        barStartIndices.add(runningOffset + b.colInSlice);
      });
      runningOffset += slice.length;
    });

    const barMarked = columns.map((col, idx) => ({
      idx: col.idx,
      durBeats: col.durBeats,
      isRest: col.isRest,
      bar: barStartIndices.has(idx) || col.bar,
      notes: col.notes,
    }));

    return buildStaffColumns(barMarked, keySig, 12);
  }, [columns, systemChunks, systemMeasureMeta, keySig]);

  // Slices of StaffColumnSpec matching TAB rows (for exact duration beams below TAB)
  const systemStaffChunks = useMemo(() => {
    const out = [];
    let offset = 0;
    for (const slice of systemChunks) {
      out.push(staffColumns.slice(offset, offset + slice.length));
      offset += slice.length;
    }
    return out;
  }, [systemChunks, staffColumns]);

  // Slices of StaffColumnSpec matching wide Staff rows (rendered above/outside TAB box)
  const wideStaffSpecChunks = useMemo(() => {
    const out = [];
    let offset = 0;
    for (const slice of staffSystemChunks) {
      out.push(staffColumns.slice(offset, offset + slice.length));
      offset += slice.length;
    }
    return out;
  }, [staffSystemChunks, staffColumns]);

  const handleStaffColumnClick = useCallback(
    (colIdx: number) => {
      const col = columns[colIdx];
      if (col) handleColumnClick(col);
    },
    [columns, handleColumnClick]
  );

  const showStaffView =
    instrument === 'piano' ||
    instrument === 'harmonica' ||
    notationMode === 'both' ||
    notationMode === 'staff';
  const showTabView =
    instrument !== 'piano' &&
    instrument !== 'harmonica' &&
    (notationMode === 'both' || notationMode === 'tab');

  // Render the Partitura (Pentagrama) block directly on the white/dark card background (outside .tab-svg-wrap)
  const renderPartituraBlock = () => (
    <div className="staff-container mb-2 space-y-1">
      {staffSystemChunks.map((slice, chunkIdx) => {
        const isLast = chunkIdx === staffSystemChunks.length - 1;
        const meta = staffSystemMeasureMeta[chunkIdx];
        const staffSlice = wideStaffSpecChunks[chunkIdx] || [];
        const barStartX = 40;
        const stepX = 42;
        const showTimeOnStaff =
          chunkIdx === 0 &&
          (rhythmSpec.timeNum !== '4' || rhythmSpec.timeDen !== '4' || !showTabView);
        const { startX } = computeAlignedSystemStartX(barStartX, keySig.fifths, showTimeOnStaff);
        const width = Math.max(920, startX + Math.max(0, slice.length - 1) * stepX + 46);

        return (
          <StaffScoreSVG
            key={`staff-${chunkIdx}`}
            slice={slice}
            staffSlice={staffSlice}
            keySig={keySig}
            clef={instrument === 'piano' || instrument === 'harmonica' ? 'treble' : activeClef}
            timeNum={rhythmSpec.timeNum}
            timeDen={rhythmSpec.timeDen}
            showTimeSig={showTimeOnStaff}
            showMeasureNumbers={!showTabView}
            isLast={isLast}
            startMeasure={meta.startMeasure}
            internalBars={meta.internalBars}
            groupSize={rhythmSpec.groupSize}
            barStartX={barStartX}
            startX={startX}
            stepX={stepX}
            width={width}
            activeColIdx={activeColIdx}
            onColumnClick={handleStaffColumnClick}
            darkMode={darkMode}
            ariaLabel={`Partitura ${figure.fig} ${figure.title} sistema ${chunkIdx + 1}`}
          />
        );
      })}
    </div>
  );

  return (
    <article
      id={`fig-${figure.id}`}
      className="exercise-card-unified avoid-break rounded-2xl border border-[#e3dbf4] dark:border-violet-400/20 bg-white/92 dark:bg-[#130e24]/86 backdrop-blur-md px-4 sm:px-5 py-4 transition-colors"
    >
      {/* Top Row: Title & Metadata on Left, Unified Néstor-style Songsterr Transport Bar on Right */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono-tab mb-0.5">
            <span className="font-bold text-amber-800 dark:text-amber-400">{figure.fig}</span>
            <span aria-hidden="true">·</span>
            <span>{figure.page}</span>
            {figure.tracks && (
              <>
                <span aria-hidden="true">·</span>
                <span>{figure.tracks}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-sans">{figure.subdivision}</span>
            {figure.pickPattern && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-sky-800 dark:text-sky-300 font-semibold">
                  Púa: {figure.pickPattern}
                </span>
              </>
            )}
          </div>
          <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {figure.title}
          </h4>
        </div>

        {/* Exact Songsterr transport controls matching Parts I–IX (Néstor Crespo) */}
        <div className="no-print songsterr-bar inline-flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              isPlaying
                ? 'bg-red-700 hover:bg-red-800 text-white'
                : 'bg-amber-700 hover:bg-amber-800 text-white'
            }`}
          >
            {isPlaying ? (
              <Square className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            <span>
              {isPlaying
                ? 'Detener'
                : instrument === 'harmonica'
                ? 'Escuchar Armónica'
                : instrument === 'piano'
                ? 'Escuchar Secuencia'
                : notationMode === 'staff'
                ? 'Escuchar Partitura'
                : 'Escuchar TAB'}
            </span>
          </button>

          {/* Speed selector matching workbookEngine.js */}
          <div
            className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden text-[11px] font-mono-tab font-bold"
            title="Velocidad de reproducción"
          >
            {([0.5, 0.75, 1] as const).map((sp, spIdx) => (
              <button
                key={sp}
                type="button"
                onClick={() => handleSpeedChange(sp)}
                className={`px-2 py-1 transition whitespace-nowrap cursor-pointer ${
                  spIdx === 1 ? 'border-x border-slate-200 dark:border-slate-700' : ''
                } ${
                  speed === sp
                    ? 'bg-amber-600 text-white'
                    : 'text-stone-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLoop((l) => !l)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap cursor-pointer ${
              loop
                ? 'border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-stone-300 bg-white text-stone-600 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
            title="Repetir en bucle"
          >
            <Repeat className="w-3 h-3" />
            <span>Loop</span>
          </button>

          <button
            type="button"
            onClick={() => setClickOn((c) => !c)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap cursor-pointer ${
              clickOn
                ? 'border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                : 'border-stone-300 bg-white text-stone-600 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
            title="Activar / desactivar clic de pulso"
          >
            <span>♩ Click</span>
          </button>

          <button
            type="button"
            onClick={handleSyncMetronome}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tab font-semibold border transition whitespace-nowrap cursor-pointer ${
              metroSynced
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
            title={
              metroSynced
                ? 'Detener metrónomo sincronizado'
                : 'Cargar e iniciar en el metrónomo flotante'
            }
          >
            <Timer className="w-3 h-3" />
            <span>
              {metroSynced
                ? `✓ ${Math.round(activeBpm * speed)} BPM`
                : `${Math.round(activeBpm * speed)} BPM`}
            </span>
          </button>
        </div>
      </div>

      {/* Concise Exercise Description */}
      <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
        {figure.description}
      </p>

      {/* Unified Formula & Notation View Strip (matches workbookEngine.js .formula-theory-strip) */}
      <div className="formula-theory-strip bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono-tab min-w-0">
          <span>
            <strong className="font-sans text-slate-500 dark:text-slate-400 font-semibold text-[11px] mr-1">
              {scaleDef.isScale ? 'Escala:' : 'Arpegio:'}
            </strong>
            <span className="font-sans font-bold text-slate-900 dark:text-slate-100">
              {formatNoteName(keyObj.sym, notation)} {scaleDef.shortTag}
            </span>
            {transposeToGlobal && semiShift !== 0 && (
              <span className="ml-1 text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                ({semiShift > 0 ? `+${semiShift}` : semiShift} st)
              </span>
            )}
          </span>
          <span>
            <strong className="font-sans text-slate-500 dark:text-slate-400 font-semibold text-[11px] mr-1">
              Fórmula:
            </strong>
            <span className="font-semibold text-amber-900 dark:text-amber-300">{formulaStr}</span>
          </span>
          <span>
            <strong className="font-sans text-slate-500 dark:text-slate-400 font-semibold text-[11px] mr-1">
              Estructura:
            </strong>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{stepStructure}</span>
          </span>
          <span>
            <strong className="font-sans text-slate-500 dark:text-slate-400 font-semibold text-[11px] mr-1">
              Notas:
            </strong>
            <span className="font-bold text-slate-900 dark:text-slate-100">{notesStr}</span>
          </span>
          {transposedProg && (
            <span>
              <strong className="font-sans text-amber-900 dark:text-amber-400 font-semibold text-[11px] mr-1">
                Progresión:
              </strong>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {transposedProg}
              </span>
            </span>
          )}
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handlePlayScale}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/70 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition whitespace-nowrap cursor-pointer"
            title={`Escuchar ${formatNoteName(keyObj.sym, notation)} ${scaleDef.shortTag}`}
          >
            <Volume2 className="w-3 h-3" />
            <span>Escuchar {scaleDef.isScale ? 'Escala' : 'Arpegio'}</span>
          </button>

          {instrument !== 'piano' && instrument !== 'harmonica' && (
            <div
              className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden text-[11px] font-semibold"
              role="group"
              aria-label="Modo de notación"
            >
              {(
                [
                  { id: 'both', label: 'Partitura + TAB' },
                  { id: 'staff', label: 'Partitura' },
                  { id: 'tab', label: 'TAB' },
                ] as { id: NotationDisplayMode; label: string }[]
              ).map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setNotationMode(m.id)}
                  className={`px-2 py-1 transition whitespace-nowrap cursor-pointer ${
                    idx === 1 ? 'border-x border-slate-200 dark:border-slate-700' : ''
                  } ${
                    notationMode === m.id
                      ? 'bg-amber-600 text-white'
                      : 'text-stone-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 1. PARTITURA (PENTAGRAMA) — OUTSIDE & ABOVE the TAB container (matches Néstor Crespo) */}
      {showStaffView && renderPartituraBlock()}

      {/* 2. HARMONICA / PIANO VIEW OR SINGLE UNIFIED .tab-svg-wrap BOX BELOW PARTITURA */}
      {instrument === 'harmonica' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tab px-1 text-violet-800 dark:text-violet-300">
            <span className="font-semibold">
              Armónica Diatónica en {notation === 'solfege' ? formatKeyLabel(harmonicaKeyPc, notation) : harmonicaKeyOpt.label} · {harmonicaPosInfo.label} ({harmonicaPosInfo.style})
            </span>
            <span className="text-slate-500 dark:text-violet-300/75">
              ↑ Soplar · ↓ Aspirar · &apos; Bending · ° Overblow
            </span>
          </div>
          <div
            className="harmonica-wrap overflow-x-auto pb-1 flex justify-center"
            onClick={(e) => {
              const cell = (e.target as HTMLElement | null)?.closest('[data-midi]');
              if (!cell) return;
              const midi = Number(cell.getAttribute('data-midi'));
              if (Number.isFinite(midi)) {
                playMidiNote(midi, 'harmonica', 0, 0.85);
              }
            }}
            dangerouslySetInnerHTML={{ __html: harmonicaSvgMarkup }}
          />
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex items-stretch gap-1 min-w-full">
              {columns.map((col) => {
                const isAct = activeColIdx === col.idx;
                const hTabs = col.isRest
                  ? []
                  : col.notes.map((n) => mapMidiToHarmonicaTab(n.midi, harmonicaKeyPc));
                return (
                  <React.Fragment key={col.idx}>
                    {col.bar && col.idx > 0 && (
                      <div className="w-0.5 self-stretch bg-violet-200 dark:bg-violet-500/30 mx-0.5 rounded" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleColumnClick(col)}
                      className={`flex flex-col items-center justify-between px-2 py-1.5 rounded-xl border text-center min-w-[46px] transition cursor-pointer ${
                        isAct
                          ? 'bg-violet-600 text-white border-violet-500 shadow-sm shadow-violet-500/30'
                          : 'bg-violet-50/60 dark:bg-[#191331]/80 border-violet-200/80 dark:border-violet-400/20 hover:border-violet-400 dark:hover:border-violet-400/50'
                      }`}
                    >
                      <span
                        className={`text-[9px] font-bold h-3 leading-3 ${
                          isAct ? 'text-violet-100' : 'text-violet-700 dark:text-amber-300'
                        }`}
                      >
                        {col.chord || ''}
                      </span>
                      <span className="font-mono-tab text-[12px] font-extrabold leading-tight my-0.5">
                        {col.isRest
                          ? '—'
                          : hTabs.map((t) => (t ? t.tab : '·')).join('+')}
                      </span>
                      <span
                        className={`text-[9px] font-mono-tab h-3 leading-3 ${
                          isAct ? 'text-violet-100' : 'text-slate-500 dark:text-violet-300/80'
                        }`}
                      >
                        {col.isRest ? '' : col.notes.map((n) => formatNoteName(n.label, notation)).join('+')}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      ) : instrument === 'piano' ? (
        <div className="space-y-3">
          <div
            className="overflow-x-auto pb-1 flex justify-center"
            dangerouslySetInnerHTML={{ __html: pianoSvgMarkup }}
          />
          <div className="overflow-x-auto pb-1">
            <div className="inline-flex items-stretch gap-1 min-w-full">
              {columns.map((col) => {
                const isAct = activeColIdx === col.idx;
                return (
                  <React.Fragment key={col.idx}>
                    {col.bar && col.idx > 0 && (
                      <div className="w-0.5 self-stretch bg-violet-200 dark:bg-violet-500/30 mx-0.5 rounded" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleColumnClick(col)}
                      className={`flex flex-col items-center justify-between px-2 py-1.5 rounded-xl border text-center min-w-[42px] transition cursor-pointer ${
                        isAct
                          ? 'bg-violet-600 text-white border-violet-500 shadow-sm'
                          : 'bg-violet-50/50 dark:bg-[#191331]/80 border-violet-200/80 dark:border-violet-400/20 hover:border-violet-400 dark:hover:border-violet-400/50'
                      }`}
                    >
                      <span
                        className={`text-[9px] font-bold h-3 leading-3 ${
                          isAct ? 'text-violet-100' : 'text-violet-700 dark:text-amber-300'
                        }`}
                      >
                        {col.chord || ''}
                      </span>
                      <span className="font-mono-tab text-[11px] font-bold leading-tight my-0.5">
                        {col.isRest ? '—' : col.notes.map((n) => formatNoteName(n.label, notation)).join('+')}
                      </span>
                      <span
                        className={`text-[9px] font-mono-tab h-3 leading-3 ${
                          isAct ? 'text-violet-100' : 'text-purple-700 dark:text-purple-300'
                        }`}
                      >
                        {col.tech || ''}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        showTabView && (
          <div className="tab-svg-wrap">
            {systemChunks.map((slice, chunkIdx) => {
              const isLast = chunkIdx === systemChunks.length - 1;
              const meta = systemMeasureMeta[chunkIdx];
              const staffSlice = systemStaffChunks[chunkIdx] || [];
              const marginLeft = 18;
              const barStartX = 40;
              const startX = 86;
              const stepX = 42;
              const stringGap = 20;
              const showChordsOnTab = !showStaffView && slice.some((c) => !!c.chord);
              const hasPm = slice.some((c) => c.pm);
              const hasPicks = slice.some((c) => !!c.pick);
              const hasTechBelow = slice.some((c) => !!c.tech && !c.pm);

              const yTop = showChordsOnTab || hasPm ? 54 : 38;
              const yBot = yTop + Math.max(1, nStr - 1) * stringGap;
              const stemTop = yBot + 10;
              const beamY = yBot + 32;
              const barBreakSet = new Set(meta.internalBars.map((b) => b.colInSlice));
              const staffBeamGroups = buildStaffBeamGroups(
                staffSlice,
                barBreakSet,
                rhythmSpec.groupSize
              );
              const beamedTabIdx = new Set<number>();
              staffBeamGroups.forEach((g) => {
                for (let k = g.start; k <= g.end; k++) beamedTabIdx.add(k);
              });
              const hasTuplet = staffBeamGroups.some((g) => !!g.tupletNum && g.end - g.start >= 2);
              const tupletY = beamY + 14;
              const pickY = hasTuplet ? beamY + 26 : beamY + 16;
              const techY = hasPicks ? pickY + 14 : hasTuplet ? beamY + 26 : beamY + 16;
              const width = Math.max(760, startX + Math.max(0, slice.length - 1) * stepX + 46);
              const height =
                (hasTechBelow ? techY : hasPicks ? pickY : hasTuplet ? tupletY : beamY) + 14;

              // Collect contiguous Palm Mute (P.M.) spans in this system row
              const pmSpans: { start: number; end: number }[] = [];
              let pmRunStart = -1;
              slice.forEach((col, i) => {
                if (col.pm && pmRunStart < 0) pmRunStart = i;
                else if (!col.pm && pmRunStart >= 0) {
                  pmSpans.push({ start: pmRunStart, end: i - 1 });
                  pmRunStart = -1;
                }
              });
              if (pmRunStart >= 0) pmSpans.push({ start: pmRunStart, end: slice.length - 1 });

              return (
                <svg
                  key={`tab-sys-${chunkIdx}`}
                  viewBox={`0 0 ${width} ${height}`}
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label={`Tablatura interactiva ${figure.fig} ${figure.title} sistema ${chunkIdx + 1}`}
                  className={`block w-full h-auto select-none ${isLast ? '' : 'mb-2.5'}`}
                >
                  {/* String lines & labels: high string at top (row 0), low string at bottom (row nStr-1) */}
                  {Array.from({ length: nStr }).map((_, row) => {
                    const y = yTop + row * stringGap;
                    const strName = formatNoteName(stringNamesLowToHigh[nStr - 1 - row], notation);
                    return (
                      <g key={`str-${row}`}>
                        <text
                          x={marginLeft + 6}
                          y={y + 4.5}
                          textAnchor="middle"
                          fontFamily={sansFont}
                          fontSize={strName.length >= 3 ? '9.5' : '11.5'}
                          fontWeight="700"
                          fill={labelCol}
                        >
                          {strName}
                        </text>
                        <line
                          x1={barStartX}
                          y1={y}
                          x2={width - 16}
                          y2={y}
                          stroke={lineCol}
                          strokeWidth="1.15"
                        />
                      </g>
                    );
                  })}

                  {/* Contiguous P.M. brackets */}
                  {pmSpans.map((sp, spIdx) => {
                    const x1 = startX + sp.start * stepX - 10;
                    const x2 = startX + sp.end * stepX + 10;
                    const yPm = yTop - 22;
                    return (
                      <g key={`pm-${spIdx}`}>
                        <text
                          x={x1 + 2}
                          y={yPm - 3}
                          fontFamily={sansFont}
                          fontSize="10"
                          fontWeight="800"
                          fill={labelCol}
                        >
                          P.M.
                        </text>
                        <polyline
                          points={`${x1},${yPm + 6} ${x1},${yPm} ${x2},${yPm} ${x2},${yPm + 6}`}
                          fill="none"
                          stroke={labelCol}
                          strokeWidth="1.2"
                        />
                      </g>
                    );
                  })}

                  {/* Opening & closing barlines */}
                  <line
                    x1={barStartX}
                    y1={yTop}
                    x2={barStartX}
                    y2={yBot}
                    stroke={barCol}
                    strokeWidth="1.8"
                  />
                  {isLast ? (
                    <>
                      <line
                        x1={width - 20}
                        y1={yTop}
                        x2={width - 20}
                        y2={yBot}
                        stroke={barCol}
                        strokeWidth="1.2"
                      />
                      <line
                        x1={width - 16}
                        y1={yTop}
                        x2={width - 16}
                        y2={yBot}
                        stroke={barCol}
                        strokeWidth="2.8"
                      />
                    </>
                  ) : (
                    <line
                      x1={width - 16}
                      y1={yTop}
                      x2={width - 16}
                      y2={yBot}
                      stroke={barCol}
                      strokeWidth="1.4"
                    />
                  )}

                  {/* Time signature on first system (exact renderTabSVG geometry) */}
                  {chunkIdx === 0 && (
                    <g>
                      <text
                        x={barStartX + 18}
                        y={yTop + (yBot - yTop) * 0.42}
                        textAnchor="middle"
                        fontFamily={sansFont}
                        fontSize={nStr <= 4 ? 21 : 25}
                        fontWeight="800"
                        fill={labelCol}
                      >
                        {rhythmSpec.timeNum}
                      </text>
                      <text
                        x={barStartX + 18}
                        y={yTop + (yBot - yTop) * 0.86}
                        textAnchor="middle"
                        fontFamily={sansFont}
                        fontSize={nStr <= 4 ? 21 : 25}
                        fontWeight="800"
                        fill={labelCol}
                      >
                        {rhythmSpec.timeDen}
                      </text>
                    </g>
                  )}

                  {/* Opening measure number */}
                  <text
                    x={barStartX + 2}
                    y={yTop - 9}
                    fontFamily={sansFont}
                    fontSize="11.5"
                    fontWeight="700"
                    fill={labelCol}
                  >
                    {meta.startMeasure}
                  </text>

                  {/* Internal barlines & measure numbers */}
                  {meta.internalBars.map((bar) => {
                    const barX =
                      (startX + (bar.colInSlice - 1) * stepX + startX + bar.colInSlice * stepX) / 2;
                    return (
                      <g key={`bar-${bar.colInSlice}`}>
                        <line
                          x1={barX}
                          y1={yTop}
                          x2={barX}
                          y2={yBot}
                          stroke={barCol}
                          strokeWidth="1.4"
                        />
                        <text
                          x={barX + 4}
                          y={yTop - 9}
                          fontFamily={sansFont}
                          fontSize="11.5"
                          fontWeight="700"
                          fill={labelCol}
                        >
                          {bar.measureNum}
                        </text>
                      </g>
                    );
                  })}

                  {/* Exact duration stems below TAB: unbeamed quarter / half notes */}
                  {staffSlice.map((sc, i) => {
                    if (sc.isRest || !sc.hasStem || beamedTabIdx.has(i)) return null;
                    const cx = startX + i * stepX;
                    const sTop = sc.isHollow ? stemTop + 8 : stemTop;
                    return (
                      <g key={`tstem-u-${i}`}>
                        <line
                          x1={cx}
                          y1={sTop}
                          x2={cx}
                          y2={beamY}
                          stroke={beamCol}
                          strokeWidth="1.5"
                        />
                        {sc.isDotted && (
                          <circle cx={cx + 5.5} cy={beamY - 2.5} r={1.8} fill={beamCol} />
                        )}
                      </g>
                    );
                  })}

                  {/* Exact duration beams & flags below TAB */}
                  {staffBeamGroups.map((grp, gIdx) => {
                    const x1 = startX + grp.start * stepX;
                    const x2 = startX + grp.end * stepX;
                    const count = grp.end - grp.start + 1;
                    return (
                      <g key={`beam-${gIdx}`}>
                        {Array.from({ length: count }).map((_, k) => {
                          const idxInSlice = grp.start + k;
                          const cx = startX + idxInSlice * stepX;
                          const sc = staffSlice[idxInSlice];
                          return (
                            <g key={`stem-${k}`}>
                              <line
                                x1={cx}
                                y1={stemTop}
                                x2={cx}
                                y2={beamY}
                                stroke={beamCol}
                                strokeWidth="1.5"
                              />
                              {sc?.isDotted && (
                                <circle cx={cx + 5.5} cy={beamY - 3} r={1.7} fill={beamCol} />
                              )}
                              {count === 1 && (
                                <>
                                  <path
                                    d={`M ${cx} ${beamY} C ${cx + 7} ${beamY - 3}, ${cx + 8} ${beamY - 9}, ${cx + 5} ${beamY - 13}`}
                                    fill="none"
                                    stroke={beamCol}
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                  />
                                  {sc?.beamCount === 2 && (
                                    <path
                                      d={`M ${cx} ${beamY - 5.5} C ${cx + 7} ${beamY - 8.5}, ${cx + 8} ${beamY - 14}, ${cx + 5} ${beamY - 18}`}
                                      fill="none"
                                      stroke={beamCol}
                                      strokeWidth="1.55"
                                      strokeLinecap="round"
                                    />
                                  )}
                                </>
                              )}
                            </g>
                          );
                        })}
                        {grp.end > grp.start && (
                          <>
                            <line
                              x1={x1 - 0.75}
                              y1={beamY}
                              x2={x2 + 0.75}
                              y2={beamY}
                              stroke={beamCol}
                              strokeWidth="3.4"
                              strokeLinecap="square"
                            />
                            {grp.beamCount === 2 ? (
                              <line
                                x1={x1 - 0.75}
                                y1={beamY - 5.5}
                                x2={x2 + 0.75}
                                y2={beamY - 5.5}
                                stroke={beamCol}
                                strokeWidth="2.3"
                                strokeLinecap="square"
                              />
                            ) : (
                              Array.from({ length: count }).map((_, k) => {
                                const idxInSlice = grp.start + k;
                                if (staffSlice[idxInSlice]?.beamCount !== 2) return null;
                                const cx = startX + idxInSlice * stepX;
                                const stubDir = k === count - 1 ? -1 : 1;
                                return (
                                  <line
                                    key={`tstub-${k}`}
                                    x1={cx}
                                    y1={beamY - 5.5}
                                    x2={cx + stubDir * 12}
                                    y2={beamY - 5.5}
                                    stroke={beamCol}
                                    strokeWidth="2.3"
                                    strokeLinecap="square"
                                  />
                                );
                              })
                            )}
                            {grp.tupletNum && count >= 3 && (
                              <text
                                x={(x1 + x2) / 2}
                                y={tupletY}
                                textAnchor="middle"
                                fontFamily={sansFont}
                                fontSize="11.5"
                                fontWeight="800"
                                fill={labelCol}
                              >
                                {grp.tupletNum}
                              </text>
                            )}
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Interactive Note Columns */}
                  {slice.map((col, i) => {
                    const cx = startX + i * stepX;
                    const isAct = activeColIdx === col.idx;
                    return (
                      <g
                        key={col.idx}
                        onClick={() => handleColumnClick(col)}
                        className={`tab-col cursor-pointer ${isAct ? 'tab-col-active' : ''}`}
                      >
                        <line
                          className="tab-playhead"
                          x1={cx}
                          y1={yTop - 10}
                          x2={cx}
                          y2={yBot + 10}
                          stroke="#f59e0b"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                        />

                        <rect
                          x={cx - stepX * 0.48}
                          y={yTop - 10}
                          width={stepX * 0.96}
                          height={yBot - yTop + 20}
                          fill="transparent"
                        />

                        {showChordsOnTab && col.chord && (
                          <text
                            x={cx}
                            y={hasPm ? 14 : 20}
                            textAnchor="middle"
                            fontFamily={sansFont}
                            fontSize="11.5"
                            fontWeight="800"
                            fill={chordCol}
                          >
                            {col.chord}
                          </text>
                        )}

                        {col.isRest ? (
                          <g>
                            <rect
                              x={cx - 12}
                              y={(yTop + yBot) / 2 - 10}
                              width={24}
                              height={20}
                              rx={4}
                              fill={tabBg}
                              stroke={lineCol}
                              strokeWidth="1"
                            />
                            <text
                              x={cx}
                              y={(yTop + yBot) / 2}
                              textAnchor="middle"
                              dominantBaseline="central"
                              fontFamily={sansFont}
                              fontSize="11"
                              fontWeight="800"
                              fill={labelCol}
                            >
                              R
                            </text>
                          </g>
                        ) : (
                          col.notes.map((nt, ni) => {
                            const row = nStr - 1 - nt.stringIdx;
                            const cy = yTop + row * stringGap;
                            const rawFret = String(nt.fret);
                            const maskW = rawFret.length >= 2 ? 25 : 16;
                            const textFill = isAct ? '#ffffff' : nt.isRoot ? rootCol : numCol;

                            return (
                              <g key={`${col.idx}-${ni}`}>
                                <rect
                                  x={cx - maskW / 2}
                                  y={cy - 9}
                                  width={maskW}
                                  height={18}
                                  rx={3}
                                  fill={tabBg}
                                />
                                <rect
                                  className="tab-beat-hl"
                                  x={cx - maskW / 2 - 3}
                                  y={cy - 11}
                                  width={maskW + 6}
                                  height={22}
                                  rx={6}
                                  fill="#7c3aed"
                                />
                                <text
                                  className="tab-fret-num"
                                  x={cx}
                                  y={cy}
                                  textAnchor="middle"
                                  dominantBaseline="central"
                                  fontFamily={uiFont}
                                  fontSize="16.5"
                                  fontWeight="800"
                                  fill={textFill}
                                >
                                  {rawFret}
                                </text>
                              </g>
                            );
                          })
                        )}

                        {col.pick && (
                          <text
                            x={cx}
                            y={pickY}
                            textAnchor="middle"
                            fontFamily={uiFont}
                            fontSize="10.5"
                            fontWeight="800"
                            fill={pickCol}
                          >
                            {col.pick}
                          </text>
                        )}

                        {col.tech && !col.pm && (
                          <text
                            x={cx}
                            y={techY}
                            textAnchor="middle"
                            fontFamily={uiFont}
                            fontSize="10"
                            fontWeight="800"
                            fill={techCol}
                          >
                            {col.tech}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              );
            })}
          </div>
        )
      )}
    </article>
  );
};

