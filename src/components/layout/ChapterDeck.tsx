"use client";

import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import { useNavbarTheme, type NavTheme } from "@/context/NavbarThemeContext";

export const DECK_SLIDE_DURATION_SEC = 0.62;
export const DECK_SLIDE_EASE = [0.65, 0, 0.35, 1] as const;

interface RegisteredLayer {
  index: number;
  id?: string;
  theme: NavTheme;
  scroller: HTMLDivElement | null;
}

interface ChapterDeckContextValue {
  pinned: boolean;
  activeIndex: number;
  total: number;
  goTo: (nextIndex: number) => void;
  registerLayer: (layer: RegisteredLayer) => void;
  unregisterLayer: (index: number) => void;
}

interface ChapterDeckSlotContextValue {
  index: number;
  total: number;
}

const ChapterDeckContext = createContext<ChapterDeckContextValue | null>(null);
const ChapterDeckSlotContext =
  createContext<ChapterDeckSlotContextValue | null>(null);

export function useChapterDeck() {
  return useContext(ChapterDeckContext);
}

export function useChapterDeckSlot() {
  return useContext(ChapterDeckSlotContext);
}

function isModalOrBlocked(target: EventTarget | null): boolean {
  if (document.body.style.overflow === "hidden") return true;
  if (document.querySelector("dialog[open]")) return true;
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("dialog[open]") ||
      target.closest("[data-lenis-prevent]") ||
      target.closest("[role='listbox']"),
  );
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

/**
 * LemFi-Style Pinned Full-Viewport Single-Page Deck (`100dvh`, Desktop · Tablet · Mobile)
 *
 * - Locks native document overflow on all viewports (when `prefers-reduced-motion` is off)
 *   and renders each child `<ChapterSection />` as an `absolute inset-0` GPU layer with
 *   increasing z-index.
 * - Supports mouse wheel / trackpad inertia absorption, keyboard navigation, and
 *   native single-finger touch-swipe edge transitions (`14px` edge slop, `40px` swipe
 *   threshold) so Mobile, Tablet, and Desktop deliver the exact same 620ms slide-over
 *   curtain wipe with outgoing depth recession (`y: -22%`, `scale: 0.96`, `opacity: 0.42`).
 * - Falls back cleanly to native vertical flow under `prefers-reduced-motion: reduce`.
 */
export function ChapterDeck({ children }: { children: ReactNode }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { registerChapter, unregisterChapter } = useNavbarTheme();

  const childArray = useMemo(() => Children.toArray(children), [children]);
  const total = childArray.length;

  const [deckReady, setDeckReady] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const pinned = !prefersReducedMotion && total > 1;

  const activeIndexRef = useRef(0);
  const layersRef = useRef<Map<number, RegisteredLayer>>(new Map());
  const busyRef = useRef(false);
  const cooldownHardEndRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const lastAbsDeltaRef = useRef(0);
  const edgeArrivedAtRef = useRef<{ edge: "top" | "bottom" | null; at: number }>({
    edge: null,
    at: 0,
  });
  const busyTimerRef = useRef<number | null>(null);
  const navFlipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Mark deck hydrated immediately on mount across all viewports
  useEffect(() => {
    setDeckReady(true);
  }, []);

  // Lock document scroll in pinned deck mode (mirrors LemFi `html { overflow: hidden }`)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!pinned) {
      unregisterChapter("qc-deck-active");
      return;
    }

    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevOverscroll = html.style.overscrollBehavior;
    const prevScrollRestoration = window.history.scrollRestoration;

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

    // Broadcast initial active layer theme immediately
    const initial = layersRef.current.get(activeIndexRef.current);
    if (initial) {
      registerChapter("qc-deck-active", initial.theme, true, 9999);
    }

    return () => {
      html.style.overflow = prevOverflow;
      html.style.overscrollBehavior = prevOverscroll;
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = prevScrollRestoration;
      }
      unregisterChapter("qc-deck-active");
    };
  }, [pinned, registerChapter, unregisterChapter]);

  const goToInstant = useCallback(
    (nextIndex: number) => {
      if (!pinned) return;
      const clamped = Math.max(0, Math.min(total - 1, nextIndex));
      const targetLayer = layersRef.current.get(clamped);

      if (targetLayer?.scroller) {
        targetLayer.scroller.scrollTop = 0;
      }
      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
        busyTimerRef.current = null;
      }
      if (navFlipTimerRef.current !== null) {
        window.clearTimeout(navFlipTimerRef.current);
        navFlipTimerRef.current = null;
      }
      busyRef.current = false;
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);

      // Clear any native scroll offset the browser applied inside overflow-clip
      const deckEl = deckRootRef.current;
      if (deckEl && deckEl.scrollTop !== 0) {
        deckEl.scrollTop = 0;
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

      if (targetLayer) {
        registerChapter("qc-deck-active", targetLayer.theme, true, 9999);
      }
    },
    [pinned, total, registerChapter],
  );

  const deckRootRef = useRef<HTMLDivElement | null>(null);

  // Resolve URL hash links (e.g. /#how-it-works, /referral-program#how-it-works)
  // cleanly to the matching pinned layer instead of letting browser anchor jump
  // shift the overflow-clip wrapper into the Footer.
  useEffect(() => {
    if (!pinned || typeof window === "undefined") return;

    const jumpToHash = () => {
      const rawHash = window.location.hash.replace(/^#/, "").trim();
      if (!rawHash) return;
      for (const layer of layersRef.current.values()) {
        if (layer.id === rawHash) {
          goToInstant(layer.index);
          return;
        }
      }
    };

    const rafId = window.requestAnimationFrame(jumpToHash);
    const lateTimer = window.setTimeout(jumpToHash, 120);
    window.addEventListener("hashchange", jumpToHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(lateTimer);
      window.removeEventListener("hashchange", jumpToHash);
    };
  }, [pinned, goToInstant]);

  const registerLayer = useCallback(
    (layer: RegisteredLayer) => {
      layersRef.current.set(layer.index, layer);
      if (!pinned) return;

      const rawHash =
        typeof window !== "undefined"
          ? window.location.hash.replace(/^#/, "").trim()
          : "";
      if (rawHash && layer.id === rawHash && activeIndexRef.current !== layer.index) {
        goToInstant(layer.index);
        return;
      }

      if (layer.index === activeIndexRef.current) {
        registerChapter("qc-deck-active", layer.theme, true, 9999);
      }
    },
    [pinned, registerChapter, goToInstant],
  );

  const unregisterLayer = useCallback((index: number) => {
    layersRef.current.delete(index);
  }, []);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (!pinned) return;
      const clamped = Math.max(0, Math.min(total - 1, nextIndex));
      const current = activeIndexRef.current;
      if (clamped === current || busyRef.current) return;

      const movingForward = clamped > current;
      const targetLayer = layersRef.current.get(clamped);

      // Always present an incoming forward section cleanly from its top
      if (movingForward && targetLayer?.scroller) {
        targetLayer.scroller.scrollTop = 0;
      }

      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
      }
      if (navFlipTimerRef.current !== null) {
        window.clearTimeout(navFlipTimerRef.current);
      }

      const slideMs = Math.round(DECK_SLIDE_DURATION_SEC * 1000);
      const now = performance.now();

      busyRef.current = true;
      cooldownHardEndRef.current = now + slideMs + 320;
      edgeArrivedAtRef.current = { edge: null, at: 0 };

      activeIndexRef.current = clamped;
      setHasNavigated(true);
      setActiveIndex(clamped);

      // Flip floating Liquid Glass Navbar contrast cleanly halfway through the slide (LemFi NAV_FLIP)
      if (targetLayer) {
        navFlipTimerRef.current = window.setTimeout(() => {
          registerChapter("qc-deck-active", targetLayer.theme, true, 9999);
          navFlipTimerRef.current = null;
        }, Math.round(slideMs * 0.45));
      }

      busyTimerRef.current = window.setTimeout(() => {
        busyRef.current = false;
        busyTimerRef.current = null;
      }, slideMs + 20);
    },
    [pinned, total, registerChapter],
  );

  // Wheel + Keyboard discrete single-page chapter controller
  useEffect(() => {
    if (!pinned || typeof window === "undefined") return;

    const SINGLE_SCREEN_SLOP = 48;
    const EDGE_SLOP = 3;
    const EDGE_DWELL_MS = 120;

    const handleWheel = (e: WheelEvent) => {
      if (isModalOrBlocked(e.target)) return;
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const absDelta = Math.abs(e.deltaY);
      if (absDelta < 2) return;

      const now = performance.now();

      // 1. Mid-transition: swallow all wheel events so the 620ms sweep stays crisp
      if (busyRef.current) {
        e.preventDefault();
        lastWheelAtRef.current = now;
        lastAbsDeltaRef.current = absDelta;
        return;
      }

      // 2. Post-transition macOS trackpad inertia absorber
      if (now < cooldownHardEndRef.current) {
        const paused = now - lastWheelAtRef.current > 105;
        const freshDeliberateFlick =
          absDelta > lastAbsDeltaRef.current * 1.4 + 10;
        if (!paused && !freshDeliberateFlick) {
          e.preventDefault();
          lastWheelAtRef.current = now;
          lastAbsDeltaRef.current = absDelta;
          return;
        }
        cooldownHardEndRef.current = 0;
      }

      const timeSinceLastWheel = now - lastWheelAtRef.current;
      lastWheelAtRef.current = now;
      lastAbsDeltaRef.current = absDelta;

      const curIndex = activeIndexRef.current;
      const curLayer = layersRef.current.get(curIndex);
      const scroller = curLayer?.scroller;
      const dir: 1 | -1 = e.deltaY > 0 ? 1 : -1;

      if (!scroller) {
        if (dir === 1 && curIndex < total - 1) {
          e.preventDefault();
          goTo(curIndex + 1);
        } else if (dir === -1 && curIndex > 0) {
          e.preventDefault();
          goTo(curIndex - 1);
        }
        return;
      }

      const maxScroll = Math.max(
        0,
        scroller.scrollHeight - scroller.clientHeight,
      );
      const isSingleScreen = maxScroll <= SINGLE_SCREEN_SLOP;

      // Single-screen chapter: instant 0ms LemFi page flip on the very first scroll gesture
      if (isSingleScreen) {
        if (dir === 1 && curIndex < total - 1) {
          e.preventDefault();
          goTo(curIndex + 1);
        } else if (dir === -1 && curIndex > 0) {
          e.preventDefault();
          goTo(curIndex - 1);
        }
        return;
      }

      // Tall multi-beat chapter: allow fast native scroll inside, snap cleanly at top/bottom edges
      const atBottom = scroller.scrollTop >= maxScroll - EDGE_SLOP;
      const atTop = scroller.scrollTop <= EDGE_SLOP;

      if (dir === 1 && atBottom && curIndex < total - 1) {
        e.preventDefault();
        // If user just slammed into the bottom edge mid-flick, require a brief 120ms pause
        // or fresh flick so momentum from scrolling to the last card doesn't accidentally eject them
        if (edgeArrivedAtRef.current.edge !== "bottom") {
          edgeArrivedAtRef.current = { edge: "bottom", at: now };
          if (timeSinceLastWheel > 120) {
            goTo(curIndex + 1);
          }
          return;
        }
        if (
          now - edgeArrivedAtRef.current.at >= EDGE_DWELL_MS ||
          timeSinceLastWheel > 100
        ) {
          goTo(curIndex + 1);
        }
        return;
      }

      if (dir === -1 && atTop && curIndex > 0) {
        e.preventDefault();
        if (edgeArrivedAtRef.current.edge !== "top") {
          edgeArrivedAtRef.current = { edge: "top", at: now };
          if (timeSinceLastWheel > 120) {
            goTo(curIndex - 1);
          }
          return;
        }
        if (
          now - edgeArrivedAtRef.current.at >= EDGE_DWELL_MS ||
          timeSinceLastWheel > 100
        ) {
          goTo(curIndex - 1);
        }
        return;
      }

      // Scrolling freely inside the tall chapter — reset edge dwell state
      edgeArrivedAtRef.current = { edge: null, at: 0 };
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOrBlocked(e.target) || isEditableElement(e.target)) return;

      const curIndex = activeIndexRef.current;
      const scroller = layersRef.current.get(curIndex)?.scroller;

      if (e.key === "Home") {
        e.preventDefault();
        const first = layersRef.current.get(0)?.scroller;
        if (first) first.scrollTop = 0;
        goTo(0);
        return;
      }

      if (e.key === "End") {
        e.preventDefault();
        goTo(total - 1);
        return;
      }

      const maxScroll = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : 0;
      const atBottom = !scroller || scroller.scrollTop >= maxScroll - 8;
      const atTop = !scroller || scroller.scrollTop <= 8;

      if (e.key === "PageDown") {
        e.preventDefault();
        if (scroller && !atBottom && maxScroll > 48) {
          scroller.scrollBy({
            top: Math.round(scroller.clientHeight * 0.85),
            behavior: "smooth",
          });
        } else if (curIndex < total - 1) {
          goTo(curIndex + 1);
        }
      } else if (e.key === "ArrowDown") {
        if (scroller && !atBottom && maxScroll > 48) {
          e.preventDefault();
          scroller.scrollBy({ top: 120, behavior: "smooth" });
        } else if (curIndex < total - 1) {
          e.preventDefault();
          goTo(curIndex + 1);
        }
      } else if (e.key === "PageUp") {
        e.preventDefault();
        if (scroller && !atTop && maxScroll > 48) {
          scroller.scrollBy({
            top: -Math.round(scroller.clientHeight * 0.85),
            behavior: "smooth",
          });
        } else if (curIndex > 0) {
          goTo(curIndex - 1);
        }
      } else if (e.key === "ArrowUp") {
        if (scroller && !atTop && maxScroll > 48) {
          e.preventDefault();
          scroller.scrollBy({ top: -120, behavior: "smooth" });
        } else if (curIndex > 0) {
          e.preventDefault();
          goTo(curIndex - 1);
        }
      }
    };

    const handleGoToEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string; index?: number }>)
        .detail;
      if (!detail) return;
      if (typeof detail.index === "number") {
        goTo(detail.index);
        return;
      }
      if (detail.id) {
        for (const layer of layersRef.current.values()) {
          if (layer.id === detail.id) {
            goTo(layer.index);
            return;
          }
        }
      }
    };

    const TOUCH_EDGE_SLOP = 14;
    const TOUCH_SWIPE_THRESHOLD = 40;
    const touchState = {
      active: false,
      startX: 0,
      startY: 0,
      startedAtTop: false,
      startedAtBottom: false,
      isSingleScreen: false,
      triggered: false,
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        touchState.active = false;
        return;
      }
      if (
        isModalOrBlocked(e.target) ||
        isEditableElement(e.target) ||
        (e.target instanceof Element &&
          Boolean(e.target.closest('input[type="range"]')))
      ) {
        touchState.active = false;
        return;
      }

      const touch = e.touches[0];
      const curIndex = activeIndexRef.current;
      const scroller = layersRef.current.get(curIndex)?.scroller;
      const maxScroll = scroller
        ? Math.max(0, scroller.scrollHeight - scroller.clientHeight)
        : 0;

      touchState.active = true;
      touchState.startX = touch.clientX;
      touchState.startY = touch.clientY;
      touchState.isSingleScreen = !scroller || maxScroll <= SINGLE_SCREEN_SLOP;
      touchState.startedAtTop =
        !scroller || scroller.scrollTop <= TOUCH_EDGE_SLOP;
      touchState.startedAtBottom =
        !scroller || scroller.scrollTop >= maxScroll - TOUCH_EDGE_SLOP;
      touchState.triggered = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchState.active || touchState.triggered || e.touches.length !== 1) {
        return;
      }

      const touch = e.touches[0];
      // Positive deltaY = finger moving upward = scrolling forward (down the page)
      const deltaY = touchState.startY - touch.clientY;
      const absDeltaY = Math.abs(deltaY);
      const absDeltaX = Math.abs(touch.clientX - touchState.startX);

      // Ignore primarily horizontal gestures (carousels, marquees, sliders)
      if (absDeltaX > absDeltaY * 1.15) return;

      if (busyRef.current) {
        e.preventDefault();
        return;
      }

      const curIndex = activeIndexRef.current;
      const pullingForward =
        deltaY > 0 &&
        curIndex < total - 1 &&
        (touchState.isSingleScreen || touchState.startedAtBottom);
      const pullingBackward =
        deltaY < 0 &&
        curIndex > 0 &&
        (touchState.isSingleScreen || touchState.startedAtTop);

      if (!pullingForward && !pullingBackward) {
        return;
      }

      // Prevent iOS/Android rubber-banding or pull-to-refresh when swiping across a chapter edge
      e.preventDefault();

      if (absDeltaY >= TOUCH_SWIPE_THRESHOLD) {
        touchState.triggered = true;
        goTo(curIndex + (pullingForward ? 1 : -1));
      }
    };

    const handleTouchEnd = () => {
      touchState.active = false;
      touchState.triggered = false;
    };

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("qc:deck-goto", handleGoToEvent);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel, { capture: true });
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("qc:deck-goto", handleGoToEvent);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [pinned, total, goTo]);

  useEffect(() => {
    return () => {
      if (busyTimerRef.current !== null) {
        window.clearTimeout(busyTimerRef.current);
      }
      if (navFlipTimerRef.current !== null) {
        window.clearTimeout(navFlipTimerRef.current);
      }
    };
  }, []);

  const contextValue = useMemo<ChapterDeckContextValue>(
    () => ({
      pinned,
      activeIndex,
      total,
      goTo,
      registerLayer,
      unregisterLayer,
    }),
    [pinned, activeIndex, total, goTo, registerLayer, unregisterLayer],
  );

  return (
    <ChapterDeckContext.Provider value={contextValue}>
      <div
        ref={deckRootRef}
        data-chapter-deck={pinned ? "pinned" : "flow"}
        data-deck-ready={deckReady ? "true" : "false"}
        data-deck-multi={total > 1 ? "true" : "false"}
        data-deck-animated={hasNavigated ? "true" : "false"}
        className={
          pinned ? "relative h-[100dvh] w-full overflow-clip" : "relative w-full"
        }
      >
        {childArray.map((child, index) => (
          <ChapterDeckSlotContext.Provider
            key={index}
            value={{ index, total }}
          >
            {child}
          </ChapterDeckSlotContext.Provider>
        ))}
      </div>
    </ChapterDeckContext.Provider>
  );
}
