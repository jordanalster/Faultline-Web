export type MusicTrack = 'bay' | 'combat' | 'none';

export interface SoundEngineState {
  muted: boolean;
  volume: number;
  track: MusicTrack;
  unlocked: boolean;
}

type Listener = (state: SoundEngineState) => void;

const STORAGE_MUTED_KEY = 'faultline_audio_muted';
const STORAGE_VOLUME_KEY = 'faultline_audio_volume';
const DEFAULT_VOLUME = 0.35;
const CROSSFADE_SEC = 0.65;

const BAY_CHORDS: { bass: number; tones: number[] }[] = [
  // Dm9
  { bass: 73.42, tones: [174.61, 220.0, 261.63, 329.63] },
  // Bbmaj7
  { bass: 58.27, tones: [146.83, 174.61, 220.0, 293.66] },
  // Gm9
  { bass: 98.0, tones: [174.61, 220.0, 233.08, 293.66] },
  // A7b9
  { bass: 55.0, tones: [138.59, 196.0, 233.08, 329.63] },
];

function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return DEFAULT_VOLUME;
  return Math.max(0, Math.min(1, v));
}

function readStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_VOLUME_KEY);
    if (raw === null) return DEFAULT_VOLUME;
    return clampVolume(Number(raw));
  } catch {
    return DEFAULT_VOLUME;
  }
}

function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Slightly smoothed white noise for warmer rain / metallic texture
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.14 * white) / 1.14;
    data[i] = last * 2.1;
  }
  return buffer;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = typeof window !== 'undefined' ? readStoredMuted() : false;
  private volume = typeof window !== 'undefined' ? readStoredVolume() : DEFAULT_VOLUME;
  private track: MusicTrack = 'none';
  private unlocked = false;

  private listeners = new Set<Listener>();
  private visibilityBound = false;

  // Active track resources
  private activeBus: GainNode | null = null;
  private activeTimer: number | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTrackId: MusicTrack = 'none';
  private fadeCleanupTimers: number[] = [];

  private bayChordStep = 0;
  private combatBeatStep = 0;

  private notify(): void {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  public getState(): SoundEngineState {
    return {
      muted: this.muted,
      volume: this.volume,
      track: this.track,
      unlocked: this.unlocked,
    };
  }

  public subscribe(cb: Listener): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 3200;
      masterFilter.Q.value = 0.5;

      masterGain.gain.value = this.muted ? 0 : this.volume;
      masterGain.connect(masterFilter);
      masterFilter.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.masterFilter = masterFilter;
      this.noiseBuffer = createNoiseBuffer(ctx, 2.0);
    }

    if (!this.visibilityBound && typeof document !== 'undefined') {
      this.visibilityBound = true;
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    return this.ctx;
  }

  private handleVisibilityChange = (): void => {
    const ctx = this.ctx;
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === 'running') {
        void ctx.suspend().catch(() => {});
      }
    } else if (this.unlocked && !this.muted && this.track !== 'none') {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    }
  };

  private updateMasterGain(rampSec = 0.08): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.muted ? 0 : this.volume;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + rampSec);
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    this.updateMasterGain(0.08);
    if (!this.muted && !document.hidden) {
      const startIfNeeded = () => {
        if (this.track !== 'none' && this.activeTrackId !== this.track && !this.muted) {
          this.startTrack(this.track);
        }
      };
      if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(startIfNeeded)
          .catch(() => {});
      } else {
        startIfNeeded();
      }
    }
    this.notify();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    writeStored(STORAGE_MUTED_KEY, String(muted));
    if (!muted && !this.unlocked) {
      this.unlock();
      return;
    }
    this.updateMasterGain(0.1);
    if (this.ctx) {
      if (muted && this.ctx.state === 'running') {
        // Let the gain ramp finish before suspending
        window.setTimeout(() => {
          if (this.muted && this.ctx && this.ctx.state === 'running') {
            void this.ctx.suspend().catch(() => {});
          }
        }, 160);
      } else if (!muted && !document.hidden) {
        const startIfNeeded = () => {
          if (!this.muted && this.track !== 'none' && this.activeTrackId !== this.track) {
            this.startTrack(this.track);
          }
        };
        if (this.ctx.state === 'suspended') {
          void this.ctx
            .resume()
            .then(startIfNeeded)
            .catch(() => {});
        } else {
          startIfNeeded();
        }
      }
    }
    this.notify();
  }

  public toggleMute(): void {
    this.setMuted(!this.muted);
  }

  public setVolume(v: number): void {
    const clamped = clampVolume(v);
    this.volume = clamped;
    writeStored(STORAGE_VOLUME_KEY, clamped.toFixed(2));
    if (clamped > 0 && this.muted) {
      this.muted = false;
      writeStored(STORAGE_MUTED_KEY, 'false');
    }
    if (!this.unlocked && clamped > 0) {
      this.unlock();
      return;
    }
    if (this.ctx && !this.muted && !document.hidden && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.updateMasterGain(0.06);
    this.notify();
  }

  public setTrack(track: MusicTrack): void {
    if (this.track === track) return;
    this.track = track;
    if (this.unlocked && this.ctx) {
      this.startTrack(track);
    }
    this.notify();
  }

  private stopActiveBus(fadeSec = CROSSFADE_SEC): void {
    if (this.activeTimer !== null) {
      window.clearInterval(this.activeTimer);
      this.activeTimer = null;
    }
    const bus = this.activeBus;
    const nodes = this.activeNodes;
    this.activeBus = null;
    this.activeNodes = [];
    this.activeTrackId = 'none';

    if (!bus || !this.ctx) return;

    const now = this.ctx.currentTime;
    try {
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + fadeSec);
    } catch {
      // Ignore audio param race
    }

    const cleanupId = window.setTimeout(() => {
      for (const node of nodes) {
        try {
          if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
            (node as AudioScheduledSourceNode).stop();
          }
        } catch {
          // Node may already be stopped
        }
        try {
          node.disconnect();
        } catch {
          // Already disconnected
        }
      }
      try {
        bus.disconnect();
      } catch {
        // Already disconnected
      }
    }, Math.ceil((fadeSec + 0.12) * 1000));
    this.fadeCleanupTimers.push(cleanupId);
  }

  private startTrack(track: MusicTrack): void {
    this.stopActiveBus(CROSSFADE_SEC);
    if (track === 'none') return;
    const ctx = this.ctx;
    const masterGain = this.masterGain;
    if (!ctx || !masterGain) return;

    const bus = ctx.createGain();
    const now = ctx.currentTime;
    bus.gain.setValueAtTime(0, now);
    bus.gain.linearRampToValueAtTime(1, now + CROSSFADE_SEC);
    bus.connect(masterGain);

    this.activeBus = bus;
    this.activeTrackId = track;
    this.activeNodes = [];

    if (track === 'bay') {
      this.startBayTrack(ctx, bus);
    } else if (track === 'combat') {
      this.startCombatTrack(ctx, bus);
    }
  }

  private startBayTrack(ctx: AudioContext, bus: GainNode): void {
    // 1. Soft rain / sodium-lamp ambient bed
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      filter.Q.value = 0.75;

      const gain = ctx.createGain();
      gain.gain.value = 0.035;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      noise.start();
      this.activeNodes.push(noise, filter, gain);
    }

    // 2. Slow haunting minor-9th chord loop every 4.0s
    const playChord = () => {
      if (!this.ctx || this.activeBus !== bus || this.ctx.state !== 'running') return;
      const chord = BAY_CHORDS[this.bayChordStep % BAY_CHORDS.length];
      this.bayChordStep += 1;
      const t = this.ctx.currentTime;

      const chordFilter = this.ctx.createBiquadFilter();
      chordFilter.type = 'lowpass';
      chordFilter.frequency.value = 1100;
      chordFilter.Q.value = 0.6;
      chordFilter.connect(bus);

      chord.tones.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const env = this.ctx!.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        // Gentle detune for warm tape-noir shimmer
        osc.detune.setValueAtTime((idx - 1.5) * 3.5, t);

        const peak = 0.038;
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(peak, t + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0008, t + 3.75);

        osc.connect(env);
        env.connect(chordFilter);
        osc.start(t);
        osc.stop(t + 3.9);
      });

      // Sparse deep bass root note
      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const bassEnv = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(chord.bass, t);

      bassFilter.type = 'lowpass';
      bassFilter.frequency.value = 240;

      bassEnv.gain.setValueAtTime(0.0001, t);
      bassEnv.gain.linearRampToValueAtTime(0.11, t + 0.12);
      bassEnv.gain.exponentialRampToValueAtTime(0.0008, t + 3.4);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassEnv);
      bassEnv.connect(bus);
      bassOsc.start(t);
      bassOsc.stop(t + 3.55);
    };

    playChord();
    this.activeTimer = window.setInterval(playChord, 4000);
  }

  private startCombatTrack(ctx: AudioContext, bus: GainNode): void {
    // 1. Low dark fifth drone (D2 + A2)
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 320;
    droneFilter.connect(bus);

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.035;
    droneGain.connect(droneFilter);

    const d2 = ctx.createOscillator();
    d2.type = 'sawtooth';
    d2.frequency.value = 73.42;

    const a2 = ctx.createOscillator();
    a2.type = 'sine';
    a2.frequency.value = 110.0;

    d2.connect(droneGain);
    a2.connect(droneGain);
    d2.start();
    a2.start();
    this.activeNodes.push(d2, a2, droneGain, droneFilter);

    // 2. Steady dark industrial pulse every 0.75s
    const playPulse = () => {
      if (!this.ctx || this.activeBus !== bus || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const beat = this.combatBeatStep % 4;
      this.combatBeatStep += 1;
      const isAccent = beat === 0;

      // Sub-bass sine thump
      const subOsc = this.ctx.createOscillator();
      const subEnv = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(isAccent ? 73.42 : 65.41, t);
      subOsc.frequency.exponentialRampToValueAtTime(42, t + 0.24);

      subEnv.gain.setValueAtTime(0.0001, t);
      subEnv.gain.linearRampToValueAtTime(isAccent ? 0.16 : 0.1, t + 0.015);
      subEnv.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);

      subOsc.connect(subEnv);
      subEnv.connect(bus);
      subOsc.start(t);
      subOsc.stop(t + 0.4);

      // Muted low-passed sawtooth industrial grit
      const gritOsc = this.ctx.createOscillator();
      const gritFilter = this.ctx.createBiquadFilter();
      const gritEnv = this.ctx.createGain();
      gritOsc.type = 'sawtooth';
      gritOsc.frequency.setValueAtTime(isAccent ? 73.42 : 69.3, t);
      gritFilter.type = 'lowpass';
      gritFilter.frequency.value = 180;

      gritEnv.gain.setValueAtTime(0.0001, t);
      gritEnv.gain.linearRampToValueAtTime(isAccent ? 0.055 : 0.032, t + 0.02);
      gritEnv.gain.exponentialRampToValueAtTime(0.0008, t + 0.3);

      gritOsc.connect(gritFilter);
      gritFilter.connect(gritEnv);
      gritEnv.connect(bus);
      gritOsc.start(t);
      gritOsc.stop(t + 0.34);

      // Subtle metallic tick every 1.5s (beats 0 & 2)
      if (beat % 2 === 0 && this.noiseBuffer) {
        const tick = this.ctx.createBufferSource();
        tick.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2600;
        const tickEnv = this.ctx.createGain();
        tickEnv.gain.setValueAtTime(0.022, t);
        tickEnv.gain.exponentialRampToValueAtTime(0.0005, t + 0.035);

        tick.connect(hp);
        hp.connect(tickEnv);
        tickEnv.connect(bus);
        tick.start(t);
        tick.stop(t + 0.045);
      }

      // Faint threat-receiver sweep ping every 3.0s (beat 0)
      if (isAccent) {
        const ping = this.ctx.createOscillator();
        const pingEnv = this.ctx.createGain();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(1480, t);
        pingEnv.gain.setValueAtTime(0.0001, t);
        pingEnv.gain.linearRampToValueAtTime(0.011, t + 0.008);
        pingEnv.gain.exponentialRampToValueAtTime(0.0004, t + 0.18);

        ping.connect(pingEnv);
        pingEnv.connect(bus);
        ping.start(t);
        ping.stop(t + 0.22);
      }
    };

    playPulse();
    this.activeTimer = window.setInterval(playPulse, 750);
  }
}

export const soundEngine = new SoundEngine();
