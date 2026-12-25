import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let cachedSoftwareGl: boolean | null = null;

/**
 * Detects software WebGL (SwiftShader, llvmpipe, WARP) from the GPU renderer string.
 * Used strictly for rendering cost (pixelRatio, antialias, shadowMap, frame pacing).
 */
export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export interface StudioRendererBundle {
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
  envTexture: THREE.Texture;
  disposeEnvironment: () => void;
}

/**
 * Creates a calibrated PBR WebGLRenderer with ACESFilmic tone mapping, SRGB output,
 * software-WebGL guards, and a zero-dependency RoomEnvironment PMREM studio reflection map.
 */
export function createStudioRenderer(
  container: HTMLElement,
  scene: THREE.Scene
): StudioRendererBundle {
  const isSoftwareGl = detectSoftwareGl();
  const width = Math.max(320, container.clientWidth || 800);
  const height = Math.max(280, container.clientHeight || 520);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  const envTexture = envTarget.texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();

  return {
    renderer,
    isSoftwareGl,
    envTexture,
    disposeEnvironment: () => {
      envTarget.dispose();
    },
  };
}

/**
 * Creates a crisp, high-DPI procedural CanvasTexture badge for 3D sprites/labels
 * with SRGBColorSpace and maximum anisotropy.
 */
export function createLabelCanvasTexture(
  text: string,
  opts: {
    bg?: string;
    border?: string;
    textColor?: string;
    fontSize?: number;
    maxAnisotropy?: number;
    shape?: 'circle' | 'pill';
  } = {}
): THREE.CanvasTexture {
  const shape = opts.shape ?? 'circle';
  const size = 128;
  const w = shape === 'pill' ? 192 : size;
  const h = size;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const bg = opts.bg ?? '#15192a';
    const border = opts.border ?? 'rgba(255,255,255,0.28)';
    const textColor = opts.textColor ?? '#f8fafc';

    if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, size * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      if (border) {
        ctx.lineWidth = 4;
        ctx.strokeStyle = border;
        ctx.stroke();
      }
    } else {
      const rx = 28;
      const pad = 10;
      const bw = w - pad * 2;
      const bh = h - pad * 2;
      ctx.beginPath();
      ctx.moveTo(pad + rx, pad);
      ctx.lineTo(pad + bw - rx, pad);
      ctx.quadraticCurveTo(pad + bw, pad, pad + bw, pad + rx);
      ctx.lineTo(pad + bw, pad + bh - rx);
      ctx.quadraticCurveTo(pad + bw, pad + bh, pad + bw - rx, pad + bh);
      ctx.lineTo(pad + rx, pad + bh);
      ctx.quadraticCurveTo(pad, pad + bh, pad, pad + bh - rx);
      ctx.lineTo(pad, pad + rx);
      ctx.quadraticCurveTo(pad, pad, pad + rx, pad);
      ctx.closePath();
      ctx.fillStyle = bg;
      ctx.fill();
      if (border) {
        ctx.lineWidth = 4;
        ctx.strokeStyle = border;
        ctx.stroke();
      }
    }

    const baseFs = opts.fontSize ?? (text.length >= 4 ? 38 : text.length === 3 ? 44 : text.length === 2 ? 50 : 56);
    ctx.font = `800 ${baseFs}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.fillText(text, w / 2, h / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.maxAnisotropy) {
    tex.anisotropy = opts.maxAnisotropy;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Formats a chord or 3-note cluster label for crisp rendering inside a 3D glass marble.
 * Standard chords ("C", "Am", "F#m", "C+") remain single-line; 3-note clusters ("C · C# · D")
 * split cleanly onto 2 centered lines ("C·C#\nD") so all 3 notes remain readable without clipping.
 */
export function formatMarbleDualLabel(label: string): string {
  if (label.length <= 6 && !label.includes('·')) return label;
  const parts = label.split('·').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return `${parts[0]}·${parts[1]}\n${parts[2]}`;
  }
  if (parts.length === 2) {
    return `${parts[0]}\n${parts[1]}`;
  }
  return label.slice(0, 7);
}

/**
 * Creates a transparent text-only CanvasTexture for note/chord letters suspended INSIDE
 * glossy marble spheres (no solid circle fill or border ring, only crisp text with soft depth halo).
 * Supports single-line ("C", "F#m", "Sol#m") and 2-line ("\n") cluster labels ("C·C#\nD", "Do·Do#\nRe").
 */
export function createEmbeddedNoteTexture(
  text: string,
  opts: {
    textColor?: string;
    haloColor?: string;
    maxAnisotropy?: number;
  } = {}
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const textColor = opts.textColor ?? '#ffffff';
    const haloColor = opts.haloColor ?? 'rgba(15, 23, 42, 0.78)';
    const lines = text.split('\n');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    if (lines.length >= 2) {
      const maxLen = Math.max(lines[0].length, lines[1].length);
      const lineFs =
        maxLen >= 8 ? 17 : maxLen >= 6 ? 20 : maxLen === 5 ? 23 : maxLen === 4 ? 27 : 31;
      ctx.font = `900 ${lineFs}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
      const yOffsets = [size * 0.37, size * 0.65];

      lines.slice(0, 2).forEach((ln, idx) => {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
        ctx.shadowBlur = 7;
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = maxLen >= 6 ? 3.5 : 4.2;
        ctx.strokeText(ln, size / 2, yOffsets[idx]);
        ctx.restore();

        ctx.fillStyle = textColor;
        ctx.fillText(ln, size / 2, yOffsets[idx]);
      });
    } else {
      const baseFs =
        text.length >= 6
          ? 20
          : text.length === 5
          ? 23
          : text.length === 4
          ? 27
          : text.length === 3
          ? 33
          : text.length === 2
          ? 43
          : 56;
      ctx.font = `900 ${baseFs}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 9;
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = text.length >= 4 ? 4 : 5;
      ctx.strokeText(text, size / 2, size / 2 + 2);
      ctx.restore();

      ctx.fillStyle = textColor;
      ctx.fillText(text, size / 2, size / 2 + 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.maxAnisotropy) {
    tex.anisotropy = opts.maxAnisotropy;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Software-WebGL safe render-on-demand controller using WebGL2 fenceSync polling
 * so headless Chromium / SwiftShader never stalls or starves the main thread, while
 * keeping discrete user-triggered updates (partition/Dual switches) snappy.
 */
export function createOnDemandScheduler(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  onDraw: () => boolean | void
): { requestRender: () => void; dispose: () => void } {
  let disposed = false;
  let frameId = 0;
  let timeoutId = 0;
  let renderBusy = false;
  let renderDirty = false;

  const afterDraw = (cb: () => void, cooldownMs: number) => {
    if (disposed) return;
    const gl = renderer.getContext();
    if (gl && 'fenceSync' in gl) {
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) {
          if (sync) gl2.deleteSync(sync);
          return;
        }
        polls += 1;
        const state = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.SIGNALED;
        if (state === gl2.UNSIGNALED && polls < 18) {
          timeoutId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl2.deleteSync(sync);
          timeoutId = window.setTimeout(cb, cooldownMs);
        }
      };
      timeoutId = window.setTimeout(poll, 8);
    } else {
      timeoutId = window.setTimeout(cb, cooldownMs);
    }
  };

  const requestRender = () => {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = window.requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const needsMore = Boolean(onDraw());
      const done = () => {
        if (disposed) return;
        renderBusy = false;
        if (renderDirty || needsMore) {
          requestRender();
        }
      };
      if (isSoftwareGl) {
        afterDraw(done, needsMore ? 80 : 16);
      } else {
        done();
      }
    });
  };

  const dispose = () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(timeoutId);
  };

  return { requestRender, dispose };
}

/**
 * Generates a subtle procedural radial contact-shadow disc texture for studio grounding.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
