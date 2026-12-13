/**
 * Procedural Web Audio synthesis for Mission Genesis Launch Gate.
 * Strictly muted by default and initialized only inside an explicit user click.
 * Uses pure OscillatorNode + Noise Buffer + BiquadFilterNode with zero external assets.
 */
export interface LaunchAudioController {
  setEnabled: (enabled: boolean) => boolean;
  isEnabled: () => boolean;
  updateCharge: (ratio: number) => void;
  stopCharge: () => void;
  playIgnitionAndLiftoff: () => void;
  playCosmicReveal: () => void;
  dispose: () => void;
}

export function createLaunchAudioController(): LaunchAudioController {
  let ctx: AudioContext | null = null;
  let enabled = false;

  let chargeOsc: OscillatorNode | null = null;
  let chargeSubOsc: OscillatorNode | null = null;
  let chargeGain: GainNode | null = null;
  let chargeFilter: BiquadFilterNode | null = null;

  const ensureContext = (): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return ctx;
  };

  const cleanupChargeNodes = () => {
    try {
      chargeOsc?.stop();
      chargeSubOsc?.stop();
      chargeOsc?.disconnect();
      chargeSubOsc?.disconnect();
      chargeGain?.disconnect();
      chargeFilter?.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
    chargeOsc = null;
    chargeSubOsc = null;
    chargeGain = null;
    chargeFilter = null;
  };

  return {
    setEnabled(next: boolean) {
      enabled = next;
      if (!enabled) {
        cleanupChargeNodes();
        return false;
      }
      const ac = ensureContext();
      if (!ac) {
        enabled = false;
        return false;
      }
      return true;
    },

    isEnabled() {
      return enabled;
    },

    updateCharge(ratio: number) {
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac) return;

      const r = Math.max(0, Math.min(1, ratio));
      const now = ac.currentTime;

      if (!chargeOsc || !chargeGain || !chargeFilter || !chargeSubOsc) {
        chargeFilter = ac.createBiquadFilter();
        chargeFilter.type = "lowpass";
        chargeFilter.frequency.setValueAtTime(160, now);

        chargeGain = ac.createGain();
        chargeGain.gain.setValueAtTime(0.0001, now);

        chargeOsc = ac.createOscillator();
        chargeOsc.type = "sawtooth";
        chargeOsc.frequency.setValueAtTime(68, now);

        chargeSubOsc = ac.createOscillator();
        chargeSubOsc.type = "sine";
        chargeSubOsc.frequency.setValueAtTime(42, now);

        chargeOsc.connect(chargeFilter);
        chargeSubOsc.connect(chargeFilter);
        chargeFilter.connect(chargeGain);
        chargeGain.connect(ac.destination);

        chargeOsc.start(now);
        chargeSubOsc.start(now);
      }

      chargeOsc.frequency.setTargetAtTime(68 + r * 175, now, 0.05);
      chargeSubOsc.frequency.setTargetAtTime(42 + r * 58, now, 0.05);
      chargeFilter.frequency.setTargetAtTime(180 + r * 920, now, 0.06);
      chargeGain.gain.setTargetAtTime(0.02 + r * 0.09, now, 0.05);
    },

    stopCharge() {
      if (!ctx || !chargeGain) {
        cleanupChargeNodes();
        return;
      }
      const now = ctx.currentTime;
      chargeGain.gain.cancelScheduledValues(now);
      chargeGain.gain.setTargetAtTime(0.0001, now, 0.08);
      window.setTimeout(() => {
        if (!chargeOsc) return;
        cleanupChargeNodes();
      }, 240);
    },

    playIgnitionAndLiftoff() {
      cleanupChargeNodes();
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac) return;

      const now = ac.currentTime;
      const duration = 2.9;

      // Gravitational core condensation swell -> sustained harmonic fusion hum
      const carrier = ac.createOscillator();
      const fifth = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();

      carrier.type = "triangle";
      carrier.frequency.setValueAtTime(55, now);
      carrier.frequency.exponentialRampToValueAtTime(110, now + 1.45);

      fifth.type = "sine";
      fifth.frequency.setValueAtTime(82.41, now);
      fifth.frequency.exponentialRampToValueAtTime(164.81, now + 1.45);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(920, now + 1.35);
      filter.frequency.exponentialRampToValueAtTime(360, now + duration);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.55);
      gain.gain.setValueAtTime(0.09, now + 1.6);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

      carrier.connect(filter);
      fifth.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);

      carrier.start(now);
      fifth.start(now);
      carrier.stop(now + duration);
      fifth.stop(now + duration);
    },

    playCosmicReveal() {
      if (!enabled) return;
      const ac = ensureContext();
      if (!ac) return;

      const now = ac.currentTime;
      const notes = [220, 329.63, 440, 554.37, 659.25]; // Warm radiant starlight A-maj9 chord

      notes.forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.06 + 0.34);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 1.85);

        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 1.9);
      });
    },

    dispose() {
      cleanupChargeNodes();
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
