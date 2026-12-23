"use client";

import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { useNavbarTheme, type NavTheme } from "@/context/NavbarThemeContext";
import {
  useChapterDeck,
  useChapterDeckSlot,
} from "@/components/layout/ChapterDeck";
import { cn } from "@/lib/utils";

export interface ChapterSectionProps {
  id?: string;
  theme: NavTheme;
  /**
   * "curtain" (default): Participates in the LemFi-style pinned full-viewport deck
   * when wrapped inside `<ChapterDeck>` across Desktop, Tablet, and Mobile, and falls
   * back cleanly to natural vertical flow under `prefers-reduced-motion: reduce`.
   * "flow": Standard vertical document flow (useful for legal docs or standalone pages).
   */
  mode?: "curtain" | "flow";
  /** Set true on the very first Hero chapter */
  isFirst?: boolean;
  /** Layer stacking order — increment per consecutive chapter (e.g. 10, 20, 30, 40...) */
  zIndex?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Shared <ChapterSection /> Wrapper
 *
 * Uses pure GPU-composited CSS transforms (`globals.css`) keyed by `data-chapter-state`
 * so non-active chapters (including the Footer) stay off-screen at `translate3d(0, 100%, 0)`
 * from millisecond 0 (SSR HTML paint) through hydration with ZERO flash, and always keeps a
 * stable `<section><div>{children}</div></section>` tree across SSR, hydration, and resize.
 */
export function ChapterSection({
  id,
  theme,
  mode = "curtain",
  isFirst = false,
  zIndex = 10,
  className,
  children,
}: ChapterSectionProps) {
  const autoId = useId();
  const sectionId = id ?? autoId;
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const { registerChapter, unregisterChapter } = useNavbarTheme();
  const deck = useChapterDeck();
  const slot = useChapterDeckSlot();

  const effectiveZIndex = slot ? (slot.index + 1) * 10 : zIndex;
  const isPinnedLayer = Boolean(mode === "curtain" && deck?.pinned && slot);
  const isActive =
    !isPinnedLayer ||
    (deck !== null && slot !== null && slot.index === deck.activeIndex);
  const isPast =
    isPinnedLayer &&
    deck !== null &&
    slot !== null &&
    slot.index < deck.activeIndex;

  // Register scroller + theme with ChapterDeck when in pinned deck mode
  useEffect(() => {
    if (!isPinnedLayer || !deck || !slot) return;
    deck.registerLayer({
      index: slot.index,
      id,
      theme,
      scroller: scrollerRef.current,
    });
    return () => {
      deck.unregisterLayer(slot.index);
    };
  }, [isPinnedLayer, deck, slot, id, theme]);

  // In flow / reduced-motion mode, broadcast active section theme to Navbar via IntersectionObserver
  useEffect(() => {
    if (isPinnedLayer) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        registerChapter(sectionId, theme, entry.isIntersecting, effectiveZIndex);
      },
      {
        root: null,
        rootMargin: "-40px 0px -85% 0px",
        threshold: 0,
      },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      unregisterChapter(sectionId);
    };
  }, [
    isPinnedLayer,
    sectionId,
    theme,
    effectiveZIndex,
    registerChapter,
    unregisterChapter,
  ]);

  const chapterIndex = slot?.index ?? (isFirst ? 0 : 1);
  const chapterState = isPinnedLayer
    ? isActive
      ? "active"
      : isPast
        ? "past"
        : "future"
    : "flow";

  return (
    <section
      id={id}
      ref={sectionRef}
      data-chapter-theme={theme}
      data-chapter-index={chapterIndex}
      data-chapter-state={chapterState}
      aria-hidden={isPinnedLayer ? !isActive : undefined}
      style={
        slot && mode === "curtain"
          ? {
              zIndex: effectiveZIndex,
              boxShadow:
                isPinnedLayer && !isFirst && isActive
                  ? "0 -24px 64px -8px rgba(0, 0, 0, 0.28)"
                  : "none",
            }
          : undefined
      }
      className={cn(
        "qc-chapter-layer",
        isPinnedLayer
          ? "absolute inset-0 h-[100dvh] w-full overflow-hidden will-change-transform"
          : "relative w-full",
        isPinnedLayer &&
          (isActive ? "pointer-events-auto" : "pointer-events-none"),
      )}
    >
      <div
        ref={scrollerRef}
        data-deck-scroller={isPinnedLayer ? "true" : undefined}
        className={cn(
          className,
          isPinnedLayer
            ? "qc-deck-scroller h-full w-full overflow-y-auto overflow-x-clip"
            : "w-full",
        )}
      >
        {children}
      </div>
    </section>
  );
}
