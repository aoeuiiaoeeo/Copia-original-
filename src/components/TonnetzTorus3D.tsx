import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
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
  TonnetzPartition,
  TonnetzTorusData,
  TorusTriangle3D,
  buildTonnetzTorusData,
  classifyTriadTension,
  mod12,
  parseChordToken,
  partitionToId,
  sampleTorusSurfaceTracePath,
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
  createLabelCanvasTexture,
  createOnDemandScheduler,
  createStudioRenderer,
  formatMarbleDualLabel,
} from '../utils/threeSetup';
import { useAppSettings } from '../context/AppSettingsContext';
import { formatChordSymbol, formatNoteName, formatShortMusicLabel } from '../utils/musicNotation';

interface TonnetzTorus3DProps {
  darkMode: boolean;
  keyPc: number;
  partition?: TonnetzPartition;
  showDual?: boolean;
  onToggleDual?: () => void;
  activePcs: number[];
  activeRootPc: number;
  activeQuality: 'maj' | 'min' | 'dim' | 'aug';
  activeLabel: string;
  activeScaleId?: string | null;
  activeProgressionId?: string | null;
  traceHistoryChords: ParsedChord[];
  onSelectTriangle: (chord: ParsedChord) => void;
  onSelectCluster?: (pcs: number[], rootPc: number, label: string) => void;
  onSelectNotePc: (pc: number) => void;
  onPlayProgression: (text: string, opts: { arpeggio: boolean; loop: boolean; bpm: number; addMinor7th: boolean }) => void;
  onStopPlayback: () => void;
  isPlaying: boolean;
  onClearTrace: () => void;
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

interface TorusParams {
  majorSegs: 12 | 24;
  minorSegs: 6 | 12 | 24;
  tubeRadius: number;
  sphereRadius: number;
  cylinderRadius: number;
  colorMode: 'quality' | 'tension';
  autoRotate: boolean;
  showSpheres: boolean;
  showTriangles: boolean;
  showFifths: boolean;
  showMajor3: boolean;
  showMinor3: boolean;
  showTorusCore: boolean;
  showNoteLabels: boolean;
  showChordLabels: boolean;
  showTrace: boolean;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _camLocal = new THREE.Vector3();
const _nodePos = new THREE.Vector3();

const DEFAULT_TORUS_PARTITION: TonnetzPartition = [3, 4, 5];

export const TonnetzTorus3D: React.FC<TonnetzTorus3DProps> = ({
  darkMode,
  keyPc,
  partition = DEFAULT_TORUS_PARTITION,
  showDual = false,
  onToggleDual,
  activePcs,
  activeRootPc,
  activeQuality,
  activeLabel,
  activeScaleId = null,
  activeProgressionId = null,
  traceHistoryChords,
  onSelectTriangle,
  onSelectCluster,
  onSelectNotePc,
  onPlayProgression,
  onStopPlayback,
  isPlaying,
  onClearTrace,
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
  const [dockOpen, setDockOpen] = useState(true);
  const [dockTab, setDockTab] = useState<'play' | 'params' | 'elements'>('play');
  const [progressionInput, setProgressionInput] = useState('C Cm Ab Abm E Em C');
  const [bpm, setBpm] = useState(96);
  const [loop, setLoop] = useState(false);
  const [addMinor7th, setAddMinor7th] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string>('');
  const [webglError, setWebglError] = useState(false);

  const [params, setParams] = useState<TorusParams>({
    majorSegs: 12,
    minorSegs: 12,
    tubeRadius: 1.18,
    sphereRadius: 0.175,
    cylinderRadius: 0.022,
    colorMode: 'quality',
    autoRotate: false,
    showSpheres: true,
    showTriangles: true,
    showFifths: true,
    showMajor3: true,
    showMinor3: true,
    showTorusCore: true,
    showNoteLabels: true,
    showChordLabels: false,
    showTrace: false,
  });

  // Mutable refs for stable WebGL lifecycle (never tear down renderer on React state updates)
  const callbacksRef = useRef({ onSelectTriangle, onSelectCluster, onSelectNotePc });
  callbacksRef.current = { onSelectTriangle, onSelectCluster, onSelectNotePc };

  const sceneApiRef = useRef<{
    rebuildGeometry: (p: TorusParams, isDark: boolean) => void;
    updateHighlights: (
      pcs: number[],
      rootPc: number,
      quality: 'maj' | 'min' | 'dim' | 'aug',
      p: TorusParams,
      isDark: boolean,
      history: ParsedChord[]
    ) => void;
    updateTheme: (isDark: boolean) => void;
    resetCamera: () => void;
  } | null>(null);

  const paramsRef = useRef(params);
  paramsRef.current = params;
  const darkRef = useRef(darkMode);
  darkRef.current = darkMode;
  const partitionRef = useRef<TonnetzPartition>(partition);
  partitionRef.current = partition;
  const showDualRef = useRef<boolean>(showDual);
  showDualRef.current = showDual;
  const notationRef = useRef(notation);
  notationRef.current = notation;
  const activeStateRef = useRef({ activePcs, activeRootPc, activeQuality, traceHistoryChords });
  activeStateRef.current = { activePcs, activeRootPc, activeQuality, traceHistoryChords };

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
    const height = Math.max(320, container.clientHeight || 540);
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 5.7, 8.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.1, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.75;

    // Warm/Cool 3-point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x2e244d, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.75);
    keyLight.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);

    // Subtle grounding contact shadow disc beneath torus
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 8.5),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.35;
    scene.add(shadowPlane);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    const traceGroup = new THREE.Group();
    rootGroup.add(traceGroup);

    // Shared caches for textures & interactables
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const noteTexCache = new Map<string, THREE.CanvasTexture>();
    const chordTexCache = new Map<string, THREE.CanvasTexture>();

    const getNoteTex = (name: string): THREE.CanvasTexture => {
      const existing = noteTexCache.get(name);
      if (existing) return existing;
      const tex = createEmbeddedNoteTexture(name, {
        textColor: '#ffffff',
        haloColor: 'rgba(15, 23, 42, 0.78)',
        maxAnisotropy: maxAniso,
      });
      noteTexCache.set(name, tex);
      return tex;
    };

    const getChordTex = (label: string, active: boolean): THREE.CanvasTexture => {
      const key = `${label}:${active ? 1 : 0}`;
      const existing = chordTexCache.get(key);
      if (existing) return existing;
      const tex = createLabelCanvasTexture(label, {
        bg: active ? '#6d28d9' : 'rgba(15,23,42,0.78)',
        border: active ? '#ddd6fe' : 'rgba(148,163,184,0.35)',
        textColor: '#ffffff',
        maxAnisotropy: maxAniso,
        shape: 'pill',
        fontSize: 42,
      });
      chordTexCache.set(key, tex);
      return tex;
    };

    // Mutable references to current torus sub-objects
    let torusData: TonnetzTorusData | null = null;
    let sphereInst: THREE.InstancedMesh | null = null;
    let glassInst: THREE.InstancedMesh | null = null;
    let dualSphereInst: THREE.InstancedMesh | null = null;
    let dualGlassInst: THREE.InstancedMesh | null = null;
    let dualEdgeInst: THREE.InstancedMesh | null = null;
    let fifthInst: THREE.InstancedMesh | null = null;
    let maj3Inst: THREE.InstancedMesh | null = null;
    let min3Inst: THREE.InstancedMesh | null = null;
    let coreMesh: THREE.Mesh | null = null;
    let triMeshes: Array<{ mesh: THREE.Mesh; data: TorusTriangle3D; mat: THREE.MeshStandardMaterial }> = [];
    let noteSprites: Array<{
      sprite: THREE.Sprite;
      pc: number;
      name: string;
      basePos: THREE.Vector3;
      effectiveR: number;
    }> = [];
    let dualLabelSprites: Array<{
      sprite: THREE.Sprite;
      tri: TorusTriangle3D;
      basePos: THREE.Vector3;
      effectiveR: number;
    }> = [];
    let chordSprites: Array<{ sprite: THREE.Sprite; tri: TorusTriangle3D }> = [];
    let interactables: THREE.Object3D[] = [];
    let disposableGeos: THREE.BufferGeometry[] = [];
    let disposableMats: THREE.Material[] = [];

    const clearTorusObjects = () => {
      for (let i = rootGroup.children.length - 1; i >= 0; i--) {
        const ch = rootGroup.children[i];
        if (ch !== traceGroup) {
          rootGroup.remove(ch);
        }
      }
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableGeos = [];
      disposableMats = [];
      sphereInst = null;
      glassInst = null;
      dualSphereInst = null;
      dualGlassInst = null;
      dualEdgeInst = null;
      fifthInst = null;
      maj3Inst = null;
      min3Inst = null;
      coreMesh = null;
      triMeshes = [];
      noteSprites = [];
      dualLabelSprites = [];
      chordSprites = [];
      interactables = [];
    };

    const clearTraceObjects = () => {
      while (traceGroup.children.length > 0) {
        const ch = traceGroup.children[0] as THREE.Mesh;
        traceGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) {
          if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
          else ch.material.dispose();
        }
      }
    };

    const applyTheme = (isDark: boolean) => {
      const bgHex = isDark ? 0x0c0a1a : 0xeef1f9;
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, 0.022);
      hemiLight.color.setHex(isDark ? 0xcbd5ff : 0xf8fafc);
      hemiLight.groundColor.setHex(isDark ? 0x1e163a : 0xcbd5e1);
      (shadowPlane.material as THREE.MeshBasicMaterial).opacity = isDark ? 0.5 : 0.28;
    };

    let scheduler: ReturnType<typeof createOnDemandScheduler>;

    const updateHighlights = (
      pcs: number[],
      rootPc: number,
      quality: 'maj' | 'min' | 'dim' | 'aug',
      p: TorusParams,
      isDark: boolean,
      history: ParsedChord[]
    ) => {
      if (!torusData) return;
      const pcSet = new Set(pcs.map(mod12));
      const activeSpec =
        quality === 'maj' || quality === 'min' ? { rootPc: mod12(rootPc), quality } : null;

      const isDual = showDualRef.current;
      const isClassic =
        torusData.partition[0] === 3 &&
        torusData.partition[1] === 4 &&
        torusData.partition[2] === 5;
      const isScaleMode = pcSet.size >= 4;
      const isTriMatch = (tri: TorusTriangle3D): boolean => {
        if (isScaleMode) {
          return tri.pcs.every((p) => pcSet.has(mod12(p)));
        }
        if (pcs.length >= 3 && triangleMatchesPitchClasses(tri.pcs, pcs)) return true;
        if (
          activeSpec !== null &&
          (tri.quality === 'maj' || tri.quality === 'min') &&
          tri.rootPc === activeSpec.rootPc &&
          tri.quality === activeSpec.quality
        ) {
          return true;
        }
        return false;
      };

      // Update Primal Sphere colors, scales & sync glossy outer glass marble shells
      if (sphereInst) {
        const baseScale = isDual ? 0.56 : 1.0;
        torusData.nodes.forEach((n, idx) => {
          const isAct = pcSet.has(n.pc);
          const isRoot = isAct && n.pc === mod12(rootPc);
          if (isRoot) _color.setHex(0xbe123c);
          else if (isAct) _color.setHex(0x059669);
          else _color.setHex(isDark ? (isDual ? 0x1e1b33 : 0x1e253b) : isDual ? 0x94a3b8 : 0x263347);
          sphereInst!.setColorAt(idx, _color);

          const s = baseScale * (isRoot ? 1.24 : isAct ? 1.14 : 1.0);
          _vecA.set(n.position[0], n.position[1], n.position[2]);
          _quat.identity();
          _scale.set(s, s, s);
          _mat4.compose(_vecA, _quat, _scale);
          sphereInst!.setMatrixAt(idx, _mat4);
          if (glassInst) glassInst.setMatrixAt(idx, _mat4);
        });
        sphereInst.instanceMatrix.needsUpdate = true;
        if (sphereInst.instanceColor) sphereInst.instanceColor.needsUpdate = true;
        if (glassInst) glassInst.instanceMatrix.needsUpdate = true;
      }

      // Update Dual Chord Marbles & embedded chord labels when Dual mode is active
      if (dualSphereInst) {
        const dualR = Math.max(0.115, p.sphereRadius * 0.78);
        torusData.triangles.forEach((tri, idx) => {
          const match = isTriMatch(tri);
          if (match) _color.setHex(0xf59e0b);
          else if (tri.orientation === 'up') _color.setHex(isDark ? 0x5b21b6 : 0x4c1d95);
          else _color.setHex(isDark ? 0x0369a1 : 0x1e3a5f);
          dualSphereInst!.setColorAt(idx, _color);

          const s = match ? 1.28 : 1.0;
          const lift = 0.09;
          _vecA.set(
            tri.center[0] + tri.normal[0] * lift,
            tri.center[1] + tri.normal[1] * lift,
            tri.center[2] + tri.normal[2] * lift
          );
          _quat.identity();
          _scale.set(s, s, s);
          _mat4.compose(_vecA, _quat, _scale);
          dualSphereInst!.setMatrixAt(idx, _mat4);
          if (dualGlassInst) dualGlassInst.setMatrixAt(idx, _mat4);

          if (dualLabelSprites[idx]) {
            dualLabelSprites[idx].effectiveR = dualR * s;
            const sc = dualLabelSprites[idx].effectiveR * 1.42;
            dualLabelSprites[idx].sprite.scale.set(sc, sc, 1);
          }
        });
        dualSphereInst.instanceMatrix.needsUpdate = true;
        if (dualSphereInst.instanceColor) dualSphereInst.instanceColor.needsUpdate = true;
        if (dualGlassInst) dualGlassInst.instanceMatrix.needsUpdate = true;
      }

      // Update Embedded Note Sprites (framed cleanly inside each marble's silhouette)
      noteSprites.forEach((ns) => {
        const isAct = pcSet.has(ns.pc);
        const isRoot = isAct && ns.pc === mod12(rootPc);
        const s = isRoot ? 1.24 : isAct ? 1.14 : 1.0;
        ns.effectiveR = p.sphereRadius * s;
        const sc = ns.effectiveR * 1.36;
        ns.sprite.scale.set(sc, sc, 1);
        const mat = ns.sprite.material as THREE.SpriteMaterial;
        mat.opacity = isAct ? 1.0 : 0.96;
      });

      // Update Triangles
      triMeshes.forEach(({ data, mat }) => {
        const isMatch = isTriMatch(data);

        if (p.colorMode === 'tension' && isClassic && activeSpec && (data.quality === 'maj' || data.quality === 'min')) {
          const tension = classifyTriadTension(activeSpec, {
            rootPc: data.rootPc,
            quality: data.quality,
          });
          if (tension === 'active') {
            mat.color.setHex(0xf59e0b);
            mat.emissive.setHex(0x92400e);
            mat.emissiveIntensity = 0.55;
            mat.opacity = isDual ? 0.45 : 0.92;
          } else if (tension === 'relaxed') {
            mat.color.setHex(0x10b981);
            mat.emissive.setHex(0x064e3b);
            mat.emissiveIntensity = 0.16;
            mat.opacity = isDual ? 0.22 : 0.62;
          } else if (tension === 'tense') {
            mat.color.setHex(0xe11d48);
            mat.emissive.setHex(0x4c0519);
            mat.emissiveIntensity = 0.14;
            mat.opacity = isDual ? 0.18 : 0.52;
          } else {
            mat.color.setHex(isDark ? 0x334155 : 0x94a3b8);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
            mat.opacity = isDual ? 0.14 : 0.34;
          }
        } else {
          if (isMatch) {
            if (isScaleMode) {
              mat.color.setHex(data.orientation === 'up' ? 0x10b981 : 0x0ea5e9);
              mat.emissive.setHex(data.orientation === 'up' ? 0x065f46 : 0x0c4a6e);
              mat.emissiveIntensity = 0.36;
              mat.opacity = isDual ? 0.36 : 0.78;
            } else {
              mat.color.setHex(data.orientation === 'up' ? 0xf59e0b : 0x8b5cf6);
              mat.emissive.setHex(data.orientation === 'up' ? 0x78350f : 0x4c1d95);
              mat.emissiveIntensity = 0.52;
              mat.opacity = isDual ? 0.44 : 0.92;
            }
          } else if (data.orientation === 'up') {
            mat.color.setHex(isDark ? 0x3b2f6b : 0xd8cef2);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
            mat.opacity = isDual ? 0.14 : isDark ? 0.44 : 0.52;
          } else {
            mat.color.setHex(isDark ? 0x1e2d4a : 0xc7dcf2);
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
            mat.opacity = isDual ? 0.12 : isDark ? 0.38 : 0.46;
          }
        }
      });

      // Update Chord Sprites
      chordSprites.forEach((cs) => {
        const isMatch = isTriMatch(cs.tri);
        const mat = cs.sprite.material as THREE.SpriteMaterial;
        mat.map = getChordTex(formatChordSymbol(cs.tri.label, notationRef.current), isMatch);
        mat.needsUpdate = true;
        const sc = isMatch ? 0.44 : 0.28;
        cs.sprite.scale.set(sc * 1.35, sc, 1);
      });

      // Rebuild 3D Trace Ribbon strictly hugging the OUTER torus surface
      clearTraceObjects();
      if (p.showTrace && history.length > 0 && torusData) {
        const trace = sampleTorusSurfaceTracePath(torusData, history.slice(-16), {
          surfaceOffset: Math.max(0.14, p.sphereRadius * 0.72),
          samplesPerSegment: 18,
        });
        const curvePts = trace.curvePoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
        const anchorPts = trace.anchorPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));

        if (curvePts.length >= 2) {
          const curve = new THREE.CatmullRomCurve3(curvePts, false, 'centripetal', 0.25);
          const tubeGeo = new THREE.TubeGeometry(curve, Math.max(48, curvePts.length * 2), 0.044, 10, false);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.45,
            roughness: 0.22,
            metalness: 0.65,
          });
          traceGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        }

        const pearlGeo = new THREE.SphereGeometry(0.082, 14, 14);
        anchorPts.forEach((pt, idx) => {
          const isLast = idx === anchorPts.length - 1;
          const pearlMat = new THREE.MeshStandardMaterial({
            color: isLast ? 0xe11d48 : 0xfbbf24,
            emissive: isLast ? 0x9f1239 : 0x92400e,
            emissiveIntensity: 0.55,
            roughness: 0.2,
            metalness: 0.5,
          });
          const m = new THREE.Mesh(pearlGeo, pearlMat);
          m.position.copy(pt);
          traceGroup.add(m);
        });
      }

      scheduler?.requestRender();
    };

    const rebuildGeometry = (p: TorusParams, isDark: boolean) => {
      clearTorusObjects();
      const activePartition = partitionRef.current;
      const isDual = showDualRef.current;
      torusData = buildTonnetzTorusData({
        partition: activePartition,
        majorSegs: p.majorSegs,
        minorSegs: p.minorSegs,
        majorRadius: 2.65,
        tubeRadius: p.tubeRadius,
      });

      // 1. Inner Frosted Torus Core
      if (p.showTorusCore) {
        const coreGeo = new THREE.TorusGeometry(2.65, Math.max(0.2, p.tubeRadius - 0.08), 24, 56);
        const coreMat = new THREE.MeshPhysicalMaterial({
          color: isDark ? 0x15112a : 0xe4e9f5,
          roughness: 0.46,
          metalness: 0.12,
          clearcoat: 0.35,
          transparent: true,
          opacity: isDark ? 0.64 : 0.56,
          depthWrite: false,
        });
        coreMesh = new THREE.Mesh(coreGeo, coreMat);
        coreMesh.rotation.x = Math.PI / 2;
        coreMesh.renderOrder = 0;
        rootGroup.add(coreMesh);
        disposableGeos.push(coreGeo);
        disposableMats.push(coreMat);
      }

      // 2. Opaque PBR Marble Core + Glossy Translucent Glass Outer Shell (Primal Pitch Nodes)
      if (p.showSpheres) {
        const sphGeo = new THREE.SphereGeometry(p.sphereRadius, 20, 16);
        const sphMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.24,
          metalness: 0.28,
          transparent: isDual,
          opacity: isDual ? 0.36 : 1.0,
          depthWrite: !isDual,
        });
        sphereInst = new THREE.InstancedMesh(sphGeo, sphMat, torusData.nodes.length);
        sphereInst.frustumCulled = false;
        sphereInst.renderOrder = 1;
        sphereInst.userData = { kind: 'sphereInst' };

        const glassGeo = new THREE.SphereGeometry(p.sphereRadius * 1.06, 18, 14);
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: isDual ? 0.04 : 0.12,
          roughness: 0.04,
          metalness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          depthWrite: false,
        });
        glassInst = new THREE.InstancedMesh(glassGeo, glassMat, torusData.nodes.length);
        glassInst.frustumCulled = false;
        glassInst.renderOrder = 3;

        torusData.nodes.forEach((n, i) => {
          _vecA.set(n.position[0], n.position[1], n.position[2]);
          _quat.identity();
          _scale.set(1, 1, 1);
          _mat4.compose(_vecA, _quat, _scale);
          sphereInst!.setMatrixAt(i, _mat4);
          sphereInst!.setColorAt(i, _color.setHex(0x334155));
          glassInst!.setMatrixAt(i, _mat4);
        });
        sphereInst.instanceMatrix.needsUpdate = true;
        if (sphereInst.instanceColor) sphereInst.instanceColor.needsUpdate = true;
        sphereInst.computeBoundingSphere();
        glassInst.instanceMatrix.needsUpdate = true;
        glassInst.computeBoundingSphere();

        rootGroup.add(sphereInst);
        rootGroup.add(glassInst);
        if (!isDual) {
          interactables.push(sphereInst);
        }
        disposableGeos.push(sphGeo, glassGeo);
        disposableMats.push(sphMat, glassMat);
      }

      // 3. Interval Axis Cylinders (InstancedMesh per axis: Gold dx, Crimson dy, Cobalt diag)
      const buildEdgeAxis = (
        type: 'fifth' | 'major3' | 'minor3',
        colorHex: number,
        visible: boolean
      ): THREE.InstancedMesh | null => {
        if (!visible || !torusData) return null;
        const subset = torusData.edges.filter((e) => e.type === type);
        if (!subset.length) return null;
        const rCyl = isDual ? p.cylinderRadius * 0.45 : p.cylinderRadius;
        const cylGeo = new THREE.CylinderGeometry(rCyl, rCyl, 1, 8, 1);
        const cylMat = new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.28,
          metalness: 0.72,
          transparent: isDual,
          opacity: isDual ? 0.26 : 1.0,
        });
        const inst = new THREE.InstancedMesh(cylGeo, cylMat, subset.length);
        inst.frustumCulled = false;
        subset.forEach((edge, i) => {
          const na = torusData!.nodes[edge.a];
          const nb = torusData!.nodes[edge.b];
          _vecA.set(na.position[0], na.position[1], na.position[2]);
          _vecB.set(nb.position[0], nb.position[1], nb.position[2]);
          _mid.addVectors(_vecA, _vecB).multiplyScalar(0.5);
          _dir.subVectors(_vecB, _vecA);
          const len = _dir.length();
          _dir.normalize();
          _quat.setFromUnitVectors(_up, _dir);
          _scale.set(1, len, 1);
          _mat4.compose(_mid, _quat, _scale);
          inst.setMatrixAt(i, _mat4);
        });
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        rootGroup.add(inst);
        disposableGeos.push(cylGeo);
        disposableMats.push(cylMat);
        return inst;
      };

      fifthInst = buildEdgeAxis('fifth', 0xd99b26, p.showFifths);
      maj3Inst = buildEdgeAxis('major3', 0xd63b5c, p.showMajor3);
      min3Inst = buildEdgeAxis('minor3', 0x2b7cd3, p.showMinor3);
      void fifthInst;
      void maj3Inst;
      void min3Inst;

      // 4. Clickable Chord Triangles
      if (p.showTriangles) {
        torusData.triangles.forEach((tri) => {
          const n0 = torusData!.nodes[tri.indices[0]];
          const n1 = torusData!.nodes[tri.indices[1]];
          const n2 = torusData!.nodes[tri.indices[2]];
          const geo = new THREE.BufferGeometry();
          const verts = new Float32Array([
            n0.position[0], n0.position[1], n0.position[2],
            n1.position[0], n1.position[1], n1.position[2],
            n2.position[0], n2.position[1], n2.position[2],
          ]);
          geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
          geo.computeVertexNormals();
          const mat = new THREE.MeshStandardMaterial({
            color: tri.orientation === 'up' ? 0xd8cef2 : 0xc7dcf2,
            roughness: 0.42,
            metalness: 0.14,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: isDual ? 0.14 : 0.46,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.userData = { kind: 'triangle', tri };
          rootGroup.add(mesh);
          triMeshes.push({ mesh, data: tri, mat });
          if (!isDual) {
            interactables.push(mesh);
          }
          disposableGeos.push(geo);
          disposableMats.push(mat);
        });
      }

      // 4B. 3D Dual Hexagonal Chord-Marble Network (when Dual mode is active)
      if (isDual && torusData.triangles.length > 0) {
        const lift = 0.09;
        const dualR = Math.max(0.115, p.sphereRadius * 0.78);
        const dSphGeo = new THREE.SphereGeometry(dualR, 18, 14);
        const dSphMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.22,
          metalness: 0.3,
          depthWrite: true,
        });
        dualSphereInst = new THREE.InstancedMesh(dSphGeo, dSphMat, torusData.triangles.length);
        dualSphereInst.frustumCulled = false;
        dualSphereInst.renderOrder = 1;
        dualSphereInst.userData = { kind: 'dualSphereInst' };

        const dGlassGeo = new THREE.SphereGeometry(dualR * 1.07, 16, 12);
        const dGlassMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.12,
          roughness: 0.04,
          metalness: 0.05,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          depthWrite: false,
        });
        dualGlassInst = new THREE.InstancedMesh(dGlassGeo, dGlassMat, torusData.triangles.length);
        dualGlassInst.frustumCulled = false;
        dualGlassInst.renderOrder = 3;

        torusData.triangles.forEach((tri, idx) => {
          const cx = tri.center[0] + tri.normal[0] * lift;
          const cy = tri.center[1] + tri.normal[1] * lift;
          const cz = tri.center[2] + tri.normal[2] * lift;
          _vecA.set(cx, cy, cz);
          _quat.identity();
          _scale.set(1, 1, 1);
          _mat4.compose(_vecA, _quat, _scale);
          dualSphereInst!.setMatrixAt(idx, _mat4);
          dualSphereInst!.setColorAt(idx, _color.setHex(tri.orientation === 'up' ? 0x5b21b6 : 0x0369a1));
          dualGlassInst!.setMatrixAt(idx, _mat4);

          if (p.showNoteLabels) {
            const lbl = formatMarbleDualLabel(formatChordSymbol(tri.label, notationRef.current));
            const spMat = new THREE.SpriteMaterial({
              map: getNoteTex(lbl),
              transparent: true,
              depthTest: true,
              depthWrite: false,
            });
            const sp = new THREE.Sprite(spMat);
            const basePos = new THREE.Vector3(cx, cy, cz);
            sp.position.copy(basePos);
            const sc = dualR * 1.42;
            sp.scale.set(sc, sc, 1);
            sp.renderOrder = 2;
            rootGroup.add(sp);
            dualLabelSprites.push({ sprite: sp, tri, basePos, effectiveR: dualR });
            disposableMats.push(spMat);
          }
        });
        dualSphereInst.instanceMatrix.needsUpdate = true;
        if (dualSphereInst.instanceColor) dualSphereInst.instanceColor.needsUpdate = true;
        dualSphereInst.computeBoundingSphere();
        dualGlassInst.instanceMatrix.needsUpdate = true;
        dualGlassInst.computeBoundingSphere();
        rootGroup.add(dualSphereInst);
        rootGroup.add(dualGlassInst);
        interactables.push(dualSphereInst);
        disposableGeos.push(dSphGeo, dGlassGeo);
        disposableMats.push(dSphMat, dGlassMat);

        // Hexagonal Dual Edge Cylinders connecting adjacent chord centroids
        const dCylGeo = new THREE.CylinderGeometry(p.cylinderRadius * 1.15, p.cylinderRadius * 1.15, 1, 8, 1);
        const dCylMat = new THREE.MeshStandardMaterial({
          color: isDark ? 0xa78bfa : 0x6d28d9,
          roughness: 0.24,
          metalness: 0.72,
        });
        dualEdgeInst = new THREE.InstancedMesh(dCylGeo, dCylMat, torusData.dualEdges.length);
        dualEdgeInst.frustumCulled = false;
        torusData.dualEdges.forEach((de, idx) => {
          const ta = torusData!.triangles[de.aTriIdx];
          const tb = torusData!.triangles[de.bTriIdx];
          _vecA.set(
            ta.center[0] + ta.normal[0] * lift,
            ta.center[1] + ta.normal[1] * lift,
            ta.center[2] + ta.normal[2] * lift
          );
          _vecB.set(
            tb.center[0] + tb.normal[0] * lift,
            tb.center[1] + tb.normal[1] * lift,
            tb.center[2] + tb.normal[2] * lift
          );
          _mid.addVectors(_vecA, _vecB).multiplyScalar(0.5);
          _dir.subVectors(_vecB, _vecA);
          const len = _dir.length();
          if (len > 1e-4) _dir.multiplyScalar(1 / len);
          _quat.setFromUnitVectors(_up, _dir);
          _scale.set(1, len, 1);
          _mat4.compose(_mid, _quat, _scale);
          dualEdgeInst!.setMatrixAt(idx, _mat4);
        });
        dualEdgeInst.instanceMatrix.needsUpdate = true;
        dualEdgeInst.computeBoundingSphere();
        rootGroup.add(dualEdgeInst);
        disposableGeos.push(dCylGeo);
        disposableMats.push(dCylMat);
      }

      // 5. Embedded Note Letters (Normal mode only — Dual mode shows embedded chord labels on Dual marbles)
      if (p.showNoteLabels && !isDual) {
        torusData.nodes.forEach((n) => {
          const dispName = formatNoteName(n.name, notationRef.current);
          const mat = new THREE.SpriteMaterial({
            map: getNoteTex(dispName),
            transparent: true,
            depthTest: true,
            depthWrite: false,
          });
          const sp = new THREE.Sprite(mat);
          sp.position.set(n.position[0], n.position[1], n.position[2]);
          sp.scale.set(p.sphereRadius * 1.36, p.sphereRadius * 1.36, 1);
          sp.renderOrder = 2;
          rootGroup.add(sp);
          noteSprites.push({
            sprite: sp,
            pc: n.pc,
            name: dispName,
            basePos: new THREE.Vector3(n.position[0], n.position[1], n.position[2]),
            effectiveR: p.sphereRadius,
          });
          disposableMats.push(mat);
        });
      }

      // 6. Optional Chord Labels at triangle centers (Normal mode only)
      if (p.showChordLabels && !isDual) {
        torusData.triangles.forEach((tri) => {
          const mat = new THREE.SpriteMaterial({
            map: getChordTex(formatChordSymbol(tri.label, notationRef.current), false),
            transparent: true,
            depthTest: true,
          });
          const sp = new THREE.Sprite(mat);
          sp.position.set(
            tri.center[0] + tri.normal[0] * 0.14,
            tri.center[1] + tri.normal[1] * 0.14,
            tri.center[2] + tri.normal[2] * 0.14
          );
          sp.scale.set(0.38, 0.28, 1);
          rootGroup.add(sp);
          chordSprites.push({ sprite: sp, tri });
          disposableMats.push(mat);
        });
      }

      const st = activeStateRef.current;
      updateHighlights(st.activePcs, st.activeRootPc, st.activeQuality, p, isDark, st.traceHistoryChords);
    };

    applyTheme(darkRef.current);

    const updateEmbeddedNoteSprites = () => {
      if (!noteSprites.length && !dualLabelSprites.length) return;
      _camLocal.copy(camera.position);
      rootGroup.worldToLocal(_camLocal);
      for (let i = 0; i < noteSprites.length; i++) {
        const ns = noteSprites[i];
        _nodePos.copy(ns.basePos);
        _dir.subVectors(_camLocal, _nodePos);
        const len = _dir.length();
        if (len > 1e-4) {
          _dir.multiplyScalar(1 / len);
          ns.sprite.position.copy(_nodePos).addScaledVector(_dir, ns.effectiveR + 0.012);
        }
      }
      for (let i = 0; i < dualLabelSprites.length; i++) {
        const ds = dualLabelSprites[i];
        _nodePos.copy(ds.basePos);
        _dir.subVectors(_camLocal, _nodePos);
        const len = _dir.length();
        if (len > 1e-4) {
          _dir.multiplyScalar(1 / len);
          ds.sprite.position.copy(_nodePos).addScaledVector(_dir, ds.effectiveR + 0.012);
        }
      }
    };

    let lastAutoTime = performance.now();
    scheduler = createOnDemandScheduler(renderer, isSoftwareGl, () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastAutoTime) / 1000);
      lastAutoTime = now;
      if (!isSoftwareGl && paramsRef.current.autoRotate) {
        rootGroup.rotation.y += dt * 0.35;
      }
      controls.update();
      rootGroup.updateMatrixWorld();
      updateEmbeddedNoteSprites();
      renderer.render(scene, camera);
      stageRef.current?.setAttribute(
        'data-rendered-state',
        `${partitionToId(partitionRef.current)}:${showDualRef.current ? 'dual' : 'normal'}:${notationRef.current}`
      );
      return !isSoftwareGl && paramsRef.current.autoRotate;
    });

    controls.addEventListener('change', () => scheduler.requestRender());

    rebuildGeometry(paramsRef.current, darkRef.current);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    scheduler.requestRender();

    // Pointer interaction (distinguish orbit drag vs click; throttled hover raycast)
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

    const emitTriangleSelection = (tri: TorusTriangle3D) => {
      const parsed = parseChordToken(tri.label);
      if (parsed && (tri.quality === 'maj' || tri.quality === 'min' || tri.quality === 'dim' || tri.quality === 'aug')) {
        callbacksRef.current.onSelectTriangle(parsed);
      } else if (callbacksRef.current.onSelectCluster) {
        callbacksRef.current.onSelectCluster([...tri.pcs], tri.rootPc, tri.label);
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (!hits.length) return;
      const top = hits[0];
      if (top.object.userData.kind === 'sphereInst' && typeof top.instanceId === 'number' && torusData) {
        const node = torusData.nodes[top.instanceId];
        if (node) callbacksRef.current.onSelectNotePc(node.pc);
      } else if (top.object.userData.kind === 'dualSphereInst' && typeof top.instanceId === 'number' && torusData) {
        const tri = torusData.triangles[top.instanceId];
        if (tri) emitTriangleSelection(tri);
      } else if (top.object.userData.kind === 'triangle') {
        const tri = top.object.userData.tri as TorusTriangle3D;
        emitTriangleSelection(tri);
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
        setHoveredLabel('');
        return;
      }
      renderer.domElement.style.cursor = 'pointer';
      const top = hits[0];
      if (top.object.userData.kind === 'sphereInst' && typeof top.instanceId === 'number' && torusData) {
        const node = torusData.nodes[top.instanceId];
        setHoveredLabel(node ? `Nota ${formatNoteName(node.name, notationRef.current)}` : '');
      } else if (top.object.userData.kind === 'dualSphereInst' && typeof top.instanceId === 'number' && torusData) {
        const tri = torusData.triangles[top.instanceId];
        setHoveredLabel(tri ? `Vértice Dual · ${formatChordSymbol(tri.label, notationRef.current)}` : '');
      } else if (top.object.userData.kind === 'triangle') {
        const tri = top.object.userData.tri as TorusTriangle3D;
        setHoveredLabel(`Triángulo ${formatChordSymbol(tri.label, notationRef.current)}`);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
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
      rebuildGeometry,
      updateHighlights,
      updateTheme: (isDark) => {
        applyTheme(isDark);
        rebuildGeometry(paramsRef.current, isDark);
      },
      resetCamera: () => {
        camera.position.set(0, 5.7, 8.9);
        controls.target.set(0, -0.1, 0);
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
      clearTorusObjects();
      clearTraceObjects();
      noteTexCache.forEach((t) => t.dispose());
      chordTexCache.forEach((t) => t.dispose());
      shadowTex.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      disposeEnvironment();
      renderer.dispose();
    };
  }, []);

  // React to structural parameter / partition / showDual / darkMode changes
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    sceneApiRef.current?.rebuildGeometry(params, darkMode);
  }, [
    partition,
    showDual,
    params.majorSegs,
    params.minorSegs,
    params.tubeRadius,
    params.sphereRadius,
    params.cylinderRadius,
    params.showSpheres,
    params.showTriangles,
    params.showFifths,
    params.showMajor3,
    params.showMinor3,
    params.showTorusCore,
    params.showNoteLabels,
    params.showChordLabels,
    params.autoRotate,
    darkMode,
    notation,
  ]);

  const themeMountRef = useRef(false);
  useEffect(() => {
    if (!themeMountRef.current) {
      themeMountRef.current = true;
      return;
    }
    sceneApiRef.current?.updateTheme(darkMode);
  }, [darkMode]);

  // React to active chord / tension mode / trace updates without rebuilding geometry
  useEffect(() => {
    sceneApiRef.current?.updateHighlights(
      activePcs,
      activeRootPc,
      activeQuality,
      params,
      darkMode,
      traceHistoryChords
    );
  }, [activePcs, activeRootPc, activeQuality, params.colorMode, params.showTrace, traceHistoryChords, darkMode, partition, showDual]);

  const dxSt = mod12(12 - partition[2]);
  const dySt = mod12(partition[1]);
  const diagSt = mod12(partition[0]);
  const isClassicPartition = partition[0] === 3 && partition[1] === 4 && partition[2] === 5;

  return (
    <div className="space-y-3">
      {/* 3D Viewport + Attached Collapsible Studio Control Bar (Zero Canvas Occlusion) */}
      <div
        ref={stageRef}
        data-testid="tonnetz-torus-3d-stage"
        data-active-chord={activeLabel}
        data-partition={partitionToId(partition)}
        data-dual={showDual ? 'true' : 'false'}
        className="rounded-2xl border border-violet-200/80 dark:border-violet-400/25 overflow-hidden bg-[#eef1f9] dark:bg-[#0c0a1a] shadow-sm"
      >
        <div className="relative w-full h-[450px] sm:h-[500px]">
          {/* Dedicated empty WebGL mount container outside React HUD overlays */}
          <div ref={mountRef} className="w-full h-full" />

          {webglError && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-slate-600 dark:text-violet-200">
              WebGL no está disponible en este navegador. Puedes usar el Tonnetz Plano 2D abajo.
            </div>
          )}

          {/* Minimal Top-Left Spec Badge (No backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#130e27]/95 border border-violet-200/80 dark:border-violet-400/25 shadow-xs">
              <div className="text-[10px] font-bold uppercase tracking-widest text-violet-700 dark:text-violet-300">
                Tonnetz Torus 3D · [{partitionToId(partition)}] · {showDual ? 'Dual Hexagonal' : 'Normal'}
              </div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{activeLabel ? formatShortMusicLabel(activeLabel, notation) : 'Haz clic en un triángulo o esfera'}</span>
                {hoveredLabel && (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    · {hoveredLabel}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Minimal Top-Right Legend Swatches (Dynamic to active partition & Normal/Dual) */}
          <div className="pointer-events-none absolute top-3 right-3 z-10 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#130e27]/95 border border-violet-200/80 dark:border-violet-400/25 text-[11px] font-semibold text-slate-700 dark:text-violet-200">
            {showDual ? (
              <>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" />
                  Aristas Duales
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  Acorde activo
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  {isClassicPartition ? '5.ª J (+7)' : `Eje X (+${dxSt})`}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  {isClassicPartition ? '3.ª M (+4)' : `Eje Y (+${dySt})`}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                  {isClassicPartition ? '3.ª m (+3)' : `Diag (+${diagSt})`}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Attached Studio Control Dock directly below the 3D Canvas */}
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
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    <span>Libros &amp; Reproducir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockTab('params')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dockTab === 'params'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Parámetros</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockTab('elements')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dockTab === 'elements'
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>Elementos</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onToggleDual && (
                <button
                  type="button"
                  onClick={onToggleDual}
                  aria-pressed={showDual}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                    showDual
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white dark:bg-[#1e173d] text-slate-700 dark:text-violet-200 border-violet-200 dark:border-violet-400/25'
                  }`}
                >
                  <GitBranch className="w-3 h-3" />
                  <span>{showDual ? 'Modo Dual' : 'Modo Normal'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setParams((prev) => ({
                    ...prev,
                    colorMode: prev.colorMode === 'quality' ? 'tension' : 'quality',
                  }))
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  params.colorMode === 'tension'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-[#1e173d] text-slate-700 dark:text-violet-200 border-violet-200 dark:border-violet-400/25'
                }`}
              >
                Color: {params.colorMode === 'tension' ? 'Tensión (R/T/N)' : 'Mayor / Menor'}
              </button>
              <button
                type="button"
                onClick={() => sceneApiRef.current?.resetCamera()}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/20 cursor-pointer"
                title="Restablecer vista de cámara"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Cámara</span>
              </button>
            </div>
          </div>

          {/* Dock Content */}
          {dockOpen && (
            <div className="p-3">
                {dockTab === 'play' && (
                  <div className="space-y-3">
                    {onApplyLibraryScale && onClearLibraryScale && onSelectLibraryProgression && onPlayLibraryProgression && (
                      <LibraryHarmonicPicker
                        scopeId="tonnetz"
                        keyPc={keyPc}
                        darkMode={darkMode}
                        defaultTab="scales"
                        defaultScaleBook="part8_cochrane"
                        defaultProgressionBook="part15_geometry"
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
                        aria-label="Acordes para reproducir en el Toroide 3D"
                        value={progressionInput}
                        onChange={(e) => setProgressionInput(e.target.value)}
                        placeholder="Ej: C Am F G  o  C Cm Ab Abm E Em C"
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
                          isPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-violet-600 hover:bg-violet-700'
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
                            className="w-24 accent-violet-600"
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={loop}
                            onChange={(e) => setLoop(e.target.checked)}
                            className="accent-violet-600"
                          />
                          <Repeat className="w-3.5 h-3.5" />
                          <span>Bucle</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={addMinor7th}
                            onChange={(e) => setAddMinor7th(e.target.checked)}
                            className="accent-violet-600"
                          />
                          <span>Añadir 7.ª menor</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={params.showTrace}
                            onChange={(e) => setParams((p) => ({ ...p, showTrace: e.target.checked }))}
                            className="accent-amber-600"
                          />
                          <span className="font-bold">Trace</span>
                        </label>
                      </div>

                      {traceHistoryChords.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearTrace}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold hover:text-rose-600 bg-slate-100 dark:bg-[#1f173e] cursor-pointer"
                        >
                          <Eraser className="w-3 h-3" />
                          <span>Limpiar Trace</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {dockTab === 'params' && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs text-slate-700 dark:text-violet-200">
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Seg. mayores</span>
                      <select
                        value={params.majorSegs}
                        onChange={(e) => setParams((p) => ({ ...p, majorSegs: Number(e.target.value) as 12 | 24 }))}
                        className="px-2 py-1 rounded-lg bg-violet-50 dark:bg-[#1e173d] border border-violet-200 dark:border-violet-400/25 font-mono-tab"
                      >
                        <option value={12}>12 (1×)</option>
                        <option value={24}>24 (2×)</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Seg. menores</span>
                      <select
                        value={params.minorSegs}
                        onChange={(e) => setParams((p) => ({ ...p, minorSegs: Number(e.target.value) as 6 | 12 | 24 }))}
                        className="px-2 py-1 rounded-lg bg-violet-50 dark:bg-[#1e173d] border border-violet-200 dark:border-violet-400/25 font-mono-tab"
                      >
                        <option value={6}>6</option>
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Radio tubo ({params.tubeRadius.toFixed(2)})</span>
                      <input
                        type="range"
                        min={0.65}
                        max={1.65}
                        step={0.05}
                        value={params.tubeRadius}
                        onChange={(e) => setParams((p) => ({ ...p, tubeRadius: Number(e.target.value) }))}
                        className="accent-violet-600"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Esferas ({params.sphereRadius.toFixed(2)})</span>
                      <input
                        type="range"
                        min={0.12}
                        max={0.24}
                        step={0.01}
                        value={params.sphereRadius}
                        onChange={(e) => setParams((p) => ({ ...p, sphereRadius: Number(e.target.value) }))}
                        className="accent-violet-600"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-semibold">Cilindros ({params.cylinderRadius.toFixed(3)})</span>
                      <input
                        type="range"
                        min={0.012}
                        max={0.042}
                        step={0.002}
                        value={params.cylinderRadius}
                        onChange={(e) => setParams((p) => ({ ...p, cylinderRadius: Number(e.target.value) }))}
                        className="accent-violet-600"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 pt-4 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={params.autoRotate}
                        onChange={(e) => setParams((p) => ({ ...p, autoRotate: e.target.checked }))}
                        className="accent-violet-600"
                      />
                      <span className="font-semibold">Auto-rotar</span>
                    </label>
                  </div>
                )}

                {dockTab === 'elements' && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-700 dark:text-violet-200">
                    {(
                      [
                        ['showSpheres', 'Esferas (notas)'],
                        ['showTriangles', 'Triángulos (tríadas)'],
                        ['showFifths', 'Quintas (5J)'],
                        ['showMajor3', '3.ªs Mayores'],
                        ['showMinor3', '3.ªs Menores'],
                        ['showTorusCore', 'Superficie del Toro'],
                        ['showNoteLabels', 'Etiquetas notas'],
                        ['showChordLabels', 'Etiquetas acordes'],
                        ['showTrace', 'Trace'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={params[key]}
                          onChange={(e) => setParams((p) => ({ ...p, [key]: e.target.checked }))}
                          className="accent-violet-600"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Staff + 2D Instrument immediately beneath the 3D Torus */}
      {belowStageSlot}

      {/* Clear Educational Guide for 3D Tonnetz Torus */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-violet-400/15 bg-slate-50/80 dark:bg-[#130e26] p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-slate-600 dark:text-violet-200/80">
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            ¿Por qué un Toroide (Dona) 3D?
          </div>
          <p>
            Bajo temperamento igual, el Tonnetz plano se repite periódicamente en todas las direcciones: 12 quintas cierran el anillo mayor y 3 terceras mayores cierran la sección del tubo. Al unir los bordes opuestos del plano nace un <strong>Toroide</strong> continuo sin fronteras.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Cómo navegar y leer la superficie
          </div>
          <p>
            Arrastra para rotar, haz zoom con la rueda y <strong>haz clic en cualquier triángulo</strong> para sonar esa tríada y enviarla al pentagrama y al instrumento 2D. Las varillas doradas unen <strong>quintas</strong>, las carmesí unen <strong>3.ªs mayores</strong> y las azules <strong>3.ªs menores</strong>.
          </p>
        </div>
        <div>
          <div className="font-bold text-slate-900 dark:text-white mb-1">
            Modo Tensión (R/T/N) y Trace 3D
          </div>
          <p>
            El modo <strong>Tensión</strong> colorea en <strong className="text-emerald-600 dark:text-emerald-400">verde (Relajado)</strong> los acordes vecinos con notas comunes, en gris los neutros y en <strong className="text-rose-600 dark:text-rose-400">rojo (Tenso)</strong> los saltos cromáticos lejanos. <strong>Trace</strong> dibuja la trayectoria dorada sobre la dona.
          </p>
        </div>
      </div>
    </div>
  );
};
