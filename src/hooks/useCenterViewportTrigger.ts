"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import {
  useChapterDeck,
  useChapterDeckSlot,
} from "@/components/layout/ChapterDeck";

export interface CenterViewportTriggerOptions {
  /**
   * Centered viewport focus band margin.
   * Defaults to "-25% 0px -25% 0px" (middle 50% of the viewport) per AGENTS.md.
   */
  rootMargin?: string;
  /**
   * Minimum ratio of the element intersecting the center band before activating.
   * Defaults to 0.05 so both compact components and tall showcases trigger reliably.
   */
  threshold?: number | number[];
  /**
   * If true, keeps `isActive` locked on after the first center-viewport entry.
   * Leave false (default) for looping animations & videos that should auto-pause off-screen.
   */
  once?: boolean;
  /**
   * Set true for above-the-fold Hero sections that start already centered on initial load.
   */
  aboveTheFold?: boolean;
  /**
   * Optional manual pause/disable override (e.g., while hovering or modal is open).
   */
  disabled?: boolean;
}

export interface CenterViewportTriggerResult<T extends HTMLElement = HTMLDivElement> {
  /** Attach to the observed container element */
  ref: RefObject<T | null>;
  /** True while the element is inside the center focus band */
  isInCenter: boolean;
  /** True once the element has entered the center focus band at least once */
  hasEnteredCenter: boolean;
  /**
   * Final motion gate: true only when active (respecting `once`, `disabled`,
   * active pinned deck layer, and `prefers-reduced-motion`).
   */
  shouldAnimate: boolean;
  /** Mirrors the user's OS reduced-motion preference */
  prefersReducedMotion: boolean;
}

/**
 * Quick Collect Global Motion Activation Hook
 *
 * Ensures below-the-fold animations, Blender 4.5 video loops, interactive phone
 * choreographies, orbits, counters, and marquees stay paused in their crisp
 * opening state until reaching the center focus band of the viewport (or active
 * pinned `<ChapterDeck>` scroller), and auto-pause whenever scrolled out of view.
 */
export function useCenterViewportTrigger<T extends HTMLElement = HTMLDivElement>(
  options: CenterViewportTriggerOptions = {},
): CenterViewportTriggerResult<T> {
  const {
    rootMargin = "-25% 0px -25% 0px",
    threshold = 0.05,
    once = false,
    aboveTheFold = false,
    disabled = false,
  } = options;

  const ref = useRef<T | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const deck = useChapterDeck();
  const slot = useChapterDeckSlot();

  const deckPinned = Boolean(deck?.pinned && slot);
  const isChapterActive = !deckPinned || deck?.activeIndex === slot?.index;

  const [isInCenter, setIsInCenter] = useState(aboveTheFold);
  const [hasEnteredCenter, setHasEnteredCenter] = useState(aboveTheFold);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }

    // Pause cleanly when this element lives in an inactive off-screen pinned deck layer
    if (!isChapterActive) {
      if (!once) setIsInCenter(false);
      return;
    }

    const deckScroller = deckPinned
      ? element.closest<HTMLElement>('[data-deck-scroller="true"]')
      : null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setIsInCenter(true);
          setHasEnteredCenter(true);
          if (once) {
            observer.disconnect();
          }
        } else if (!once) {
          setIsInCenter(false);
        }
      },
      {
        root: deckScroller ?? null,
        rootMargin,
        threshold,
      },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once, deckPinned, isChapterActive]);

  const activeByViewport = once ? hasEnteredCenter : isInCenter;
  const shouldAnimate =
    !prefersReducedMotion && !disabled && isChapterActive && activeByViewport;

  return {
    ref,
    isInCenter,
    hasEnteredCenter,
    shouldAnimate,
    prefersReducedMotion,
  };
}
