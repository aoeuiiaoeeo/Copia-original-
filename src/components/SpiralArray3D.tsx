import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eraser,
  GitBranch,
  Layers,
  Play,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import {
  ParsedChord,
  SPIRAL_DEFAULTS,
  SpiralArrayParams,
  SpiralChordNode,
  TonnetzPartition,
  buildChewKeyRegionGeometry,
  buildGeneralizedSpiralData,
  chordToSpiralPitchIndices,
  computeCenterOfEffect,
  fifthIndexToNoteName,
  findNearestKeysInSpiral,
  mod12,
  parseChordToken,
  partitionToId,
  spellPitchFromCE,
  spiralGeneralizedChordPoint,
  spiralMajorChordPoint,
  spiralMajorKeyPoint,
  spiralMinorChordPoint,
  spiralMinorKeyPoint,
  spiralPitchPoint,
  triangleMatchesPitchClasses,
} from '../utils/harmonicGeometry';
import {
  LibraryProgressionItem,
  LibraryScaleItem,
  ResolvedLibraryProgression,
  ResolvedLibraryScale,
} from '../utils/libraryHarmonicCatalog';
import { LibraryHarmonicPicker } from './LibraryHarmonicPicker';
import {
  createContactShadowTexture,
  createEmbeddedNoteTexture,
  createOnDemandScheduler,
  createStudioRenderer,
  formatMarbleDualLabel,
} from '../utils/threeSetup';
import { useAppSettings } from '../context/AppSettingsContext';
import {
  NoteNotation,
  formatChordSymbol,
  formatNoteName,
  formatShortMusicLabel,
} from '../utils/musicNotation';

function formatKeyText(label: string, notation: NoteNotation): string {
  if (!label || notation === 'anglo') return label;
  const parts = label.split(' ');
  if (parts.length >= 2) {
    return `${formatNoteName(parts[0], notation)} ${parts.slice(1).join(' ')}`;
  }
  return formatShortMusicLabel(label, notation);
}

interface SpiralArray3DProps {
  darkMode: boolean;
  keyPc: number;
  partition?: TonnetzPartition;
  showDual?: boolean;
  onToggleDual?: () => void;
  activeChord: ParsedChord | null;
  activePcs?: number[];
  activeRootPc?: number;
  activeLabel?: string;
  activeScaleId?: string | null;
  activeProgressionId?: string | null;
  selectedKIndices?: number[] | null;
  historyChords: ParsedChord[];
  onSelectChord: (chord: ParsedChord) => void;
  onSelectPitch: (pc: number, name: string, k: number) => void;
  onSelectCluster?: (pcs: number[], rootPc: number, label: string, kIndices?: number[]) => void;
  onPlayProgression: (text: string, opts: { arpeggio: boolean; loop: boolean; bpm: number; addMinor7th: boolean }) => void;
  onStopPlayback: () => void;
  isPlaying: boolean;
  onClearHistory: () => void;
  onApplyLibraryScale?: (scale: LibraryScaleItem, resolved: ResolvedLibraryScale, play: boolean) => void;
  onClearLibraryScale?: () => void;
  onSelectLibraryProgression?: (prog: LibraryProgressionItem, resolved: ResolvedLibraryProgression) => void;
  onPlayLibraryProgression?: (
    prog: LibraryProgressionItem,
    resolved: ResolvedLibraryProgression,
    opts: { arpeggio: boolean; loop: boolean; bpm: number; addMinor7th: boolean }
  ) => void;
  belowStageSlot?: React.ReactNode;
}

interface SpiralViewOptions {
  r: number;
  h: number;
  w1: number;
  kRange: 6 | 9;
  showPitchHelix: boolean;
  showMajChordHelix: boolean;
  showMinChordHelix: boolean;
  showMajKeyHelix: boolean;
  showMinKeyHelix: boolean;
  showKeyRegion: boolean;
  showActiveTriad: boolean;
  showCenterOfEffect: boolean;
  showLabels: boolean;
  showTrace: boolean;
  ceWindowMode: 'sliding' | 'cumulative';
  autoRotate: boolean;
}

const _spiralCamLocal = new THREE.Vector3();
const _spiralDir = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _edgeMid = new THREE.Vector3();
const _edgeDiff = new THREE.Vector3();
const _edgeQuat = new THREE.Quaternion();
const _edgeScale = new THREE.Vector3();
const _edgeMat = new THREE.Matrix4();

const DEFAULT_PARTITION: TonnetzPartition = [3, 4, 5];

function getDefaultSpiralCamPos(kRange: 6 | 9): [number, number, number] {
  return kRange === 9 ? [9.2, 3.6, 12.2] : [6.9, 2.9, 9.4];
}

function getDualDisplayPos(
  point: { x: number; y: number; z: number },
  orientation: 'up' | 'down',
  upOffset: number
): THREE.Vector3 {
  if (upOffset !== 2) return new THREE.Vector3(point.x, point.y, point.z);
  const rad = Math.hypot(point.x, point.z);
  if (rad < 1e-4) return new THREE.Vector3(point.x, point.y, point.z);
  const delta = orientation === 'up' ? 0.13 : -0.13;
  const scale = (rad + delta) / rad;
  return new THREE.Vector3(point.x * scale, point.y, point.z * scale);
}

function makeTriangleMesh(
  verts: [THREE.Vector3, THREE.Vector3, THREE.Vector3],
  colorHex: number,
  opacity: number,
  emissiveHex = 0x000000,
  emissiveIntensity = 0
): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array([
        verts[0].x, verts[0].y, verts[0].z,
        verts[1].x, verts[1].y, verts[1].z,
        verts[2].x, verts[2].y, verts[2].z,
      ]),
      3
    )
  );
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: emissiveHex,
    emissiveIntensity,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.1,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}

function makeClosedOutline(
  verts: THREE.Vector3[],
  colorHex: number,
  opacity = 0.85
): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints([...verts, verts[0]]);
  const mat = new THREE.LineBasicMaterial({
    color: colorHex,
    transparent: opacity < 1,
    opacity,
  });
  return new THREE.Line(geo, mat);
}

export const SpiralArray3D: React.FC<SpiralArray3DProps> = ({
  darkMode,
  keyPc,
  partition = DEFAULT_PARTITION,
  showDual = false,
  onToggleDual,
  activeChord,
  activePcs,
  activeRootPc,
  activeLabel,
  activeScaleId = null,
  activeProgressionId = null,
  selectedKIndices = null,
  historyChords,
  onSelectChord,
  onSelectPitch,
  onSelectCluster,
  onPlayProgression,
  onStopPlayback,
  isPlaying,
  onClearHistory,
  onApplyLibraryScale,
  onClearLibraryScale,
  onSelectLibraryProgression,
  onPlayLibraryProgression,
  belowStageSlot,
}) => {
  const { notation } = useAppSettings();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const didMountRef = useRef(false);
  const themeMountRef = useRef(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState<'play' | 'helices' | 'params'>('play');
  const [progressionInput, setProgressionInput] = useState('F G C Am Dm G C');
  const [bpm, setBpm] = useState(92);
  const [loop, setLoop] = useState(false);
  const [addMinor7th, setAddMinor7th] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState('');
  const [webglError, setWebglError] = useState(false);

  const [opts, setOpts] = useState<SpiralViewOptions>({
    r: SPIRAL_DEFAULTS.r,
    h: SPIRAL_DEFAULTS.h,
    w1: SPIRAL_DEFAULTS.w[0],
    kRange: 6,
    showPitchHelix: true,
    showMajChordHelix: true,
    showMinChordHelix: true,
    showMajKeyHelix: true,
    showMinKeyHelix: true,
    showKeyRegion: true,
    showActiveTriad: true,
    showCenterOfEffect: true,
    showLabels: true,
    showTrace: true,
    ceWindowMode: 'sliding',
    autoRotate: false,
  });

  const partitionId = partitionToId(partition);

  // Calibrated Spiral Array parameters (Chew 2000/2002: w2/w3 ratio = 0.274 / 0.464 ≈ 0.5905)
  const spiralParams: SpiralArrayParams = useMemo(() => {
    const rest = Math.max(0.1, 1 - opts.w1);
    const w2 = rest * 0.5905;
    const w3 = rest * 0.4095;
    const w: [number, number, number] = [opts.w1, w2, w3];
    return {
      ...SPIRAL_DEFAULTS,
      r: opts.r,
      h: opts.h,
      w,
      u: w,
      omega: w,
      nu: w,
    };
  }, [opts.r, opts.h, opts.w1]);

  // Generalized 12-partition spiral lattice + Dual edges
  const genData = useMemo(
    () => buildGeneralizedSpiralData(partition, spiralParams, opts.kRange),
    [partition, spiralParams, opts.kRange]
  );

  // Live Center of Effect (CE), CEG Key Detection, and Chew & Chen Pitch Spelling
  const cegAnalysis = useMemo(() => {
    const { spec } = genData;

    if (!spec.isClassicChew) {
      // Generalized partition: compute centroid from active cluster or matching pitch nodes
      let activeKs: number[] = [];
      let matchedChord: SpiralChordNode | null = null;

      if (selectedKIndices && selectedKIndices.length > 0) {
        activeKs = selectedKIndices;
      }

      if (activePcs && activePcs.length > 0) {
        const allChords = [...genData.upChords, ...genData.downChords];
        const matchingChords = allChords.filter((ch) => triangleMatchesPitchClasses(ch.pcs, activePcs));
        if (matchingChords.length > 0) {
          matchingChords.sort((a, b) => Math.abs(a.k) - Math.abs(b.k));
          matchedChord = matchingChords[0];
          if (!activeKs.length) {
            activeKs = [...matchedChord.kIndices];
          }
        }
        if (!activeKs.length) {
          const pcsSet = new Set(activePcs.map(mod12));
          const matchingNodes = genData.pitchNodes
            .filter((n) => pcsSet.has(n.pc))
            .sort((a, b) => Math.abs(a.k) - Math.abs(b.k));
          const seenPc = new Set<number>();
          for (const n of matchingNodes) {
            if (!seenPc.has(n.pc)) {
              seenPc.add(n.pc);
              activeKs.push(n.k);
            }
          }
        }
      }

      const ce = activeKs.length > 0
        ? computeCenterOfEffect(
            activeKs.map((k, idx) => ({ k, weight: idx === 0 ? 1.25 : 1.0 })),
            spiralParams,
            spec.turnsPerRev
          )
        : { x: 0, y: 0, z: 0 };

      return {
        ce,
        bestKey: null,
        topKeys: [],
        spelledNotes: [] as string[],
        matchedChord,
        generalizedKs: activeKs,
      };
    }

    // Classic Elaine Chew [3, 4, 5] CEG & Chew-Chen Pitch Spelling
    const weightedPitches: Array<{ k: number; weight: number }> = [];

    if (selectedKIndices && selectedKIndices.length > 0) {
      selectedKIndices.forEach((k, idx) => {
        weightedPitches.push({ k, weight: idx === 0 ? 1.25 : 1.0 });
      });
    } else {
      const windowChords =
        historyChords.length > 0
          ? opts.ceWindowMode === 'sliding'
            ? historyChords.slice(-4)
            : historyChords
          : activeChord
          ? [activeChord]
          : [];
      windowChords.forEach((ch, idx) => {
        const chunkWeight =
          opts.ceWindowMode === 'sliding'
            ? 0.8 + ((idx + 1) / Math.max(1, windowChords.length)) * 0.4
            : 1.0;
        const ks = chordToSpiralPitchIndices(ch);
        ks.forEach((k, pIdx) => {
          const toneW = pIdx === 0 ? 1.32 : pIdx === 1 ? 0.96 : 0.86;
          weightedPitches.push({ k, weight: chunkWeight * toneW });
        });
      });
    }

    const ce = weightedPitches.length > 0
      ? computeCenterOfEffect(weightedPitches, spiralParams, 4)
      : spiralMajorKeyPoint(0, spiralParams);
    const candidates = findNearestKeysInSpiral(ce, spiralParams, -opts.kRange, opts.kRange);

    const pcsToSpell =
      activePcs && activePcs.length > 0
        ? activePcs
        : activeChord
        ? activeChord.pitchClasses
        : [activeRootPc ?? 0];
    const spelledNotes = Array.from(new Set(pcsToSpell.map(mod12))).map(
      (pc) => spellPitchFromCE(pc, ce, spiralParams).name
    );

    return {
      ce,
      bestKey: candidates[0] || null,
      topKeys: candidates.slice(0, 3),
      spelledNotes,
      matchedChord: null as SpiralChordNode | null,
      generalizedKs: [] as number[],
    };
  }, [
    genData,
    selectedKIndices,
    historyChords,
    activeChord,
    activePcs,
    activeRootPc,
    spiralParams,
    opts.kRange,
    opts.ceWindowMode,
  ]);

  const callbacksRef = useRef({ onSelectChord, onSelectPitch, onSelectCluster });
  callbacksRef.current = { onSelectChord, onSelectPitch, onSelectCluster };

  const stateRef = useRef({
    opts,
    spiralParams,
    genData,
    showDual,
    darkMode,
    notation,
    activeChord,
    activePcs,
    activeRootPc,
    selectedKIndices,
    historyChords,
    cegAnalysis,
  });
  stateRef.current = {
    opts,
    spiralParams,
    genData,
    showDual,
    darkMode,
    notation,
    activeChord,
    activePcs,
    activeRootPc,
    selectedKIndices,
    historyChords,
    cegAnalysis,
  };

  const sceneApiRef = useRef<{
    rebuildAll: () => void;
    updateDynamicOverlay: () => void;
    updateTheme: (isDark: boolean) => void;
    resetCamera: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;
    let disposeEnvironment = () => {};
    const scene = new THREE.Scene();

    try {
      const bundle = createStudioRenderer(container, scene);
      renderer = bundle.renderer;
      isSoftwareGl = bundle.isSoftwareGl;
      disposeEnvironment = bundle.disposeEnvironment;
    } catch {
      setWebglError(true);
      return;
    }

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const width = Math.max(320, container.clientWidth || 800);
    const height = Math.max(320, container.clientHeight || 560);
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const [initX, initY, initZ] = getDefaultSpiralCamPos(stateRef.current.opts.kRange);
    camera.position.set(initX, initY, initZ);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 26;

    // Warm/cool studio 3-point lighting
    const hemiLight = new THREE.HemisphereLight(0xe0e7ff, 0x261d45, 0.95);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.75);
    keyLight.position.set(7, 9, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.8);
    rimLight.position.set(-6, 5, -7);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    const staticGroup = new THREE.Group();
    const dynamicGroup = new THREE.Group();
    rootGroup.add(staticGroup);
    rootGroup.add(dynamicGroup);

    // Subtle grounding disc at bottom of spiral
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 7.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -3.8;
    scene.add(shadowPlane);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const embeddedTexCache = new Map<string, THREE.CanvasTexture>();
    const getEmbeddedNoteTex = (text: string) => {
      const found = embeddedTexCache.get(text);
      if (found) return found;
      const tex = createEmbeddedNoteTexture(text, {
        textColor: '#ffffff',
        haloColor: 'rgba(15, 23, 42, 0.84)',
        maxAnisotropy: maxAniso,
      });
      embeddedTexCache.set(text, tex);
      return tex;
    };

    let interactables: THREE.Object3D[] = [];
    const pitchMarbleMap = new Map<number, THREE.Mesh>();
    const dualMarbleMap = new Map<string, { mesh: THREE.Mesh; chord: SpiralChordNode }>();
    let embeddedNoteSprites: Array<{
      sprite: THREE.Sprite;
      basePos: THREE.Vector3;
      radius: number;
    }> = [];
    let dynamicEmbeddedSprites: Array<{
      sprite: THREE.Sprite;
      basePos: THREE.Vector3;
      radius: number;
    }> = [];

    const disposeGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const obj = grp.children[0];
        grp.remove(obj);
        obj.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
            else mesh.material.dispose();
          }
        });
      }
    };

    const applyTheme = (isDark: boolean) => {
      const bgHex = isDark ? 0x0b0918 : 0xeef1f9;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, 0.018);
      hemiLight.color.setHex(isDark ? 0xdbeafe : 0xf8fafc);
      hemiLight.groundColor.setHex(isDark ? 0x1c1436 : 0xcbd5e1);
    };

    let scheduler: ReturnType<typeof createOnDemandScheduler>;

    const updateDynamicOverlay = () => {
      disposeGroup(dynamicGroup);
      dynamicEmbeddedSprites = [];
      const {
        opts: o,
        spiralParams: sp,
        genData: gd,
        showDual: isDual,
        darkMode: isDark,
        activeChord: ac,
        activePcs: aPcs,
        selectedKIndices: customKs,
        historyChords: hist,
        cegAnalysis: ceg,
      } = stateRef.current;

      const { spec } = gd;
      const isCustomMode = Boolean(customKs && customKs.length > 0);

      // Resolve highlighted pitch indices P(k)
      let highlightedKs: number[] = [];
      if (spec.isClassicChew) {
        highlightedKs = isCustomMode
          ? customKs!
          : ac
          ? chordToSpiralPitchIndices(ac)
          : [];
      } else {
        highlightedKs = ceg.generalizedKs;
      }

      const highlightedSet = new Set(highlightedKs);
      const primaryK = highlightedKs.length > 0 ? highlightedKs[0] : null;

      // 1. Recolor primal pitch marbles in Normal mode
      if (!isDual) {
        pitchMarbleMap.forEach((mesh, k) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if (primaryK !== null && k === primaryK) {
            mat.color.setHex(0xbe123c);
            mat.emissive.setHex(0x881337);
            mat.emissiveIntensity = 0.28;
          } else if (highlightedSet.has(k)) {
            mat.color.setHex(0x059669);
            mat.emissive.setHex(0x064e3b);
            mat.emissiveIntensity = 0.24;
          } else if (k === 0) {
            mat.color.setHex(isDark ? 0x4338ca : 0x334155);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          } else {
            mat.color.setHex(isDark ? 0x262356 : 0x1e293b);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        });
      }

      // 2. Recolor Dual chord marbles & highlight active Dual marble(s)
      if (isDual) {
        const targetPcs =
          aPcs && aPcs.length > 0
            ? aPcs
            : ac
            ? ac.pitchClasses
            : [];
        const targetPcSet = new Set(targetPcs.map(mod12));
        const isScaleModeDual = targetPcSet.size >= 4;
        const activeDualPositions: THREE.Vector3[] = [];
        dualMarbleMap.forEach(({ mesh, chord }) => {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          const isMatch = isScaleModeDual
            ? chord.pcs.every((p) => targetPcSet.has(mod12(p)))
            : (spec.isClassicChew && !isCustomMode && ac &&
                chord.rootPc === mod12(ac.rootPc) &&
                chord.quality === ac.quality &&
                chord.k === ac.fifthIndex) ||
              (targetPcs.length >= 3 && triangleMatchesPitchClasses(chord.pcs, targetPcs));

          if (isMatch) {
            mat.color.setHex(
              isScaleModeDual
                ? chord.orientation === 'up'
                  ? 0x10b981
                  : 0x0ea5e9
                : chord.orientation === 'up'
                ? 0xd97706
                : 0xbe123c
            );
            mat.emissive.setHex(
              isScaleModeDual
                ? chord.orientation === 'up'
                  ? 0x065f46
                  : 0x0c4a6e
                : chord.orientation === 'up'
                ? 0x92400e
                : 0x881337
            );
            mat.emissiveIntensity = 0.35;
            activeDualPositions.push(getDualDisplayPos(chord.point, chord.orientation, spec.upOffset));
          } else {
            mat.color.setHex(chord.orientation === 'up' ? 0x6d28d9 : 0x0369a1);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        });

        if (activeDualPositions.length > 0) {
          const haloRadius = spec.upOffset === 2 ? 0.215 : 0.255;
          const dualHaloGeo = new THREE.TorusGeometry(haloRadius, 0.022, 10, 28);
          const dualHaloMat = new THREE.MeshStandardMaterial({
            color: isScaleModeDual ? 0x34d399 : 0xfbbf24,
            emissive: isScaleModeDual ? 0x065f46 : 0x92400e,
            emissiveIntensity: 0.65,
            roughness: 0.2,
            metalness: 0.75,
          });
          activeDualPositions.slice(0, isScaleModeDual ? 8 : 3).forEach((pos) => {
            const ring = new THREE.Mesh(dualHaloGeo, dualHaloMat);
            ring.position.copy(pos);
            ring.rotation.x = Math.PI / 2;
            dynamicGroup.add(ring);
          });
        }
      }

      // 3. Chew Fig. 2 & Fig. 3 Nested Key Region Geometry (Classic [3,4,5], Normal mode)
      if (o.showKeyRegion && spec.isClassicChew && !isDual && ceg.bestKey) {
        const kr = buildChewKeyRegionGeometry(ceg.bestKey.k, ceg.bestKey.mode, sp);
        const isMajorKey = kr.mode === 'major';
        const innerColor = isMajorKey ? 0x10b981 : 0xf43f5e;
        const innerEmissive = isMajorKey ? 0x047857 : 0x9f1239;
        const innerEdgeColor = isMajorKey ? 0x34d399 : 0xfb7185;

        // Outer primary chord triangles (I, V, IV or i, V, iv)
        kr.chordTriangles.forEach((ct) => {
          const verts: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
            new THREE.Vector3(ct.vertices[0].x, ct.vertices[0].y, ct.vertices[0].z),
            new THREE.Vector3(ct.vertices[1].x, ct.vertices[1].y, ct.vertices[1].z),
            new THREE.Vector3(ct.vertices[2].x, ct.vertices[2].y, ct.vertices[2].z),
          ];
          const outerFillHex = ct.quality === 'maj' ? (isDark ? 0x64748b : 0x94a3b8) : (isDark ? 0x475569 : 0x64748b);
          dynamicGroup.add(makeTriangleMesh(verts, outerFillHex, isDark ? 0.14 : 0.16));
          dynamicGroup.add(makeClosedOutline(verts, isDark ? 0x94a3b8 : 0x64748b, 0.52));

          // Subtle marker bead at each primary chord centroid (I, V, IV)
          const cPos = new THREE.Vector3(ct.centroid.x, ct.centroid.y, ct.centroid.z);
          const dot = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 12, 10),
            new THREE.MeshStandardMaterial({
              color: ct.quality === 'maj' ? 0xf59e0b : 0x38bdf8,
              emissive: ct.quality === 'maj' ? 0x92400e : 0x0c4a6e,
              emissiveIntensity: 0.35,
              roughness: 0.25,
              metalness: 0.5,
            })
          );
          dot.position.copy(cPos);
          dynamicGroup.add(dot);
        });

        // Prominent inner Key Triangle [C(k), C(k+1), C(k-1)] enclosing T_M(k) / T_m(k)
        const innerVerts: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
          new THREE.Vector3(kr.innerKeyTriangle[0].x, kr.innerKeyTriangle[0].y, kr.innerKeyTriangle[0].z),
          new THREE.Vector3(kr.innerKeyTriangle[1].x, kr.innerKeyTriangle[1].y, kr.innerKeyTriangle[1].z),
          new THREE.Vector3(kr.innerKeyTriangle[2].x, kr.innerKeyTriangle[2].y, kr.innerKeyTriangle[2].z),
        ];
        dynamicGroup.add(makeTriangleMesh(innerVerts, innerColor, 0.34, innerEmissive, 0.32));
        dynamicGroup.add(makeClosedOutline(innerVerts, innerEdgeColor, 0.95));
      }

      // 4. Active Pitch / Dyad / Triad Geometry (Normal mode)
      const pts = highlightedKs.map((k) => {
        const v = spiralPitchPoint(k, sp, spec.turnsPerRev);
        return new THREE.Vector3(v.x, v.y, v.z);
      });

      if (!isDual && o.showActiveTriad && pts.length > 0) {
        const haloRingGeo = new THREE.TorusGeometry(0.285, 0.024, 10, 28);
        pts.forEach((pt, idx) => {
          const haloMat = new THREE.MeshStandardMaterial({
            color: idx === 0 ? 0xfb7185 : 0x34d399,
            emissive: idx === 0 ? 0xbe123c : 0x065f46,
            emissiveIntensity: 0.72,
            roughness: 0.2,
            metalness: 0.6,
          });
          const ring = new THREE.Mesh(haloRingGeo, haloMat);
          ring.position.copy(pt);
          ring.rotation.x = Math.PI / 2;
          dynamicGroup.add(ring);
        });

        if (pts.length === 2) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([pts[0], pts[1]]);
          dynamicGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8 })));
        } else if (pts.length === 3) {
          const isMinorOrDown = spec.isClassicChew
            ? !isCustomMode && ac?.quality === 'min'
            : ceg.matchedChord?.orientation === 'down';
          const triVerts: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [pts[0], pts[1], pts[2]];
          dynamicGroup.add(
            makeTriangleMesh(
              triVerts,
              isMinorOrDown ? 0x38bdf8 : 0xf59e0b,
              0.38,
              isMinorOrDown ? 0x0c4a6e : 0x78350f,
              0.36
            )
          );
          dynamicGroup.add(makeClosedOutline(pts, isMinorOrDown ? 0x7dd3fc : 0xfbbf24, 0.95));

          // Centroid tether lines to active chord point
          let cVec: THREE.Vector3 | null = null;
          if (spec.isClassicChew && !isCustomMode && ac && (ac.quality === 'maj' || ac.quality === 'min')) {
            const cRaw =
              ac.quality === 'min'
                ? spiralMinorChordPoint(ac.fifthIndex, sp)
                : spiralMajorChordPoint(ac.fifthIndex, sp);
            cVec = new THREE.Vector3(cRaw.x, cRaw.y, cRaw.z);
          } else if (!spec.isClassicChew && ceg.matchedChord) {
            cVec = new THREE.Vector3(
              ceg.matchedChord.point.x,
              ceg.matchedChord.point.y,
              ceg.matchedChord.point.z
            );
          }
          if (cVec) {
            const strutMat = new THREE.LineBasicMaterial({
              color: isMinorOrDown ? 0x38bdf8 : 0xf59e0b,
              transparent: true,
              opacity: 0.5,
            });
            pts.slice(0, 3).forEach((p) => {
              const sGeo = new THREE.BufferGeometry().setFromPoints([p, cVec!]);
              dynamicGroup.add(new THREE.Line(sGeo, strutMat));
            });
          }
        } else if (pts.length >= 4) {
          // Book Scale / Multitone Constellation: draw smooth helix contour + all scale-contained triad triangles!
          const sortedKs = [...highlightedKs].sort((a, b) => a - b);
          const sortedPts = sortedKs.map((k) => {
            const v = spiralPitchPoint(k, sp, spec.turnsPerRev);
            return new THREE.Vector3(v.x, v.y, v.z);
          });
          const contourGeo = new THREE.BufferGeometry().setFromPoints(sortedPts);
          dynamicGroup.add(
            new THREE.Line(
              contourGeo,
              new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.92 })
            )
          );

          // Highlight every triad inside the spiral whose 3 pitch vertices all belong to this scale
          const allSpiralChords = [...gd.upChords, ...gd.downChords];
          const scalePcSet = new Set((aPcs && aPcs.length > 0 ? aPcs : []).map(mod12));
          allSpiralChords.forEach((ch) => {
            const allKInScale = ch.kIndices.every((idxK) => highlightedSet.has(idxK));
            const allPcInScale =
              !allKInScale &&
              scalePcSet.size >= 4 &&
              ch.kIndices.every((idxK) => idxK >= -o.kRange && idxK <= o.kRange) &&
              ch.pcs.every((p) => scalePcSet.has(mod12(p)));
            if (!allKInScale && !allPcInScale) return;
            const v0 = spiralPitchPoint(ch.kIndices[0], sp, spec.turnsPerRev);
            const v1 = spiralPitchPoint(ch.kIndices[1], sp, spec.turnsPerRev);
            const v2 = spiralPitchPoint(ch.kIndices[2], sp, spec.turnsPerRev);
            const triV: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
              new THREE.Vector3(v0.x, v0.y, v0.z),
              new THREE.Vector3(v1.x, v1.y, v1.z),
              new THREE.Vector3(v2.x, v2.y, v2.z),
            ];
            const isUp = ch.orientation === 'up';
            dynamicGroup.add(
              makeTriangleMesh(
                triV,
                isUp ? 0x10b981 : 0x0ea5e9,
                0.24,
                isUp ? 0x065f46 : 0x0c4a6e,
                0.22
              )
            );
            dynamicGroup.add(makeClosedOutline(triV, isUp ? 0x34d399 : 0x38bdf8, 0.72));
          });
        }
      }

      // 5. Center of Effect (CE) Embedded Glass Orb + Tether to Nearest Key (CEG)
      if (o.showCenterOfEffect && (ceg.bestKey || !spec.isClassicChew)) {
        const ceVec = new THREE.Vector3(ceg.ce.x, ceg.ce.y, ceg.ce.z);
        const keyVec = ceg.bestKey
          ? new THREE.Vector3(ceg.bestKey.point.x, ceg.bestKey.point.y, ceg.bestKey.point.z)
          : null;

        // Avoid colliding with P(k) marble when a single note is selected
        const ceDisplayPos = ceVec.clone();
        if (!isDual && pts.length === 1) {
          const target = keyVec ?? new THREE.Vector3(0, ceVec.y, 0);
          const toCenter = new THREE.Vector3().subVectors(target, ceVec);
          if (toCenter.length() > 0.15) {
            toCenter.normalize();
            ceDisplayPos.addScaledVector(toCenter, 0.46);
            const pinGeo = new THREE.BufferGeometry().setFromPoints([ceVec, ceDisplayPos]);
            dynamicGroup.add(new THREE.Line(pinGeo, new THREE.LineBasicMaterial({ color: 0xfb7185 })));
          }
        }

        const ceRadius = 0.2;
        const ceGroup = new THREE.Group();
        ceGroup.position.copy(ceDisplayPos);
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(ceRadius, 20, 18),
          new THREE.MeshStandardMaterial({
            color: 0xe11d48,
            emissive: 0x9f1239,
            emissiveIntensity: 0.45,
            roughness: 0.24,
            metalness: 0.25,
            depthWrite: true,
          })
        );
        orb.renderOrder = 1;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.285, 0.021, 10, 32),
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0x92400e,
            emissiveIntensity: 0.42,
            roughness: 0.22,
            metalness: 0.85,
          })
        );
        ring.rotation.x = Math.PI / 2;
        const ceGlass = new THREE.Mesh(
          new THREE.SphereGeometry(ceRadius * 1.075, 18, 14),
          new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.08,
            roughness: 0.04,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            depthWrite: false,
          })
        );
        ceGlass.renderOrder = 3;
        ceGroup.add(orb, ring, ceGlass);
        dynamicGroup.add(ceGroup);

        const ceLabel = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: getEmbeddedNoteTex('CE'),
            transparent: true,
            depthTest: true,
            depthWrite: false,
          })
        );
        ceLabel.position.copy(ceDisplayPos);
        const ceLabelScale = ceRadius * 1.38;
        ceLabel.scale.set(ceLabelScale, ceLabelScale, 1);
        ceLabel.renderOrder = 2;
        dynamicGroup.add(ceLabel);
        dynamicEmbeddedSprites.push({
          sprite: ceLabel,
          basePos: ceDisplayPos.clone(),
          radius: ceRadius,
        });

        if (keyVec) {
          const tetherGeo = new THREE.BufferGeometry().setFromPoints([ceDisplayPos, keyVec]);
          dynamicGroup.add(new THREE.Line(tetherGeo, new THREE.LineBasicMaterial({ color: 0x10b981 })));

          const keyBeacon = new THREE.Mesh(
            new THREE.SphereGeometry(0.135, 16, 14),
            new THREE.MeshStandardMaterial({
              color: ceg.bestKey?.mode === 'minor' ? 0xf43f5e : 0x10b981,
              emissive: ceg.bestKey?.mode === 'minor' ? 0x9f1239 : 0x047857,
              emissiveIntensity: 0.72,
              roughness: 0.2,
              metalness: 0.5,
            })
          );
          keyBeacon.position.copy(keyVec);
          dynamicGroup.add(keyBeacon);
        }
      }

      // 6. 3D Trace Ribbon through chord centroids along the progression
      if (o.showTrace && !isCustomMode && hist.length >= 2) {
        const tracePts: THREE.Vector3[] = [];
        if (spec.isClassicChew) {
          hist.slice(-18).forEach((ch) => {
            const p =
              ch.quality === 'min'
                ? spiralMinorChordPoint(ch.fifthIndex, sp)
                : spiralMajorChordPoint(ch.fifthIndex, sp);
            tracePts.push(new THREE.Vector3(p.x, p.y, p.z));
          });
        } else {
          const allChords = [...gd.upChords, ...gd.downChords];
          hist.slice(-18).forEach((ch) => {
            const m = allChords
              .filter((c) => triangleMatchesPitchClasses(c.pcs, ch.pitchClasses))
              .sort((a, b) => Math.abs(a.k) - Math.abs(b.k))[0];
            if (m) tracePts.push(new THREE.Vector3(m.point.x, m.point.y, m.point.z));
          });
        }

        if (tracePts.length >= 2) {
          const curve = new THREE.CatmullRomCurve3(tracePts, false, 'centripetal', 0.4);
          const tubeGeo = new THREE.TubeGeometry(curve, Math.max(24, tracePts.length * 14), 0.036, 10, false);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.48,
            roughness: 0.22,
            metalness: 0.7,
          });
          dynamicGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

          const nodeGeo = new THREE.SphereGeometry(0.064, 12, 12);
          tracePts.forEach((pt, idx) => {
            const isLast = idx === tracePts.length - 1;
            const m = new THREE.Mesh(
              nodeGeo,
              new THREE.MeshStandardMaterial({
                color: isLast ? 0xe11d48 : 0xfbbf24,
                emissive: isLast ? 0x9f1239 : 0x92400e,
                emissiveIntensity: 0.5,
                roughness: 0.24,
                metalness: 0.5,
              })
            );
            m.position.copy(pt);
            dynamicGroup.add(m);
          });
        }
      }

      scheduler?.requestRender();
    };

    const rebuildAll = () => {
      disposeGroup(staticGroup);
      interactables = [];
      pitchMarbleMap.clear();
      dualMarbleMap.clear();
      embeddedNoteSprites = [];

      const {
        opts: o,
        spiralParams: sp,
        genData: gd,
        showDual: isDual,
        darkMode: isDark,
        notation: curNotation,
      } = stateRef.current;
      const { spec, kMin, kMax } = gd;
      const yBottom = kMin * sp.h - 0.58;
      const yTop = kMax * sp.h + 0.58;
      shadowPlane.position.y = yBottom - 0.16;

      // Architectural central axis rod + brushed base pedestal ring
      const axisGeo = new THREE.CylinderGeometry(0.015, 0.015, yTop - yBottom, 10);
      const axisMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x475569 : 0x94a3b8,
        roughness: 0.35,
        metalness: 0.8,
      });
      const axisMesh = new THREE.Mesh(axisGeo, axisMat);
      axisMesh.position.y = (yTop + yBottom) / 2;
      staticGroup.add(axisMesh);

      const baseRingGeo = new THREE.TorusGeometry(sp.r * 1.14, 0.024, 10, 48);
      const baseRingMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x3b2f63 : 0xb8c2d8,
        roughness: 0.3,
        metalness: 0.78,
      });
      const baseRing = new THREE.Mesh(baseRingGeo, baseRingMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = yBottom;
      staticGroup.add(baseRing);

      // Helper to render a smooth continuous helix curve
      const addHelixCurve = (
        evalFn: (kFloat: number) => { x: number; y: number; z: number },
        colorHex: number,
        tubeR: number,
        opacity = 0.85,
        rangeMin = kMin,
        rangeMax = kMax
      ) => {
        if (rangeMax <= rangeMin) return;
        const pts: THREE.Vector3[] = [];
        const steps = Math.max(16, (rangeMax - rangeMin) * 8);
        for (let i = 0; i <= steps; i++) {
          const kf = rangeMin + (i / steps) * (rangeMax - rangeMin);
          const p = evalFn(kf);
          pts.push(new THREE.Vector3(p.x, p.y, p.z));
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const geo = new THREE.TubeGeometry(curve, steps, tubeR, 8, false);
        const mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.32,
          metalness: 0.65,
          transparent: opacity < 1,
          opacity,
        });
        staticGroup.add(new THREE.Mesh(geo, mat));
      };

      const sharedGlassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.07,
        roughness: 0.04,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        depthWrite: false,
      });

      // 1. Outer Pitch Class Helix P(k) — rolled cylinder for the active partition
      if (o.showPitchHelix) {
        addHelixCurve(
          (kf) => spiralPitchPoint(kf, sp, spec.turnsPerRev),
          isDark ? 0x8b5cf6 : 0x6d28d9,
          isDual ? 0.014 : 0.026,
          isDual ? 0.24 : 0.85
        );

        const nodeRadius = isDual ? 0.095 : 0.21;
        const nodeGeo = new THREE.SphereGeometry(nodeRadius, isDual ? 12 : 20, isDual ? 10 : 16);
        const glassGeo = new THREE.SphereGeometry(nodeRadius * 1.065, 18, 14);
        const pitchByK = new Map(gd.pitchNodes.map((n) => [n.k, n]));

        for (const node of gd.pitchNodes) {
          const { k, pc, name, point: p } = node;

          if (isDual) {
            // Subtle translucent ghost guide beads in Dual mode so chord marbles stand out cleanly
            const ghostMat = new THREE.MeshStandardMaterial({
              color: isDark ? 0x6366f1 : 0x94a3b8,
              transparent: true,
              opacity: 0.22,
              roughness: 0.4,
              metalness: 0.2,
              depthWrite: false,
            });
            const ghostMesh = new THREE.Mesh(nodeGeo, ghostMat);
            ghostMesh.position.set(p.x, p.y, p.z);
            staticGroup.add(ghostMesh);
          } else {
            const mat = new THREE.MeshStandardMaterial({
              color: k === 0 ? (isDark ? 0x4338ca : 0x334155) : isDark ? 0x262356 : 0x1e293b,
              roughness: 0.22,
              metalness: 0.28,
              depthWrite: true,
            });
            const mesh = new THREE.Mesh(nodeGeo, mat);
            mesh.position.set(p.x, p.y, p.z);
            mesh.renderOrder = 1;
            mesh.userData = { kind: 'pitch', pc, name, k };
            staticGroup.add(mesh);
            interactables.push(mesh);
            pitchMarbleMap.set(k, mesh);

            const glassMesh = new THREE.Mesh(glassGeo, sharedGlassMat);
            glassMesh.position.set(p.x, p.y, p.z);
            glassMesh.renderOrder = 3;
            staticGroup.add(glassMesh);

            if (o.showLabels) {
              const spMat = new THREE.SpriteMaterial({
                map: getEmbeddedNoteTex(formatNoteName(name, curNotation)),
                transparent: true,
                depthTest: true,
                depthWrite: false,
              });
              const sprite = new THREE.Sprite(spMat);
              const basePos = new THREE.Vector3(p.x, p.y, p.z);
              sprite.position.copy(basePos);
              const labelScale = nodeRadius * 1.36;
              sprite.scale.set(labelScale, labelScale, 1);
              sprite.renderOrder = 2;
              staticGroup.add(sprite);
              embeddedNoteSprites.push({ sprite, basePos, radius: nodeRadius });
            }
          }

          // Vertical/cylindrical lattice struts connecting P(k) -> P(k + upOffset) (Chew Fig. 1)
          const pUp = pitchByK.get(k + spec.upOffset);
          if (pUp) {
            const strutGeo = new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(p.x, p.y, p.z),
              new THREE.Vector3(pUp.point.x, pUp.point.y, pUp.point.z),
            ]);
            staticGroup.add(
              new THREE.Line(
                strutGeo,
                new THREE.LineBasicMaterial({
                  color: isDark ? 0x4c3d7a : 0x94a3b8,
                  transparent: true,
                  opacity: isDual ? 0.14 : 0.45,
                })
              )
            );
          }

          // Subtle diagonal lattice edge connecting P(k) -> P(k + upOffset - 1) so triangles read cleanly
          if (spec.upOffset >= 2) {
            const pDiag = pitchByK.get(k + spec.upOffset - 1);
            if (pDiag) {
              const diagGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(p.x, p.y, p.z),
                new THREE.Vector3(pDiag.point.x, pDiag.point.y, pDiag.point.z),
              ]);
              staticGroup.add(
                new THREE.Line(
                  diagGeo,
                  new THREE.LineBasicMaterial({
                    color: isDark ? 0x3b2f63 : 0xcbd5e1,
                    transparent: true,
                    opacity: isDual ? 0.08 : 0.22,
                  })
                )
              );
            }
          }
        }
      }

      // 2. DUAL MODE: Clickable Glossy Chord Marbles + Embedded Chord Labels + 3D Dual Edge Network
      if (isDual) {
        const dualRadius = spec.upOffset === 2 ? 0.145 : 0.182;
        const dualGeo = new THREE.SphereGeometry(dualRadius, 18, 14);
        const dualGlassGeo = new THREE.SphereGeometry(dualRadius * 1.065, 16, 12);

        const allChords = [...gd.upChords, ...gd.downChords];
        for (const ch of allChords) {
          const isUp = ch.orientation === 'up';
          const dispPos = getDualDisplayPos(ch.point, ch.orientation, spec.upOffset);
          const mat = new THREE.MeshStandardMaterial({
            color: isUp ? 0x6d28d9 : 0x0369a1,
            roughness: 0.22,
            metalness: 0.3,
            depthWrite: true,
          });
          const mesh = new THREE.Mesh(dualGeo, mat);
          mesh.position.copy(dispPos);
          mesh.renderOrder = 1;
          const dispChordLbl = formatChordSymbol(ch.label, curNotation);
          mesh.userData = {
            kind: 'dualChord',
            chord: ch,
            label: `${dispChordLbl} (${isUp ? 'C↑' : 'C↓'})`,
          };
          staticGroup.add(mesh);
          interactables.push(mesh);
          dualMarbleMap.set(ch.id, { mesh, chord: ch });

          const glassMesh = new THREE.Mesh(dualGlassGeo, sharedGlassMat);
          glassMesh.position.copy(dispPos);
          glassMesh.renderOrder = 3;
          staticGroup.add(glassMesh);

          if (o.showLabels) {
            const compactLabel = formatMarbleDualLabel(dispChordLbl);
            const spMat = new THREE.SpriteMaterial({
              map: getEmbeddedNoteTex(compactLabel),
              transparent: true,
              depthTest: true,
              depthWrite: false,
            });
            const sprite = new THREE.Sprite(spMat);
            const basePos = dispPos.clone();
            sprite.position.copy(basePos);
            const labelScale = dualRadius * 1.44;
            sprite.scale.set(labelScale, labelScale, 1);
            sprite.renderOrder = 2;
            staticGroup.add(sprite);
            embeddedNoteSprites.push({ sprite, basePos, radius: dualRadius });
          }
        }

        // Instanced 3D cylindrical Dual adjacency edges
        if (gd.dualEdges.length > 0) {
          const cylGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 8, 1);
          const cylMat = new THREE.MeshStandardMaterial({
            color: isDark ? 0xa5b4fc : 0x475569,
            roughness: 0.28,
            metalness: 0.72,
          });
          const edgeInst = new THREE.InstancedMesh(cylGeo, cylMat, gd.dualEdges.length);
          gd.dualEdges.forEach((e, idx) => {
            const a = getDualDisplayPos(e.from, 'up', spec.upOffset);
            const b = getDualDisplayPos(e.to, 'down', spec.upOffset);
            _edgeMid.addVectors(a, b).multiplyScalar(0.5);
            _edgeDiff.subVectors(b, a);
            const len = Math.max(0.001, _edgeDiff.length());
            _edgeQuat.setFromUnitVectors(_upAxis, _edgeDiff.clone().multiplyScalar(1 / len));
            _edgeScale.set(1, len, 1);
            _edgeMat.compose(_edgeMid, _edgeQuat, _edgeScale);
            edgeInst.setMatrixAt(idx, _edgeMat);
          });
          edgeInst.instanceMatrix.needsUpdate = true;
          staticGroup.add(edgeInst);
        }
      } else {
        // NORMAL MODE: Inner Chord Helices C_up / C_dn + (Classic Chew) Key Helices T_M / T_m
        if (o.showMajChordHelix && gd.upChords.length > 0) {
          const upKMin = gd.upChords[0].k;
          const upKMax = gd.upChords[gd.upChords.length - 1].k;
          addHelixCurve(
            (kf) => spiralGeneralizedChordPoint(kf, 'up', spec, sp),
            0xd97706,
            0.016,
            0.68,
            upKMin,
            upKMax
          );
          const geo = new THREE.OctahedronGeometry(0.076, 0);
          for (const ch of gd.upChords) {
            const mat = new THREE.MeshStandardMaterial({
              color: 0xf59e0b,
              roughness: 0.25,
              metalness: 0.65,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(ch.point.x, ch.point.y, ch.point.z);
            const dispUp = formatChordSymbol(ch.label, curNotation);
            mesh.userData = {
              kind: 'chordNode',
              chord: ch,
              label: spec.isClassicChew ? `Acorde ${dispUp} Mayor` : `Tríada ↑ ${dispUp}`,
            };
            staticGroup.add(mesh);
            interactables.push(mesh);
          }
        }

        if (o.showMinChordHelix && gd.downChords.length > 0) {
          const dnKMin = gd.downChords[0].k;
          const dnKMax = gd.downChords[gd.downChords.length - 1].k;
          addHelixCurve(
            (kf) => spiralGeneralizedChordPoint(kf, 'down', spec, sp),
            0x0284c7,
            0.016,
            0.68,
            dnKMin,
            dnKMax
          );
          const geo = new THREE.OctahedronGeometry(0.072, 0);
          for (const ch of gd.downChords) {
            const mat = new THREE.MeshStandardMaterial({
              color: 0x38bdf8,
              roughness: 0.25,
              metalness: 0.65,
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(ch.point.x, ch.point.y, ch.point.z);
            const dispDn = formatChordSymbol(ch.label, curNotation);
            mesh.userData = {
              kind: 'chordNode',
              chord: ch,
              label: spec.isClassicChew ? `Acorde ${dispDn} menor` : `Tríada ↓ ${dispDn}`,
            };
            staticGroup.add(mesh);
            interactables.push(mesh);
          }
        }

        // Major & Minor Key Helices T_M(k) / T_m(k) — specific to Chew's classic [3,4,5] space
        if (spec.isClassicChew && o.showMajKeyHelix) {
          addHelixCurve((kf) => spiralMajorKeyPoint(kf, sp), 0x059669, 0.012, 0.52);
          const geo = new THREE.SphereGeometry(0.056, 12, 12);
          for (let k = Math.max(kMin, -5); k <= Math.min(kMax, 5); k++) {
            const p = spiralMajorKeyPoint(k, sp);
            const name = fifthIndexToNoteName(k);
            const dispKey = formatNoteName(name, curNotation);
            const mesh = new THREE.Mesh(
              geo,
              new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.5 })
            );
            mesh.position.set(p.x, p.y, p.z);
            mesh.userData = { kind: 'keySymbol', symbol: name, label: `Tonalidad ${dispKey} Mayor (T_M)` };
            staticGroup.add(mesh);
            interactables.push(mesh);
          }
        }

        if (spec.isClassicChew && o.showMinKeyHelix) {
          addHelixCurve((kf) => spiralMinorKeyPoint(kf, sp), 0xe11d48, 0.012, 0.52);
          const geo = new THREE.SphereGeometry(0.052, 12, 12);
          for (let k = Math.max(kMin, -5); k <= Math.min(kMax, 5); k++) {
            const p = spiralMinorKeyPoint(k, sp);
            const name = `${fifthIndexToNoteName(k)}m`;
            const dispKey = formatChordSymbol(name, curNotation);
            const mesh = new THREE.Mesh(
              geo,
              new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.3, metalness: 0.5 })
            );
            mesh.position.set(p.x, p.y, p.z);
            mesh.userData = { kind: 'keySymbol', symbol: name, label: `Tonalidad ${dispKey} menor (T_m)` };
            staticGroup.add(mesh);
            interactables.push(mesh);
          }
        }
      }

      updateDynamicOverlay();
    };

    applyTheme(stateRef.current.darkMode);

    const updateEmbeddedNoteSprites = () => {
      if (!embeddedNoteSprites.length && !dynamicEmbeddedSprites.length) return;
      _spiralCamLocal.copy(camera.position);
      rootGroup.worldToLocal(_spiralCamLocal);
      const updateList = (list: typeof embeddedNoteSprites) => {
        for (let i = 0; i < list.length; i++) {
          const ns = list[i];
          _spiralDir.subVectors(_spiralCamLocal, ns.basePos);
          const len = _spiralDir.length();
          if (len > 1e-4) {
            _spiralDir.multiplyScalar(1 / len);
            ns.sprite.position.copy(ns.basePos).addScaledVector(_spiralDir, ns.radius + 0.012);
          }
        }
      };
      updateList(embeddedNoteSprites);
      updateList(dynamicEmbeddedSprites);
    };

    let lastTime = performance.now();
    scheduler = createOnDemandScheduler(renderer, isSoftwareGl, () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!isSoftwareGl && stateRef.current.opts.autoRotate) {
        rootGroup.rotation.y += dt * 0.32;
      }
      controls.update();
      rootGroup.updateMatrixWorld();
      updateEmbeddedNoteSprites();
      renderer.render(scene, camera);
      stageRef.current?.setAttribute(
        'data-rendered-state',
        `${partitionToId(stateRef.current.genData.spec.partition)}:${stateRef.current.showDual ? 'dual' : 'normal'}:${stateRef.current.notation}`
      );
      return !isSoftwareGl && stateRef.current.opts.autoRotate;
    });

    controls.addEventListener('change', () => scheduler.requestRender());
    rebuildAll();
    if (!isSoftwareGl) renderer.compile(scene, camera);
    scheduler.requestRender();

    // Pointer click & hover raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverTs = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (!hits.length) return;
      const u = hits[0].object.userData;
      if (u.kind === 'pitch') {
        callbacksRef.current.onSelectPitch(u.pc, u.name, u.k);
      } else if (u.kind === 'keySymbol' && u.symbol) {
        const parsed = parseChordToken(u.symbol);
        if (parsed) callbacksRef.current.onSelectChord(parsed);
      } else if ((u.kind === 'chordNode' || u.kind === 'dualChord') && u.chord) {
        const ch: SpiralChordNode = u.chord;
        if (stateRef.current.genData.spec.isClassicChew && (ch.quality === 'maj' || ch.quality === 'min')) {
          const parsed = parseChordToken(ch.label);
          if (parsed) {
            callbacksRef.current.onSelectChord(parsed);
            return;
          }
        }
        if (callbacksRef.current.onSelectCluster) {
          callbacksRef.current.onSelectCluster([...ch.pcs], ch.rootPc, ch.label, [...ch.kIndices]);
        } else {
          const parsed = parseChordToken(ch.label);
          if (parsed) callbacksRef.current.onSelectChord(parsed);
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTs < 65) return;
      lastHoverTs = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (!hits.length) {
        renderer.domElement.style.cursor = 'grab';
        setHoveredInfo('');
        return;
      }
      renderer.domElement.style.cursor = 'pointer';
      const u = hits[0].object.userData;
      if (u.kind === 'pitch') {
        setHoveredInfo(`P(${u.k}) · Nota ${formatNoteName(u.name, stateRef.current.notation)}`);
      } else if (u.label) {
        setHoveredInfo(u.label);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const ro = new ResizeObserver(() => {
      const w = Math.max(320, container.clientWidth || 800);
      const h = Math.max(300, container.clientHeight || 520);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      scheduler.requestRender();
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          scheduler.requestRender();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    sceneApiRef.current = {
      rebuildAll,
      updateDynamicOverlay,
      updateTheme: (isDark) => {
        applyTheme(isDark);
        rebuildAll();
      },
      resetCamera: () => {
        const [rx, ry, rz] = getDefaultSpiralCamPos(stateRef.current.opts.kRange);
        camera.position.set(rx, ry, rz);
        controls.target.set(0, 0, 0);
        rootGroup.rotation.set(0, 0, 0);
        controls.update();
        scheduler.requestRender();
      },
    };

    return () => {
      sceneApiRef.current = null;
      ro.disconnect();
      io.disconnect();
      scheduler.dispose();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeGroup(staticGroup);
      disposeGroup(dynamicGroup);
      embeddedTexCache.forEach((t) => t.dispose());
      shadowTex.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      disposeEnvironment();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    sceneApiRef.current?.rebuildAll();
  }, [
    partitionId,
    showDual,
    opts.r,
    opts.h,
    opts.w1,
    opts.kRange,
    opts.showPitchHelix,
    opts.showMajChordHelix,
    opts.showMinChordHelix,
    opts.showMajKeyHelix,
    opts.showMinKeyHelix,
    opts.showLabels,
    opts.autoRotate,
    notation,
  ]);

  useEffect(() => {
    if (!themeMountRef.current) {
      themeMountRef.current = true;
      return;
    }
    sceneApiRef.current?.updateTheme(darkMode);
  }, [darkMode]);

  useEffect(() => {
    sceneApiRef.current?.updateDynamicOverlay();
  }, [
    partitionId,
    showDual,
    activeChord,
    activePcs,
    activeRootPc,
    activeLabel,
    selectedKIndices,
    historyChords,
    opts.showKeyRegion,
    opts.showActiveTriad,
    opts.showCenterOfEffect,
    opts.showTrace,
    cegAnalysis,
  ]);

  const isClassic = genData.spec.isClassicChew;

  return (
    <div className="space-y-3">
      {/* 3D Viewport + Attached Collapsible Studio Control Bar */}
      <div
        ref={stageRef}
        data-testid="spiral-array-3d-stage"
        data-partition={partitionId}
        data-dual={showDual ? 'true' : 'false'}
        data-detected-key={cegAnalysis.bestKey?.label || ''}
        data-active-selection={activeLabel || ''}
        className="rounded-2xl border border-violet-200/80 dark:border-violet-400/25 overflow-hidden bg-[#eef1f9] dark:bg-[#0b0918] shadow-sm"
      >
        <div className="relative w-full h-[460px] sm:h-[510px]">
          <div ref={mountRef} className="w-full h-full" />

          {webglError && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-slate-600 dark:text-violet-200">
              WebGL no está disponible en este navegador.
            </div>
          )}

          {/* Top-Left Spec + Live CEG Key Detection & Contextual Pitch Spelling */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-1.5 max-w-[75%]">
            <div className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#130e27]/95 border border-violet-200/80 dark:border-violet-400/25 shadow-xs">
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-300">
                Spiral Array 3D · [{partitionId}] · {showDual ? 'Dual' : 'Normal'}
                {activeLabel ? ` · ${formatShortMusicLabel(activeLabel, notation)}` : ''}
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {isClassic ? (
                  <>
                    <span>
                      Centro tonal (CEG):{' '}
                      {cegAnalysis.bestKey ? formatKeyText(cegAnalysis.bestKey.label, notation) : '—'}
                    </span>
                    {cegAnalysis.spelledNotes.length > 0 && (
                      <span className="text-[11px] font-mono-tab font-semibold text-violet-700 dark:text-violet-300">
                        · Ortografía CE:{' '}
                        {cegAnalysis.spelledNotes.map((n) => formatNoteName(n, notation)).join(' ')}
                      </span>
                    )}
                  </>
                ) : (
                  <span>
                    Cilindro [{partitionId}] · Eje {genData.spec.axisLabel}
                  </span>
                )}
                {hoveredInfo && (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    · {hoveredInfo}
                  </span>
                )}
              </div>
            </div>

            {isClassic && cegAnalysis.topKeys.length > 0 && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-[#130e27]/95 border border-violet-200/75 dark:border-violet-400/20 text-[10.5px] font-mono-tab text-slate-600 dark:text-violet-200">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-violet-300/70 mr-1">
                  {opts.ceWindowMode === 'sliding' ? 'w=4' : 'Acum.'}
                </span>
                {cegAnalysis.topKeys.map((cand, i) => (
                  <span
                    key={`${cand.k}-${cand.mode}`}
                    className={i === 0 ? 'font-extrabold text-emerald-700 dark:text-emerald-300' : 'opacity-80'}
                  >
                    {i > 0 ? '· ' : ''}
                    {formatKeyText(cand.label, notation)} ({cand.distance.toFixed(2)})
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Top-Right Compact Adaptive Legend */}
          <div className="pointer-events-none absolute top-3 right-3 z-10 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#130e27]/95 border border-violet-200/80 dark:border-violet-400/25 text-[10.5px] font-semibold text-slate-700 dark:text-violet-200">
            {showDual ? (
              <>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />C↑</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />C↓</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400 inline-block" />Red Dual</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />CE</span>
              </>
            ) : isClassic ? (
              <>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />P(k)</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />C_M</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />C_m</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />T_M / Región</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />CE / T_m</span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />P(k)</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />C↑</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />C↓</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />CE</span>
              </>
            )}
          </div>
        </div>

        {/* Attached Collapsible Studio Control Bar directly below the 3D Canvas */}
        <div className="border-t border-violet-200/80 dark:border-violet-400/20 bg-white/96 dark:bg-[#130e26]/96">
          <div className="px-3 py-2 border-b border-violet-100 dark:border-violet-400/15 flex flex-wrap items-center justify-between gap-2 bg-violet-50/70 dark:bg-[#1a1335]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDockOpen((o) => !o)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1e173d] border border-violet-200/90 dark:border-violet-400/30 text-[11px] font-bold text-slate-700 dark:text-violet-100 cursor-pointer"
              >
                {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                <span>{dockOpen ? 'Ocultar controles' : 'Mostrar controles'}</span>
              </button>
              {dockOpen && (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setDockTab('play')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dockTab === 'play'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    <span>Libros &amp; Reproducir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockTab('helices')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dockTab === 'helices'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>Hélices &amp; CEG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockTab('params')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dockTab === 'params'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Parámetros</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {onToggleDual && (
                <button
                  type="button"
                  onClick={onToggleDual}
                  aria-pressed={showDual}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer border ${
                    showDual
                      ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                      : 'bg-white dark:bg-[#1e173d] text-slate-700 dark:text-violet-100 border-violet-200/90 dark:border-violet-400/30 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                  }`}
                >
                  <GitBranch className="w-3 h-3" />
                  <span>{showDual ? 'Modo Dual' : 'Modo Normal'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => sceneApiRef.current?.resetCamera()}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Cámara</span>
              </button>
            </div>
          </div>

          {dockOpen && (
            <div className="p-3">
              {dockTab === 'play' && (
                <div className="space-y-3">
                  {onApplyLibraryScale && onClearLibraryScale && onSelectLibraryProgression && onPlayLibraryProgression && (
                    <LibraryHarmonicPicker
                      scopeId="spiral"
                      keyPc={keyPc}
                      darkMode={darkMode}
                      defaultTab="scales"
                      defaultScaleBook="part11_theory"
                      defaultProgressionBook="part12_linear"
                      activeScaleId={activeScaleId}
                      activeProgressionId={activeProgressionId}
                      isPlaying={isPlaying}
                      compact
                      onApplyScale={onApplyLibraryScale}
                      onClearScale={onClearLibraryScale}
                      onSelectProgression={(prog, resolved) => {
                        setProgressionInput(resolved.chordsText);
                        onSelectLibraryProgression(prog, resolved);
                      }}
                      onPlayProgression={(prog, resolved) => {
                        setProgressionInput(resolved.chordsText);
                        onPlayLibraryProgression(prog, resolved, {
                          arpeggio: false,
                          loop,
                          bpm,
                          addMinor7th,
                        });
                      }}
                      onStopPlayback={onStopPlayback}
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      aria-label="Acordes para reproducir en el Spiral Array"
                      value={progressionInput}
                      onChange={(e) => setProgressionInput(e.target.value)}
                      placeholder="Ej: F G C Am Dm G C"
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl text-xs font-mono-tab bg-white dark:bg-[#100a21] border border-violet-200 dark:border-violet-400/25 text-slate-900 dark:text-white"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        isPlaying
                          ? onStopPlayback()
                          : onPlayProgression(progressionInput, { arpeggio: false, loop, bpm, addMinor7th })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white cursor-pointer ${
                        isPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Detener' : 'Acordes'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onPlayProgression(progressionInput, { arpeggio: true, loop, bpm, addMinor7th })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Arpegio</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-violet-200">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5">
                        <span className="font-mono-tab font-bold">{bpm} BPM</span>
                        <input
                          type="range"
                          min={48}
                          max={180}
                          value={bpm}
                          onChange={(e) => setBpm(Number(e.target.value))}
                          className="w-24 accent-emerald-600"
                        />
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={loop}
                          onChange={(e) => setLoop(e.target.checked)}
                          className="accent-emerald-600"
                        />
                        <Repeat className="w-3.5 h-3.5" />
                        <span>Bucle</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addMinor7th}
                          onChange={(e) => setAddMinor7th(e.target.checked)}
                          className="accent-emerald-600"
                        />
                        <span>Añadir 7.ª menor</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={opts.showTrace}
                          onChange={(e) => setOpts((p) => ({ ...p, showTrace: e.target.checked }))}
                          className="accent-amber-600"
                        />
                        <span className="font-bold">Trace</span>
                      </label>
                    </div>

                    {historyChords.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearHistory}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold hover:text-rose-600 bg-slate-100 dark:bg-[#1f173e] cursor-pointer"
                      >
                        <Eraser className="w-3 h-3" />
                        <span>Limpiar Trace</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {dockTab === 'helices' && (
                <div className="space-y-2.5 text-xs text-slate-700 dark:text-violet-200">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {(
                      [
                        ['showPitchHelix', 'P(k) Alturas'],
                        ['showMajChordHelix', isClassic ? 'C_M(k) Tríadas Mayores' : 'C↑ Tríadas Superiores'],
                        ['showMinChordHelix', isClassic ? 'C_m(k) Tríadas Menores' : 'C↓ Tríadas Inferiores'],
                        ...(isClassic
                          ? ([
                              ['showMajKeyHelix', 'T_M(k) Tonalidades Mayores'],
                              ['showMinKeyHelix', 'T_m(k) Tonalidades Menores'],
                              ['showKeyRegion', 'Región Tonal (I–V–IV)'],
                            ] as const)
                          : ([] as const)),
                        ['showActiveTriad', 'Triángulo activo'],
                        ['showCenterOfEffect', 'Centro de Efecto (CE)'],
                        ['showLabels', 'Etiquetas'],
                        ['showTrace', 'Trace'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={opts[key]}
                          onChange={(e) => setOpts((p) => ({ ...p, [key]: e.target.checked }))}
                          className="accent-emerald-600"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>

                  {isClassic && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-violet-100 dark:border-violet-400/15">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-violet-300">
                        Ventana de contexto CE:
                      </span>
                      {(
                        [
                          { id: 'sliding' as const, label: 'Deslizante (w=4)' },
                          { id: 'cumulative' as const, label: 'Acumulativa' },
                        ] as const
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setOpts((p) => ({ ...p, ceWindowMode: mode.id }))}
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                            opts.ceWindowMode === mode.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 dark:bg-[#1e173d] text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {dockTab === 'params' && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs text-slate-700 dark:text-violet-200">
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Radio r ({opts.r.toFixed(2)})</span>
                    <input
                      type="range"
                      min={1.1}
                      max={2.1}
                      step={0.05}
                      value={opts.r}
                      onChange={(e) => setOpts((p) => ({ ...p, r: Number(e.target.value) }))}
                      className="accent-emerald-600"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Paso vertical h ({opts.h.toFixed(2)})</span>
                    <input
                      type="range"
                      min={0.32}
                      max={0.68}
                      step={0.02}
                      value={opts.h}
                      onChange={(e) => setOpts((p) => ({ ...p, h: Number(e.target.value) }))}
                      className="accent-emerald-600"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Peso raíz w₁ ({opts.w1.toFixed(2)})</span>
                    <input
                      type="range"
                      min={0.42}
                      max={0.72}
                      step={0.02}
                      value={opts.w1}
                      onChange={(e) => setOpts((p) => ({ ...p, w1: Number(e.target.value) }))}
                      className="accent-emerald-600"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-semibold">Extensión (± pasos)</span>
                    <select
                      value={opts.kRange}
                      onChange={(e) => setOpts((p) => ({ ...p, kRange: Number(e.target.value) as 6 | 9 }))}
                      className="px-2 py-1 rounded-lg bg-violet-50 dark:bg-[#1e173d] border border-violet-200 dark:border-violet-400/25 font-mono-tab"
                    >
                      <option value={6}>±6 (13 nodos)</option>
                      <option value={9}>±9 (19 nodos)</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={opts.autoRotate}
                      onChange={(e) => setOpts((p) => ({ ...p, autoRotate: e.target.checked }))}
                      className="accent-emerald-600"
                    />
                    <span className="font-semibold">Auto-rotar</span>
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Staff + 2D Instrument immediately beneath the 3D Spiral Array */}
      {belowStageSlot}

      {/* Clear Educational Guide for Spiral Array Model */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-violet-400/15 bg-slate-50/80 dark:bg-[#130e26] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-600 dark:text-violet-200/80">
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Del Tonnetz Plano al Cilindro Helicoidal
          </div>
          <p>
            Al enrollar la red armónica 2D sobre un cilindro sin cerrar sus extremos en toroide, el <strong>Spiral Array</strong> preserva la ortografía enarmónica (<span className="font-mono-tab">F♯</span> ≠ <span className="font-mono-tab">G♭</span>). Al cambiar la partición en el Tonnetz inferior (<span className="font-mono-tab">[1,5,6]</span>, <span className="font-mono-tab">[4,4,4]</span>, etc.) o activar el modo <strong>Dual</strong>, toda la hélice 3D se reconfigura al instante.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Región Tonal Anidada (I–V–IV → T_M / T_m)
          </div>
          <p>
            Cada tríada es un triángulo sobre el cilindro cuyo centro ponderado cae en las hélices interiores <strong>C_M</strong> y <strong>C_m</strong>. Los tres acordes principales de una tonalidad (<span className="font-mono-tab">I, V, IV</span> o <span className="font-mono-tab">i, V, iv</span>) forman un <strong>triángulo interno sombreado</strong> que envuelve el centro de tonalidad <strong>T_M</strong> o <strong>T_m</strong>.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Centro de Efecto (CE) y Ortografía Contextual
          </div>
          <p>
            La esfera roja <strong>CE</strong> resume el centro de gravedad de la ventana activa (deslizante <span className="font-mono-tab">w=4</span> o acumulativa). Su distancia euclidiana 3D identifica tanto la tonalidad más probable como la <strong>ortografía enarmónica exacta</strong> de cada nota según el contexto armónico.
          </p>
        </div>
      </div>
    </div>
  );
};
