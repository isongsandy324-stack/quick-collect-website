"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { useChapterDeck } from "@/components/layout/ChapterDeck";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { SmokedGlassConverter } from "@/components/fx/SmokedGlassConverter";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcSpring } from "@/tokens/motion-presets";
import type { CurrencyCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

const GLOBE_PINS: Array<{
  country: string;
  currency: CurrencyCode;
  rail: string;
  flag: string;
  positionClass: string;
  bobDelay: number;
}> = [
  {
    country: "United Kingdom",
    currency: "GBP",
    rail: "GBP · Faster Payments",
    flag: "/flags/gb.svg",
    positionClass: "left-[28%] top-[16%] -translate-x-1/2",
    bobDelay: 0,
  },
  {
    country: "Canada",
    currency: "CAD",
    rail: "CAD · Interac e-Transfer",
    flag: "/flags/ca.svg",
    positionClass: "left-[72%] top-[18%] -translate-x-1/2",
    bobDelay: 0.45,
  },
  {
    country: "Europe",
    currency: "EUR",
    rail: "EUR · SEPA Instant",
    flag: "/flags/eu.svg",
    positionClass: "left-1/2 top-[44%] -translate-x-1/2",
    bobDelay: 0.9,
  },
  {
    country: "United States",
    currency: "USD",
    rail: "USD · ACH & Wire",
    flag: "/flags/us.svg",
    positionClass: "left-[19%] top-[62%] -translate-x-1/2",
    bobDelay: 1.35,
  },
  {
    country: "Nigeria",
    currency: "NGN",
    rail: "NGN · Local bank",
    flag: "/flags/ng.svg",
    positionClass: "left-[81%] top-[60%] -translate-x-1/2",
    bobDelay: 1.8,
  },
];

/**
 * Homepage Section 2 — Dual-Audience Product Bento (Light Mode · Figma 123:754)
 * - Card 01: Viewport-reactive iPhone glide + interactive cycling Liquid Glass push toast
 * - Card 02: Floating 3D globe map pins with unclipped hover rail tooltips & click-to-rates
 * - Card 03: Live interactive Smoked Glass Currency Converter
 * - Card 04: True 3D perspective pointer-tracked tilt + sweeping metallic sheen on Virtual Cards
 */
export function ProductBentoSection() {
  const { region, t } = useRegionI18n();
  const { openRateModal } = useModals();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const deck = useChapterDeck();
  const deckPinned = Boolean(deck?.pinned);
  const deckActiveIndex = deck?.activeIndex ?? 0;

  const card1Ref = useRef<HTMLDivElement | null>(null);
  const card1Trigger = useCenterViewportTrigger<HTMLDivElement>();
  const card2Trigger = useCenterViewportTrigger<HTMLDivElement>();

  // Card 01: Interactive Liquid Glass Push Notification cycling (auto + click)
  const [toastIndex, setToastIndex] = useState(0);
  const [toastHovered, setToastHovered] = useState(false);

  // Card 02: Active hovered/focused pin
  const [hoveredPin, setHoveredPin] = useState<CurrencyCode | null>(null);

  const notifications = useMemo(
    () => [
      {
        title: "Transfer Successful",
        time: "now",
        body:
          region.code === "NG"
            ? "You sent $1,250.00 to Toronto"
            : `You sent ${region.exampleCreditedAmount} to Tunde Adeyemi`,
      },
      {
        title: "Account Credited",
        time: "2m ago",
        body: `+$1,850.00 USD received via ${region.walletPassLabel}`,
      },
      {
        title: "Instant Delivery",
        time: "just now",
        body: "Zero hidden fees · Real-time market rate locked",
      },
    ],
    [region],
  );

  // Auto-cycle Card 01 toast smoothly every 3.8s while centered in viewport (pauses on hover)
  useEffect(() => {
    if (!card1Trigger.shouldAnimate || toastHovered || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setToastIndex((i) => i + 1);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [card1Trigger.shouldAnimate, toastHovered, prefersReducedMotion]);

  // Card 01: Viewport-relative smooth iPhone glide (works cleanly even inside sticky ChapterSection)
  const rawPhoneY = useMotionValue(0);
  const phoneGlideY = useSpring(rawPhoneY, {
    stiffness: 140,
    damping: 26,
    mass: 0.6,
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") {
      rawPhoneY.set(0);
      return;
    }

    const scroller = card1Ref.current?.closest<HTMLElement>(
      '[data-deck-scroller="true"]',
    );

    const updateGlide = () => {
      const el = card1Ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized position as Card 01 moves through the viewport (-1 to +1)
      const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1, Math.min(1, centerOffset));
      rawPhoneY.set(clamped * 26);
    };

    updateGlide();
    const settleTimer = window.setTimeout(updateGlide, 650);
    const target: EventTarget = scroller ?? window;
    target.addEventListener("scroll", updateGlide, { passive: true });
    window.addEventListener("resize", updateGlide, { passive: true });
    return () => {
      window.clearTimeout(settleTimer);
      target.removeEventListener("scroll", updateGlide);
      window.removeEventListener("resize", updateGlide);
    };
  }, [prefersReducedMotion, deckPinned, deckActiveIndex, rawPhoneY]);

  // Card 04: True 3D Pointer-Tracked Perspective Tilt + Metallic Light Glint
  const card4Ref = useRef<HTMLDivElement | null>(null);
  const [card4Hovered, setCard4Hovered] = useState(false);
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const rawGlintX = useMotionValue(50);

  const tiltRotateX = useSpring(rawTiltX, {
    stiffness: 220,
    damping: 20,
    mass: 0.6,
  });
  const tiltRotateY = useSpring(rawTiltY, {
    stiffness: 220,
    damping: 20,
    mass: 0.6,
  });
  const glintPercent = useSpring(rawGlintX, {
    stiffness: 180,
    damping: 24,
  });
  const glintBackground = useTransform(
    glintPercent,
    (pct) =>
      `linear-gradient(115deg, transparent ${pct - 24}%, rgba(255,255,255,0.28) ${pct}%, transparent ${pct + 24}%)`,
  );

  const handleCard4MouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = card4Ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(normX * 18);
    rawTiltX.set(-normY * 14);
    rawGlintX.set((normX + 0.5) * 100);
  };

  const handleCard4MouseEnter = () => {
    if (!prefersReducedMotion) setCard4Hovered(true);
  };

  const handleCard4MouseLeave = () => {
    setCard4Hovered(false);
    rawTiltX.set(0);
    rawTiltY.set(0);
    rawGlintX.set(50);
  };

  const activeToast = notifications[toastIndex % notifications.length];

  return (
    <ChapterSection
      id="product-bento"
      theme="light"
      mode="curtain"
      zIndex={20}
      className="bg-white pt-[116px] pb-20 text-black lg:pt-[136px] lg:pb-[100px]"
    >
      <div className="qc-container">
        {/* Editorial Header */}
        <div className="mx-auto max-w-[766px] text-center">
          <h2
            className="bg-clip-text text-[32px] leading-[38px] font-extrabold tracking-[-0.7px] text-transparent sm:text-[40px] sm:leading-[48px] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.9px]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgb(0, 0, 0) 0%, rgb(0, 0, 0) 34%, rgb(212, 59, 0) 68%, rgb(252, 78, 4) 100%)",
            }}
          >
            {t("home.bento.title")}
          </h2>
          <p className="qc-body-lg mx-auto mt-5 max-w-[671px] text-[#525252]">
            {t("home.bento.subtitle")}
          </p>
        </div>

        {/* 4-Card Asymmetric Editorial Bento Container (Aligned flush to 1220px Navbar Rail) */}
        <div className="mx-auto mt-12 flex w-full flex-col gap-[16px] lg:mt-[64px]">
          {/* Card 01 — International Transfer (Full Width 1220px) */}
          <div
            ref={(node) => {
              card1Ref.current = node;
              card1Trigger.ref.current = node;
            }}
            className="grid grid-cols-1 overflow-hidden rounded-[20px] bg-[#15171E] lg:h-[430px] lg:grid-cols-[1fr_460px]"
          >
            <div className="flex flex-col justify-center gap-[14px] p-7 sm:p-9 lg:py-[48px] lg:pr-8 lg:pl-[48px]">
              <p className="text-[14px] leading-[20px] tracking-[0.4px] text-[#FF8A5E] uppercase sm:text-[16px]">
                {t("home.bento.card1Tag")}
              </p>
              <h3 className="max-w-[520px] text-[30px] leading-[36px] font-extrabold tracking-[-0.7px] text-white sm:text-[38px] sm:leading-[44px] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.9px]">
                {t("home.bento.card1Title")}
              </h3>
              <p className="qc-body-md max-w-[460px] text-[#A3A3A3]">
                {t("home.bento.card1Body")}
              </p>
            </div>

            {/* Scroll-Gliding iPhone 14 + Interactive Liquid Glass Push Notification Toast */}
            <div className="relative mx-auto h-[340px] w-full max-w-[390px] overflow-hidden sm:h-[380px] lg:mx-0 lg:h-full lg:max-w-none">
              <motion.div
                style={{ y: phoneGlideY }}
                className="relative mx-auto mt-4 h-[740px] w-[340px] will-change-transform sm:w-[376px] lg:mt-[56px] lg:ml-[18px]"
              >
                {/* Inner App Screen */}
                <div className="absolute top-[16px] left-1/2 z-0 h-[710px] w-[312px] -translate-x-1/2 overflow-hidden rounded-[32px] sm:w-[344px]">
                  <Image
                    src="/images/bento/bento-home-screen.png"
                    alt="Quick Collect app home screen"
                    width={375}
                    height={813}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                {/* iPhone 14 Frame Overlay (pointer-events-none) */}
                <Image
                  src="/images/bento/iphone-14-frame.png"
                  alt=""
                  aria-hidden="true"
                  width={411}
                  height={830}
                  className="pointer-events-none relative z-10 h-full w-full object-contain object-top"
                />

                {/* Interactive Liquid Glass iOS Push Notification Toast (z-30 above bezel) */}
                <motion.button
                  type="button"
                  aria-label="Tap to preview next transfer notification"
                  onMouseEnter={() => setToastHovered(true)}
                  onMouseLeave={() => setToastHovered(false)}
                  onClick={() => {
                    playTap();
                    setToastIndex((i) => i + 1);
                  }}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { scale: 1.035, y: -3 }
                  }
                  whileTap={
                    prefersReducedMotion ? undefined : { scale: 0.96 }
                  }
                  transition={qcSpring.snappy}
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(240, 242, 247, 0.12) 50%, rgba(219, 224, 235, 0.16) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.82) 100%)",
                  }}
                  className="absolute top-[58px] left-1/2 z-30 flex h-[56px] w-[84%] -translate-x-1/2 cursor-pointer items-center gap-[10px] rounded-[18px] border border-white/95 px-[10px] text-left backdrop-blur-md shadow-[0_12px_28px_-2px_rgba(0,0,0,0.14),0_4px_12px_0_rgba(0,0,0,0.1)]"
                >
                  <span className="inline-flex size-[36px] shrink-0 items-center justify-center rounded-[12px] bg-[#FC4E04]">
                    <Image
                      src="/brand/qc-mark-white.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="size-[24px]"
                      unoptimized
                    />
                  </span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={toastIndex}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.18 }}
                      className="min-w-0 flex-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[13px] leading-[16px] font-extrabold tracking-[-0.2px] text-[#0D0D0F]">
                          {activeToast.title}
                        </p>
                        <span className="shrink-0 text-[11px] leading-[14px] text-[#575961]">
                          {activeToast.time}
                        </span>
                      </div>
                      <p className="truncate text-[12px] leading-[16px] tracking-[-0.1px] text-[#24262B]">
                        {activeToast.body}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* Row 2 — Card 02 + 9:16 Quick Collect Hoodie Portrait (1220px Rail) */}
          <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[1fr_340px]">
            <div
              ref={card2Trigger.ref}
              className="relative flex min-h-[490px] flex-col justify-between overflow-hidden rounded-[20px] bg-[#15171E] lg:h-[560px]"
            >
              <div className="relative z-10 flex flex-col gap-[13px] p-7 sm:p-9 lg:px-[44px] lg:pt-[40px] lg:pb-0">
                <p className="text-[14px] leading-[20px] tracking-[0.4px] text-[#40CC9F] uppercase sm:text-[16px]">
                  {t("home.bento.card2Tag")}
                </p>
                <h3 className="text-[28px] leading-[34px] font-extrabold tracking-[-0.6px] text-white sm:text-[36px] sm:leading-[44px] lg:text-[42px] lg:leading-[50px] lg:tracking-[-0.9px]">
                  {t("home.bento.card2Title")}
                </h3>
                <p className="qc-body-md max-w-[392px] text-[#A3A3A3]">
                  {t("home.bento.card2Body")}
                </p>
              </div>

              {/* Dotted 3D Globe + 5 Interactive Unclipped Floating Map Pins */}
              <div className="relative h-[285px] w-full sm:h-[300px]">
                {/* Clipped Globe Backdrop (true left-1/2 centering even when wider than mobile card) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="absolute top-0 left-1/2 h-[420px] w-[420px] -translate-x-1/2 sm:h-[540px] sm:w-[540px]">
                    <Image
                      src="/images/bento/bento-globe.png"
                      alt=""
                      width={591}
                      height={591}
                      className="size-full object-cover object-top"
                    />
                  </div>
                </div>

                {/* Unclipped Interactive Pin Stage */}
                <div className="relative z-20 mx-auto h-full w-full max-w-[520px]">
                  {GLOBE_PINS.map((pin) => {
                    const isHovered = hoveredPin === pin.currency;
                    return (
                      <motion.div
                        key={pin.country}
                        animate={
                          card2Trigger.shouldAnimate && !isHovered
                            ? { y: [0, -6, 0] }
                            : { y: 0 }
                        }
                        transition={
                          card2Trigger.shouldAnimate && !isHovered
                            ? {
                                repeat: Infinity,
                                duration: 3.2,
                                delay: pin.bobDelay,
                                ease: "easeInOut",
                              }
                            : { duration: 0.2 }
                        }
                        className={cn(
                          "absolute",
                          pin.positionClass,
                          isHovered ? "z-40" : "z-20",
                        )}
                      >
                        <motion.button
                          type="button"
                          aria-label={`${pin.country}: ${pin.rail}. Open live rates`}
                          onMouseEnter={() => {
                            playTap();
                            setHoveredPin(pin.currency);
                          }}
                          onMouseLeave={() => setHoveredPin(null)}
                          onFocus={() => setHoveredPin(pin.currency)}
                          onBlur={() => setHoveredPin(null)}
                          onClick={() => {
                            playTap();
                            openRateModal({
                              initialStep: 2,
                              from: pin.currency,
                              to: pin.currency === "NGN" ? "CAD" : "NGN",
                            });
                          }}
                          whileHover={
                            prefersReducedMotion
                              ? undefined
                              : { y: -10, scale: 1.14 }
                          }
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.94 }
                          }
                          transition={qcSpring.snappy}
                          className="relative flex cursor-pointer flex-col items-center rounded-full outline-none"
                        >
                          {/* Live Rail Tooltip */}
                          <AnimatePresence>
                            {isHovered && (
                              <motion.span
                                initial={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: 6, scale: 0.92 }
                                }
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={
                                  prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { opacity: 0, y: 4, scale: 0.92 }
                                }
                                transition={{ duration: 0.15 }}
                                className="pointer-events-none absolute -top-[38px] z-50 rounded-full border border-white/18 bg-[#111319]/95 px-3 py-1 text-[11px] leading-[14px] font-bold whitespace-nowrap text-white backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.48)]"
                              >
                                {pin.rail}
                              </motion.span>
                            )}
                          </AnimatePresence>

                          <span
                            className={cn(
                              "relative z-10 inline-flex size-[46px] items-center justify-center rounded-full bg-white shadow-[4px_4px_20px_rgba(0,0,0,0.18)] transition-shadow sm:size-[52px]",
                              isHovered &&
                                "shadow-[0_0_24px_rgba(252,78,4,0.45)]",
                            )}
                          >
                            <CircularFlag
                              src={pin.flag}
                              alt={`${pin.country} flag`}
                              size={28}
                            />
                          </span>
                          <span
                            aria-hidden="true"
                            className="-mt-[6px] size-3 rotate-45 rounded-[2px] bg-white"
                          />
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Row 2 Right · Real Quick Collect Community Portrait (Full Card Width on Mobile/Tablet · 340×560 on Desktop) */}
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
              transition={qcSpring.smooth}
              className="group relative aspect-[9/14] w-full overflow-hidden rounded-[20px] bg-[#15171E] sm:aspect-auto sm:h-[560px] lg:h-[560px]"
            >
              <Image
                src="/images/bento/bento-media-1.jpg"
                alt="Stylish Black man in a white Quick Collect hoodie seated on an obsidian bench holding up his smartphone showing the Quick Collect app homepage"
                fill
                sizes="(max-width: 1024px) 100vw, 340px"
                quality={90}
                className="object-cover object-[center_22%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </motion.div>
          </div>

          {/* Card 03 — Instant Currency Conversion (Full Width 1220px) */}
          <div className="grid grid-cols-1 items-center gap-6 overflow-hidden rounded-[20px] bg-[#15171E] lg:min-h-[430px] lg:grid-cols-[1fr_420px] lg:gap-6">
            <div className="flex flex-col gap-[14px] p-7 pb-0 sm:p-9 sm:pb-0 lg:py-[44px] lg:pr-4 lg:pl-[48px]">
              <p className="text-[14px] leading-[20px] tracking-[0.4px] text-[#77DDFB] uppercase sm:text-[16px]">
                {t("home.bento.card3Tag")}
              </p>
              <h3 className="max-w-[540px] text-[30px] leading-[36px] font-extrabold tracking-[-0.7px] text-white sm:text-[38px] sm:leading-[44px] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.9px]">
                {t("home.bento.card3Title")}
              </h3>
              <p className="qc-body-md max-w-[500px] text-[#A3A3A3]">
                {t("home.bento.card3Body")}
              </p>
            </div>

            <div className="px-5 pb-6 sm:px-9 lg:pt-[42px] lg:pr-[32px] lg:pb-0 lg:pl-0">
              <SmokedGlassConverter className="lg:-mb-6" />
            </div>
          </div>

          {/* Row 4 — 9:16 Quick Collect Hoodie Portrait + Card 04 (1220px Rail) */}
          <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-[340px_1fr]">
            {/* Row 4 Left · Real Quick Collect Community Portrait (Full Card Width on Mobile/Tablet · 340×560 on Desktop) */}
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
              transition={qcSpring.smooth}
              className="group relative order-2 aspect-[9/14] w-full overflow-hidden rounded-[20px] bg-[#15171E] sm:aspect-auto sm:h-[560px] lg:order-1 lg:h-[560px]"
            >
              <Image
                src="/images/bento/bento-media-2.jpg"
                alt="Smiling Black woman in a white Quick Collect hoodie tapping her smartphone on a sculptural dark studio stool"
                fill
                sizes="(max-width: 1024px) 100vw, 340px"
                quality={90}
                className="object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </motion.div>

            <div
              ref={card4Ref}
              onMouseMove={handleCard4MouseMove}
              onMouseEnter={handleCard4MouseEnter}
              onMouseLeave={handleCard4MouseLeave}
              className="group relative order-1 flex min-h-[480px] flex-col justify-between overflow-hidden rounded-[20px] bg-[#15171E] lg:order-2 lg:h-[560px]"
            >
              <div className="relative z-10 flex flex-col gap-[13px] p-7 sm:p-9 lg:px-[34px] lg:pt-[40px] lg:pb-0">
                <div className="flex flex-wrap items-center gap-[12px]">
                  <p className="text-[14px] leading-[20px] tracking-[0.4px] text-[#ABBAFB] uppercase sm:text-[16px]">
                    {t("home.bento.card4Tag")}
                  </p>
                  <span className="inline-flex h-[30px] items-center rounded-[20px] border border-[#C5D0F4] bg-white/92 px-3.5 text-[13px] leading-[20px] text-[#2B3E8C] uppercase sm:text-[15px]">
                    {t("home.bento.comingSoon")}
                  </span>
                </div>
                <h3 className="text-[30px] leading-[36px] font-extrabold tracking-[-0.7px] text-white sm:text-[38px] sm:leading-[44px] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.9px]">
                  {t("home.bento.card4Title")}
                </h3>
                <p className="qc-body-md max-w-[461px] text-[#A3A3A3]">
                  {t("home.bento.card4Body")}
                </p>
              </div>

              {/* True 3D Perspective Tilt Virtual Cards & Balance Visual */}
              <div
                style={{ perspective: 900 }}
                className="relative mt-4 flex justify-center px-4 sm:px-6 lg:mt-0"
              >
                <motion.div
                  animate={
                    card4Hovered && !prefersReducedMotion
                      ? { y: -8, scale: 1.03 }
                      : { y: 0, scale: 1 }
                  }
                  transition={qcSpring.smooth}
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          rotateX: tiltRotateX,
                          rotateY: tiltRotateY,
                          transformStyle: "preserve-3d",
                        }
                  }
                  className="relative h-[240px] w-[360px] will-change-transform sm:h-[275px] sm:w-[422px]"
                >
                  <div className="relative size-full overflow-hidden rounded-t-[24px] shadow-[0_20px_48px_rgba(0,0,0,0.45)]">
                    <Image
                      src="/images/bento/bento-virtual-cards.png"
                      alt="Quick Collect virtual cards and global eSIM preview"
                      fill
                      sizes="(max-width: 640px) 360px, 422px"
                      className="object-cover object-top"
                    />
                    {/* Interactive Diagonal Metallic Glint */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        style={{ backgroundImage: glintBackground }}
                        animate={{ opacity: card4Hovered ? 1 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="pointer-events-none absolute inset-0"
                      />
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
