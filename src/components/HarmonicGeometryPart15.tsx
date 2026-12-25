import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Eye, EyeOff, Layers, Orbit, Sparkles } from 'lucide-react';
import { BassStringCount, InstrumentType, SidebarEntry } from '../engine/workbookEngine';
import {
  playChordStrum,
  playMidiNote,
  playScaleSequence,
  stopAllAudio,
} from '../engine/audioSynth';
import {
  CIRCLE_OF_FIFTHS_KEYS,
  ParsedChord,
  TONNETZ_PARTITIONS,
  buildTriadMidis,
  computeSmoothVoiceLeading,
  getCanonicalTriangleForPartition,
  mod12,
  parseChordToken,
  parseProgressionString,
  pcToCircleIndex,
  pcToName,
} from '../utils/harmonicGeometry';
import {
  LibraryProgressionItem,
  LibraryScaleItem,
  ResolvedLibraryProgression,
  ResolvedLibraryScale,
  getLibraryScaleById,
  resolveLibraryScaleForKey,
} from '../utils/libraryHarmonicCatalog';
import { CircleOfFifthsWheel, CircleScaleOverlay } from './CircleOfFifthsWheel';
import { Tonnetz2DView } from './Tonnetz2DView';
import { TonnetzTorus3D } from './TonnetzTorus3D';
import { SpiralArray3D } from './SpiralArray3D';
import { HarmonicStaffAndInstrument } from './HarmonicStaffAndInstrument';

export const HARMONIC_GEOMETRY_SECTIONS: SidebarEntry[] = [
  { id: 'sec-cof-wheel', label: '1. Círculo de Quintas' },
  { id: 'sec-tonnetz-lab', label: '2. Tonnetz 2D & Torus 3D' },
  { id: 'sec-spiral-array', label: '3. Spiral Array Model 3D' },
];

interface HarmonicGeometryPart15Props {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  tuningId: string;
  harmonicaKeyPc: number;
  keyPc: number;
  onKeyPcChange: (pc: number) => void;
  darkMode: boolean;
  activeSectionId: string;
  onJumpToSection: (sectionId: string) => void;
}

type PlaybackScope = 'cof' | 'tonnetz' | 'spiral';

interface CustomSelection {
  pcs: number[];
  rootPc: number;
  label: string;
  kIndices?: number[];
}

const PC_TO_CANONICAL_K = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
function pcToCanonicalFifthIndex(pc: number): number {
  return PC_TO_CANONICAL_K[mod12(pc)];
}

/** Maps a scale's pitch classes onto compact fifth-indices clustered tightly around the tonic's fifth-index on the Spiral Array. */
function mapScalePcsToCompactSpiralKs(pcs: number[], rootPc: number, kLimit = 6): number[] {
  const rootK = Math.max(-2, Math.min(2, pcToCanonicalFifthIndex(rootPc)));
  const out: number[] = [];
  const seen = new Set<number>();
  for (const rawPc of pcs) {
    const targetPc = mod12(rawPc);
    let bestK = rootK;
    let bestDist = Infinity;
    for (let k = -kLimit; k <= kLimit; k++) {
      if (mod12(k * 7) === targetPc) {
        const d = Math.abs(k - rootK);
        if (d < bestDist) {
          bestDist = d;
          bestK = k;
        }
      }
    }
    if (!seen.has(bestK)) {
      seen.add(bestK);
      out.push(bestK);
    }
  }
  return out;
}

interface PlaybackOpts {
  arpeggio: boolean;
  loop: boolean;
  bpm: number;
  addMinor7th: boolean;
}

const DEFAULT_TONNETZ_CHORDS: ParsedChord[] = ['C', 'Am', 'F', 'G']
  .map((tok) => parseChordToken(tok))
  .filter((c): c is ParsedChord => c !== null);

const DEFAULT_SPIRAL_CHORDS: ParsedChord[] = ['C', 'F', 'G', 'C']
  .map((tok) => parseChordToken(tok))
  .filter((c): c is ParsedChord => c !== null);

const DEFAULT_COF_CHORDS: ParsedChord[] = ['C', 'F', 'G', 'C']
  .map((tok) => parseChordToken(tok))
  .filter((c): c is ParsedChord => c !== null);

function applyOptionalMinor7th(chord: ParsedChord, addMinor7th: boolean): ParsedChord {
  if (!addMinor7th || chord.hasMinor7th || chord.hasMajor7th) return chord;
  const b7 = mod12(chord.rootPc + 10);
  if (chord.pitchClasses.includes(b7)) return chord;
  const suffix = chord.quality === 'min' ? 'm7' : chord.quality === 'dim' ? 'm7b5' : '7';
  const rootName = chord.rootName || pcToName(chord.rootPc);
  return {
    ...chord,
    symbol: `${rootName}${suffix}`,
    pitchClasses: [...chord.pitchClasses, b7],
    hasMinor7th: true,
  };
}

function getPlayableMidisForChord(chord: ParsedChord): number[] {
  const baseMidis = buildTriadMidis(chord.rootPc, chord.quality, 4);
  if (chord.hasMajor7th) {
    return [...baseMidis, 60 + chord.rootPc + 11];
  }
  if (chord.hasMinor7th) {
    return [...baseMidis, 60 + chord.rootPc + 10];
  }
  return baseMidis;
}

export const HarmonicGeometryPart15: React.FC<HarmonicGeometryPart15Props> = ({
  instrument,
  bassStrings,
  tuningId,
  harmonicaKeyPc,
  keyPc,
  onKeyPcChange,
  darkMode,
  activeSectionId,
  onJumpToSection,
}) => {
  // Section 1 (Circle of Fifths) state
  const [cofHistory, setCofHistory] = useState<ParsedChord[]>(DEFAULT_COF_CHORDS);
  const [cofActiveIdx, setCofActiveIdx] = useState<number>(0);
  const [cofCustom, setCofCustom] = useState<CustomSelection | null>(null);
  const [cofScaleOverlay, setCofScaleOverlay] = useState<CircleScaleOverlay | null>(null);
  const [cofProgId, setCofProgId] = useState<string | null>(null);
  const [cofShowStaff, setCofShowStaff] = useState<boolean>(true);
  const [cofShowInstrument, setCofShowInstrument] = useState<boolean>(true);

  // Section 2 (Tonnetz 2D + Torus 3D) state
  const [tonnetzViewMode, setTonnetzViewMode] = useState<'both' | 'torus' | 'flat'>('both');
  const [tonnetzPartitionIdx, setTonnetzPartitionIdx] = useState<number>(9); // [3, 4, 5] classic
  const [tonnetzShowDual, setTonnetzShowDual] = useState<boolean>(false);
  const [tonnetzHistory, setTonnetzHistory] = useState<ParsedChord[]>(DEFAULT_TONNETZ_CHORDS);
  const [tonnetzActiveIdx, setTonnetzActiveIdx] = useState<number>(0);
  const [tonnetzCustom, setTonnetzCustom] = useState<CustomSelection | null>(null);
  const [tonnetzScaleId, setTonnetzScaleId] = useState<string | null>(null);
  const [tonnetzProgId, setTonnetzProgId] = useState<string | null>(null);
  const [tonnetzShowStaff, setTonnetzShowStaff] = useState<boolean>(true);
  const [tonnetzShowInstrument, setTonnetzShowInstrument] = useState<boolean>(true);

  // Section 3 (Spiral Array 3D) state
  const [spiralPartitionIdx, setSpiralPartitionIdx] = useState<number>(9); // [3, 4, 5] classic
  const [spiralShowDual, setSpiralShowDual] = useState<boolean>(false);
  const [spiralHistory, setSpiralHistory] = useState<ParsedChord[]>(DEFAULT_SPIRAL_CHORDS);
  const [spiralActiveIdx, setSpiralActiveIdx] = useState<number>(0);
  const [spiralCustom, setSpiralCustom] = useState<CustomSelection | null>(null);
  const [spiralScaleId, setSpiralScaleId] = useState<string | null>(null);
  const [spiralProgId, setSpiralProgId] = useState<string | null>(null);
  const [spiralShowStaff, setSpiralShowStaff] = useState<boolean>(true);
  const [spiralShowInstrument, setSpiralShowInstrument] = useState<boolean>(true);
  const [spiralShowFlatTonnetz, setSpiralShowFlatTonnetz] = useState<boolean>(true);

  // Unified progression playback sequencer
  const [playingScope, setPlayingScope] = useState<PlaybackScope | null>(null);
  const timerRef = useRef<number | null>(null);
  const instrumentRef = useRef<InstrumentType>(instrument);
  instrumentRef.current = instrument;

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    stopAllAudio();
    setPlayingScope(null);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      stopAllAudio();
    };
  }, []);

  // Voice-leading computed sequences for each staff
  const cofVoiced = useMemo(() => computeSmoothVoiceLeading(cofHistory), [cofHistory]);
  const tonnetzVoiced = useMemo(() => computeSmoothVoiceLeading(tonnetzHistory), [tonnetzHistory]);
  const spiralVoiced = useMemo(() => computeSmoothVoiceLeading(spiralHistory), [spiralHistory]);

  const cofCurrentChord = cofHistory[cofActiveIdx] || cofHistory[cofHistory.length - 1] || DEFAULT_COF_CHORDS[0];
  const tonnetzCurrentChord =
    tonnetzHistory[tonnetzActiveIdx] || tonnetzHistory[tonnetzHistory.length - 1] || DEFAULT_TONNETZ_CHORDS[0];
  const spiralCurrentChord =
    spiralHistory[spiralActiveIdx] || spiralHistory[spiralHistory.length - 1] || DEFAULT_SPIRAL_CHORDS[0];

  const appendToHistory = useCallback(
    (
      setter: React.Dispatch<React.SetStateAction<ParsedChord[]>>,
      idxSetter: React.Dispatch<React.SetStateAction<number>>,
      chord: ParsedChord
    ) => {
      setter((prev) => {
        const next = [...prev, chord].slice(-12);
        idxSetter(next.length - 1);
        return next;
      });
    },
    []
  );

  // Play progression engine for any of the 3 scopes
  const startProgression = useCallback(
    (scope: PlaybackScope, text: string, opts: PlaybackOpts) => {
      stopPlayback();
      const rawChords = parseProgressionString(text);
      if (!rawChords.length) return;
      const chords = rawChords.map((c) => applyOptionalMinor7th(c, opts.addMinor7th));
      const beatMs = Math.max(260, Math.round((60000 / Math.max(40, Math.min(220, opts.bpm))) * 1.6));

      setPlayingScope(scope);
      if (scope === 'cof') {
        setCofCustom(null);
        setCofScaleOverlay(null);
        setCofHistory([]);
        setCofActiveIdx(0);
      } else if (scope === 'tonnetz') {
        setTonnetzCustom(null);
        setTonnetzScaleId(null);
        setTonnetzHistory([]);
        setTonnetzActiveIdx(0);
      } else {
        setSpiralCustom(null);
        setSpiralScaleId(null);
        setSpiralHistory([]);
        setSpiralActiveIdx(0);
      }

      let step = 0;
      const runStep = () => {
        const chord = chords[step];
        if (!chord) {
          setPlayingScope(null);
          return;
        }
        const midis = getPlayableMidisForChord(chord);
        if (opts.arpeggio) {
          playScaleSequence(midis, instrumentRef.current, Math.min(0.22, (beatMs / 1000) / (midis.length + 1)));
        } else {
          playChordStrum(midis, instrumentRef.current);
        }

        if (scope === 'cof') {
          appendToHistory(setCofHistory, setCofActiveIdx, chord);
        } else if (scope === 'tonnetz') {
          appendToHistory(setTonnetzHistory, setTonnetzActiveIdx, chord);
        } else {
          appendToHistory(setSpiralHistory, setSpiralActiveIdx, chord);
        }

        step += 1;
        if (step >= chords.length) {
          if (opts.loop) {
            step = 0;
            timerRef.current = window.setTimeout(runStep, beatMs);
          } else {
            timerRef.current = window.setTimeout(() => {
              timerRef.current = null;
              setPlayingScope(null);
            }, beatMs);
          }
        } else {
          timerRef.current = window.setTimeout(runStep, beatMs);
        }
      };

      runStep();
    },
    [appendToHistory, stopPlayback]
  );

  // Handlers for Section 1 (Circle of Fifths)
  const handleCofEmitChord = useCallback(
    (chord: ParsedChord) => {
      stopPlayback();
      setCofCustom(null);
      setCofScaleOverlay(null);
      appendToHistory(setCofHistory, setCofActiveIdx, chord);
    },
    [appendToHistory, stopPlayback]
  );

  const handleCofPlayProgression = useCallback(
    (chordsText: string) => {
      startProgression('cof', chordsText, {
        arpeggio: false,
        loop: false,
        bpm: 96,
        addMinor7th: false,
      });
    },
    [startProgression]
  );

  // Unified Book Scale & Progression Handlers (shared by all 3 sections)
  const handleApplyLibraryScale = useCallback(
    (
      scope: PlaybackScope,
      scale: LibraryScaleItem,
      resolved: ResolvedLibraryScale,
      playAudio: boolean
    ) => {
      stopPlayback();
      if (playAudio && resolved.midis.length > 0) {
        playScaleSequence(resolved.midis, instrumentRef.current, 0.14);
      }
      if (scope === 'cof') {
        setCofScaleOverlay({
          id: scale.id,
          pcs: resolved.pcs,
          rootPc: resolved.rootPc,
          label: resolved.label,
          shortLabel: resolved.shortLabel,
          formula: resolved.formula,
        });
        setCofCustom({
          pcs: resolved.pcs,
          rootPc: resolved.rootPc,
          label: resolved.label,
        });
      } else if (scope === 'tonnetz') {
        setTonnetzScaleId(scale.id);
        setTonnetzCustom({
          pcs: resolved.pcs,
          rootPc: resolved.rootPc,
          label: resolved.label,
        });
      } else {
        setSpiralScaleId(scale.id);
        const kIndices =
          spiralPartitionIdx === 9
            ? mapScalePcsToCompactSpiralKs(resolved.pcs, resolved.rootPc, 6)
            : undefined;
        setSpiralCustom({
          pcs: resolved.pcs,
          rootPc: resolved.rootPc,
          label: resolved.label,
          kIndices,
        });
      }
    },
    [spiralPartitionIdx, stopPlayback]
  );

  const handleClearLibraryScale = useCallback((scope: PlaybackScope) => {
    if (scope === 'cof') {
      setCofScaleOverlay(null);
      setCofCustom(null);
    } else if (scope === 'tonnetz') {
      setTonnetzScaleId(null);
      setTonnetzCustom(null);
    } else {
      setSpiralScaleId(null);
      setSpiralCustom(null);
    }
  }, []);

  // Re-transpose any active book scale automatically when global keyPc changes
  useEffect(() => {
    const preferFlats = CIRCLE_OF_FIFTHS_KEYS[pcToCircleIndex(keyPc)].accidentalType === 'flat';
    if (cofScaleOverlay) {
      const sc = getLibraryScaleById(cofScaleOverlay.id);
      if (sc) {
        const res = resolveLibraryScaleForKey(sc, keyPc, preferFlats);
        setCofScaleOverlay({
          id: sc.id,
          pcs: res.pcs,
          rootPc: res.rootPc,
          label: res.label,
          shortLabel: res.shortLabel,
          formula: res.formula,
        });
        setCofCustom({ pcs: res.pcs, rootPc: res.rootPc, label: res.label });
      }
    }
    if (tonnetzScaleId) {
      const sc = getLibraryScaleById(tonnetzScaleId);
      if (sc) {
        const res = resolveLibraryScaleForKey(sc, keyPc, preferFlats);
        setTonnetzCustom({ pcs: res.pcs, rootPc: res.rootPc, label: res.label });
      }
    }
    if (spiralScaleId) {
      const sc = getLibraryScaleById(spiralScaleId);
      if (sc) {
        const res = resolveLibraryScaleForKey(sc, keyPc, preferFlats);
        const kIndices =
          spiralPartitionIdx === 9
            ? mapScalePcsToCompactSpiralKs(res.pcs, res.rootPc, 6)
            : undefined;
        setSpiralCustom({ pcs: res.pcs, rootPc: res.rootPc, label: res.label, kIndices });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyPc, spiralPartitionIdx]);

  // Handlers for Section 2 (Tonnetz 2D & Torus 3D)
  const handleTonnetzEmitChord = useCallback(
    (chord: ParsedChord, shouldPlayAudio: boolean) => {
      stopPlayback();
      setTonnetzCustom(null);
      setTonnetzScaleId(null);
      if (shouldPlayAudio) {
        playChordStrum(getPlayableMidisForChord(chord), instrumentRef.current);
      }
      appendToHistory(setTonnetzHistory, setTonnetzActiveIdx, chord);
    },
    [appendToHistory, stopPlayback]
  );

  const handleTonnetzSelectNotePc = useCallback(
    (pc: number) => {
      stopPlayback();
      setTonnetzScaleId(null);
      const norm = mod12(pc);
      playMidiNote(60 + norm, instrumentRef.current, 0, 0.9);
      setTonnetzCustom({
        pcs: [norm],
        rootPc: norm,
        label: `Nota ${pcToName(norm)}`,
      });
    },
    [stopPlayback]
  );

  const handleTonnetzCustomPcs = useCallback(
    (pcs: number[], rootPc: number, label: string) => {
      stopPlayback();
      setTonnetzScaleId(null);
      setTonnetzCustom({ pcs, rootPc, label });
    },
    [stopPlayback]
  );

  // Handlers for Section 3 (Spiral Array 3D + Flat Infinite 2D Tonnetz)
  const handleSpiralEmitChord = useCallback(
    (chord: ParsedChord, shouldPlayAudio = true) => {
      stopPlayback();
      setSpiralCustom(null);
      setSpiralScaleId(null);
      if (shouldPlayAudio) {
        playChordStrum(getPlayableMidisForChord(chord), instrumentRef.current);
      }
      appendToHistory(setSpiralHistory, setSpiralActiveIdx, chord);
    },
    [appendToHistory, stopPlayback]
  );

  const handleSpiralSelectPitch = useCallback(
    (pc: number, name: string, k: number) => {
      stopPlayback();
      setSpiralScaleId(null);
      const norm = mod12(pc);
      playMidiNote(60 + norm, instrumentRef.current, 0, 0.9);
      setSpiralCustom({
        pcs: [norm],
        rootPc: norm,
        label: `P(${k}) · Nota ${name}`,
        kIndices: [k],
      });
    },
    [stopPlayback]
  );

  const handleSpiralCustomPcs = useCallback(
    (pcs: number[], rootPc: number, label: string) => {
      stopPlayback();
      setSpiralScaleId(null);
      const isClassic = spiralPartitionIdx === 9;
      const kIndices = isClassic ? pcs.map((p) => pcToCanonicalFifthIndex(p)) : undefined;
      const nextLabel =
        pcs.length === 1 && isClassic && kIndices
          ? `P(${kIndices[0]}) · Nota ${label}`
          : label;
      setSpiralCustom({ pcs, rootPc, label: nextLabel, kIndices });
    },
    [spiralPartitionIdx, stopPlayback]
  );

  const handleTonnetzSelectCluster = useCallback(
    (pcs: number[], rootPc: number, label: string) => {
      stopPlayback();
      const midis = Array.from(new Set(pcs.map(mod12))).map((p) => 60 + p);
      playChordStrum(midis, instrumentRef.current);
      setTonnetzCustom({ pcs, rootPc, label });
    },
    [stopPlayback]
  );

  const handleSpiralSelectCluster = useCallback(
    (pcs: number[], rootPc: number, label: string, kIndices?: number[]) => {
      stopPlayback();
      const midis = Array.from(new Set(pcs.map(mod12))).map((p) => 60 + p);
      playChordStrum(midis, instrumentRef.current);
      setSpiralCustom({ pcs, rootPc, label, kIndices });
    },
    [stopPlayback]
  );

  const handlePartitionChange = useCallback(
    (scope: 'tonnetz' | 'spiral', idx: number) => {
      stopPlayback();
      const nextPart = TONNETZ_PARTITIONS[idx] ?? TONNETZ_PARTITIONS[9];
      const isClassic = idx === 9;
      const canon = isClassic ? null : getCanonicalTriangleForPartition(nextPart);

      if (scope === 'tonnetz') {
        setTonnetzPartitionIdx(idx);
        setTonnetzCustom(
          canon
            ? {
                pcs: [...canon.pcs],
                rootPc: canon.rootPc,
                label: canon.label,
              }
            : null
        );
      } else {
        setSpiralPartitionIdx(idx);
        setSpiralCustom(
          canon
            ? {
                pcs: [...canon.pcs],
                rootPc: canon.rootPc,
                label: canon.label,
                kIndices: [...canon.spiralKIndices],
              }
            : null
        );
      }
    },
    [stopPlayback]
  );

  const handleSelectStaffStep = useCallback(
    (scope: PlaybackScope, idx: number) => {
      stopPlayback();
      const list = scope === 'cof' ? cofHistory : scope === 'tonnetz' ? tonnetzHistory : spiralHistory;
      const chord = list[idx];
      if (!chord) return;
      playChordStrum(getPlayableMidisForChord(chord), instrumentRef.current);
      if (scope === 'cof') {
        setCofActiveIdx(idx);
      } else if (scope === 'tonnetz') {
        setTonnetzCustom(null);
        setTonnetzActiveIdx(idx);
      } else {
        setSpiralCustom(null);
        setSpiralActiveIdx(idx);
      }
    },
    [cofHistory, spiralHistory, stopPlayback, tonnetzHistory]
  );

  // Resolved active pitch classes for Sections 1, 2, and 3
  const cofActivePcs = cofCustom ? cofCustom.pcs : cofCurrentChord.pitchClasses;
  const cofActiveRootPc = cofCustom ? cofCustom.rootPc : cofCurrentChord.rootPc;
  const cofActiveLabel = cofCustom ? cofCustom.label : cofCurrentChord.symbol;

  const tonnetzActivePcs = tonnetzCustom ? tonnetzCustom.pcs : tonnetzCurrentChord.pitchClasses;
  const tonnetzActiveRootPc = tonnetzCustom ? tonnetzCustom.rootPc : tonnetzCurrentChord.rootPc;
  const tonnetzActiveLabel = tonnetzCustom ? tonnetzCustom.label : tonnetzCurrentChord.symbol;

  const spiralActivePcs = spiralCustom ? spiralCustom.pcs : spiralCurrentChord.pitchClasses;
  const spiralActiveRootPc = spiralCustom ? spiralCustom.rootPc : spiralCurrentChord.rootPc;
  const spiralActiveLabel = spiralCustom ? spiralCustom.label : spiralCurrentChord.symbol;
  const spiralSelectedKIndices = spiralCustom
    ? spiralCustom.kIndices ?? (spiralPartitionIdx === 9 ? spiralCustom.pcs.map(pcToCanonicalFifthIndex) : null)
    : null;
  const tonnetzPartition = TONNETZ_PARTITIONS[tonnetzPartitionIdx] ?? TONNETZ_PARTITIONS[9];
  const spiralPartition = TONNETZ_PARTITIONS[spiralPartitionIdx] ?? TONNETZ_PARTITIONS[9];

  const activeTab: 'sec-cof-wheel' | 'sec-tonnetz-lab' | 'sec-spiral-array' =
    activeSectionId === 'sec-tonnetz-lab' || activeSectionId === 'sec-spiral-array'
      ? activeSectionId
      : 'sec-cof-wheel';

  const selectTab = (id: 'sec-cof-wheel' | 'sec-tonnetz-lab' | 'sec-spiral-array') => {
    if (id !== activeTab) {
      stopPlayback();
    }
    onJumpToSection(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Module Header Banner + Single-Section Tab Strip */}
      <header className="rounded-3xl border border-violet-200/80 dark:border-violet-400/20 bg-white/92 dark:bg-[#0e0a1e]/92 px-5 sm:px-7 py-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Parte XV · Laboratorio de Geometría Armónica</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Círculo de Quintas, Tonnetz 3D &amp; Spiral Array
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-violet-200/75 leading-relaxed">
              Tres mapas geométricos de la armonía occidental sincronizados en tiempo real con el pentagrama, el análisis de conducción de voces y tu instrumento 2D activo.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Secciones de Geometría Armónica"
            className="flex flex-wrap gap-2"
          >
            {[
              { id: 'sec-cof-wheel' as const, label: '1. Círculo de Quintas', icon: <Compass className="w-3.5 h-3.5" /> },
              { id: 'sec-tonnetz-lab' as const, label: '2. Tonnetz & Torus 3D', icon: <Orbit className="w-3.5 h-3.5" /> },
              { id: 'sec-spiral-array' as const, label: '3. Spiral Array 3D', icon: <Layers className="w-3.5 h-3.5" /> },
            ].map((tab) => {
              const isAct = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => selectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    isAct
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'bg-violet-50/90 dark:bg-[#191233] text-slate-700 dark:text-violet-200 border border-violet-200/80 dark:border-violet-400/25 hover:bg-violet-100/90 dark:hover:bg-violet-500/20'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* SECCIÓN 1: CÍRCULO DE QUINTAS INTERACTIVO                          */}
      {/* ================================================================= */}
      {activeTab === 'sec-cof-wheel' && (
        <section id="panel-sec-cof-wheel" role="tabpanel" className="space-y-4">
        <CircleOfFifthsWheel
          keyPc={keyPc}
          onKeyPcChange={onKeyPcChange}
          instrument={instrument}
          darkMode={darkMode}
          onEmitChord={handleCofEmitChord}
          onPlayProgressionText={handleCofPlayProgression}
          isPlaying={playingScope === 'cof'}
          onStopPlayback={stopPlayback}
          activeScaleOverlay={cofScaleOverlay}
          activeProgressionId={cofProgId}
          onApplyLibraryScale={(sc, res, play) => handleApplyLibraryScale('cof', sc, res, play)}
          onClearLibraryScale={() => handleClearLibraryScale('cof')}
          onSelectLibraryProgression={(prog: LibraryProgressionItem) => {
            setCofProgId(prog.id);
          }}
          onPlayLibraryProgression={(prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => {
            setCofProgId(prog.id);
            handleCofPlayProgression(resolved.chordsText);
          }}
        />

        <HarmonicStaffAndInstrument
          voicedChords={cofVoiced}
          activeIdx={cofActiveIdx}
          activePcs={cofActivePcs}
          activeRootPc={cofActiveRootPc}
          activeLabel={cofActiveLabel}
          instrument={instrument}
          bassStrings={bassStrings}
          tuningId={tuningId}
          harmonicaKeyPc={harmonicaKeyPc}
          darkMode={darkMode}
          showStaff={cofShowStaff}
          onToggleStaff={() => setCofShowStaff((s) => !s)}
          showInstrument={cofShowInstrument}
          onToggleInstrument={() => setCofShowInstrument((s) => !s)}
          onSelectStep={(idx) => handleSelectStaffStep('cof', idx)}
          onClearHistory={() => {
            stopPlayback();
            setCofCustom(null);
            setCofScaleOverlay(null);
            setCofHistory([cofCurrentChord]);
            setCofActiveIdx(0);
          }}
          contextLabel="Sincronizado · Círculo de Quintas"
        />
      </section>
      )}

      {/* ================================================================= */}
      {/* SECCIÓN 2: TONNETZ TORUS 3D + PENTAGRAMA/DIAPASÓN 2D + TONNETZ 2D  */}
      {/* ================================================================= */}
      {activeTab === 'sec-tonnetz-lab' && (
        <section id="panel-sec-tonnetz-lab" role="tabpanel" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              Sección 2 · Geometría Neo-Riemanniana
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Tonnetz Torus 3D Interactivo y Red Plana 2D
            </h2>
          </div>

          <div
            role="group"
            aria-label="Modo de visualización del Tonnetz"
            className="inline-flex items-center rounded-full p-1 bg-white dark:bg-[#140e27] border border-violet-200/80 dark:border-violet-400/25 shadow-xs self-start"
          >
            {[
              { id: 'both' as const, label: 'Torus 3D + Plano 2D' },
              { id: 'torus' as const, label: 'Solo Torus 3D' },
              { id: 'flat' as const, label: 'Solo Plano 2D' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTonnetzViewMode(opt.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  tonnetzViewMode === opt.id
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-violet-200/75 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2B: Interactive 3D Tonnetz Torus with Synchronized Staff & 2D Instrument directly underneath */}
        {(() => {
          const tonnetzStaffAndInstrument = (
            <HarmonicStaffAndInstrument
              voicedChords={tonnetzVoiced}
              activeIdx={tonnetzActiveIdx}
              activePcs={tonnetzActivePcs}
              activeRootPc={tonnetzActiveRootPc}
              activeLabel={tonnetzActiveLabel}
              instrument={instrument}
              bassStrings={bassStrings}
              tuningId={tuningId}
              harmonicaKeyPc={harmonicaKeyPc}
              darkMode={darkMode}
              showStaff={tonnetzShowStaff}
              onToggleStaff={() => setTonnetzShowStaff((s) => !s)}
              showInstrument={tonnetzShowInstrument}
              onToggleInstrument={() => setTonnetzShowInstrument((s) => !s)}
              onSelectStep={(idx) => handleSelectStaffStep('tonnetz', idx)}
              onClearHistory={() => {
                stopPlayback();
                setTonnetzCustom(null);
                setTonnetzHistory([tonnetzCurrentChord]);
                setTonnetzActiveIdx(0);
              }}
              contextLabel="Sincronizado · Tonnetz 2D y Torus 3D"
            />
          );
          return (
            <>
              {(tonnetzViewMode === 'both' || tonnetzViewMode === 'torus') && (
                <TonnetzTorus3D
                  darkMode={darkMode}
                  keyPc={keyPc}
                  partition={tonnetzPartition}
                  showDual={tonnetzShowDual}
                  onToggleDual={() => setTonnetzShowDual((v) => !v)}
                  activePcs={tonnetzActivePcs}
                  activeRootPc={tonnetzActiveRootPc}
                  activeQuality={tonnetzCurrentChord.quality}
                  activeLabel={tonnetzActiveLabel}
                  activeScaleId={tonnetzScaleId}
                  activeProgressionId={tonnetzProgId}
                  traceHistoryChords={tonnetzHistory}
                  onSelectTriangle={(chord) => handleTonnetzEmitChord(chord, true)}
                  onSelectCluster={handleTonnetzSelectCluster}
                  onSelectNotePc={handleTonnetzSelectNotePc}
                  onPlayProgression={(text, opts) => startProgression('tonnetz', text, opts)}
                  onStopPlayback={stopPlayback}
                  isPlaying={playingScope === 'tonnetz'}
                  onClearTrace={() => {
                    stopPlayback();
                    setTonnetzCustom(null);
                    setTonnetzScaleId(null);
                    setTonnetzHistory([tonnetzCurrentChord]);
                    setTonnetzActiveIdx(0);
                  }}
                  onApplyLibraryScale={(sc, res, play) => handleApplyLibraryScale('tonnetz', sc, res, play)}
                  onClearLibraryScale={() => handleClearLibraryScale('tonnetz')}
                  onSelectLibraryProgression={(prog: LibraryProgressionItem) => {
                    setTonnetzProgId(prog.id);
                  }}
                  onPlayLibraryProgression={(prog, resolved, opts) => {
                    setTonnetzProgId(prog.id);
                    startProgression('tonnetz', resolved.chordsText, opts);
                  }}
                  belowStageSlot={tonnetzStaffAndInstrument}
                />
              )}

              {tonnetzViewMode === 'flat' && tonnetzStaffAndInstrument}
            </>
          );
        })()}

        {/* 2A: Generalized 2D Flat Tonnetz with 12 partitions, Dual, Trace & Side Circles */}
        {(tonnetzViewMode === 'both' || tonnetzViewMode === 'flat') && (
          <Tonnetz2DView
            instrument={instrument}
            darkMode={darkMode}
            partitionIdx={tonnetzPartitionIdx}
            onPartitionIdxChange={(idx) => handlePartitionChange('tonnetz', idx)}
            showDual={tonnetzShowDual}
            onShowDualChange={setTonnetzShowDual}
            activePcs={tonnetzActivePcs}
            activeRootPc={tonnetzActiveRootPc}
            activeQuality={tonnetzCurrentChord.quality}
            onEmitChord={(chord) => handleTonnetzEmitChord(chord, false)}
            onEmitCustomPcs={handleTonnetzCustomPcs}
          />
        )}
      </section>
      )}

      {/* ================================================================= */}
      {/* SECCIÓN 3: SPIRAL ARRAY MODEL 3D + PENTAGRAMA/DIAPASÓN + TONNETZ 2D */}
      {/* ================================================================= */}
      {activeTab === 'sec-spiral-array' && (
        <section id="panel-sec-spiral-array" role="tabpanel" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              Sección 3 · Modelo Espacial de Elaine Chew
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Spiral Array Model 3D Interactivo
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setSpiralShowFlatTonnetz((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer self-start ${
              spiralShowFlatTonnetz
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white dark:bg-[#140e27] text-slate-700 dark:text-violet-200 border-violet-200/80 dark:border-violet-400/25'
            }`}
          >
            {spiralShowFlatTonnetz ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{spiralShowFlatTonnetz ? 'Ocultar Tonnetz 2D plano' : 'Mostrar Tonnetz 2D plano'}</span>
          </button>
        </div>

        <SpiralArray3D
          darkMode={darkMode}
          keyPc={keyPc}
          partition={spiralPartition}
          showDual={spiralShowDual}
          onToggleDual={() => setSpiralShowDual((v) => !v)}
          activeChord={spiralCurrentChord}
          activePcs={spiralActivePcs}
          activeRootPc={spiralActiveRootPc}
          activeLabel={spiralActiveLabel}
          activeScaleId={spiralScaleId}
          activeProgressionId={spiralProgId}
          selectedKIndices={spiralSelectedKIndices}
          historyChords={spiralHistory}
          onSelectChord={(ch) => handleSpiralEmitChord(ch, true)}
          onSelectPitch={handleSpiralSelectPitch}
          onSelectCluster={handleSpiralSelectCluster}
          onPlayProgression={(text, opts) => startProgression('spiral', text, opts)}
          onStopPlayback={stopPlayback}
          isPlaying={playingScope === 'spiral'}
          onClearHistory={() => {
            stopPlayback();
            setSpiralCustom(null);
            setSpiralScaleId(null);
            setSpiralHistory([spiralCurrentChord]);
            setSpiralActiveIdx(0);
          }}
          onApplyLibraryScale={(sc, res, play) => handleApplyLibraryScale('spiral', sc, res, play)}
          onClearLibraryScale={() => handleClearLibraryScale('spiral')}
          onSelectLibraryProgression={(prog: LibraryProgressionItem) => {
            setSpiralProgId(prog.id);
          }}
          onPlayLibraryProgression={(prog, resolved, opts) => {
            setSpiralProgId(prog.id);
            startProgression('spiral', resolved.chordsText, opts);
          }}
          belowStageSlot={
            <HarmonicStaffAndInstrument
              voicedChords={spiralVoiced}
              activeIdx={spiralActiveIdx}
              activePcs={spiralActivePcs}
              activeRootPc={spiralActiveRootPc}
              activeLabel={spiralActiveLabel}
              instrument={instrument}
              bassStrings={bassStrings}
              tuningId={tuningId}
              harmonicaKeyPc={harmonicaKeyPc}
              darkMode={darkMode}
              showStaff={spiralShowStaff}
              onToggleStaff={() => setSpiralShowStaff((s) => !s)}
              showInstrument={spiralShowInstrument}
              onToggleInstrument={() => setSpiralShowInstrument((s) => !s)}
              onSelectStep={(idx) => handleSelectStaffStep('spiral', idx)}
              onClearHistory={() => {
                stopPlayback();
                setSpiralCustom(null);
                setSpiralHistory([spiralCurrentChord]);
                setSpiralActiveIdx(0);
              }}
              contextLabel="Sincronizado · Spiral Array 3D y Tonnetz 2D"
            />
          }
        />

        {spiralShowFlatTonnetz && (
          <div className="pt-2 space-y-2">
            <div className="px-1">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                Tonnetz 2D Plano Infinito (Desenrollamiento del cilindro P(k))
              </h3>
              <p className="text-xs text-slate-600 dark:text-violet-200/75">
                Selecciona cualquier partición (<span className="font-mono-tab font-semibold">[1, 1, 10]</span> … <span className="font-mono-tab font-semibold">[4, 4, 4]</span>) o activa el modo <strong>Dual</strong> abajo para transformar la espiral 3D al instante, y haz clic en cualquier nota, arista o triángulo para sincronizarla.
              </p>
            </div>
            <Tonnetz2DView
              instrument={instrument}
              darkMode={darkMode}
              partitionIdx={spiralPartitionIdx}
              onPartitionIdxChange={(idx) => handlePartitionChange('spiral', idx)}
              showDual={spiralShowDual}
              onShowDualChange={setSpiralShowDual}
              activePcs={spiralActivePcs}
              activeRootPc={spiralActiveRootPc}
              activeQuality={spiralCurrentChord.quality}
              onEmitChord={(chord) => handleSpiralEmitChord(chord, false)}
              onEmitCustomPcs={handleSpiralCustomPcs}
              subtitleNote="Sincronizado bidireccionalmente con la espiral 3D"
              hideEducationalFooter
            />
          </div>
        )}
      </section>
      )}
    </div>
  );
};
