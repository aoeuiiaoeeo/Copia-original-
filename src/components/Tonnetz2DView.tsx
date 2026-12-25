import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Eraser, GitBranch, LocateFixed, Minus, Plus, Sparkles } from 'lucide-react';
import { InstrumentType } from '../engine/workbookEngine';
import { playChordStrum, playMidiNote } from '../engine/audioSynth';
import {
  CIRCLE_OF_FIFTHS_KEYS,
  ParsedChord,
  SHARP_NAMES,
  TONNETZ_PARTITIONS,
  Tonnetz2DTriangle,
  TonnetzPartition,
  applyPLROp,
  buildTonnetz2DLattice,
  buildTriadMidis,
  detectChordFromPitchClasses,
  getPartitionDescriptionEs,
  mod12,
  parseChordToken,
  partitionToId,
  pcToName,
} from '../utils/harmonicGeometry';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatNoteName } from '../utils/musicNotation';

interface Tonnetz2DViewProps {
  instrument: InstrumentType;
  darkMode: boolean;
  activePcs: number[];
  activeRootPc: number;
  activeQuality: 'maj' | 'min' | 'dim' | 'aug';
  onEmitChord: (chord: ParsedChord) => void;
  onEmitCustomPcs: (pcs: number[], rootPc: number, label: string) => void;
  partitionIdx?: number;
  onPartitionIdxChange?: (idx: number) => void;
  showDual?: boolean;
  onShowDualChange?: (dual: boolean) => void;
  subtitleNote?: string;
  hideEducationalFooter?: boolean;
}

interface TracePoint {
  x: number;
  y: number;
  label: string;
}

interface ViewState {
  cx: number;
  cy: number;
  zoom: number;
}

const BASE_W = 700;
const BASE_H = 390;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.1;

function clampZoom(z: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
}

function circlePoint(cx: number, cy: number, r: number, index: number): { x: number; y: number } {
  const rad = ((index * 30 - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export const Tonnetz2DView: React.FC<Tonnetz2DViewProps> = ({
  instrument,
  darkMode,
  activePcs,
  activeRootPc,
  activeQuality,
  onEmitChord,
  onEmitCustomPcs,
  partitionIdx: controlledPartitionIdx,
  onPartitionIdxChange,
  showDual: controlledShowDual,
  onShowDualChange,
  subtitleNote,
  hideEducationalFooter = false,
}) => {
  const { notation } = useAppSettings();
  const [internalPartitionIdx, setInternalPartitionIdx] = useState<number>(9); // Default: [3, 4, 5] classic Euler Tonnetz
  const [internalShowDual, setInternalShowDual] = useState<boolean>(false);
  const partitionIdx = controlledPartitionIdx ?? internalPartitionIdx;
  const showDual = controlledShowDual ?? internalShowDual;

  const setPartitionIdx = (idx: number) => {
    if (onPartitionIdxChange) onPartitionIdxChange(idx);
    else setInternalPartitionIdx(idx);
  };
  const toggleShowDual = () => {
    const next = !showDual;
    if (onShowDualChange) onShowDualChange(next);
    else setInternalShowDual(next);
  };

  const [traceEnabled, setTraceEnabled] = useState<boolean>(false);
  const [tracePoints, setTracePoints] = useState<TracePoint[]>([]);
  const [selectedTriId, setSelectedTriId] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>({ cx: 0, cy: 0, zoom: 1 });
  const [isPanning, setIsPanning] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startCx: number;
    startCy: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startCx: 0,
    startCy: 0,
    moved: false,
  });
  const suppressClickRef = useRef<boolean>(false);

  const viewW = BASE_W / view.zoom;
  const viewH = BASE_H / view.zoom;
  const minX = view.cx - viewW / 2;
  const minY = view.cy - viewH / 2;

  const partition: TonnetzPartition = TONNETZ_PARTITIONS[partitionIdx];
  const lattice = useMemo(
    () =>
      buildTonnetz2DLattice(partition, {
        spacing: 78,
        originPc: partition[0] === 4 ? 5 : 0, // Matches F-A-C# on [4,4,4] and C-centered on [3,4,5]
        viewBounds: {
          minX,
          maxX: minX + viewW,
          minY,
          maxY: minY + viewH,
        },
      }),
    [partition, minX, minY, viewW, viewH]
  );

  const activePcSet = useMemo(() => new Set(activePcs.map(mod12)), [activePcs]);
  const detectedInfo = useMemo(() => detectChordFromPitchClasses(activePcs), [activePcs]);

  // Smooth mouse-wheel zoom anchored at cursor world coordinates
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const fx = (ev.clientX - rect.left) / rect.width;
      const fy = (ev.clientY - rect.top) / rect.height;
      const factor = ev.deltaY > 0 ? 0.9 : 1.11;
      setView((prev) => {
        const nextZoom = clampZoom(prev.zoom * factor);
        if (nextZoom === prev.zoom) return prev;
        const oldW = BASE_W / prev.zoom;
        const oldH = BASE_H / prev.zoom;
        const newW = BASE_W / nextZoom;
        const newH = BASE_H / nextZoom;
        const worldX = prev.cx - oldW / 2 + fx * oldW;
        const worldY = prev.cy - oldH / 2 + fy * oldH;
        return {
          cx: worldX - (fx - 0.5) * newW,
          cy: worldY - (fy - 0.5) * newH,
          zoom: nextZoom,
        };
      });
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = useCallback(
    (ev: React.PointerEvent<SVGSVGElement>) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      suppressClickRef.current = false;
      dragRef.current = {
        active: true,
        pointerId: ev.pointerId,
        startX: ev.clientX,
        startY: ev.clientY,
        startCx: view.cx,
        startCy: view.cy,
        moved: false,
      };
    },
    [view.cx, view.cy]
  );

  const handlePointerMove = useCallback(
    (ev: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== ev.pointerId) return;
      const dxPx = ev.clientX - drag.startX;
      const dyPx = ev.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dxPx, dyPx) > 6) {
        drag.moved = true;
        setIsPanning(true);
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
      }
      if (!drag.moved) return;
      const rect = ev.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dxWorld = (dxPx / rect.width) * viewW;
      const dyWorld = (dyPx / rect.height) * viewH;
      setView((prev) => ({
        ...prev,
        cx: drag.startCx - dxWorld,
        cy: drag.startCy - dyWorld,
      }));
    },
    [viewW, viewH]
  );

  const finishPan = useCallback((ev: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== ev.pointerId) return;
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
      ev.currentTarget.releasePointerCapture?.(ev.pointerId);
    }
    drag.active = false;
    drag.moved = false;
    setIsPanning(false);
  }, []);

  const stepZoom = (deltaFactor: number) => {
    setView((prev) => ({ ...prev, zoom: clampZoom(prev.zoom * deltaFactor) }));
  };

  const resetView = () => {
    setView({ cx: 0, cy: 0, zoom: 1 });
  };

  const recordTrace = (x: number, y: number, label: string) => {
    if (!traceEnabled) return;
    setTracePoints((prev) => [...prev.slice(-24), { x, y, label }]);
  };

  const handleClickNode = (pc: number, x?: number, y?: number) => {
    if (suppressClickRef.current) return;
    setSelectedTriId(null);
    const name = pcToName(pc);
    onEmitCustomPcs([pc], pc, name);
    playMidiNote(60 + pc, instrument, 0, 0.9);
    if (typeof x === 'number' && typeof y === 'number') {
      recordTrace(x, y, name);
    } else {
      // Find matching node closest to viewport center for side-circle clicks
      let best = lattice.nodes.find((n) => n.pc === mod12(pc));
      let bestDist = Infinity;
      for (const n of lattice.nodes) {
        if (n.pc !== mod12(pc)) continue;
        const d = Math.hypot(n.x - view.cx, n.y - view.cy);
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
      if (best) recordTrace(best.x, best.y, name);
    }
  };

  const handleClickEdge = (pcs: [number, number], mx: number, my: number) => {
    if (suppressClickRef.current) return;
    setSelectedTriId(null);
    const det = detectChordFromPitchClasses(pcs);
    onEmitCustomPcs(pcs, det.rootPc, det.label);
    playChordStrum([60 + pcs[0], 60 + pcs[1]], instrument, 0);
    recordTrace(mx, my, det.label);
  };

  const handleClickTriangle = (tri: Tonnetz2DTriangle) => {
    if (suppressClickRef.current) return;
    setSelectedTriId(tri.id);
    const parsed = parseChordToken(tri.chordLabel);
    if (parsed && (tri.quality === 'maj' || tri.quality === 'min' || tri.quality === 'dim' || tri.quality === 'aug')) {
      onEmitChord(parsed);
      playChordStrum(buildTriadMidis(parsed.rootPc, parsed.quality, 60), instrument, 0);
    } else {
      onEmitCustomPcs(tri.pcs, tri.rootPc, tri.chordLabel);
      playChordStrum(
        tri.pcs.map((p) => 60 + p),
        instrument,
        0
      );
    }
    recordTrace(tri.cx, tri.cy, tri.chordLabel);
  };

  const handleApplyPLR = (op: 'P' | 'L' | 'R') => {
    if (activeQuality !== 'maj' && activeQuality !== 'min') return;
    const next = applyPLROp({ rootPc: activeRootPc, quality: activeQuality }, op);
    const sym = next.quality === 'maj' ? pcToName(next.rootPc) : `${pcToName(next.rootPc)}m`;
    const parsed = parseChordToken(sym);
    if (parsed) {
      onEmitChord(parsed);
      playChordStrum(buildTriadMidis(parsed.rootPc, parsed.quality, 60), instrument, 0);
      // Find matching triangle closest to current viewport center (or last trace point)
      const refX = tracePoints.length > 0 ? tracePoints[tracePoints.length - 1].x : view.cx;
      const refY = tracePoints.length > 0 ? tracePoints[tracePoints.length - 1].y : view.cy;
      let match: Tonnetz2DTriangle | undefined;
      let bestDist = Infinity;
      for (const t of lattice.triangles) {
        if (t.rootPc !== next.rootPc || t.quality !== next.quality) continue;
        const d = Math.hypot(t.cx - refX, t.cy - refY);
        if (d < bestDist) {
          bestDist = d;
          match = t;
        }
      }
      if (match) {
        setSelectedTriId(match.id);
        recordTrace(match.cx, match.cy, match.chordLabel);
      }
    }
  };

  // Chromatic & Fifths circle polygons
  const chromaticNodes = useMemo(
    () =>
      SHARP_NAMES.map((name, pc) => ({
        pc,
        name: formatNoteName(name, notation),
        ...circlePoint(108, 108, 76, pc),
      })),
    [notation]
  );

  const fifthsNodes = useMemo(
    () =>
      CIRCLE_OF_FIFTHS_KEYS.map((k, idx) => ({
        pc: k.pc,
        name: formatNoteName(pcToName(k.pc), notation),
        ...circlePoint(108, 108, 76, idx),
      })),
    [notation]
  );

  const buildPolygonPoints = (ringNodes: Array<{ pc: number; x: number; y: number }>) => {
    const pts = ringNodes.filter((n) => activePcSet.has(n.pc));
    if (pts.length < 2) return '';
    return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: 2D Tonnetz Lattice + Partition Matrix */}
        <div className="xl:col-span-9 space-y-3">
          {/* Toolbar above lattice */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-violet-200">
                Red 2D infinita · Partición{' '}
                <span className="font-mono-tab text-violet-700 dark:text-violet-300">
                  [{partitionToId(partition)}]
                </span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-violet-300/65">
                {subtitleNote ?? `(Ejes: +${lattice.dxInterval} / +${lattice.dyInterval} / +${lattice.diagInterval} st)`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Compact pan/zoom controls */}
              <div className="inline-flex items-center gap-0.5 rounded-xl bg-white dark:bg-[#1a1333] border border-violet-200/80 dark:border-violet-400/25 px-1 py-0.5">
                <button
                  type="button"
                  onClick={() => stepZoom(0.84)}
                  aria-label="Alejar Tonnetz 2D"
                  className="p-1 rounded-lg text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono-tab font-bold text-slate-700 dark:text-violet-100 min-w-[3.1rem] text-center">
                  {Math.round(view.zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => stepZoom(1.19)}
                  aria-label="Acercar Tonnetz 2D"
                  className="p-1 rounded-lg text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Centrar Tonnetz 2D"
                  title="Centrar en C"
                  className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg text-[10.5px] font-bold text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20 cursor-pointer"
                >
                  <LocateFixed className="w-3 h-3" />
                  <span className="hidden sm:inline">Centrar</span>
                </button>
              </div>

              {/* Neo-Riemannian quick P / L / R buttons when on classic [3,4,5] */}
              {partitionIdx === 9 && (activeQuality === 'maj' || activeQuality === 'min') && (
                <div className="inline-flex items-center gap-1 rounded-xl bg-violet-50 dark:bg-[#1a1333] border border-violet-200/80 dark:border-violet-400/25 px-1.5 py-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 px-1">
                    PLR:
                  </span>
                  {(['P', 'L', 'R'] as const).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => handleApplyPLR(op)}
                      className="px-2 py-0.5 rounded-lg text-xs font-mono-tab font-extrabold bg-white dark:bg-[#271d4d] text-violet-800 dark:text-violet-100 border border-violet-200 dark:border-violet-400/30 hover:bg-violet-600 hover:text-white transition cursor-pointer"
                      title={
                        op === 'P'
                          ? 'Paralelo (Mayor ↔ menor misma tónica)'
                          : op === 'L'
                          ? 'Leittonwechsel (cambio de sensible)'
                          : 'Relativo (Mayor ↔ relativo menor)'
                      }
                    >
                      {op}
                    </button>
                  ))}
                </div>
              )}

              {/* Trace toggle — explicitly named "Trace" without "experimental" */}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-violet-200 dark:border-violet-400/25 bg-white dark:bg-[#1a1333] text-slate-700 dark:text-violet-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={traceEnabled}
                  onChange={(e) => {
                    setTraceEnabled(e.target.checked);
                    if (!e.target.checked) setTracePoints([]);
                  }}
                  className="accent-violet-600"
                />
                <span>Trace</span>
              </label>

              {tracePoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTracePoints([])}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-violet-200 hover:text-rose-600 bg-slate-100 dark:bg-[#1e163b] cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Limpiar Trace</span>
                </button>
              )}
            </div>
          </div>

          {/* 2D Tonnetz Infinite Interactive SVG Canvas */}
          <div className="rounded-2xl border border-violet-200/80 dark:border-violet-400/25 bg-[#fdfcff] dark:bg-[#0d091c] overflow-hidden shadow-xs relative">
            <svg
              ref={svgRef}
              viewBox={`${minX.toFixed(1)} ${minY.toFixed(1)} ${viewW.toFixed(1)} ${viewH.toFixed(1)}`}
              className={`w-full h-auto block select-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
              style={{ touchAction: 'none' }}
              role="img"
              aria-label={`Tonnetz plano infinito 2D partición ${partitionToId(partition)}`}
              data-testid="tonnetz-2d-svg"
              data-view-cx={view.cx.toFixed(1)}
              data-view-cy={view.cy.toFixed(1)}
              data-view-zoom={view.zoom.toFixed(2)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPan}
              onPointerCancel={finishPan}
            >
              {/* Clickable Triangles */}
              {lattice.triangles.map((tri) => {
                const allActive = tri.pcs.every((p) => activePcSet.has(p)) && activePcSet.size >= 3;
                const isExplicit = selectedTriId === tri.id;
                const pts = tri.points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
                const fill =
                  allActive || isExplicit
                    ? tri.orientation === 'up'
                      ? darkMode
                        ? 'rgba(139, 92, 246, 0.36)'
                        : 'rgba(124, 58, 237, 0.22)'
                      : darkMode
                      ? 'rgba(14, 165, 233, 0.34)'
                      : 'rgba(2, 132, 199, 0.20)'
                    : 'transparent';

                return (
                  <g key={tri.id} onClick={() => handleClickTriangle(tri)} style={{ cursor: 'pointer' }}>
                    <polygon
                      points={pts}
                      fill={fill}
                      className="transition-colors duration-150 hover:fill-violet-500/15"
                    />
                    {!showDual && (allActive || partitionIdx === 9) && (() => {
                      const triDisplay = formatChordSymbol(tri.chordLabel, notation);
                      return (
                        <text
                          x={tri.cx}
                          y={tri.cy}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={
                            allActive
                              ? triDisplay.includes('·')
                                ? '7.8'
                                : triDisplay.length >= 4
                                ? '9.8'
                                : '12'
                              : triDisplay.length >= 4
                              ? '8.2'
                              : '10'
                          }
                          fontWeight={allActive ? '800' : '600'}
                          fill={
                            allActive
                              ? darkMode
                                ? '#ffffff'
                                : '#4c1d95'
                              : darkMode
                              ? 'rgba(196, 181, 253, 0.45)'
                              : 'rgba(100, 116, 139, 0.58)'
                          }
                          pointerEvents="none"
                        >
                          {triDisplay}
                        </text>
                      );
                    })()}
                  </g>
                );
              })}

              {/* Lattice Edges + Interactive Dyad Dots */}
              {lattice.edges.map((e) => {
                const edgeActive = activePcSet.has(e.pcs[0]) && activePcSet.has(e.pcs[1]);
                const strokeCol = edgeActive
                  ? e.axis === 'x'
                    ? '#f59e0b'
                    : e.axis === 'y'
                    ? '#e11d48'
                    : '#0284c7'
                  : darkMode
                  ? '#342958'
                  : '#cbd5e1';

                return (
                  <g key={e.id}>
                    <line
                      x1={e.x1}
                      y1={e.y1}
                      x2={e.x2}
                      y2={e.y2}
                      stroke={strokeCol}
                      strokeWidth={edgeActive ? 2.6 : 1.15}
                      opacity={showDual ? 0.35 : 1}
                      pointerEvents="none"
                    />
                    {!showDual && (
                      <circle
                        cx={e.mx}
                        cy={e.my}
                        r={edgeActive ? 4.2 : 3}
                        fill={edgeActive ? strokeCol : darkMode ? '#181130' : '#ffffff'}
                        stroke={edgeActive ? '#ffffff' : darkMode ? '#524382' : '#94a3b8'}
                        strokeWidth="1.2"
                        style={{ cursor: 'pointer' }}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleClickEdge(e.pcs, e.mx, e.my);
                        }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Dual Hexagonal Graph (Chicken-wire) */}
              {showDual && (
                <g>
                  {lattice.dualEdges.map((de) => (
                    <line
                      key={de.id}
                      x1={de.x1}
                      y1={de.y1}
                      x2={de.x2}
                      y2={de.y2}
                      stroke={darkMode ? '#a78bfa' : '#6d28d9'}
                      strokeWidth="2"
                      strokeDasharray="4 2"
                      opacity="0.75"
                      pointerEvents="none"
                    />
                  ))}
                  {lattice.triangles.map((tri) => {
                    const allActive = tri.pcs.every((p) => activePcSet.has(p)) && activePcSet.size >= 3;
                    const formattedTriLabel = formatChordSymbol(tri.chordLabel, notation);
                    const clusterParts = formattedTriLabel.includes('·')
                      ? formattedTriLabel.split('·').map((s) => s.trim()).filter(Boolean)
                      : null;
                    const isClusterLabel = Boolean(clusterParts && clusterParts.length >= 3);
                    const dualR = isClusterLabel ? (allActive ? 15.8 : 14) : allActive ? 14.5 : 11.8;
                    return (
                      <g
                        key={`dual-${tri.id}`}
                        onClick={() => handleClickTriangle(tri)}
                        style={{ cursor: 'pointer' }}
                      >
                        <circle
                          cx={tri.cx}
                          cy={tri.cy}
                          r={dualR}
                          fill={
                            allActive
                              ? '#7c3aed'
                              : tri.orientation === 'up'
                              ? darkMode
                                ? '#231942'
                                : '#ede9fe'
                              : darkMode
                              ? '#15243d'
                              : '#e0f2fe'
                          }
                          stroke={allActive ? '#f5f3ff' : darkMode ? '#7c3aed' : '#6d28d9'}
                          strokeWidth="1.6"
                        />
                        {isClusterLabel && clusterParts ? (
                          <text
                            x={tri.cx}
                            y={tri.cy}
                            textAnchor="middle"
                            fontSize={notation === 'solfege' ? '5.4' : '6.4'}
                            fontWeight="800"
                            fill={allActive ? '#ffffff' : darkMode ? '#e2e8f0' : '#1e1b4b'}
                            pointerEvents="none"
                          >
                            <tspan x={tri.cx} dy="-1.4">
                              {`${clusterParts[0]}·${clusterParts[1]}`}
                            </tspan>
                            <tspan x={tri.cx} dy="7.2">
                              {clusterParts[2]}
                            </tspan>
                          </text>
                        ) : (
                          <text
                            x={tri.cx}
                            y={tri.cy + 0.5}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={formattedTriLabel.length >= 4 ? '6.8' : formattedTriLabel.length >= 3 ? '7.6' : '8.8'}
                            fontWeight="800"
                            fill={allActive ? '#ffffff' : darkMode ? '#e2e8f0' : '#1e1b4b'}
                            pointerEvents="none"
                          >
                            {formattedTriLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Pitch Class Nodes */}
              {lattice.nodes.map((node) => {
                const isAct = activePcSet.has(node.pc);
                const isRoot = isAct && node.pc === mod12(activeRootPc);
                return (
                  <g
                    key={node.id}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleClickNode(node.pc, node.x, node.y);
                    }}
                    style={{ cursor: 'pointer' }}
                    opacity={showDual ? 0.45 : 1}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isAct ? 17 : 15}
                      fill={
                        isRoot
                          ? '#e11d48'
                          : isAct
                          ? '#059669'
                          : darkMode
                          ? '#16102c'
                          : '#ffffff'
                      }
                      stroke={
                        isRoot
                          ? '#fda4af'
                          : isAct
                          ? '#6ee7b7'
                          : darkMode
                          ? '#4c3e7a'
                          : '#94a3b8'
                      }
                      strokeWidth={isAct ? 2.4 : 1.4}
                    />
                    {(() => {
                      const dispNode = formatNoteName(node.name, notation);
                      return (
                        <text
                          x={node.x}
                          y={node.y + 0.5}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={dispNode.length >= 4 ? '8.5' : dispNode.length >= 3 ? '9.8' : '12'}
                          fontWeight="800"
                          fill={isAct ? '#ffffff' : darkMode ? '#cbd5e1' : '#334155'}
                          pointerEvents="none"
                        >
                          {dispNode}
                        </text>
                      );
                    })()}
                  </g>
                );
              })}

              {/* Trace Trajectory Path (World coordinates stay locked during pan/zoom) */}
              {traceEnabled && tracePoints.length > 0 && (
                <g pointerEvents="none">
                  {tracePoints.length > 1 && (
                    <polyline
                      points={tracePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  {tracePoints.map((pt, idx) => (
                    <g key={idx}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={idx === tracePoints.length - 1 ? 7 : 5}
                        fill={idx === tracePoints.length - 1 ? '#e11d48' : '#f59e0b'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    </g>
                  ))}
                </g>
              )}
            </svg>

            {/* Subtle pan/zoom gesture hint in corner */}
            <div className="pointer-events-none absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-white/85 dark:bg-[#140e29]/85 border border-violet-200/60 dark:border-violet-400/20 text-[10px] font-medium text-slate-500 dark:text-violet-300/70">
              Arrastra para desplazarte · Rueda para zoom
            </div>

            {/* Bottom Partition Matrix Selector (All 12 partitions of 12 + Dual) */}
            <div className="border-t border-violet-200/80 dark:border-violet-400/20 bg-slate-50/90 dark:bg-[#140e29] p-2 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-[10.5px] text-slate-500 dark:text-violet-300/75">
                <span className="font-bold">
                  Particiones de intervalos (semitonos por lado · suma = 12)
                </span>
                <span className="truncate font-medium text-violet-700 dark:text-violet-300">
                  {getPartitionDescriptionEs(partition)}
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {TONNETZ_PARTITIONS.map((p, idx) => {
                  const isAct = idx === partitionIdx;
                  return (
                    <button
                      key={partitionToId(p)}
                      type="button"
                      title={getPartitionDescriptionEs(p)}
                      onClick={() => {
                        setPartitionIdx(idx);
                        setSelectedTriId(null);
                        setTracePoints([]);
                      }}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-mono-tab font-bold border transition cursor-pointer ${
                        isAct
                          ? 'bg-slate-900 dark:bg-violet-600 text-white border-slate-900 dark:border-violet-500 shadow-xs'
                          : 'bg-white dark:bg-[#1b1438] text-slate-700 dark:text-violet-200 border-violet-200/70 dark:border-violet-400/20 hover:bg-violet-50 dark:hover:bg-violet-500/20'
                      }`}
                    >
                      {partitionToId(p)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={toggleShowDual}
                  aria-pressed={showDual}
                  className={`sm:row-span-2 sm:col-start-7 sm:row-start-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    showDual
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white dark:bg-[#1b1438] text-slate-700 dark:text-violet-200 border-violet-200/70 dark:border-violet-400/20 hover:bg-violet-50 dark:hover:bg-violet-500/20'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>Dual</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Synchronized Chromatic Circle + Circle of Fifths Polygons */}
        <div className="xl:col-span-3 grid grid-cols-2 xl:grid-cols-1 gap-3">
          {/* Chromatic Circle */}
          <div className="rounded-2xl border border-violet-200/75 dark:border-violet-400/20 bg-white dark:bg-[#140e29] p-3 flex flex-col items-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-1">
              Círculo Cromático
            </div>
            <svg viewBox="0 0 216 216" className="w-full max-w-[200px] h-auto select-none">
              <circle
                cx={108}
                cy={108}
                r={76}
                fill="none"
                stroke={darkMode ? '#372b5e' : '#cbd5e1'}
                strokeWidth="1.4"
              />
              {activePcSet.size >= 2 && (
                <polygon
                  points={buildPolygonPoints(chromaticNodes)}
                  fill={darkMode ? 'rgba(139, 92, 246, 0.28)' : 'rgba(124, 58, 237, 0.16)'}
                  stroke="#7c3aed"
                  strokeWidth="2.2"
                />
              )}
              {chromaticNodes.map((n) => {
                const isAct = activePcSet.has(n.pc);
                const isRoot = isAct && n.pc === mod12(activeRootPc);
                return (
                  <g
                    key={n.pc}
                    onClick={() => handleClickNode(n.pc)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={13}
                      fill={isRoot ? '#e11d48' : isAct ? '#059669' : darkMode ? '#181130' : '#ffffff'}
                      stroke={isAct ? '#ffffff' : darkMode ? '#4a3d75' : '#94a3b8'}
                      strokeWidth="1.4"
                    />
                    <text
                      x={n.x}
                      y={n.y + 0.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={n.name.length >= 4 ? '6.8' : n.name.length >= 3 ? '7.8' : '9.5'}
                      fontWeight="800"
                      fill={isAct ? '#ffffff' : darkMode ? '#cbd5e1' : '#334155'}
                    >
                      {n.name}
                    </text>
                  </g>
                );
              })}
              <text
                x={108}
                y={108}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={notation === 'solfege' ? '11.5' : '13'}
                fontWeight="800"
                fill={darkMode ? '#e2e8f0' : '#1e1b4b'}
              >
                {formatChordSymbol(detectedInfo.label, notation)}
              </text>
            </svg>
          </div>

          {/* Circle of Fifths Polygon */}
          <div className="rounded-2xl border border-violet-200/75 dark:border-violet-400/20 bg-white dark:bg-[#140e29] p-3 flex flex-col items-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-violet-300/70 mb-1">
              Círculo de Quintas
            </div>
            <svg viewBox="0 0 216 216" className="w-full max-w-[200px] h-auto select-none">
              <circle
                cx={108}
                cy={108}
                r={76}
                fill="none"
                stroke={darkMode ? '#372b5e' : '#cbd5e1'}
                strokeWidth="1.4"
              />
              {activePcSet.size >= 2 && (
                <polygon
                  points={buildPolygonPoints(fifthsNodes)}
                  fill={darkMode ? 'rgba(245, 158, 11, 0.24)' : 'rgba(217, 119, 6, 0.16)'}
                  stroke="#d97706"
                  strokeWidth="2.2"
                />
              )}
              {fifthsNodes.map((n) => {
                const isAct = activePcSet.has(n.pc);
                const isRoot = isAct && n.pc === mod12(activeRootPc);
                return (
                  <g
                    key={n.pc}
                    onClick={() => handleClickNode(n.pc)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={13}
                      fill={isRoot ? '#e11d48' : isAct ? '#059669' : darkMode ? '#181130' : '#ffffff'}
                      stroke={isAct ? '#ffffff' : darkMode ? '#4a3d75' : '#94a3b8'}
                      strokeWidth="1.4"
                    />
                    <text
                      x={n.x}
                      y={n.y + 0.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={n.name.length >= 4 ? '6.8' : n.name.length >= 3 ? '7.8' : '9.5'}
                      fontWeight="800"
                      fill={isAct ? '#ffffff' : darkMode ? '#cbd5e1' : '#334155'}
                    >
                      {n.name}
                    </text>
                  </g>
                );
              })}
              <Sparkles x={98} y={98} width={20} height={20} className="text-amber-500/40" />
            </svg>
          </div>
        </div>
      </div>

      {/* Educational Explanation for 2D Tonnetz */}
      {!hideEducationalFooter && (
      <div className="rounded-2xl border border-slate-200/80 dark:border-violet-400/15 bg-slate-50/80 dark:bg-[#130e26] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-600 dark:text-violet-200/80">
        <div>
          <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white mb-1">
            <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>Cómo leer el Tonnetz (Red de Tonos)</span>
          </div>
          <p>
            En el Tonnetz clásico (<span className="font-mono-tab">3, 4, 5</span>), las líneas horizontales son <strong>quintas justas</strong> (<span className="font-mono-tab">+7 st</span>), las diagonales ascendentes son <strong>terceras mayores</strong> (<span className="font-mono-tab">+4 st</span>) y las descendentes son <strong>terceras menores</strong> (<span className="font-mono-tab">+3 st</span>). Cada triángulo hacia arriba forma una tríada <strong>Mayor</strong> y cada triángulo hacia abajo una tríada <strong>menor</strong>.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Transformaciones Neo-Riemannianas (P, L, R) y Dual
          </div>
          <p>
            Dos triángulos que comparten una arista conservan <strong>2 notas comunes</strong> y solo mueven 1 voz por tono o semitono: <strong>P</strong> (arista de 5.ª: <span className="font-mono-tab">C ↔ Cm</span>), <strong>L</strong> (arista de 3.ª menor: <span className="font-mono-tab">C ↔ Em</span>) y <strong>R</strong> (arista de 3.ª mayor: <span className="font-mono-tab">C ↔ Am</span>). Activa <strong>Dual</strong> para ver la red hexagonal donde cada vértice es un acorde.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Las 12 Particiones y la función Trace
          </div>
          <p>
            Cualquier partición de 12 (<span className="font-mono-tab">a + b + c = 12</span>) genera una geometría alternativa: por ejemplo, <span className="font-mono-tab">4, 4, 4</span> aísla tríadas aumentadas, <span className="font-mono-tab">3, 3, 6</span> tríadas disminuidas y <span className="font-mono-tab">2, 4, 6</span> tonos enteros. Activa <strong>Trace</strong> para dibujar el recorrido geométrico de tu progresión.
          </p>
        </div>
      </div>
      )}
    </div>
  );
};
