"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { qcModalDialog, qcModalOverlay, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";
import { useTactileSound } from "@/hooks/useTactileSound";
import { SearchIcon } from "@/components/icons/SearchIcon";
import { CloseIcon } from "@/components/icons/CloseIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";

export interface KineticWheelOption {
  id: string;
  label: string;
  /** Optional short pill badge rendered before the label (e.g. "EN", "PCM", "CAD") */
  badge?: string;
  /** Optional custom leading visual (e.g. <CircularFlag />) */
  leading?: ReactNode;
  /** Extra keywords matched during instant header search */
  keywords?: string[];
  /** Use geometric diacritic fallback font (e.g. Yorùbá, Igbo) */
  useDiacriticFont?: boolean;
}

export interface KineticWheelTab {
  id: string;
  label: string;
  /** Accent badge shown next to the tab label, e.g. "(CAD)" or "(EN)" */
  badge?: string;
}

export interface KineticWheelSummary {
  leading?: ReactNode;
  primary: string;
  secondary?: string;
  key?: string;
}

export interface KineticWheelModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Options rendered in the active wheel */
  options: KineticWheelOption[];
  /** Currently highlighted/selected option ID in the active wheel */
  value: string;
  /** Called whenever the active wheel option changes (scroll snap, click, or arrow keys) */
  onChange: (optionId: string) => void;
  /** Called when the user clicks Apply or presses Enter */
  onApply: () => void;
  /** Optional segmented tabs (e.g. Country / Language) */
  tabs?: KineticWheelTab[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  /** Live bottom summary readout paired with the Apply button */
  summary: KineticWheelSummary;
  applyLabel?: string;
  searchPlaceholder?: string;
  noResultsLabel?: string;
  closeAriaLabel?: string;
  searchAriaLabel?: string;
  /** Typography sizing mode for wheel items */
  itemSize?: "lg" | "md";
}

const WHEEL_HEIGHT = 294;
const ITEM_HEIGHT = 54;
const WHEEL_SPACER = (WHEEL_HEIGHT - ITEM_HEIGHT) / 2;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface WheelRowProps {
  option: KineticWheelOption;
  index: number;
  isActive: boolean;
  scrollY: MotionValue<number>;
  prefersReducedMotion: boolean;
  itemSize: "lg" | "md";
  onSelect: (index: number, id: string) => void;
}

function WheelRow({
  option,
  index,
  isActive,
  scrollY,
  prefersReducedMotion,
  itemSize,
  onSelect,
}: WheelRowProps) {
  const distance = useTransform(
    scrollY,
    (latestY) => (latestY - index * ITEM_HEIGHT) / ITEM_HEIGHT,
  );

  const scale = useTransform(
    distance,
    [-2.6, -2, -1, 0, 1, 2, 2.6],
    prefersReducedMotion
      ? [1, 1, 1, 1, 1, 1, 1]
      : [0.6, 0.68, 0.8, 1, 0.8, 0.68, 0.6],
  );

  const opacity = useTransform(
    distance,
    [-2.6, -2, -1, 0, 1, 2, 2.6],
    prefersReducedMotion
      ? [0.45, 0.55, 0.7, 1, 0.7, 0.55, 0.45]
      : [0.14, 0.28, 0.52, 1, 0.52, 0.28, 0.14],
  );

  const blurFilter = useTransform(distance, (d) => {
    if (prefersReducedMotion) return "blur(0px)";
    const abs = Math.abs(d);
    if (abs < 0.4) return "blur(0px)";
    if (abs < 1.35) return "blur(0.2px)";
    if (abs < 2.2) return "blur(0.6px)";
    return "blur(0.95px)";
  });

  return (
    <button
      type="button"
      role="option"
      aria-selected={isActive}
      tabIndex={-1}
      onClick={() => onSelect(index, option.id)}
      style={{ height: ITEM_HEIGHT }}
      className={cn(
        "group flex w-full cursor-pointer items-center text-left transition-colors duration-100 hover:bg-[#111319]/[0.028] outline-none focus-visible:ring-0",
        itemSize === "md"
          ? "pl-[52px] pr-5 sm:pl-[68px] sm:pr-7"
          : "pl-[80px] pr-6 sm:pl-[104px] sm:pr-7",
      )}
    >
      <motion.span
        style={{
          scale,
          opacity,
          filter: blurFilter,
          transformOrigin: "left center",
        }}
        className="flex w-full min-w-0 items-center gap-[10px] sm:gap-[12px]"
      >
        {option.leading && (
          <span className="inline-flex shrink-0 items-center justify-center">
            {option.leading}
          </span>
        )}

        {option.badge && (
          <span
            className={cn(
              "inline-flex h-[26px] min-w-[38px] shrink-0 items-center justify-center rounded-[8px] border px-2 text-[11px] leading-[14px] font-bold transition-colors duration-150 sm:text-[12px]",
              isActive
                ? "border-[#FC4E04]/35 bg-[#FFF4ED] text-[#D43B00]"
                : "border-[#E5E5E5] bg-[#F5F5F5] text-[#525252]",
            )}
          >
            {option.badge}
          </span>
        )}

        <span
          className={cn(
            "min-w-0 text-[#111319] transition-colors",
            itemSize === "lg"
              ? "truncate text-[26px] leading-[34px] tracking-[-0.7px] sm:text-[32px] sm:leading-[38px]"
              : "line-clamp-2 text-[17px] leading-[21px] tracking-[-0.3px] sm:line-clamp-1 sm:whitespace-nowrap sm:text-[23px] sm:leading-[28px] sm:tracking-[-0.5px]",
            isActive ? "font-extrabold" : "font-bold",
            option.useDiacriticFont && "font-diacritic",
          )}
        >
          {option.label}
        </span>
      </motion.span>
    </button>
  );
}

/**
 * Quick Collect Site-Wide Dropdown Standard — Kinetic Magnifying Scroll-Wheel Modal
 *
 * Implements Figma 474:1259 (Country) & 474:1391 (Language):
 * - Native <dialog> opened via showModal() with focus management, scroll lock & animated exit
 * - 3 seamless input modes: full-row direct click, silky trackpad/wheel + settle snap + keyboard arrows,
 *   and instant search filtering
 * - Ultra-snappy focal selector arrow kick (~130ms, never disappears) + Web Audio crown ticks
 * - Clean unblurred list & zero-movement fallback under prefers-reduced-motion
 */
export function KineticWheelModal({
  open,
  onClose,
  title,
  options,
  value,
  onChange,
  onApply,
  tabs,
  activeTabId,
  onTabChange,
  summary,
  applyLabel = "Apply",
  searchPlaceholder = "Search...",
  noResultsLabel = "No matching options",
  closeAriaLabel = "Close modal",
  searchAriaLabel = "Toggle search",
  itemSize = "lg",
}: KineticWheelModalProps) {
  const titleId = useId();
  const tabLayoutId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreFocusOnCloseRef = useRef(false);
  const searchIconRef = useRef<AnimatedIconHandle | null>(null);
  const closeIconRef = useRef<AnimatedIconHandle | null>(null);

  const [arrowScope, animateArrow] = useAnimate();

  const animRafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const isAnimatingScrollRef = useRef(false);
  const lastSelectedIdRef = useRef<string>(value);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const { playWheelTick, playTap, playConfirm } = useTactileSound();

  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      if (opt.label.toLowerCase().includes(q)) return true;
      if (opt.badge?.toLowerCase().includes(q)) return true;
      if (opt.id.toLowerCase().includes(q)) return true;
      return opt.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
    });
  }, [options, searchQuery]);

  const activeIndex = useMemo(() => {
    const idx = filteredOptions.findIndex((o) => o.id === value);
    return idx >= 0 ? idx : 0;
  }, [filteredOptions, value]);

  // Single shared scrollY MotionValue for all WheelRows (zero mount-race, instant sync on open/tab switch)
  const scrollY = useMotionValue(activeIndex * ITEM_HEIGHT);

  const nudgeFocalArrow = useCallback(() => {
    if (!arrowScope.current || prefersReducedMotion) return;
    // Ultra-snappy ~130ms spring kick that stays 100% visible (never fades out or lags)
    animateArrow(
      arrowScope.current,
      { x: [0, 4.5, 0] },
      { duration: 0.14, ease: [0.22, 1, 0.36, 1] },
    );
  }, [animateArrow, arrowScope, prefersReducedMotion]);

  const cancelScrollAnimations = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    isAnimatingScrollRef.current = false;
  }, []);

  // Synchronize native <dialog> showModal() lifecycle + body scroll lock + focus restore
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      const activeEl =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      previousFocusRef.current = activeEl;
      let openedViaKeyboard = false;
      try {
        openedViaKeyboard = Boolean(activeEl?.matches(":focus-visible"));
      } catch {
        openedViaKeyboard = false;
      }
      restoreFocusOnCloseRef.current = openedViaKeyboard;
      if (!openedViaKeyboard) {
        activeEl?.blur();
      }

      if (!dialog.open) {
        dialog.showModal();
      }
      setIsDialogVisible(true);

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const focusTimer = window.requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true });
      });

      return () => {
        window.cancelAnimationFrame(focusTimer);
        document.body.style.overflow = previousOverflow;
      };
    } else {
      cancelScrollAnimations();
      setIsDialogVisible(false);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }, [open, cancelScrollAnimations]);

  useEffect(() => {
    return () => cancelScrollAnimations();
  }, [cancelScrollAnimations]);

  const handleExitComplete = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    if (restoreFocusOnCloseRef.current) {
      previousFocusRef.current?.focus({ preventScroll: true });
    }
    previousFocusRef.current = null;
    restoreFocusOnCloseRef.current = false;
  }, []);

  // Intercept native Escape cancel event so exit animation completes cleanly
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (searchOpen && searchQuery) {
        setSearchQuery("");
        return;
      }
      restoreFocusOnCloseRef.current = true;
      onClose();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose, searchOpen, searchQuery]);

  // Deterministic fast rAF glide (170ms) — never fights user input or hangs past a timeout
  const scrollToIndex = useCallback(
    (
      index: number,
      mode: "instant" | "smooth" = "smooth",
      durationMs = 170,
    ) => {
      const container = scrollContainerRef.current;
      const clamped = Math.max(0, Math.min(filteredOptions.length - 1, index));
      const targetTop = clamped * ITEM_HEIGHT;

      cancelScrollAnimations();

      if (!container) {
        scrollY.set(targetTop);
        return;
      }

      if (mode === "instant" || prefersReducedMotion) {
        isAnimatingScrollRef.current = true;
        container.scrollTop = targetTop;
        scrollY.set(targetTop);
        // Release flag on next microtask after any synchronous scroll event
        window.requestAnimationFrame(() => {
          isAnimatingScrollRef.current = false;
        });
        return;
      }

      const startTop = container.scrollTop;
      const delta = targetTop - startTop;
      if (Math.abs(delta) < 0.75) {
        container.scrollTop = targetTop;
        scrollY.set(targetTop);
        return;
      }

      isAnimatingScrollRef.current = true;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const currentTop = startTop + delta * easeOutCubic(progress);

        container.scrollTop = currentTop;
        scrollY.set(currentTop);

        if (progress < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          container.scrollTop = targetTop;
          scrollY.set(targetTop);
          animRafRef.current = null;
          isAnimatingScrollRef.current = false;
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [filteredOptions.length, prefersReducedMotion, cancelScrollAnimations, scrollY],
  );

  // Snap instantly on open, tab switch, or search filter change
  useLayoutEffect(() => {
    if (!open || !isDialogVisible) return;
    lastSelectedIdRef.current = value;
    scrollToIndex(activeIndex, "instant");
    const raf = window.requestAnimationFrame(() => {
      scrollToIndex(activeIndex, "instant");
    });
    return () => window.cancelAnimationFrame(raf);
    // Intentionally triggered when visibility, tab, or search changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isDialogVisible, activeTabId, searchQuery]);

  // Keep wheel aligned if parent resets `value` externally (e.g. draft state sync on open)
  useEffect(() => {
    if (!open || !isDialogVisible) return;
    if (value !== lastSelectedIdRef.current) {
      lastSelectedIdRef.current = value;
      scrollToIndex(activeIndex, "instant");
    }
  }, [open, isDialogVisible, value, activeIndex, scrollToIndex]);

  // Reset search when switching tabs
  useEffect(() => {
    setSearchQuery("");
    setSearchOpen(false);
  }, [activeTabId]);

  // Focus search input when toggled open
  useEffect(() => {
    if (searchOpen) {
      const timer = window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(timer);
    }
  }, [searchOpen]);

  // User manual scroll/touch immediately cancels any programmatic glide so input feels instant
  const handleUserScrollStart = useCallback(() => {
    if (isAnimatingScrollRef.current) {
      cancelScrollAnimations();
    }
  }, [cancelScrollAnimations]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || filteredOptions.length === 0) return;

    const currentTop = container.scrollTop;
    scrollY.set(currentTop);

    // Programmatic rAF glide already committed the target selection
    if (isAnimatingScrollRef.current) return;

    const rawIndex = Math.round(currentTop / ITEM_HEIGHT);
    const clampedIndex = Math.max(
      0,
      Math.min(filteredOptions.length - 1, rawIndex),
    );
    const nextOption = filteredOptions[clampedIndex];

    if (nextOption && nextOption.id !== lastSelectedIdRef.current) {
      lastSelectedIdRef.current = nextOption.id;
      onChange(nextOption.id);
      playWheelTick();
      nudgeFocalArrow();
    }

    // Smooth settle snap 95ms after user finishes wheel/trackpad/touch scrolling
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      const el = scrollContainerRef.current;
      if (!el || isAnimatingScrollRef.current) return;
      const finalIdx = Math.max(
        0,
        Math.min(filteredOptions.length - 1, Math.round(el.scrollTop / ITEM_HEIGHT)),
      );
      const finalOpt = filteredOptions[finalIdx];
      if (finalOpt && finalOpt.id !== lastSelectedIdRef.current) {
        lastSelectedIdRef.current = finalOpt.id;
        onChange(finalOpt.id);
        playWheelTick();
        nudgeFocalArrow();
      }
      const targetTop = finalIdx * ITEM_HEIGHT;
      if (Math.abs(el.scrollTop - targetTop) > 0.75) {
        scrollToIndex(finalIdx, "smooth", 130);
      }
    }, 95);
  }, [
    filteredOptions,
    onChange,
    playWheelTick,
    nudgeFocalArrow,
    scrollToIndex,
    scrollY,
  ]);

  const handleRowSelect = useCallback(
    (index: number, id: string) => {
      const changed = id !== lastSelectedIdRef.current;
      lastSelectedIdRef.current = id;
      onChange(id);
      scrollToIndex(index, "smooth", 170);
      if (changed) {
        playWheelTick();
        nudgeFocalArrow();
      } else {
        playTap();
      }
    },
    [onChange, scrollToIndex, playWheelTick, nudgeFocalArrow, playTap],
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (filteredOptions.length === 0) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIdx = Math.min(filteredOptions.length - 1, activeIndex + 1);
        const nextOpt = filteredOptions[nextIdx];
        if (nextOpt) handleRowSelect(nextIdx, nextOpt.id);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIdx = Math.max(0, activeIndex - 1);
        const prevOpt = filteredOptions[prevIdx];
        if (prevOpt) handleRowSelect(prevIdx, prevOpt.id);
      } else if (event.key === "Home") {
        event.preventDefault();
        const firstOpt = filteredOptions[0];
        if (firstOpt) handleRowSelect(0, firstOpt.id);
      } else if (event.key === "End") {
        event.preventDefault();
        const lastIdx = filteredOptions.length - 1;
        const lastOpt = filteredOptions[lastIdx];
        if (lastOpt) handleRowSelect(lastIdx, lastOpt.id);
      } else if (event.key === "Enter") {
        const target = event.target as HTMLElement;
        if (target.tagName === "BUTTON") return;
        event.preventDefault();
        playConfirm();
        onApply();
      }
    },
    [filteredOptions, activeIndex, handleRowSelect, playConfirm, onApply],
  );

  const handleApplyClick = useCallback(() => {
    playConfirm();
    onApply();
  }, [playConfirm, onApply]);

  const handleTabSwitch = useCallback(
    (tabId: string) => {
      if (tabId === activeTabId) return;
      cancelScrollAnimations();
      playTap();
      onTabChange?.(tabId);
    },
    [activeTabId, cancelScrollAnimations, onTabChange, playTap],
  );

  const handleSearchToggle = useCallback(() => {
    playTap();
    searchIconRef.current?.startAnimation();
    setSearchOpen((prev) => {
      if (prev) setSearchQuery("");
      return !prev;
    });
  }, [playTap]);

  const handleCloseClick = useCallback(() => {
    playTap();
    closeIconRef.current?.startAnimation();
    onClose();
  }, [onClose, playTap]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="qc-dialog fixed inset-0 z-[400] h-dvh w-dvw overflow-hidden bg-transparent"
    >
      <AnimatePresence onExitComplete={handleExitComplete}>
        {isDialogVisible && (
          <div className="fixed inset-0 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop scrim */}
            <motion.div
              aria-hidden="true"
              onClick={handleCloseClick}
              initial={prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.initial}
              animate={prefersReducedMotion ? { opacity: 1 } : qcModalOverlay.animate}
              exit={prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.exit}
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalOverlay.transition
              }
              className="fixed inset-0 bg-black/60 backdrop-blur-[4px]"
            />

            {/* Modal card (520px default, 660px wide for long-label pickers like Help Center topics) */}
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              onKeyDown={handleKeyDown}
              initial={prefersReducedMotion ? { opacity: 0 } : qcModalDialog.initial}
              animate={prefersReducedMotion ? { opacity: 1 } : qcModalDialog.animate}
              exit={prefersReducedMotion ? { opacity: 0 } : qcModalDialog.exit}
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalDialog.transition
              }
              className={cn(
                "relative z-10 flex w-full flex-col overflow-hidden rounded-[28px]",
                itemSize === "md" ? "max-w-[660px]" : "max-w-[520px]",
                "border border-[#E5E5E5] bg-white outline-none",
                "shadow-[0_4px_12px_0_rgba(15,18,26,0.06),0_24px_48px_-8px_rgba(15,18,26,0.14)]",
              )}
            >
              {/* Top Bar (Search · Title · Close) */}
              <div className="flex items-center justify-between px-[23px] pt-[19px]">
                <button
                  type="button"
                  onClick={handleSearchToggle}
                  aria-label={searchAriaLabel}
                  aria-expanded={searchOpen}
                  className={cn(
                    "inline-flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors",
                    searchOpen
                      ? "border-[#111319] bg-[#111319] text-white"
                      : "border-[#EBEBEB] bg-[#F5F5F5] text-[#111319] hover:bg-[#EBEBEB]",
                  )}
                >
                  <SearchIcon ref={searchIconRef} size={16} trigger="hover" />
                </button>

                <h2
                  id={titleId}
                  className="text-[15px] leading-[20px] font-bold tracking-[-0.15px] text-[#111319]"
                >
                  {title}
                </h2>

                <button
                  type="button"
                  onClick={handleCloseClick}
                  aria-label={closeAriaLabel}
                  className="inline-flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EBEBEB] bg-[#F5F5F5] text-[#111319] transition-colors hover:bg-[#EBEBEB]"
                >
                  <CloseIcon ref={closeIconRef} size={15} trigger="hover" />
                </button>
              </div>

              {/* Optional Inline Search Input */}
              <AnimatePresence initial={false}>
                {searchOpen && (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, marginTop: 0 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, height: "auto", marginTop: 12 }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, marginTop: 0 }
                    }
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden px-[23px] py-[1px]"
                  >
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        const nextQ = e.target.value;
                        setSearchQuery(nextQ);
                        const trimmed = nextQ.trim().toLowerCase();
                        if (trimmed) {
                          const firstMatch = options.find(
                            (opt) =>
                              opt.label.toLowerCase().includes(trimmed) ||
                              opt.badge?.toLowerCase().includes(trimmed) ||
                              opt.keywords?.some((k) =>
                                k.toLowerCase().includes(trimmed),
                              ),
                          );
                          if (firstMatch && firstMatch.id !== value) {
                            lastSelectedIdRef.current = firstMatch.id;
                            onChange(firstMatch.id);
                          }
                        }
                      }}
                      placeholder={searchPlaceholder}
                      className="qc-search-input h-[40px] w-full rounded-full border border-[#D4D4D4] bg-[#FAFAFA] px-4 text-[14px] text-[#111319] placeholder:text-[#737373] transition-colors focus:border-[#A3A3A3] focus:bg-white focus:outline-none focus:shadow-none focus-visible:shadow-none"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Optional Segmented Mode Switcher (Country / Language) */}
              {tabs && tabs.length > 0 && (
                <div className="px-[23px] pt-[12px]">
                  <div
                    role="tablist"
                    aria-label={title}
                    className="flex h-[42px] gap-[4px] rounded-full border border-[#EBEBEB] bg-[#F5F5F5] p-[3px]"
                  >
                    {tabs.map((tab) => {
                      const isTabActive = tab.id === activeTabId;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isTabActive}
                          onClick={() => handleTabSwitch(tab.id)}
                          className="relative flex flex-1 cursor-pointer items-center justify-center gap-[6px] rounded-full outline-none"
                        >
                          {isTabActive && (
                            <motion.span
                              layoutId={`qc-wheel-tab-${tabLayoutId}`}
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.01 }
                                  : qcSpring.snappy
                              }
                              className="absolute inset-0 rounded-full bg-white shadow-[0_2px_6px_0_rgba(15,18,26,0.08)]"
                            />
                          )}
                          <span
                            className={cn(
                              "relative z-10 text-[13px] leading-[16px] transition-colors",
                              isTabActive
                                ? "font-bold text-[#111319]"
                                : "font-normal text-[#737373]",
                            )}
                          >
                            {tab.label}
                          </span>
                          {tab.badge && (
                            <span
                              className={cn(
                                "relative z-10 text-[12px] leading-[14px] font-bold transition-colors",
                                isTabActive
                                  ? "text-[#D43B00]"
                                  : "text-[#A3A3A3]",
                              )}
                            >
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Kinetic Magnifying Scroll-Wheel Stage (294px) */}
              <div
                className="relative mt-[8px] w-full overflow-hidden"
                style={{ height: WHEEL_HEIGHT }}
              >
                {/* Fixed Left Focal Arrow Indicator (Ultra-snappy 140ms kick, always crisp & visible) */}
                {filteredOptions.length > 0 && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute top-1/2 z-20 flex -translate-y-1/2 items-center text-[#111319]",
                      itemSize === "md"
                        ? "left-[20px] sm:left-[32px]"
                        : "left-[46px] sm:left-[68px]",
                    )}
                  >
                    <svg
                      ref={arrowScope}
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="inline-block select-none will-change-transform"
                    >
                      <line x1="4.5" y1="12" x2="18.5" y2="12" />
                      <polyline points="13.2 6.5 19 12 13.2 17.5" />
                    </svg>
                  </div>
                )}

                {filteredOptions.length > 0 ? (
                  <div
                    ref={scrollContainerRef}
                    role="listbox"
                    aria-label={title}
                    onScroll={handleScroll}
                    onWheel={handleUserScrollStart}
                    onTouchStart={handleUserScrollStart}
                    className="qc-no-scrollbar h-full w-full overflow-y-auto overscroll-contain"
                    style={{
                      paddingTop: WHEEL_SPACER,
                      paddingBottom: WHEEL_SPACER,
                    }}
                  >
                    {filteredOptions.map((option, index) => (
                      <WheelRow
                        key={option.id}
                        option={option}
                        index={index}
                        isActive={option.id === value}
                        scrollY={scrollY}
                        prefersReducedMotion={prefersReducedMotion}
                        itemSize={itemSize}
                        onSelect={handleRowSelect}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center px-6 text-center text-[14px] text-[#737373]">
                    {noResultsLabel}
                  </div>
                )}

                {/* Top & Bottom White Gradient Fade Masks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[56px] bg-gradient-to-b from-white via-white/75 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[56px] bg-gradient-to-t from-white via-white/75 to-transparent"
                />
              </div>

              {/* Bottom Paired Selection Summary Capsule + Apply CTA */}
              <div className="px-[23px] pt-[12px] pb-[20px]">
                <div className="flex min-h-[66px] items-center justify-between gap-3 rounded-[20px] border border-[#E5E5E5] bg-[#FAFAFA] py-[12px] pr-[12px] pl-[14px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={
                        summary.key ?? `${summary.primary}-${summary.secondary}`
                      }
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: -4 }
                      }
                      transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
                      className="flex min-w-0 items-center gap-[10px]"
                    >
                      {summary.leading && (
                        <span className="inline-flex shrink-0 items-center">
                          {summary.leading}
                        </span>
                      )}
                      <div className="flex min-w-0 flex-col gap-[2px]">
                        <p className="text-[13.5px] leading-[18px] font-bold text-[#111319]">
                          {summary.primary}
                        </p>
                        {summary.secondary && (
                          <p className="text-[12px] leading-[17px] text-[#737373]">
                            {summary.secondary}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <button
                    type="button"
                    onClick={handleApplyClick}
                    className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-[20px] py-[10px] text-[13px] leading-[16px] font-normal text-white transition-colors hover:bg-[#E04300] active:scale-[0.98]"
                  >
                    {applyLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
