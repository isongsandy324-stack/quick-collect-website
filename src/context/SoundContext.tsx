"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import { installGlobalAudioUnlock } from "@/hooks/useTactileSound";

const SOUND_STORAGE_KEY = "qc_sound_enabled";

export interface SoundContextValue {
  /** User preference for tactile UI audio (defaults to true) */
  soundEnabled: boolean;
  /** True only when user has sound enabled AND prefers-reduced-motion is false */
  canPlaySound: boolean;
  /** True when muted by OS reduced-motion setting */
  mutedByReducedMotion: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [soundEnabled, setSoundEnabledState] = useState(true);

  useEffect(() => {
    installGlobalAudioUnlock();
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === "false") {
        setSoundEnabledState(false);
      } else if (saved === "true") {
        setSoundEnabledState(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    } catch {
      // no-op
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // no-op
      }
      return next;
    });
  }, []);

  const value = useMemo<SoundContextValue>(
    () => ({
      soundEnabled,
      canPlaySound: soundEnabled && !prefersReducedMotion,
      mutedByReducedMotion: prefersReducedMotion,
      setSoundEnabled,
      toggleSound,
    }),
    [soundEnabled, prefersReducedMotion, setSoundEnabled, toggleSound],
  );

  return (
    <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
  );
}

export function useSoundPreference(): SoundContextValue {
  const ctx = useContext(SoundContext);
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (ctx) return ctx;

  // Graceful standalone fallback if called outside <SoundProvider />
  return {
    soundEnabled: true,
    canPlaySound: !prefersReducedMotion,
    mutedByReducedMotion: prefersReducedMotion,
    setSoundEnabled: () => {},
    toggleSound: () => {},
  };
}
