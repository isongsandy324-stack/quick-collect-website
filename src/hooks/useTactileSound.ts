"use client";

import { useCallback, useRef } from "react";
import { useSoundPreference } from "@/context/SoundContext";

let sharedAudioContext: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;
let gestureUnlockInstalled = false;

function createOrGetAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return null;

  // Recreate cleanly if the browser closed the previous AudioContext
  if (sharedAudioContext && sharedAudioContext.state === "closed") {
    sharedAudioContext = null;
    sharedNoiseBuffer = null;
  }

  if (!sharedAudioContext) {
    try {
      sharedAudioContext = new AudioCtx();
    } catch {
      return null;
    }
  }

  return sharedAudioContext;
}

/**
 * Unlocks Web Audio on the very first trusted user gesture anywhere on the page
 * (required by Chrome & Safari autoplay policies) and recovers from tab sleep or
 * interrupted audio sessions.
 */
export function installGlobalAudioUnlock(): void {
  if (typeof window === "undefined" || gestureUnlockInstalled) return;
  gestureUnlockInstalled = true;

  const unlock = () => {
    const ctx = createOrGetAudioContext();
    if (!ctx) return;

    if (ctx.state !== "running") {
      ctx
        .resume()
        .then(() => {
          // Prime audio hardware silently once unlocked
          try {
            const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
            const src = ctx.createBufferSource();
            src.buffer = silent;
            src.connect(ctx.destination);
            src.start(0);
          } catch {
            // no-op
          }
        })
        .catch(() => {});
    }
  };

  window.addEventListener("pointerdown", unlock, {
    capture: true,
    passive: true,
  });
  window.addEventListener("touchstart", unlock, {
    capture: true,
    passive: true,
  });
  window.addEventListener("keydown", unlock, {
    capture: true,
    passive: true,
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && sharedAudioContext) {
      if (sharedAudioContext.state !== "running") {
        sharedAudioContext.resume().catch(() => {});
      }
    }
  });
}

/**
 * Runs a synthesis callback only once the AudioContext is actually in `"running"` state,
 * preventing ultra-short 5-30ms micro-sounds from expiring while `resume()` is still pending.
 */
function withRunningAudioContext(play: (ctx: AudioContext) => void): void {
  const ctx = createOrGetAudioContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    play(ctx);
    return;
  }

  ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") {
        play(ctx);
      }
    })
    .catch(() => {});
}

function getClickNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  // Crisp 8ms exponentially decaying noise burst for mechanical crown tick
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.008));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const decay = Math.exp((-i / length) * 6.5);
    data[i] = (Math.random() * 2 - 1) * decay;
  }
  sharedNoiseBuffer = buffer;
  return buffer;
}

function triggerHaptic(durationMs = 6) {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Graceful no-op on unsupported browsers (e.g., iOS Safari)
    }
  }
}

export interface TactileSoundControls {
  /** Crisp (~8ms) high-pass mechanical crown click for KineticWheelModal & steppers */
  playWheelTick: () => void;
  /** Warm micro-tap for input focus, buttons, currency swap, and segmented pills */
  playTap: () => void;
  /** Crisp subtle two-tone confirmation click for Apply / submit controls */
  playConfirm: () => void;
  soundEnabled: boolean;
  canPlaySound: boolean;
  mutedByReducedMotion: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
}

/**
 * Quick Collect Zero-Dependency Web Audio Tactile Sound & Haptic Engine
 *
 * Synthesizes crisp UI micro-sounds with zero external audio files,
 * automatic user-gesture AudioContext unlock & recovery, rate-limiting on
 * rapid scroll flings, mobile haptics pairing, and prefers-reduced-motion respect.
 */
export function useTactileSound(): TactileSoundControls {
  const {
    soundEnabled,
    canPlaySound,
    mutedByReducedMotion,
    setSoundEnabled,
    toggleSound,
  } = useSoundPreference();

  const lastTickTimeRef = useRef(0);
  const lastTapTimeRef = useRef(0);

  const playWheelTick = useCallback(() => {
    if (!canPlaySound) return;

    const nowMs = performance.now();
    // Rate-limit rapid scroll flings cleanly (~35 ticks/sec max)
    if (nowMs - lastTickTimeRef.current < 28) return;
    lastTickTimeRef.current = nowMs;

    triggerHaptic(5);

    withRunningAudioContext((ctx) => {
      try {
        const now = ctx.currentTime;

        // 1. Filtered micro-impulse (crisp watch-crown click, ~8ms)
        const noise = ctx.createBufferSource();
        noise.buffer = getClickNoiseBuffer(ctx);

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(2200, now);
        bandpass.Q.setValueAtTime(1.1, now);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.24, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.0075);

        noise.connect(bandpass);
        bandpass.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + 0.008);

        // 2. Resonant mechanical body ping (~7ms)
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1500, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.007);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0.14, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.0075);

        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.008);
      } catch {
        // Fail silently if audio graph cannot start
      }
    });
  }, [canPlaySound]);

  const playTap = useCallback(() => {
    if (!canPlaySound) return;

    const nowMs = performance.now();
    if (nowMs - lastTapTimeRef.current < 32) return;
    lastTapTimeRef.current = nowMs;

    triggerHaptic(5);

    withRunningAudioContext((ctx) => {
      try {
        const now = ctx.currentTime;

        // Warm tactile pop
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(560, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.022);

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1800, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.026);
      } catch {
        // Fail silently
      }
    });
  }, [canPlaySound]);

  const playConfirm = useCallback(() => {
    if (!canPlaySound) return;

    triggerHaptic(8);

    withRunningAudioContext((ctx) => {
      try {
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(580, now);
        osc.frequency.setValueAtTime(880, now + 0.018);

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2600, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.17, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.045);
      } catch {
        // Fail silently
      }
    });
  }, [canPlaySound]);

  return {
    playWheelTick,
    playTap,
    playConfirm,
    soundEnabled,
    canPlaySound,
    mutedByReducedMotion,
    setSoundEnabled,
    toggleSound,
  };
}
