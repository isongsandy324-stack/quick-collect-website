"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useFxRates } from "@/context/FxRatesContext";
import type { TranslationKey } from "@/lib/i18n";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { formatMoneyInput, formatRate } from "@/lib/fx";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

interface AppBeat {
  index: number;
  code: string;
  pillKey: TranslationKey;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  screenSrc: string;
  screenAlt: string;
  durationMs: number;
}

const APP_BEATS: AppBeat[] = [
  {
    index: 0,
    code: "01",
    pillKey: "transfers.app.beat1Pill",
    titleKey: "transfers.app.beat1Title",
    descKey: "transfers.app.beat1Body",
    screenSrc: "/images/international-transfers/app-screen-home.png",
    screenAlt: "Quick Collect Home wallet screen",
    durationMs: 2500,
  },
  {
    index: 1,
    code: "02",
    pillKey: "transfers.app.beat2Pill",
    titleKey: "transfers.app.beat2Title",
    descKey: "transfers.app.beat2Body",
    screenSrc: "/images/international-transfers/app-screen-beneficiaries.png",
    screenAlt: "Quick Collect Choose Beneficiaries screen",
    durationMs: 2600,
  },
  {
    index: 2,
    code: "03",
    pillKey: "transfers.app.beat3Pill",
    titleKey: "transfers.app.beat3Title",
    descKey: "transfers.app.beat3Body",
    screenSrc: "/images/international-transfers/app-screen-send.png",
    screenAlt: "Quick Collect Send Money screen",
    durationMs: 4200,
  },
  {
    index: 3,
    code: "04",
    pillKey: "transfers.app.beat4Pill",
    titleKey: "transfers.app.beat4Title",
    descKey: "transfers.app.beat4Body",
    screenSrc: "/images/international-transfers/app-screen-success.png",
    screenAlt: "Quick Collect Transfer Successful screen",
    durationMs: 2800,
  },
];

const TYPING_STEPS = ["1", "10", "100", "1,000", "1,000.00"] as const;
const TYPING_VALUES = [1, 10, 100, 1000, 1000] as const;
const NARRATION_FULL = "Family support";

/**
 * Translucent iOS touch-tap cursor + expanding ripple living strictly inside the OLED display
 */
function TouchCursor({
  x,
  y,
  tapping,
  visible,
}: {
  x: string;
  y: string;
  tapping: boolean;
  visible: boolean;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        left: x,
        top: y,
        opacity: visible ? 1 : 0,
        scale: tapping ? 0.84 : 1,
      }}
      transition={{
        left: { type: "spring", stiffness: 210, damping: 26 },
        top: { type: "spring", stiffness: 210, damping: 26 },
        opacity: { duration: 0.2 },
        scale: { duration: 0.14 },
      }}
      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
    >
      {/* Expanding Tap Ripple */}
      <AnimatePresence>
        {tapping && (
          <motion.span
            key="ripple"
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: 2.35, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="absolute inset-0 rounded-full border-2 border-[#FC4E04] bg-[#FC4E04]/25"
          />
        )}
      </AnimatePresence>

      {/* Frosted iOS Touch Ring */}
      <span className="relative block size-[24px] rounded-full border-[1.5px] border-[#111319]/45 bg-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.22)] backdrop-blur-[4px]">
        <span className="absolute top-1/2 left-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FC4E04]" />
      </span>
    </motion.div>
  );
}

/**
 * International Transfers · Section 3 — Inside the App Showcase (Figma 539:1559)
 * - Rock-steady backlit studio hand holding iPhone (zero zoom in/out)
 * - Exact OLED inset (`left: 31.83%, top: 19.88%, width: 36.57%, height: 60.42%`)
 * - 4-Beat seamless interactive click & live typing choreography synced with
 *   both the 4 left chapters and the bottom frosted pill dock
 */
export function InsideTheAppSection() {
  const { openDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { getRate, fetchPair } = useFxRates();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const arrowRef = useRef<AnimatedIconHandle | null>(null);

  const [activeBeat, setActiveBeat] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [beatCycleKey, setBeatCycleKey] = useState<number>(0);
  const [controlsHovered, setControlsHovered] = useState(false);

  // Beat-local interactive animation states
  const [tapPhase, setTapPhase] = useState<
    "idle" | "move" | "press" | "typing-amount" | "typing-narration" | "press-continue"
  >("idle");
  const [typedStepIdx, setTypedStepIdx] = useState<number>(4);
  const [narrationText, setNarrationText] = useState<string>("");

  // Prefetch live CAD -> NGN rate for Beat 03 & Beat 04 overlays
  useEffect(() => {
    void fetchPair("CAD", "NGN");
  }, [fetchPair]);

  const liveCadToNgn = useMemo(() => getRate("CAD", "NGN", "standard"), [getRate]);

  const currentBeat = APP_BEATS[activeBeat];
  const isAnimating =
    sectionTrigger.shouldAnimate && !controlsHovered && !prefersReducedMotion;

  const jumpToBeat = useCallback(
    (nextIdx: number) => {
      playTap();
      setDirection(nextIdx >= activeBeat ? 1 : -1);
      setActiveBeat(nextIdx);
      setBeatCycleKey((k) => k + 1);
      if (nextIdx === 2) {
        setTypedStepIdx(prefersReducedMotion ? 4 : 0);
        setNarrationText(prefersReducedMotion ? NARRATION_FULL : "");
      }
    },
    [activeBeat, playTap, prefersReducedMotion],
  );

  // Drive the 4-beat internal micro-choreography & seamless auto-advance
  useEffect(() => {
    if (prefersReducedMotion) {
      setTapPhase("idle");
      setTypedStepIdx(4);
      setNarrationText(NARRATION_FULL);
      return;
    }

    if (!isAnimating) {
      return;
    }

    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    if (activeBeat === 0) {
      // Beat 1 · Home screen -> glide onto Send button -> tap -> push to Beneficiaries
      setTapPhase("idle");
      schedule(() => setTapPhase("move"), 550);
      schedule(() => {
        setTapPhase("press");
        playTap();
      }, 1500);
      schedule(() => {
        setDirection(1);
        setActiveBeat(1);
        setBeatCycleKey((k) => k + 1);
      }, APP_BEATS[0].durationMs);
    } else if (activeBeat === 1) {
      // Beat 2 · Beneficiaries -> glide onto Sandy Isong Oluwatobi -> tap -> push to Send
      setTapPhase("idle");
      schedule(() => setTapPhase("move"), 550);
      schedule(() => {
        setTapPhase("press");
        playTap();
      }, 1550);
      schedule(() => {
        setDirection(1);
        setActiveBeat(2);
        setBeatCycleKey((k) => k + 1);
      }, APP_BEATS[1].durationMs);
    } else if (activeBeat === 2) {
      // Beat 3 · Send Money -> tap You sending -> live type 1,000.00 -> type narration -> tap Continue
      setTapPhase("move");
      setTypedStepIdx(0);
      setNarrationText("");

      schedule(() => {
        setTapPhase("typing-amount");
        playTap();
      }, 420);

      TYPING_STEPS.forEach((_, idx) => {
        schedule(() => {
          setTypedStepIdx(idx);
        }, 560 + idx * 240);
      });

      schedule(() => {
        setTapPhase("typing-narration");
      }, 1900);

      // Type "Family support" cleanly in 4 crisp chunks
      const chunks = ["Fam", "Family", "Family sup", "Family support"];
      chunks.forEach((chunk, idx) => {
        schedule(() => setNarrationText(chunk), 2080 + idx * 190);
      });

      schedule(() => {
        setTapPhase("press-continue");
        playConfirm();
      }, 3350);

      schedule(() => {
        setDirection(1);
        setActiveBeat(3);
        setBeatCycleKey((k) => k + 1);
      }, APP_BEATS[2].durationMs);
    } else {
      // Beat 4 · Transfer Successful! -> celebratory settle -> loop cleanly back to Beat 1
      setTapPhase("idle");
      schedule(() => {
        setDirection(1);
        setActiveBeat(0);
        setBeatCycleKey((k) => k + 1);
      }, APP_BEATS[3].durationMs);
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [
    activeBeat,
    beatCycleKey,
    isAnimating,
    prefersReducedMotion,
    playTap,
    playConfirm,
  ]);

  // Cursor position & tap state for each beat (mapped to exact real Quick Collect screen buttons)
  const cursorState = useMemo(() => {
    if (prefersReducedMotion || !sectionTrigger.shouldAnimate) {
      return { x: "50%", y: "50%", tapping: false, visible: false };
    }
    if (activeBeat === 0) {
      // "Send" circular action button on app-screen-home.png
      return {
        x: "13.5%",
        y: "40.2%",
        tapping: tapPhase === "press",
        visible: tapPhase === "move" || tapPhase === "press",
      };
    }
    if (activeBeat === 1) {
      // "Sandy Isong Oluwatobi" row on app-screen-beneficiaries.png
      return {
        x: "42%",
        y: "64.2%",
        tapping: tapPhase === "press",
        visible: tapPhase === "move" || tapPhase === "press",
      };
    }
    if (activeBeat === 2) {
      if (tapPhase === "move" || tapPhase === "typing-amount") {
        return {
          x: "34%",
          y: "30.5%",
          tapping: tapPhase === "typing-amount" && typedStepIdx === 0,
          visible: true,
        };
      }
      if (tapPhase === "typing-narration") {
        return {
          x: "38%",
          y: "65.5%",
          tapping: narrationText.length === 0,
          visible: true,
        };
      }
      if (tapPhase === "press-continue") {
        return {
          x: "50%",
          y: "91.2%",
          tapping: true,
          visible: true,
        };
      }
    }
    return { x: "50%", y: "50%", tapping: false, visible: false };
  }, [
    activeBeat,
    tapPhase,
    typedStepIdx,
    narrationText,
    prefersReducedMotion,
    sectionTrigger.shouldAnimate,
  ]);

  const displayedSendText = TYPING_STEPS[typedStepIdx] ?? "1,000.00";
  const displayedSendNumeric = TYPING_VALUES[typedStepIdx] ?? 1000;
  const displayedReceiveFormatted = formatMoneyInput(
    displayedSendNumeric * liveCadToNgn,
  );
  const receiptReceiveFormatted = formatMoneyInput(1000 * liveCadToNgn);

  return (
    <ChapterSection
      id="inside-the-app"
      theme="light"
      mode="curtain"
      zIndex={30}
      className="relative flex min-h-[100svh] flex-col overflow-x-clip border-t border-black/6 bg-[#E2E2E4] pt-[112px] pb-10 text-[#111319] lg:pt-[108px] lg:pb-0"
    >
      {/* Subtle Backlit Studio Radial Highlight (Figma 539:1559) */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 68% 58% at 24% 52%, rgba(244, 244, 246, 0.78) 0%, rgba(226, 226, 228, 0) 70%)",
        }}
        className="pointer-events-none absolute inset-0 select-none"
      />
      <div
        ref={sectionTrigger.ref}
        className="qc-container relative my-auto grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,540px)_1fr] lg:items-stretch lg:gap-6"
      >
        {/* ===============================================================
            LEFT COLUMN · Editorial Header + 4 Interactive Synced Chapters
            =============================================================== */}
        <div className="relative z-20 flex flex-col justify-center gap-7 lg:py-10 lg:pb-14">
          {/* Header (Figma 539:1572) */}
          <div className="flex flex-col items-start gap-[12px]">
            <p className="text-[12px] leading-[1.2] font-bold tracking-[1.8px] text-[#D43B00] uppercase">
              {t("transfers.app.eyebrow")}
            </p>
            <h2 className="max-w-[520px] text-[34px] leading-[1.06] font-extrabold tracking-[-1.1px] text-[#111319] sm:text-[42px] lg:text-[46px] lg:tracking-[-1.4px]">
              {t("transfers.app.title")}
            </h2>
          </div>

          {/* 4 Interactive Synced Chapters (Figma 551:1559) */}
          <div
            onMouseEnter={() => setControlsHovered(true)}
            onMouseLeave={() => setControlsHovered(false)}
            className="flex w-full flex-col gap-[10px] lg:gap-[12px]"
          >
            {APP_BEATS.map((beat) => {
              const isActive = beat.index === activeBeat;
              return (
                <button
                  key={beat.code}
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => jumpToBeat(beat.index)}
                  className={cn(
                    "group relative flex w-full cursor-pointer items-start gap-[16px] rounded-[20px] text-left outline-none transition-all duration-200",
                    isActive
                      ? "border border-[#111319]/8 bg-white/78 py-[15px] pr-[20px] pl-[18px] shadow-[0_10px_28px_-12px_rgba(17,19,25,0.12)] backdrop-blur-sm"
                      : "border border-transparent py-[6px] pr-[20px] pl-[18px] hover:bg-white/35",
                  )}
                >
                  {/* Vertical Progress Track */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative mt-0.5 w-[3px] shrink-0 overflow-hidden rounded-full bg-[#111319]/14 transition-all",
                      isActive ? "h-[68px]" : "h-[44px]",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        key={`progress-${beat.index}-${beatCycleKey}-${isAnimating}`}
                        initial={{
                          height: prefersReducedMotion ? "100%" : "0%",
                        }}
                        animate={{
                          height: isAnimating ? "100%" : "65%",
                        }}
                        transition={
                          isAnimating
                            ? {
                                duration: beat.durationMs / 1000,
                                ease: "linear",
                              }
                            : { duration: 0.2 }
                        }
                        className="absolute inset-x-0 top-0 rounded-full bg-[#FC4E04]"
                      />
                    )}
                  </span>

                  {/* Chapter Copy */}
                  <span className="flex min-w-0 flex-1 flex-col gap-[5px]">
                    <span className="flex items-center gap-[10px]">
                      <span
                        className={cn(
                          "qc-numeric text-[13px] leading-[1.2] font-bold tracking-[0.8px] transition-colors",
                          isActive ? "text-[#D43B00]" : "text-[#717480]",
                        )}
                      >
                        {beat.code}
                      </span>
                      <span
                        className={cn(
                          "leading-[1.2] tracking-[-0.3px] transition-colors",
                          isActive
                            ? "text-[18px] font-extrabold text-[#111319] sm:text-[19px]"
                            : "text-[16px] font-bold text-[#484B56] group-hover:text-[#111319] sm:text-[17px]",
                        )}
                      >
                        {t(beat.titleKey)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "max-w-[458px] leading-[1.45] font-normal transition-colors",
                        isActive
                          ? "text-[13.5px] text-[#484B56] sm:text-[14px]"
                          : "text-[13px] text-[#717480]",
                      )}
                    >
                      {t(beat.descKey)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* CTA Row (Figma 539:1598) */}
          <div className="flex flex-wrap items-center gap-[18px] pt-1">
            <motion.button
              type="button"
              onClick={() => {
                playConfirm();
                openDownloadModal();
              }}
              onMouseEnter={() => arrowRef.current?.startAnimation()}
              onMouseLeave={() => arrowRef.current?.stopAnimation()}
              whileHover={
                prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={qcSpring.snappy}
              className="inline-flex h-[50px] cursor-pointer items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[24px] pl-[28px] text-[15px] leading-[1.2] font-normal text-white shadow-[0_8px_22px_rgba(252,78,4,0.28)] transition-colors hover:bg-[#E04300]"
            >
              <span>{t("transfers.app.downloadCta")}</span>
              <ArrowRightNudgeIcon
                ref={arrowRef}
                size={16}
                color="#FFFFFF"
                trigger="manual"
              />
            </motion.button>

            <span className="text-[13px] leading-[1.3] font-normal text-[#484B56]">
              {t("transfers.app.availableOn")}
            </span>
          </div>
        </div>

        {/* ===============================================================
            RIGHT COLUMN · Rock-Steady Backlit Hand-Held iPhone Stage
            Exact 3:4 photo aspect (`864×1152`) locking OLED inset sub-pixel
            at left: 31.83%, top: 19.88%, width: 36.57%, height: 60.42%
            =============================================================== */}
        <div className="relative flex flex-col items-center justify-end lg:min-h-[calc(100svh-108px)] lg:items-end">
          {/* Rock-Steady Backlit Studio Hand + Live Retina OLED Display */}
          <div className="relative aspect-[3/4] w-full max-w-[460px] select-none sm:max-w-[540px] lg:h-[min(820px,calc(100svh-108px))] lg:w-auto lg:max-w-none">
            {/* Stationary Studio Hand Base (Zero Zoom In/Out) */}
            <Image
              src="/images/international-transfers/it-backlit-hand-base.jpg"
              alt="Hand holding a sleek backlit smartphone running Quick Collect"
              fill
              sizes="(max-width: 1024px) 540px, 640px"
              quality={95}
              priority
              className="pointer-events-none object-cover"
            />

            {/* Soft Left & Top Edge Blends into #E2E2E4 Studio Canvas */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[18%] bg-gradient-to-r from-[#E2E2E4] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[10%] bg-gradient-to-b from-[#E2E2E4] to-transparent"
            />

            {/* Exact OLED Screen Inset (`31.83%, 19.88%, 36.57%, 60.42%`) */}
            <div
              style={{
                left: "31.83%",
                top: "19.88%",
                width: "36.57%",
                height: "60.42%",
              }}
              className="absolute z-20 overflow-hidden rounded-[11.5%/5.3%] bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
            >
              {/* iOS Horizontal Screen Push Transitions */}
              <AnimatePresence
                mode="popLayout"
                initial={false}
                custom={direction}
              >
                <motion.div
                  key={currentBeat.code}
                  custom={direction}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { x: direction >= 0 ? "100%" : "-35%", opacity: 0.92 }
                  }
                  animate={{ x: "0%", opacity: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { x: direction >= 0 ? "-28%" : "100%", opacity: 0.72 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.42,
                    ease: [0.32, 0.72, 0, 1],
                  }}
                  className="absolute inset-0 bg-white"
                >
                  {/* Base Crisp Retina Quick Collect Screen */}
                  <Image
                    src={currentBeat.screenSrc}
                    alt={currentBeat.screenAlt}
                    fill
                    sizes="280px"
                    quality={90}
                    className="object-cover object-top"
                  />

                  {/* Beat 01 Highlight Overlay: Send Button Spring Press */}
                  {activeBeat === 0 && tapPhase === "press" && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 0.95 }}
                      exit={{ opacity: 0 }}
                      style={{
                        left: "4.5%",
                        top: "36.2%",
                        width: "18%",
                        height: "8.2%",
                      }}
                      className="pointer-events-none absolute rounded-full bg-[#FC4E04]/18 ring-2 ring-[#FC4E04]/55"
                    />
                  )}

                  {/* Beat 02 Highlight Overlay: Sandy Isong Oluwatobi Row Selection */}
                  {activeBeat === 1 && tapPhase === "press" && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{
                        left: "4%",
                        top: "60.5%",
                        width: "92%",
                        height: "7.8%",
                      }}
                      className="pointer-events-none absolute rounded-[12px] bg-[#FC4E04]/12 ring-1 ring-[#FC4E04]/35"
                    />
                  )}

                  {/* Beat 03 Live Typing & Rate Overlays on Send Money Screen */}
                  {activeBeat === 2 && (
                    <>
                      {/* Live Typed "You sending" CAD Amount Patch */}
                      <div
                        style={{
                          left: "9.5%",
                          top: "28.4%",
                          width: "44%",
                          height: "3.8%",
                        }}
                        className="absolute flex items-center bg-[#FAFAFA] pl-[1px]"
                      >
                        <span className="qc-numeric flex items-center text-[clamp(10px,1.05vw,13.5px)] leading-none font-extrabold tracking-[-0.03em] text-[#111319]">
                          <span className="mr-[2px] font-semibold text-[#52525B]">
                            $
                          </span>
                          <span>{displayedSendText}</span>
                          {tapPhase === "typing-amount" && (
                            <motion.span
                              animate={{ opacity: [1, 0, 1] }}
                              transition={{ repeat: Infinity, duration: 0.75 }}
                              className="ml-[1px] inline-block h-[11px] w-[1.5px] bg-[#FC4E04]"
                            />
                          )}
                        </span>
                      </div>

                      {/* Live Synced "Receiver gets" NGN Payout Patch */}
                      <div
                        style={{
                          left: "9.5%",
                          top: "42.2%",
                          width: "54%",
                          height: "3.9%",
                        }}
                        className="absolute flex items-center bg-[#FAFAFA] pl-[1px]"
                      >
                        <span className="qc-numeric truncate text-[clamp(9.5px,1vw,12.5px)] leading-none font-extrabold tracking-[-0.03em] text-[#111319]">
                          ₦ {displayedReceiveFormatted}
                        </span>
                      </div>

                      {/* Live Synced Rate Line */}
                      <div
                        style={{
                          left: "13.5%",
                          top: "46.8%",
                          width: "48%",
                          height: "2.5%",
                        }}
                        className="absolute flex items-center bg-[#FAFAFA]"
                      >
                        <span className="qc-numeric truncate text-[clamp(6.5px,0.62vw,8.2px)] leading-none font-medium text-[#484B56]">
                          1 CAD = {formatRate(liveCadToNgn)} NGN
                        </span>
                      </div>

                      {/* Live Typed Narration Patch */}
                      {narrationText && (
                        <div
                          style={{
                            left: "11.5%",
                            top: "64.4%",
                            width: "68%",
                            height: "3.4%",
                          }}
                          className="absolute flex items-center bg-[#FAFAFA]"
                        >
                          <span className="flex items-center text-[clamp(7.5px,0.72vw,9.5px)] leading-none font-medium text-[#111319]">
                            <span>{narrationText}</span>
                            {tapPhase === "typing-narration" && (
                              <motion.span
                                animate={{ opacity: [1, 0, 1] }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.75,
                                }}
                                className="ml-[1px] inline-block h-[9px] w-[1.2px] bg-[#FC4E04]"
                              />
                            )}
                          </span>
                        </div>
                      )}

                      {/* Live Narration Counter */}
                      {narrationText && (
                        <div
                          style={{
                            right: "7.5%",
                            top: "69.5%",
                            width: "16%",
                            height: "2.4%",
                          }}
                          className="absolute flex items-center justify-end bg-white"
                        >
                          <span className="qc-numeric text-[clamp(6.5px,0.6vw,8px)] leading-none text-[#52525B]">
                            {narrationText.length}/20
                          </span>
                        </div>
                      )}

                      {/* Continue Button Press Response */}
                      {tapPhase === "press-continue" && (
                        <motion.div
                          aria-hidden="true"
                          initial={{ scale: 1, opacity: 0 }}
                          animate={{ scale: 0.96, opacity: 1 }}
                          style={{
                            left: "11%",
                            top: "88.2%",
                            width: "78%",
                            height: "6%",
                          }}
                          className="pointer-events-none absolute rounded-full bg-black/14 ring-2 ring-white/55"
                        />
                      )}
                    </>
                  )}

                  {/* Beat 04 Transfer Successful Spring Celebration & Live Amount Sync */}
                  {activeBeat === 3 && (
                    <>
                      {/* Subtle Coin-Wreath Celebration Glow Pulse */}
                      {!prefersReducedMotion && (
                        <motion.div
                          aria-hidden="true"
                          initial={{ scale: 0.82, opacity: 0 }}
                          animate={{ scale: 1.06, opacity: [0, 0.55, 0] }}
                          transition={{ duration: 1.15, ease: "easeOut" }}
                          style={{
                            left: "14%",
                            top: "15%",
                            width: "72%",
                            height: "33%",
                          }}
                          className="pointer-events-none absolute rounded-full bg-[#FC4E04]/25 blur-xl"
                        />
                      )}

                      {/* Synced NGN Payout Amount matching the typed 1,000 CAD transfer */}
                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { scale: 0.9, opacity: 0 }
                        }
                        animate={{ scale: 1, opacity: 1 }}
                        transition={qcSpring.snappy}
                        style={{
                          left: "18%",
                          top: "72.1%",
                          width: "64%",
                          height: "4.6%",
                        }}
                        className="absolute flex items-center justify-center bg-white"
                      >
                        <span className="qc-numeric text-[clamp(11px,1.25vw,16px)] leading-none font-extrabold tracking-[-0.03em] text-[#111319]">
                          ₦ {receiptReceiveFormatted}
                        </span>
                      </motion.div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Persistent Dynamic Island Pill (keeps hardware feel across screen transitions) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[1.8%] left-1/2 z-30 h-[2.8%] w-[26%] -translate-x-1/2 rounded-full bg-[#090A0D]"
              />

              {/* Interactive iOS Touch Cursor Inside Screen */}
              <TouchCursor
                x={cursorState.x}
                y={cursorState.y}
                tapping={cursorState.tapping}
                visible={cursorState.visible}
              />
            </div>
          </div>

          {/* Bottom Floating Frosted Screen Indicator Pill Dock (Figma 539:1564) */}
          <div
            onMouseEnter={() => setControlsHovered(true)}
            onMouseLeave={() => setControlsHovered(false)}
            className="relative z-30 -mt-6 flex flex-wrap items-center justify-center gap-[4px] rounded-full border border-[#111319]/10 bg-white/82 p-[5px] backdrop-blur-[10px] shadow-[0_12px_30px_-8px_rgba(17,19,25,0.16)] sm:gap-[6px] sm:p-[6px] lg:absolute lg:bottom-[26px] lg:left-[18px] lg:mt-0"
          >
            {APP_BEATS.map((beat) => {
              const isActive = beat.index === activeBeat;
              return (
                <button
                  key={beat.code}
                  type="button"
                  onClick={() => jumpToBeat(beat.index)}
                  className="relative inline-flex cursor-pointer items-center justify-center rounded-full px-[11px] py-[7px] text-[11.5px] leading-[1.2] font-bold whitespace-nowrap outline-none sm:px-[12px] sm:text-[12px]"
                >
                  {isActive && (
                    <motion.span
                      layoutId="qc-it-screen-dock-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : qcSpring.snappy
                      }
                      className="absolute inset-0 rounded-full bg-[#111319]"
                    />
                  )}
                  <span
                    className={cn(
                      "qc-numeric relative z-10 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-[#484B56] hover:text-[#111319]",
                    )}
                  >
                    {t(beat.pillKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
