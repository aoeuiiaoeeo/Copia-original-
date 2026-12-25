/**
 * Songsterr-style WebAudio instrument synthesizer & precision TAB/scale/chord playback engine.
 * Supports Guitar, Bass (4/5/6 strings), Piano, and Harmonica with realistic articulations
 * (palm mute, hammer-on/pull-off legato, tapping, slides, bends, accents, and strum).
 */

export type SynthInstrument = 'guitar' | 'bass' | 'piano' | 'harmonica';

export interface NoteArticulation {
  pm?: boolean;
  tech?: string;
  slideFromMidi?: number;
  bend?: string;
  accent?: boolean;
  velocity?: number;
  percussive?: boolean;
}

export interface TabPlaybackEvent {
  idx: number;
  durBeats: number;
  isRest: boolean;
  midis: number[];
  pm?: boolean;
  tech?: string;
  bend?: string;
  accent?: boolean;
  percussive?: boolean;
}

export interface TabPlaybackOptions {
  scopeKey: string;
  events: TabPlaybackEvent[];
  bpm: number;
  speed?: number;
  loop?: boolean;
  click?: boolean;
  instrument: SynthInstrument;
  onStep?: (ev: TabPlaybackEvent) => void;
  onStop?: () => void;
}

let sharedAudioCtx: AudioContext | null = null;
let sharedMasterBus: GainNode | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;
let sharedGuitarDriveCurve: Float32Array | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx();
    sharedMasterBus = sharedAudioCtx.createGain();
    sharedMasterBus.gain.setValueAtTime(0.9, sharedAudioCtx.currentTime);
    sharedMasterBus.connect(sharedAudioCtx.destination);
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getMasterBus(ctx: AudioContext): GainNode {
  if (!sharedMasterBus) {
    sharedMasterBus = ctx.createGain();
    sharedMasterBus.gain.setValueAtTime(0.9, ctx.currentTime);
    sharedMasterBus.connect(ctx.destination);
  }
  return sharedMasterBus;
}

function getPickNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.035);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.pow(1 - i / len, 2.4);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  sharedNoiseBuffer = buf;
  return buf;
}

function getSoftDriveCurve(): Float32Array {
  if (sharedGuitarDriveCurve) return sharedGuitarDriveCurve;
  const n = 512;
  const curve = new Float32Array(n);
  const k = 2.6;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  sharedGuitarDriveCurve = curve;
  return curve;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Play a single articulated note at a given WebAudio time (or delay from now).
 */
export function playMidiNoteAt(
  midi: number,
  instrument: SynthInstrument = 'guitar',
  absTime: number,
  durationSec = 1.15,
  art: NoteArticulation = {}
): void {
  const ctx = getAudioContext();
  if (!ctx || !Number.isFinite(midi)) return;

  const now = Math.max(ctx.currentTime, absTime);
  const techUpper = (art.tech || '').toUpperCase();
  const isLegato = techUpper === 'H' || techUpper === 'P' || techUpper === 'LEGATO';
  const isTap = techUpper === 'T' || techUpper === 'TAP';
  const isPm = !!art.pm;
  const vel = (art.velocity ?? 1.0) * (art.accent ? 1.2 : 1.0);
  const freq = midiToFreq(midi);

  // Percussive hit (e.g. flamenco golpe)
  if (art.percussive) {
    const noise = ctx.createBufferSource();
    noise.buffer = getPickNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(220, now);
    bp.Q.setValueAtTime(1.8, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45 * vel, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(bp);
    bp.connect(g);
    g.connect(getMasterBus(ctx));
    noise.start(now);
    return;
  }

  const dur = isPm ? Math.min(durationSec, 0.19) : Math.max(0.14, durationSec);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();

  const startFreq =
    art.slideFromMidi && Number.isFinite(art.slideFromMidi) && art.slideFromMidi !== midi
      ? midiToFreq(art.slideFromMidi)
      : freq;

  const applyPitchEnvelope = (osc: OscillatorNode, mult = 1) => {
    osc.frequency.setValueAtTime(startFreq * mult, now);
    if (startFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(freq * mult, now + 0.065);
    }
    if (art.bend) {
      const semiUp = /full|1|2/i.test(art.bend) && !/1\/2|½/i.test(art.bend) ? 2 : 1;
      const target = midiToFreq(midi + semiUp) * mult;
      osc.frequency.setValueAtTime(freq * mult, now + 0.04);
      osc.frequency.linearRampToValueAtTime(target, now + Math.min(0.22, dur * 0.65));
    }
  };

  if (instrument === 'bass') {
    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    applyPitchEnvelope(osc1, 1);
    applyPitchEnvelope(osc2, 2);
    gain2.gain.setValueAtTime(isPm ? 0.08 : isTap ? 0.28 : 0.16, now);

    // Sub-bass sine reinforcement
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    applyPitchEnvelope(subOsc, 1);
    subGain.gain.setValueAtTime(0.42, now);
    subOsc.connect(subGain);
    subGain.connect(filter);
    subOsc.start(now);
    subOsc.stop(now + dur + 0.12);

    const startCut = isPm ? Math.max(240, freq * 3.0) : Math.min(2200, Math.max(460, freq * (isTap ? 10 : 7.5)));
    const endCut = isPm ? Math.max(130, freq * 1.4) : Math.max(160, freq * 2.2);
    filter.frequency.setValueAtTime(startCut, now);
    filter.frequency.exponentialRampToValueAtTime(endCut, now + Math.min(0.32, dur * 0.8));
    filter.Q.setValueAtTime(1.5, now);

    const attack = isLegato ? 0.016 : 0.007;
    const peak = Math.min(0.42, 0.34 * vel * (isLegato ? 0.86 : 1));
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.05);

    if (!isLegato) {
      const pick = ctx.createBufferSource();
      pick.buffer = getPickNoiseBuffer(ctx);
      const pFilt = ctx.createBiquadFilter();
      pFilt.type = 'bandpass';
      pFilt.frequency.setValueAtTime(isTap ? 1800 : 950, now);
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime((isPm ? 0.14 : 0.1) * vel, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      pick.connect(pFilt);
      pFilt.connect(pGain);
      pGain.connect(getMasterBus(ctx));
      pick.start(now);
    }

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    filter.connect(env);
    env.connect(getMasterBus(ctx));
  } else if (instrument === 'guitar') {
    // Songsterr-style electric/clean guitar: rich harmonic blend + pick transient + gentle warm drive
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    applyPitchEnvelope(osc1, 1);
    applyPitchEnvelope(osc2, 2);
    gain2.gain.setValueAtTime(isTap ? 0.3 : 0.2, now);

    const startCut = isPm
      ? Math.max(380, freq * 2.4)
      : Math.min(5200, Math.max(1200, freq * (isTap ? 9.5 : 7.5)));
    const endCut = isPm ? Math.max(200, freq * 1.2) : Math.max(480, freq * 1.9);
    filter.frequency.setValueAtTime(startCut, now);
    filter.frequency.exponentialRampToValueAtTime(endCut, now + Math.min(0.42, dur * 0.85));
    filter.Q.setValueAtTime(isPm ? 2.1 : 1.35, now);

    const shaper = ctx.createWaveShaper();
    shaper.curve = getSoftDriveCurve() as unknown as Float32Array<ArrayBuffer>;
    shaper.oversample = '2x';

    const attack = isLegato ? 0.014 : 0.004;
    const peak = Math.min(0.32, 0.22 * vel * (isLegato ? 0.84 : 1));
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, now + Math.min(0.18, dur * 0.45));
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    if (!isLegato) {
      const pick = ctx.createBufferSource();
      pick.buffer = getPickNoiseBuffer(ctx);
      const pFilt = ctx.createBiquadFilter();
      pFilt.type = 'bandpass';
      pFilt.frequency.setValueAtTime(isPm ? 1400 : isTap ? 3600 : 2600, now);
      pFilt.Q.setValueAtTime(1.4, now);
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime((isPm ? 0.18 : 0.11) * vel, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      pick.connect(pFilt);
      pFilt.connect(pGain);
      pGain.connect(getMasterBus(ctx));
      pick.start(now);
    }

    osc1.connect(shaper);
    osc2.connect(gain2);
    gain2.connect(shaper);
    shaper.connect(filter);
    filter.connect(env);
    env.connect(getMasterBus(ctx));
  } else if (instrument === 'harmonica') {
    // Expressive 10-hole diatonic free-reed harmonica: warm reed pair + formant bandpass + soft breath
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    applyPitchEnvelope(osc1, 1);
    applyPitchEnvelope(osc2, 1);
    osc1.detune.setValueAtTime(-3.2, now);
    osc2.detune.setValueAtTime(3.6, now);
    gain2.gain.setValueAtTime(0.28, now);

    // Subtle 2nd harmonic reed shimmer
    const reedHarm = ctx.createOscillator();
    const reedHarmGain = ctx.createGain();
    reedHarm.type = 'triangle';
    applyPitchEnvelope(reedHarm, 2);
    reedHarmGain.gain.setValueAtTime(0.14, now);
    reedHarm.connect(reedHarmGain);
    reedHarmGain.connect(filter);
    reedHarm.start(now);
    reedHarm.stop(now + dur + 0.14);

    // Warm brass comb / cupped-hand formant resonance
    const formant = ctx.createBiquadFilter();
    formant.type = 'peaking';
    formant.frequency.setValueAtTime(Math.min(2800, Math.max(900, freq * 2.4)), now);
    formant.Q.setValueAtTime(2.2, now);
    formant.gain.setValueAtTime(4.5, now);

    filter.frequency.setValueAtTime(Math.min(4400, Math.max(1300, freq * 5.2)), now);
    filter.frequency.exponentialRampToValueAtTime(Math.min(3400, Math.max(1050, freq * 3.4)), now + Math.min(0.4, dur));
    filter.Q.setValueAtTime(1.2, now);

    const attack = isLegato ? 0.022 : 0.032;
    const peak = Math.min(0.28, 0.21 * vel);
    const sustainLevel = peak * 0.78;
    const releaseStart = Math.max(now + attack + 0.04, now + dur * 0.82);
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.linearRampToValueAtTime(sustainLevel, releaseStart);
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.08);

    // Soft air puff at onset
    const air = ctx.createBufferSource();
    air.buffer = getPickNoiseBuffer(ctx);
    const airFilt = ctx.createBiquadFilter();
    airFilt.type = 'bandpass';
    airFilt.frequency.setValueAtTime(1800, now);
    airFilt.Q.setValueAtTime(1.1, now);
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.045 * vel, now);
    airGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    air.connect(airFilt);
    airFilt.connect(airGain);
    airGain.connect(getMasterBus(ctx));
    air.start(now);

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    filter.connect(formant);
    formant.connect(env);
    env.connect(getMasterBus(ctx));
  } else {
    // Rich multi-partial acoustic studio piano
    osc1.type = 'triangle';
    osc2.type = 'sine';
    applyPitchEnvelope(osc1, 1);
    applyPitchEnvelope(osc2, 2);
    osc2.detune.setValueAtTime(1.2, now);
    gain2.gain.setValueAtTime(0.24, now);

    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = 'sine';
    applyPitchEnvelope(osc3, 3);
    gain3.gain.setValueAtTime(0.09, now);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.35, dur * 0.6));
    osc3.connect(gain3);
    gain3.connect(filter);
    osc3.start(now);
    osc3.stop(now + dur + 0.12);

    filter.frequency.setValueAtTime(Math.min(6000, Math.max(1200, freq * 6.5)), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(650, freq * 2.0), now + Math.min(0.65, dur));
    filter.Q.setValueAtTime(0.8, now);

    const peak = Math.min(0.34, 0.25 * vel);
    env.gain.linearRampToValueAtTime(peak, now + 0.008);
    env.gain.exponentialRampToValueAtTime(peak * 0.45, now + Math.min(0.24, dur * 0.4));
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.15);

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    filter.connect(env);
    env.connect(getMasterBus(ctx));
  }

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + dur + 0.14);
  osc2.stop(now + dur + 0.14);
}

export function playMidiNote(
  midi: number,
  instrument: SynthInstrument = 'guitar',
  delaySec = 0,
  durationSec = 1.15,
  art: NoteArticulation = {}
): void {
  const ctx = getAudioContext();
  if (!ctx || !Number.isFinite(midi)) return;
  playMidiNoteAt(midi, instrument, ctx.currentTime + Math.max(0, delaySec), durationSec, art);
}

function playClickTickAt(absTime: number, isAccent: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const t = Math.max(ctx.currentTime, absTime);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isAccent ? 1220 : 860, t);
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(isAccent ? 0.22 : 0.12, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
  osc.connect(g);
  g.connect(getMasterBus(ctx));
  osc.start(t);
  osc.stop(t + 0.04);
}

export function playClickCue(isAccent = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  playClickTickAt(ctx.currentTime, isAccent);
}

/* =========================================================================
   ONE-SHOT TIMERS & SONGSTERR TAB TRANSPORT SCHEDULER
   ========================================================================= */
const activeOneShotTimers: number[] = [];

function clearOneShotTimers(): void {
  while (activeOneShotTimers.length) {
    const id = activeOneShotTimers.pop();
    if (id !== undefined) window.clearTimeout(id);
  }
}

interface ActiveTabSession {
  scopeKey: string;
  events: TabPlaybackEvent[];
  bpm: number;
  speed: number;
  loop: boolean;
  click: boolean;
  instrument: SynthInstrument;
  nextEventIdx: number;
  nextEventTime: number;
  beatAccum: number;
  nextClickBeat: number;
  timerId: number | null;
  visualTimers: number[];
  lastMidi: number | null;
  onStep?: (ev: TabPlaybackEvent) => void;
  onStop?: () => void;
}

let activeSession: ActiveTabSession | null = null;

function dispatchPlayerState(scopeKey: string | null, playing: boolean, bpm?: number): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('songsterr:state', {
      detail: { scopeKey, playing, bpm },
    })
  );
}

export function getActiveTabScope(): string | null {
  return activeSession ? activeSession.scopeKey : null;
}

export function isTabPlaying(scopeKey?: string): boolean {
  if (!activeSession) return false;
  return scopeKey ? activeSession.scopeKey === scopeKey : true;
}

export function updateActiveTabSettings(patch: {
  bpm?: number;
  speed?: number;
  loop?: boolean;
  click?: boolean;
  instrument?: SynthInstrument;
}): void {
  if (!activeSession) return;
  if (typeof patch.bpm === 'number' && Number.isFinite(patch.bpm)) {
    activeSession.bpm = Math.max(20, Math.min(300, patch.bpm));
  }
  if (typeof patch.speed === 'number' && Number.isFinite(patch.speed)) {
    activeSession.speed = Math.max(0.25, Math.min(2.0, patch.speed));
  }
  if (typeof patch.loop === 'boolean') activeSession.loop = patch.loop;
  if (typeof patch.click === 'boolean') activeSession.click = patch.click;
  if (patch.instrument) activeSession.instrument = patch.instrument;
}

export function stopTabPlayback(): void {
  if (!activeSession) return;
  const prev = activeSession;
  activeSession = null;
  if (prev.timerId !== null) window.clearInterval(prev.timerId);
  prev.visualTimers.forEach((t) => window.clearTimeout(t));
  prev.onStop?.();
  dispatchPlayerState(prev.scopeKey, false);
}

export function stopAllAudio(): void {
  stopTabPlayback();
  clearOneShotTimers();
  if (sharedAudioCtx && sharedMasterBus) {
    const now = sharedAudioCtx.currentTime;
    try {
      sharedMasterBus.gain.cancelScheduledValues(now);
      sharedMasterBus.gain.setValueAtTime(sharedMasterBus.gain.value, now);
      sharedMasterBus.gain.linearRampToValueAtTime(0.0001, now + 0.02);
      sharedMasterBus.gain.setValueAtTime(0.9, now + 0.045);
    } catch {
      // ignore audio context ramp errors
    }
  }
}

export function startTabPlayback(opts: TabPlaybackOptions): void {
  stopTabPlayback();
  clearOneShotTimers();

  const ctx = getAudioContext();
  if (!ctx || !opts.events.length) return;

  const session: ActiveTabSession = {
    scopeKey: opts.scopeKey,
    events: opts.events,
    bpm: Math.max(20, Math.min(300, opts.bpm || 100)),
    speed: opts.speed ?? 1.0,
    loop: opts.loop ?? true,
    click: opts.click ?? false,
    instrument: opts.instrument,
    nextEventIdx: 0,
    nextEventTime: ctx.currentTime + 0.06,
    beatAccum: 0,
    nextClickBeat: 0,
    timerId: null,
    visualTimers: [],
    lastMidi: null,
    onStep: opts.onStep,
    onStop: opts.onStop,
  };

  activeSession = session;
  dispatchPlayerState(session.scopeKey, true, session.bpm);

  const schedule = () => {
    if (activeSession !== session || !sharedAudioCtx) return;
    const ahead = 0.14;

    while (session.nextEventTime < sharedAudioCtx.currentTime + ahead) {
      if (session.nextEventIdx >= session.events.length) {
        if (session.loop) {
          session.nextEventIdx = 0;
          session.lastMidi = null;
        } else {
          const endDelay = Math.max(50, (session.nextEventTime - sharedAudioCtx.currentTime) * 1000 + 80);
          const stopTimer = window.setTimeout(() => {
            if (activeSession === session) stopTabPlayback();
          }, endDelay);
          session.visualTimers.push(stopTimer);
          if (session.timerId !== null) {
            window.clearInterval(session.timerId);
            session.timerId = null;
          }
          return;
        }
      }

      const ev = session.events[session.nextEventIdx];
      const effectiveBpm = Math.max(20, session.bpm * session.speed);
      const secPerBeat = 60.0 / effectiveBpm;
      const durBeats = ev.durBeats > 0 ? ev.durBeats : 0.5;
      const durSec = durBeats * secPerBeat;
      const evTime = session.nextEventTime;

      // Optional beat click synchronized to quarter-note grid
      if (session.click) {
        while (session.nextClickBeat < session.beatAccum + durBeats - 1e-6) {
          const offsetBeats = Math.max(0, session.nextClickBeat - session.beatAccum);
          const clickTime = evTime + offsetBeats * secPerBeat;
          const isDownbeat = Math.round(session.nextClickBeat) % 4 === 0;
          playClickTickAt(clickTime, isDownbeat);
          session.nextClickBeat += 1;
        }
      }

      if (!ev.isRest) {
        const noteDur = Math.max(0.14, durSec * 1.15);
        if (ev.percussive) {
          playMidiNoteAt(48, session.instrument, evTime, 0.08, { percussive: true, accent: ev.accent });
        } else if (ev.midis.length > 1) {
          const spread = session.instrument === 'piano' ? 0.01 : 0.022;
          ev.midis.forEach((m, mi) => {
            playMidiNoteAt(m, session.instrument, evTime + mi * spread, Math.max(noteDur, 0.42), {
              pm: ev.pm,
              tech: ev.tech,
              bend: ev.bend,
              accent: ev.accent,
            });
          });
          session.lastMidi = ev.midis[ev.midis.length - 1];
        } else if (ev.midis.length === 1) {
          const m = ev.midis[0];
          const isSlide = ev.tech === '/' || ev.tech === '\\' || ev.tech === 'S';
          playMidiNoteAt(m, session.instrument, evTime, noteDur, {
            pm: ev.pm,
            tech: ev.tech,
            slideFromMidi: isSlide && session.lastMidi !== null ? session.lastMidi : undefined,
            bend: ev.bend,
            accent: ev.accent,
          });
          session.lastMidi = m;
        }
      }

      const visDelay = Math.max(0, (evTime - sharedAudioCtx.currentTime) * 1000);
      const vt = window.setTimeout(() => {
        if (activeSession !== session) return;
        session.onStep?.(ev);
      }, visDelay);
      session.visualTimers.push(vt);

      session.beatAccum += durBeats;
      session.nextEventTime += durSec;
      session.nextEventIdx += 1;
    }
  };

  schedule();
  session.timerId = window.setInterval(schedule, 28);
}

/**
 * Play a chord (strummed for guitar/bass, gently rolled for piano).
 */
export function playChordStrum(
  midis: number[],
  instrument: SynthInstrument = 'guitar',
  startDelay = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const sorted = [...new Set(midis)].filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return;
  const spread =
    instrument === 'piano' ? 0.016 : instrument === 'harmonica' ? 0.008 : instrument === 'bass' ? 0.065 : 0.036;
  const baseTime = ctx.currentTime + Math.max(0, startDelay);
  sorted.forEach((m, idx) => {
    playMidiNoteAt(m, instrument, baseTime + idx * spread, 1.45);
  });
}

/**
 * Play a scale or arpeggio ascending (and optionally descending or ending on octave).
 */
export function playScaleSequence(
  midis: number[],
  instrument: SynthInstrument = 'guitar',
  stepSec = 0.22
): void {
  stopTabPlayback();
  clearOneShotTimers();
  const ctx = getAudioContext();
  if (!ctx) return;
  const clean = midis.filter(Number.isFinite);
  if (!clean.length) return;
  const baseTime = ctx.currentTime + 0.03;
  clean.forEach((m, idx) => {
    const isLast = idx === clean.length - 1;
    playMidiNoteAt(m, instrument, baseTime + idx * stepSec, isLast ? 0.95 : Math.max(0.32, stepSec * 1.35));
  });
}

/**
 * Play a sequence of chords (progression or chord orbit) with clean spacing.
 */
export function playChordProgression(
  chords: number[][],
  instrument: SynthInstrument = 'guitar',
  chordIntervalSec = 0.85
): void {
  stopTabPlayback();
  clearOneShotTimers();
  const ctx = getAudioContext();
  if (!ctx || !chords.length) return;
  chords.forEach((chordMidis, idx) => {
    const t = window.setTimeout(() => {
      playChordStrum(chordMidis, instrument, 0);
    }, idx * chordIntervalSec * 1000);
    activeOneShotTimers.push(t);
  });
}

/* =========================================================================
   EAR TRAINING AUDIO HELPERS (Supports random timbre + duration feedback)
   ========================================================================= */
export function resolveEarTimbre(timbre: SynthInstrument | 'random'): SynthInstrument {
  if (timbre !== 'random') return timbre;
  const pool: SynthInstrument[] = ['piano', 'guitar', 'bass', 'harmonica'];
  return pool[Math.floor(Math.random() * pool.length)] ?? 'piano';
}

export function playEarAudioSpec(
  spec:
    | { kind: 'note'; midi: number; referenceMidi?: number | null }
    | { kind: 'interval'; lowMidi: number; highMidi: number; direction: 'ascending' | 'descending' | 'harmonic' }
    | { kind: 'chord'; midis: number[]; rootMidi: number }
    | { kind: 'scale'; midis: number[]; rootMidi: number }
    | { kind: 'progression'; chords: number[][]; rootMidi: number; romans: string[] },
  timbre: SynthInstrument | 'random' = 'piano'
): number {
  stopTabPlayback();
  clearOneShotTimers();
  const inst = resolveEarTimbre(timbre);
  const shiftForBass = (m: number) => (inst === 'bass' && m >= 55 ? m - 12 : m);

  if (spec.kind === 'note') {
    const target = shiftForBass(spec.midi);
    if (typeof spec.referenceMidi === 'number') {
      const ref = shiftForBass(spec.referenceMidi);
      playMidiNote(ref, inst, 0, 0.72, { velocity: 0.78 });
      playMidiNote(target, inst, 0.72, 1.25, { velocity: 0.96 });
      return 1900;
    }
    playMidiNote(target, inst, 0, 1.35, { velocity: 0.95 });
    return 1350;
  }

  if (spec.kind === 'interval') {
    const low = shiftForBass(spec.lowMidi);
    const high = shiftForBass(spec.highMidi);
    if (spec.direction === 'harmonic') {
      playMidiNote(low, inst, 0, 1.45, { velocity: 0.9 });
      playMidiNote(high, inst, 0.02, 1.45, { velocity: 0.9 });
      return 1500;
    }
    const first = spec.direction === 'descending' ? high : low;
    const second = spec.direction === 'descending' ? low : high;
    playMidiNote(first, inst, 0, 0.72, { velocity: 0.92 });
    playMidiNote(second, inst, 0.56, 0.95, { velocity: 0.95 });
    // Brief harmonic blend so ear locks both leap and color
    playMidiNote(low, inst, 1.35, 1.05, { velocity: 0.62 });
    playMidiNote(high, inst, 1.37, 1.05, { velocity: 0.62 });
    return 2300;
  }

  if (spec.kind === 'chord') {
    const midis = spec.midis.map(shiftForBass);
    playChordStrum(midis, inst, 0);
    return 1600;
  }

  if (spec.kind === 'scale') {
    const midis = spec.midis.map(shiftForBass);
    const stepSec = midis.length > 9 ? 0.2 : 0.26;
    playScaleSequence(midis, inst, stepSec);
    return Math.round(midis.length * stepSec * 1000 + 650);
  }

  // Progression
  const chordStepSec = spec.chords.length >= 6 ? 0.78 : 0.92;
  const chords = spec.chords.map((c) => c.map(shiftForBass));
  playChordProgression(chords, inst, chordStepSec);
  return Math.round(chords.length * chordStepSec * 1000 + 650);
}

