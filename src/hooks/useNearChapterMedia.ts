"use client";

import { useEffect, useState, type RefObject } from "react";
import {
  useChapterDeck,
  useChapterDeckSlot,
} from "@/components/layout/ChapterDeck";

/**
 * Gates heavy below-the-fold media (`<video>` sources & large posters) so they
 * transfer 0 bytes during initial above-the-fold page load, then warm up cleanly
 * one chapter ahead in pinned `<ChapterDeck>` mode (or 320px before entering the
 * viewport in natural flow mode).
 */
export function useNearChapterMedia(
  ref: RefObject<HTMLElement | null>,
  {
    hasEnteredCenter = false,
    chapterLeadDistance = 1,
    flowRootMargin = "320px 0px",
  }: {
    hasEnteredCenter?: boolean;
    chapterLeadDistance?: number;
    flowRootMargin?: string;
  } = {},
): boolean {
  const deck = useChapterDeck();
  const slot = useChapterDeckSlot();
  const deckPinned = Boolean(deck?.pinned && slot);

  const isNearPinnedChapter =
    deckPinned &&
    deck !== null &&
    slot !== null &&
    Math.abs(deck.activeIndex - slot.index) <= chapterLeadDistance;

  const [latched, setLatched] = useState(
    () => Boolean(hasEnteredCenter || isNearPinnedChapter),
  );

  useEffect(() => {
    if (latched) return;
    if (hasEnteredCenter || isNearPinnedChapter) {
      setLatched(true);
    }
  }, [latched, hasEnteredCenter, isNearPinnedChapter]);

  // Natural flow mode (non-deck pages like /blog, legal pages, or reduced motion)
  useEffect(() => {
    if (latched || deckPinned) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setLatched(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLatched(true);
          observer.disconnect();
        }
      },
      { root: null, rootMargin: flowRootMargin, threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [latched, deckPinned, ref, flowRootMargin]);

  return latched;
}
