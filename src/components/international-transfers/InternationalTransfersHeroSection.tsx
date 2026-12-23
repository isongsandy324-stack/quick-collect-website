"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { LightRateCalculatorCard } from "@/components/fx/LightRateCalculatorCard";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { CURRENCIES } from "@/lib/fx";
import { mediaUrl } from "@/lib/media";
import type { CurrencyCode } from "@/lib/regions";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

interface StripCurrencyItem {
  code: string;
  country: string;
  flagSrc: string;
  calculatorCode?: CurrencyCode;
}

/**
 * Exact 12-currency strip from Figma 514:2679
 * Clicking any supported calculator currency loads it directly into the Live Rate Calculator below.
 */
const SUPPORTED_STRIP_CURRENCIES: StripCurrencyItem[] = [
  { code: "CAD", country: "Canada", flagSrc: "/flags/ca.svg", calculatorCode: "CAD" },
  { code: "EUR", country: "Europe", flagSrc: "/flags/eu.svg", calculatorCode: "EUR" },
  { code: "GBP", country: "United Kingdom", flagSrc: "/flags/gb.svg", calculatorCode: "GBP" },
  { code: "USD", country: "United States", flagSrc: "/flags/us.svg", calculatorCode: "USD" },
  { code: "NGN", country: "Nigeria", flagSrc: "/flags/ng.svg", calculatorCode: "NGN" },
  { code: "GHS", country: "Ghana", flagSrc: "/flags/gh.svg", calculatorCode: "GHS" },
  { code: "KES", country: "Kenya", flagSrc: "/flags/ke.svg", calculatorCode: "KES" },
  { code: "ZAR", country: "South Africa", flagSrc: "/flags/za.svg", calculatorCode: "ZAR" },
  { code: "UGX", country: "Uganda", flagSrc: "/flags/ug.svg" },
  { code: "ZMW", country: "Zambia", flagSrc: "/flags/zm.svg" },
  { code: "RWF", country: "Rwanda", flagSrc: "/flags/rw.svg" },
  { code: "TZS", country: "Tanzania", flagSrc: "/flags/tz.svg", calculatorCode: "TZS" },
];

function CurrencyStripPills({
  onSelectCurrency,
  prefersReducedMotion,
}: {
  onSelectCurrency: (item: StripCurrencyItem) => void;
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-[14px]">
      {SUPPORTED_STRIP_CURRENCIES.map((item) => (
        <motion.button
          key={item.code}
          type="button"
          onClick={() => onSelectCurrency(item)}
          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          transition={qcSpring.snappy}
          style={{
            backgroundImage:
              "linear-gradient(89.23deg, rgba(255, 255, 255, 0.15) 2.89%, rgba(255, 255, 255, 0) 98.42%)",
          }}
          className="flex h-[52px] w-[125px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-[1.5px] border-[#262626] px-[7px] py-[4px] backdrop-blur-[12.5px] shadow-[0_4px_10px_rgba(0,0,0,0.05)] transition-colors hover:border-white/30"
        >
          <span className="flex items-center justify-center gap-[6px]">
            <CircularFlag
              src={item.flagSrc}
              alt={`${item.country} flag`}
              size={28}
            />
            <span className="qc-numeric text-[16px] leading-[24px] font-normal whitespace-nowrap text-white">
              {item.code}
            </span>
          </span>
        </motion.button>
      ))}
    </div>
  );
}

/**
 * International Transfers · Section 1 — Video Hero + Scrolling Currencies + Live Rate Calculator & 3D Orbital Ring
 * Mirrors Figma 508:1467 (`1440×1880`) in one seamless `#0A0B0F` chapter.
 */
export function InternationalTransfersHeroSection() {
  const { openDownloadModal, openRateModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [stripHovered, setStripHovered] = useState(false);
  const [selectedFromCurrency, setSelectedFromCurrency] =
    useState<CurrencyCode | null>(null);
  const [selectionNonce, setSelectionNonce] = useState(0);

  const stripTrigger = useCenterViewportTrigger<HTMLDivElement>({
    aboveTheFold: true,
    rootMargin: "0px",
    threshold: 0,
  });
  const ringTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const ringVideoRef = useRef<HTMLVideoElement | null>(null);
  const ringStageRef = useRef<HTMLDivElement | null>(null);
  const calculatorZoneRef = useRef<HTMLDivElement | null>(null);

  // Sync seamless Blender 4.5 orbital ring loop to center-viewport focus & reduced motion
  useEffect(() => {
    const video = ringVideoRef.current;
    if (!video) return;

    if (prefersReducedMotion || !ringTrigger.shouldAnimate) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay interruption; poster remains visible until playback resumes
      });
    }
  }, [prefersReducedMotion, ringTrigger.shouldAnimate]);

  // Subtle interactive cursor parallax on the 3D Titanium Orbital Ring sculpture
  const rawRingX = useMotionValue(0);
  const rawRingY = useMotionValue(0);
  const ringX = useSpring(rawRingX, { stiffness: 110, damping: 24 });
  const ringY = useSpring(rawRingY, { stiffness: 110, damping: 24 });

  const handleRingMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = ringStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawRingX.set(nx * 18);
    rawRingY.set(ny * 12);
  };

  const handleRingMouseLeave = () => {
    rawRingX.set(0);
    rawRingY.set(0);
  };

  const handleStripCurrencyClick = (item: StripCurrencyItem) => {
    playTap();
    if (item.calculatorCode && item.calculatorCode in CURRENCIES) {
      setSelectedFromCurrency(item.calculatorCode);
      setSelectionNonce((n) => n + 1);
      calculatorZoneRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    } else {
      openRateModal({ initialStep: 1 });
    }
  };

  return (
    <ChapterSection
      id="international-transfers-hero"
      theme="dark"
      mode="curtain"
      isFirst
      zIndex={10}
      className="relative overflow-x-clip bg-[#0A0B0F] text-white"
    >
      {/* =================================================================
          ZONE A · Full-Bleed Atmospheric Hero + Scrolling Currencies Strip
          ================================================================= */}
      <div className="relative flex min-h-[780px] w-full flex-col justify-between overflow-hidden lg:min-h-[860px]">
        {/* Full-Bleed Hero Background Visual (Ready for user .mp4 video swap) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 1.05 }}
            animate={prefersReducedMotion ? undefined : { scale: 1 }}
            transition={{ duration: 1.35, ease: qcEase.decelerate }}
            className="relative size-full will-change-transform"
          >
            <Image
              src="/images/international-transfers/it-hero-video-still.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              quality={94}
              className="object-cover object-[center_28%]"
            />
          </motion.div>

          {/* Exact Figma 508:1469 Cinematic Dark Scrim Overlay */}
          <div
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(10, 11, 15, 0.36) 0%, rgba(10, 11, 15, 0.1) 36%, rgba(10, 11, 15, 0.14) 64%, rgba(10, 11, 15, 0.72) 86%, rgb(10, 11, 15) 100%), linear-gradient(90deg, rgba(10, 11, 15, 0.14) 0%, rgba(10, 11, 15, 0.14) 100%)",
            }}
            className="absolute inset-0"
          />
        </div>

        {/* Centered Hero Content (Starts cleanly below floating 72px Navbar) */}
        <div className="qc-container relative z-10 my-auto flex flex-col items-center pt-[164px] pb-16 text-center sm:pt-[196px] lg:pt-[224px] lg:pb-20">
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: qcEase.decelerate }}
            className="flex max-w-[820px] flex-col items-center gap-[22px]"
          >
            <h1 className="text-[42px] leading-[1.05] font-extrabold tracking-[-0.035em] text-white sm:text-[58px] sm:leading-[1.04] lg:text-[72px] lg:leading-[75px]">
              <span className="block">{t("transfers.hero.headlineLine1")}</span>
              <span className="block">{t("transfers.hero.headlineLine2")}</span>
            </h1>

            <p className="max-w-[600px] text-[16px] leading-[24px] font-normal text-white/86 sm:text-[17px] sm:leading-[26px]">
              {t("transfers.hero.subtitle")}
            </p>

            {/* Hero CTA Row (Figma 508:1503) */}
            <div className="flex flex-wrap items-center justify-center gap-[14px] pt-[8px]">
              <motion.button
                type="button"
                onClick={() => {
                  playConfirm();
                  openDownloadModal();
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -3, scale: 1.03 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 14,
                  mass: 0.7,
                }}
                className="inline-flex h-[50px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-[28px] text-[15px] leading-[20px] font-normal text-white shadow-[0_10px_28px_rgba(252,78,4,0.32)] transition-colors hover:bg-[#E04300]"
              >
                {t("transfers.hero.downloadCta")}
              </motion.button>

              <motion.button
                type="button"
                onClick={() => {
                  playTap();
                  openRateModal({ initialStep: 1 });
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={qcSpring.snappy}
                className="inline-flex h-[50px] cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/10 px-[26px] text-[15px] leading-[20px] font-normal text-white backdrop-blur-[9px] transition-colors hover:border-white/50 hover:bg-white/16"
              >
                {t("transfers.hero.liveRatesCta")}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Scrolling Supported Currencies Strip (Figma 514:2679) */}
        <div
          ref={stripTrigger.ref}
          onMouseEnter={() => setStripHovered(true)}
          onMouseLeave={() => setStripHovered(false)}
          className="relative z-10 w-full pb-[36px] lg:pb-[44px]"
        >
          {prefersReducedMotion ? (
            <div className="qc-container flex flex-wrap items-center justify-center gap-[12px]">
              <CurrencyStripPills
                onSelectCurrency={handleStripCurrencyClick}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          ) : (
            <div className="qc-marquee-viewport relative w-full overflow-hidden py-1">
              <div
                className="qc-marquee-track items-center gap-[14px]"
                style={{
                  animationPlayState:
                    stripTrigger.shouldAnimate && !stripHovered
                      ? "running"
                      : "paused",
                }}
              >
                <CurrencyStripPills
                  onSelectCurrency={handleStripCurrencyClick}
                  prefersReducedMotion={prefersReducedMotion}
                />
                <div aria-hidden="true">
                  <CurrencyStripPills
                    onSelectCurrency={handleStripCurrencyClick}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              </div>

              {/* Left & Right Obsidian Feather Masks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[56px] bg-gradient-to-r from-[#0A0B0F] via-[#0A0B0F]/75 to-transparent sm:w-[110px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[56px] bg-gradient-to-l from-[#0A0B0F] via-[#0A0B0F]/75 to-transparent sm:w-[110px]"
              />
            </div>
          )}
        </div>
      </div>

      {/* =================================================================
          ZONE B · Seamless #0A0B0F Live Rate Calculator + 3D Orbital Ring
          ================================================================= */}
      <div
        ref={(node) => {
          ringStageRef.current = node;
          calculatorZoneRef.current = node;
        }}
        onMouseMove={handleRingMouseMove}
        onMouseLeave={handleRingMouseLeave}
        className="relative w-full overflow-hidden bg-[#0A0B0F] pt-[40px] pb-[96px] lg:min-h-[1020px] lg:pt-[48px] lg:pb-[120px]"
      >
        {/* Warm Ambient Ember Glow Behind 3D Orbital Ring (Figma 525:1555) */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 52% 48% at 50% 50%, rgba(252, 78, 4, 0.24) 0%, rgba(252, 78, 4, 0.08) 46%, rgba(10, 11, 15, 0) 78%)",
          }}
          className="pointer-events-none absolute top-[440px] left-1/2 h-[420px] w-[860px] max-w-none -translate-x-1/2 select-none lg:top-[536px]"
        />

        {/* Brushed Dark Titanium 3D Orbital Ring Sculpture — Seamless Blender 4.5 Loop (Figma 525:1556) */}
        <div
          ref={ringTrigger.ref}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[260px] flex justify-center overflow-hidden select-none lg:top-[291px]"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { x: ringX, y: ringY }
            }
            className="relative h-[460px] w-[960px] max-w-none will-change-transform sm:h-[620px] sm:w-[1200px] lg:h-[760px] lg:w-[1440px]"
          >
            {prefersReducedMotion ? (
              <Image
                src="/images/international-transfers/it-3d-orbital-ring-poster.jpg"
                alt=""
                fill
                sizes="(max-width: 1024px) 1200px, 1440px"
                quality={94}
                className="object-cover object-center"
              />
            ) : (
              <video
                ref={ringVideoRef}
                src={mediaUrl("/videos/qc-it-orbital-ring.mp4")}
                poster="/images/international-transfers/it-3d-orbital-ring-poster.jpg"
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
                className="size-full object-cover object-center"
              />
            )}
          </motion.div>

          {/* 4-Edge Seamless #0A0B0F Blend Fades (Figma 525:1557–525:1560) */}
          <div className="absolute inset-y-0 left-0 w-[120px] bg-gradient-to-r from-[#0A0B0F] to-transparent lg:w-[280px]" />
          <div className="absolute inset-y-0 right-0 w-[120px] bg-gradient-to-l from-[#0A0B0F] to-transparent lg:w-[280px]" />
          <div className="absolute inset-x-0 top-0 h-[150px] bg-gradient-to-b from-[#0A0B0F] to-transparent lg:h-[210px]" />
          <div className="absolute inset-x-0 bottom-0 h-[100px] bg-gradient-to-t from-[#0A0B0F] via-[#0A0B0F]/85 to-transparent lg:h-[120px]" />
        </div>

        {/* Centered Section Header + Floating White Live Rate Calculator Card */}
        <div className="qc-container relative z-10 flex flex-col items-center">
          <h2 className="max-w-[840px] text-center text-[30px] leading-[1.12] font-extrabold tracking-[-0.8px] text-white sm:text-[36px] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-1px]">
            {t("transfers.hero.calcHeading")}
          </h2>

          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="mt-10 flex w-full justify-center lg:mt-[74px]"
          >
            <LightRateCalculatorCard
              externalFromCurrency={selectedFromCurrency}
              externalFromNonce={selectionNonce}
            />
          </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
