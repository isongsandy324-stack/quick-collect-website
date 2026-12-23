"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { Tag, TrendingUp } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { useChapterDeck } from "@/components/layout/ChapterDeck";
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { WinkfoldBrightEyed } from "@/components/ui/WinkfoldBrightEyed";
import { ZapIcon } from "@/components/icons/ZapIcon";
import { HeadphonesIcon } from "@/components/icons/HeadphonesIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcSpring } from "@/tokens/motion-presets";
import type { CurrencyCode } from "@/lib/regions";

interface CurrencyPillItem {
  country: string;
  code: CurrencyCode;
  flag: string;
}

const CURRENCY_ROW_1: CurrencyPillItem[] = [
  { country: "Canada", code: "CAD", flag: "/flags/ca.svg" },
  { country: "United States", code: "USD", flag: "/flags/us.svg" },
  { country: "United Kingdom", code: "GBP", flag: "/flags/gb.svg" },
  { country: "Europe", code: "EUR", flag: "/flags/eu.svg" },
  { country: "Nigeria", code: "NGN", flag: "/flags/ng.svg" },
];

const CURRENCY_ROW_2: CurrencyPillItem[] = [
  { country: "Nigeria", code: "NGN", flag: "/flags/ng.svg" },
  { country: "Ghana", code: "GHS", flag: "/flags/gh.svg" },
  { country: "South Africa", code: "ZAR", flag: "/flags/za.svg" },
  { country: "Kenya", code: "KES", flag: "/flags/ke.svg" },
  { country: "Tanzania", code: "TZS", flag: "/flags/tz.svg" },
];

function CurrencyPillRow({
  items,
  prefersReducedMotion,
  onSelect,
  onHover,
}: {
  items: CurrencyPillItem[];
  prefersReducedMotion: boolean;
  onSelect: (code: CurrencyCode) => void;
  onHover: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-[12px]">
      {items.map((item, index) => (
        <motion.button
          key={`${item.code}-${index}`}
          type="button"
          onMouseEnter={onHover}
          onClick={() => onSelect(item.code)}
          whileHover={
            prefersReducedMotion
              ? undefined
              : { y: -3, scale: 1.04, transition: qcSpring.snappy }
          }
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          className="flex shrink-0 cursor-pointer items-center gap-[10px] rounded-full border border-white/10 bg-[#11131B] py-[10px] pr-[18px] pl-[10px] transition-colors hover:border-[#FC4E04]/60 hover:bg-[#171A25]"
        >
          <CircularFlag
            src={item.flag}
            alt={`${item.country} flag`}
            size={26}
          />
          <span className="text-[14px] leading-[18px] font-extrabold whitespace-nowrap text-white">
            {item.country}
          </span>
          <span className="qc-numeric text-[12px] leading-[16px] font-medium whitespace-nowrap text-[#777E90]">
            {item.code}
          </span>
        </motion.button>
      ))}
    </div>
  );
}

/**
 * Homepage Section 3 — How It Works (4-Step Asymmetric Bento) + Why Quick Collect
 * Mirrors Figma 398:818 with scroll-linked hand parallax, clickable iOS app icon,
 * levitating 3D-tilting KYC Shield, interactive currency marquee pills,
 * floating instant-transfer toast, Winkfold eye-tracking, and animated pillar icons.
 */
export function HowItWorksSection() {
  const { t } = useRegionI18n();
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const deck = useChapterDeck();
  const deckPinned = Boolean(deck?.pinned);
  const deckActiveIndex = deck?.activeIndex ?? 0;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const step1Trigger = useCenterViewportTrigger<HTMLDivElement>();
  const step2Trigger = useCenterViewportTrigger<HTMLDivElement>();
  const step4Ref = useRef<HTMLDivElement | null>(null);
  const step4Trigger = useCenterViewportTrigger<HTMLDivElement>();
  const marqueeTrigger = useCenterViewportTrigger<HTMLDivElement>();

  const [marqueeHovered, setMarqueeHovered] = useState(false);

  const zapRef = useRef<AnimatedIconHandle | null>(null);
  const headphonesRef = useRef<AnimatedIconHandle | null>(null);

  // Viewport-relative parallax on studio hand cutout & Step 04 iPhone
  // (stays silky inside sticky ChapterSection curtain wrappers)
  const rawHandY = useMotionValue(0);
  const handY = useSpring(rawHandY, { stiffness: 140, damping: 26, mass: 0.6 });
  const rawSendPhoneY = useMotionValue(0);
  const sendPhoneY = useSpring(rawSendPhoneY, {
    stiffness: 140,
    damping: 26,
    mass: 0.6,
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") {
      rawHandY.set(0);
      rawSendPhoneY.set(0);
      return;
    }

    const scroller = stageRef.current?.closest<HTMLElement>(
      '[data-deck-scroller="true"]',
    );

    const updateParallax = () => {
      const vh = window.innerHeight || 1;
      const stageEl = stageRef.current;
      if (stageEl) {
        const rect = stageEl.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / vh));
        rawHandY.set(36 - progress * 46);
      }
      const step4El = step4Ref.current;
      if (step4El) {
        const rect = step4El.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        rawSendPhoneY.set(clamped * 20);
      }
    };

    updateParallax();
    const settleTimer = window.setTimeout(updateParallax, 650);
    const target: EventTarget = scroller ?? window;
    target.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax, { passive: true });
    return () => {
      window.clearTimeout(settleTimer);
      target.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
    };
  }, [prefersReducedMotion, deckPinned, deckActiveIndex, rawHandY, rawSendPhoneY]);

  // Cursor-tracked 3D tilt on Step 02 KYC Shield
  const shieldCardRef = useRef<HTMLDivElement | null>(null);
  const rawShieldX = useMotionValue(0);
  const rawShieldY = useMotionValue(0);
  const shieldRotateX = useSpring(rawShieldX, qcSpring.gentle);
  const shieldRotateY = useSpring(rawShieldY, qcSpring.gentle);

  const handleShieldMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = shieldCardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawShieldY.set(nx * 20);
    rawShieldX.set(-ny * 16);
  };

  const handleShieldMouseLeave = () => {
    rawShieldX.set(0);
    rawShieldY.set(0);
  };

  const handleSelectCurrencyPill = (code: CurrencyCode) => {
    playTap();
    openRateModal({
      initialStep: 2,
      from: code,
      to: code === "NGN" ? "CAD" : "NGN",
    });
  };

  return (
    <ChapterSection
      id="how-it-works"
      theme="dark"
      mode="curtain"
      zIndex={30}
      className="border-t border-black/6 bg-white pt-[112px] pb-12 lg:pt-[132px] lg:pb-[72px]"
    >
      <div className="qc-container">
      <div
        ref={stageRef}
        className="relative w-full rounded-[28px] border border-white/8 bg-[#111319] text-white lg:rounded-[36px]"
      >
        {/* Stage Background Atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] select-none"
        >
          <img
            src="/images/how-it-works/architectural-grid.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-0 left-0 h-[440px] w-full max-w-[1360px] object-cover"
          />
          <img
            src="/images/how-it-works/ambient-brand-glow.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute top-[10px] right-[6%] h-[420px] w-[520px] max-w-none"
          />
          <img
            src="/images/how-it-works/studio-top-sheen.svg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute -top-[140px] -left-[80px] h-[320px] w-[740px] max-w-none"
          />
        </div>

        {/* Top Editorial Header + Scroll-Gliding Hand Cutout */}
        <div className="relative z-10 grid grid-cols-1 items-center gap-10 px-6 pt-10 pb-10 sm:px-10 lg:grid-cols-[1fr_360px] lg:px-[63px] lg:pt-[73px] lg:pb-[56px]">
          <div className="flex flex-col items-start gap-[18px]">
            <div className="flex items-center gap-[10px]">
              <span className="size-[7px] rounded-full bg-[#FC4E04]" />
              <span className="text-[12px] leading-[16px] font-extrabold tracking-[1.44px] text-[#9CA3B4] uppercase">
                {t("home.howItWorks.kicker")}
              </span>
            </div>

            <h2 className="max-w-[580px] text-[36px] leading-[40px] font-extrabold tracking-[-1px] text-white sm:text-[48px] sm:leading-[52px] lg:text-[56px] lg:leading-[61px] lg:tracking-[-1.68px]">
              {t("home.howItWorks.title")}
            </h2>

            <p className="max-w-[470px] text-[16px] leading-[24px] text-[#A1A6B4] sm:text-[17px] sm:leading-[26px]">
              {t("home.howItWorks.subtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-[14px] pt-[10px]">
              <DownloadAppButton
                label={t("home.howItWorks.downloadCta")}
                showArrow
                onClick={() => {
                  playTap();
                  openDownloadModal();
                }}
                className="h-[50px] pr-[22px] pl-[26px] text-[15px] leading-[22px] font-normal"
              />

              <motion.button
                type="button"
                onClick={() => {
                  playTap();
                  openRateModal({ initialStep: 1 });
                }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -2, scale: 1.025 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={qcSpring.snappy}
                style={{
                  backgroundImage:
                    "linear-gradient(153deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 33%, rgba(255, 255, 255, 0.08) 73%), linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.06) 100%)",
                  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.14)",
                }}
                className="inline-flex h-[50px] cursor-pointer items-center justify-center rounded-full border border-white/36 px-[26px] text-[15px] leading-[22px] font-bold text-white backdrop-blur-[9px] transition-colors hover:border-white/55 hover:bg-white/10"
              >
                {t("home.howItWorks.liveRatesCta")}
              </motion.button>
            </div>
          </div>

          {/* Studio Hand Holding Quick Collect App (Scroll Parallax) */}
          <motion.div
            style={{ y: handY }}
            className="relative mx-auto w-[280px] will-change-transform sm:w-[320px] lg:-mt-[88px] lg:-mb-[56px] lg:w-[340px]"
          >
            <Image
              src="/images/how-it-works/hand-holding-app.webp"
              alt="Hand holding smartphone running the Quick Collect app"
              width={597}
              height={958}
              quality={90}
              className="h-auto w-full object-contain"
            />
          </motion.div>
        </div>

        {/* Hairline Divider */}
        <div className="relative z-10 mx-6 h-px bg-white/9 sm:mx-10 lg:mx-[63px]" />

        {/* 4-Step Asymmetric Bento Grid */}
        <div className="relative z-10 flex flex-col gap-[20px] px-6 py-9 sm:px-10 lg:px-[63px] lg:py-[36px]">
          {/* Row 1: Step 01 (506fr) + Step 02 (706fr) */}
          <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[506fr_706fr]">
            {/* Step 01 · Create your free account */}
            <div
              ref={step1Trigger.ref}
              className="relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/8 bg-[#181B24] p-7 lg:h-[330px] lg:p-[31px]"
            >
              <img
                src="/images/how-it-works/contour-rings-1.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />

              <div className="relative z-10 flex flex-col gap-[8px]">
                <span className="qc-numeric text-[13px] leading-[16px] font-extrabold tracking-[0.78px] text-[#FC4E04]">
                  01
                </span>
                <h3 className="text-[22px] leading-[27px] font-extrabold tracking-[-0.48px] text-white sm:text-[24px] sm:leading-[29px]">
                  {t("home.howItWorks.step1Title")}
                </h3>
                <p className="max-w-[442px] text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.step1Body")}
                </p>
              </div>

              {/* Bottom Left Platform Note + Interactive Cropped iOS Screen */}
              <div className="relative z-10 mt-10 flex items-end justify-between gap-4 lg:mt-0">
                <div className="flex flex-col gap-[4px] pb-1">
                  <div className="flex items-center gap-[8px]">
                    <span className="size-[6px] rounded-full bg-[#32D583]" />
                    <span className="text-[12px] leading-[16px] font-medium text-[#D1D5DB]">
                      {t("home.howItWorks.freeDownload")}
                    </span>
                  </div>
                  <p className="text-[12px] leading-[16px] text-[#6E7585]">
                    App Store · Google Play
                  </p>
                </div>

                {/* Cropped iOS Home Screen iPhone Bezel */}
                <div className="relative -mr-4 -mb-7 h-[175px] w-[260px] shrink-0 overflow-hidden rounded-tl-[38px] rounded-tr-[38px] border-[2.5px] border-[#4A5060]/65 bg-[#0B0D12] p-1.5 sm:w-[295px] lg:-mr-2 lg:-mb-[31px] lg:h-[185px]">
                  <div className="relative h-full w-full overflow-hidden rounded-tl-[32px] rounded-tr-[32px] bg-gradient-to-b from-[#12151E] to-[#0A0C11] px-5 pt-3">
                    {/* Status Bar */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-white">
                        9:41
                      </span>
                      <span className="h-[18px] w-[66px] rounded-full bg-black" />
                      <img
                        src="/images/how-it-works/ios-status-icons.svg"
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="h-[11px] w-[42px]"
                      />
                    </div>

                    {/* App Icons Row */}
                    <div className="mt-5 flex items-start gap-[14px]">
                      <div className="flex flex-col items-center gap-[5px]">
                        <motion.button
                          type="button"
                          aria-label="Open Quick Collect App download QR modal"
                          onClick={() => {
                            playConfirm();
                            openDownloadModal();
                          }}
                          animate={
                            step1Trigger.shouldAnimate
                              ? {
                                  boxShadow: [
                                    "0 0 18px rgba(252,78,4,0.34)",
                                    "0 0 32px rgba(252,78,4,0.62)",
                                    "0 0 18px rgba(252,78,4,0.34)",
                                  ],
                                }
                              : { boxShadow: "0 0 22px rgba(252,78,4,0.38)" }
                          }
                          transition={
                            step1Trigger.shouldAnimate
                              ? {
                                  repeat: Infinity,
                                  duration: 2.6,
                                  ease: "easeInOut",
                                }
                              : { duration: 0.2 }
                          }
                          whileHover={
                            prefersReducedMotion
                              ? undefined
                              : { scale: 1.09, y: -3, transition: qcSpring.snappy }
                          }
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.9 }
                          }
                          className="relative flex size-[54px] cursor-pointer items-center justify-center rounded-[13px] bg-white"
                        >
                          <Image
                            src="/images/how-it-works/qc-app-icon.png"
                            alt="Quick Collect app icon"
                            width={40}
                            height={40}
                            className="size-[40px] object-contain"
                          />
                        </motion.button>
                        <span className="text-[9.5px] font-medium whitespace-nowrap text-white">
                          Quick Collect
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-[5px] opacity-55">
                        <div className="relative flex size-[54px] flex-col items-center justify-center overflow-hidden rounded-[13px]">
                          <img
                            src="/images/how-it-works/ios-calendar-bg.svg"
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 size-full object-cover"
                          />
                          <span className="relative z-10 text-[8px] font-bold text-[#FC4E04]">
                            MON
                          </span>
                          <span className="relative z-10 text-[18px] leading-none font-bold text-white/80">
                            14
                          </span>
                        </div>
                        <span className="text-[9.5px] text-[#7E8596]">
                          Calendar
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-[5px] opacity-55">
                        <img
                          src="/images/how-it-works/ios-wallet-icon.svg"
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="size-[54px]"
                        />
                        <span className="text-[9.5px] text-[#7E8596]">
                          Wallet
                        </span>
                      </div>

                      <div className="hidden flex-col items-center gap-[5px] opacity-55 sm:flex">
                        <img
                          src="/images/how-it-works/ios-messages-icon.svg"
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="size-[54px]"
                        />
                        <span className="text-[9.5px] text-[#7E8596]">
                          Messages
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 02 · Verify your identity */}
            <div
              ref={(node) => {
                shieldCardRef.current = node;
                step2Trigger.ref.current = node;
              }}
              onMouseMove={handleShieldMouseMove}
              onMouseLeave={handleShieldMouseLeave}
              className="relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/8 bg-[#181B24] p-7 lg:h-[330px] lg:p-[31px]"
            >
              <img
                src="/images/how-it-works/contour-rings-2.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />

              <div className="relative z-10 flex flex-col gap-[8px]">
                <span className="qc-numeric text-[13px] leading-[16px] font-extrabold tracking-[0.78px] text-[#FC4E04]">
                  02
                </span>
                <h3 className="text-[22px] leading-[27px] font-extrabold tracking-[-0.48px] text-white sm:text-[24px] sm:leading-[29px]">
                  {t("home.howItWorks.step2Title")}
                </h3>
                <p className="max-w-[480px] text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.step2Body")}
                </p>
              </div>

              {/* KYC Verification Showcase Panel */}
              <div className="relative z-10 mt-6 flex flex-col items-center justify-between gap-4 overflow-hidden rounded-[18px] border border-white/9 bg-gradient-to-b from-[#16171B] to-[#1F2127] px-6 py-5 sm:flex-row lg:mt-0 lg:h-[160px] lg:py-0">
                <div className="flex max-w-[350px] flex-col items-start gap-[8px]">
                  <span className="inline-flex items-center gap-[7px] rounded-full border border-[#22C55E]/28 bg-[#22C55E]/12 py-[5px] pr-[12px] pl-[10px] text-[11px] leading-[14px] font-extrabold tracking-[0.22px] text-[#4ADE80]">
                    <span className="relative flex size-[7px] items-center justify-center">
                      {step2Trigger.shouldAnimate && (
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#4ADE80] opacity-75" />
                      )}
                      <span className="relative inline-flex size-[6px] rounded-full bg-[#4ADE80]" />
                    </span>
                    {t("home.howItWorks.accountVerified")}
                  </span>
                  <p className="text-[18px] leading-[23px] font-extrabold tracking-[-0.3px] text-white sm:text-[20px] sm:leading-[25px]">
                    {t("home.howItWorks.allSetTitle")}
                  </p>
                  <p className="text-[13px] leading-[19px] text-[#9097A8]">
                    {t("home.howItWorks.allSetBody")}
                  </p>
                </div>

                {/* Levitating + 3D Cursor-Tracked KYC Shield */}
                <div
                  style={{ perspective: 800 }}
                  className="relative h-[150px] w-[190px] shrink-0 sm:h-[175px] sm:w-[220px] lg:-mr-2"
                >
                  <motion.div
                    animate={
                      step2Trigger.shouldAnimate ? { y: [0, -7, 0] } : { y: 0 }
                    }
                    transition={
                      step2Trigger.shouldAnimate
                        ? { repeat: Infinity, duration: 3.6, ease: "easeInOut" }
                        : { duration: 0.2 }
                    }
                    style={
                      prefersReducedMotion
                        ? undefined
                        : {
                            rotateX: shieldRotateX,
                            rotateY: shieldRotateY,
                            transformStyle: "preserve-3d",
                          }
                    }
                    className="size-full will-change-transform"
                  >
                    <Image
                      src="/images/how-it-works/kyc-shield-3d.png"
                      alt="3D KYC verification shield"
                      width={236}
                      height={191}
                      className="size-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
                    />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Step 03 (706fr) + Step 04 (506fr) */}
          <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[706fr_506fr]">
            {/* Step 03 · Fund your wallet */}
            <div
              ref={marqueeTrigger.ref}
              onMouseEnter={() => setMarqueeHovered(true)}
              onMouseLeave={() => setMarqueeHovered(false)}
              className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/8 bg-[#181B24] p-7 lg:h-[418px] lg:p-[31px]"
            >
              <img
                src="/images/how-it-works/contour-rings-3.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />

              <div className="relative z-10 flex flex-col gap-[8px]">
                <span className="qc-numeric text-[13px] leading-[16px] font-extrabold tracking-[0.78px] text-[#FC4E04]">
                  03
                </span>
                <h3 className="text-[22px] leading-[27px] font-extrabold tracking-[-0.48px] text-white sm:text-[24px] sm:leading-[29px]">
                  {t("home.howItWorks.step3Title")}
                </h3>
                <p className="max-w-[500px] text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.step3Body")}
                </p>
              </div>

              {/* 2-Row Infinite Edge-Feathered Interactive Currency Pill Marquee */}
              <div className="relative z-10 -mx-7 my-auto overflow-hidden py-6 lg:-mx-[31px]">
                {marqueeTrigger.prefersReducedMotion ? (
                  <div className="flex flex-wrap gap-3 px-7 lg:px-[31px]">
                    <CurrencyPillRow
                      items={CURRENCY_ROW_1}
                      prefersReducedMotion={prefersReducedMotion}
                      onSelect={handleSelectCurrencyPill}
                      onHover={() => playTap()}
                    />
                    <CurrencyPillRow
                      items={CURRENCY_ROW_2}
                      prefersReducedMotion={prefersReducedMotion}
                      onSelect={handleSelectCurrencyPill}
                      onHover={() => playTap()}
                    />
                  </div>
                ) : (
                  <div className="qc-marquee-viewport flex flex-col gap-[14px]">
                    <div
                      className="qc-marquee-track gap-[12px]"
                      style={{
                        animationPlayState:
                          marqueeTrigger.shouldAnimate && !marqueeHovered
                            ? "running"
                            : "paused",
                      }}
                    >
                      <CurrencyPillRow
                        items={CURRENCY_ROW_1}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelect={handleSelectCurrencyPill}
                        onHover={() => playTap()}
                      />
                      <div aria-hidden="true">
                        <CurrencyPillRow
                          items={CURRENCY_ROW_1}
                          prefersReducedMotion={prefersReducedMotion}
                          onSelect={handleSelectCurrencyPill}
                          onHover={() => playTap()}
                        />
                      </div>
                    </div>

                    <div
                      className="qc-marquee-track-reverse gap-[12px]"
                      style={{
                        animationPlayState:
                          marqueeTrigger.shouldAnimate && !marqueeHovered
                            ? "running"
                            : "paused",
                      }}
                    >
                      <CurrencyPillRow
                        items={CURRENCY_ROW_2}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelect={handleSelectCurrencyPill}
                        onHover={() => playTap()}
                      />
                      <div aria-hidden="true">
                        <CurrencyPillRow
                          items={CURRENCY_ROW_2}
                          prefersReducedMotion={prefersReducedMotion}
                          onSelect={handleSelectCurrencyPill}
                          onHover={() => playTap()}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Left & Right Stage Fades */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[28px] bg-gradient-to-r from-[#181B24] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[64px] bg-gradient-to-l from-[#181B24] to-transparent sm:w-[84px]"
                />
              </div>

              <div className="hidden lg:block" aria-hidden="true" />
            </div>

            {/* Step 04 · Send & receive instantly */}
            <div
              ref={(node) => {
                step4Ref.current = node;
                step4Trigger.ref.current = node;
              }}
              className="relative flex min-h-[390px] flex-col justify-between overflow-hidden rounded-[24px] border border-white/8 bg-[#181B24] p-7 pb-0 lg:h-[418px] lg:p-[31px] lg:pb-0"
            >
              <img
                src="/images/how-it-works/contour-rings-4.svg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />

              <div className="relative z-10 flex flex-col gap-[8px]">
                <span className="qc-numeric text-[13px] leading-[16px] font-extrabold tracking-[0.78px] text-[#FC4E04]">
                  04
                </span>
                <h3 className="text-[22px] leading-[27px] font-extrabold tracking-[-0.48px] text-white sm:text-[24px] sm:leading-[29px]">
                  {t("home.howItWorks.step4Title")}
                </h3>
                <p className="max-w-[442px] text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.step4Body")}
                </p>
              </div>

              {/* Scroll-Gliding Send Money iPhone + Floating Liquid Glass Alert */}
              <motion.div
                style={{ y: sendPhoneY }}
                className="relative z-10 mx-auto mt-8 w-[240px] will-change-transform sm:w-[264px] lg:mt-4"
              >
                <div className="relative h-[240px] overflow-hidden rounded-tl-[40px] rounded-tr-[40px] border-[2.5px] border-b-0 border-[#4A5060]/65 bg-[#0B0D12] p-1 pb-0 sm:h-[268px]">
                  <div className="relative h-full w-full overflow-hidden rounded-tl-[34px] rounded-tr-[34px] bg-white">
                    <Image
                      src="/images/how-it-works/qc-send-screen.png"
                      alt="Quick Collect Send Money screen"
                      width={250}
                      height={542}
                      quality={95}
                      className="h-auto w-full object-cover object-top"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-[8px] left-1/2 h-[18px] w-[66px] -translate-x-1/2 rounded-full bg-black"
                    />
                  </div>
                </div>

                {/* Floating Liquid Glass Instant Transfer Alert */}
                <motion.div
                  animate={
                    step4Trigger.shouldAnimate
                      ? { y: [0, -4, 0] }
                      : { y: 0 }
                  }
                  transition={
                    step4Trigger.shouldAnimate
                      ? { repeat: Infinity, duration: 2.8, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                  className="absolute -top-[16px] -right-4 flex items-center gap-[8px] rounded-full border border-white/22 bg-[#141720]/82 py-[8px] pr-[14px] pl-[12px] backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.38)] sm:-right-10"
                >
                  <span className="relative flex size-[8px] items-center justify-center">
                    {step4Trigger.shouldAnimate && (
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#32D583] opacity-75" />
                    )}
                    <span className="relative inline-flex size-[8px] rounded-full bg-[#32D583]" />
                  </span>
                  <span className="text-[12px] leading-[15px] whitespace-nowrap text-white">
                    {t("home.howItWorks.transferSentInstant")}
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="relative z-10 mx-6 h-px bg-white/9 sm:mx-10 lg:mx-[63px]" />

        {/* Why Quick Collect Subsection (411:911) */}
        <div className="relative z-10 flex flex-col gap-[36px] px-6 pt-10 pb-12 sm:px-10 lg:gap-[44px] lg:px-[63px] lg:pt-[48px] lg:pb-[64px]">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col items-start gap-[14px]">
              <WinkfoldBrightEyed />

              <div className="flex items-center gap-[10px]">
                <span className="size-[7px] rounded-full bg-[#FC4E04]" />
                <span className="text-[12px] leading-[16px] font-extrabold tracking-[1.44px] text-[#9CA3B4] uppercase">
                  {t("home.howItWorks.whyKicker")}
                </span>
              </div>

              <h3 className="max-w-[680px] text-[26px] leading-[32px] font-extrabold tracking-[-0.5px] text-white sm:text-[32px] sm:leading-[38px] sm:tracking-[-0.64px]">
                {t("home.howItWorks.whyTitle")}
              </h3>
            </div>

            <p className="max-w-[380px] text-[15px] leading-[23px] text-[#8E95A5] lg:text-right">
              {t("home.howItWorks.whySubtitle")}
            </p>
          </div>

          {/* 4 Hairline-Divided Interactive Pillars */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/8">
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              transition={qcSpring.snappy}
              className="group flex flex-col gap-[14px] lg:pr-[28px]"
            >
              <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] border border-white/10 bg-[#181B24] text-white/90 transition-all duration-200 group-hover:border-[#FC4E04]/50 group-hover:text-[#FC4E04]">
                <Tag
                  className="size-[18px] transition-transform duration-300 group-hover:-rotate-12"
                  strokeWidth={1.75}
                />
              </span>
              <div className="flex flex-col gap-[6px]">
                <h4 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.18px] text-white">
                  {t("home.howItWorks.pillar1Title")}
                </h4>
                <p className="text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.pillar1Body")}
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              transition={qcSpring.snappy}
              className="group flex flex-col gap-[14px] lg:px-[28px]"
            >
              <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] border border-white/10 bg-[#181B24] text-white/90 transition-all duration-200 group-hover:border-[#FC4E04]/50 group-hover:text-[#FC4E04]">
                <TrendingUp
                  className="size-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </span>
              <div className="flex flex-col gap-[6px]">
                <h4 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.18px] text-white">
                  {t("home.howItWorks.pillar2Title")}
                </h4>
                <p className="text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.pillar2Body")}
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              transition={qcSpring.snappy}
              onMouseEnter={() => zapRef.current?.startAnimation()}
              onMouseLeave={() => zapRef.current?.stopAnimation()}
              className="group flex flex-col gap-[14px] lg:px-[28px]"
            >
              <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] border border-white/10 bg-[#181B24] text-white/90 transition-all duration-200 group-hover:border-[#FC4E04]/50 group-hover:text-[#FC4E04]">
                <ZapIcon ref={zapRef} size={18} trigger="manual" />
              </span>
              <div className="flex flex-col gap-[6px]">
                <h4 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.18px] text-white">
                  {t("home.howItWorks.pillar3Title")}
                </h4>
                <p className="text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.pillar3Body")}
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              transition={qcSpring.snappy}
              onMouseEnter={() => headphonesRef.current?.startAnimation()}
              onMouseLeave={() => headphonesRef.current?.stopAnimation()}
              className="group flex flex-col gap-[14px] lg:pl-[28px]"
            >
              <span className="inline-flex size-[38px] items-center justify-center rounded-[11px] border border-white/10 bg-[#181B24] text-white/90 transition-all duration-200 group-hover:border-[#FC4E04]/50 group-hover:text-[#FC4E04]">
                <HeadphonesIcon
                  ref={headphonesRef}
                  size={18}
                  trigger="manual"
                />
              </span>
              <div className="flex flex-col gap-[6px]">
                <h4 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.18px] text-white">
                  {t("home.howItWorks.pillar4Title")}
                </h4>
                <p className="text-[14px] leading-[21px] text-[#9AA1B2]">
                  {t("home.howItWorks.pillar4Body")}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      </div>
    </ChapterSection>
  );
}
