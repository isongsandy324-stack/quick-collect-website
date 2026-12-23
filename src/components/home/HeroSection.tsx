"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { Star } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { useChapterDeck } from "@/components/layout/ChapterDeck";
import { HeroRateCalculator } from "@/components/fx/HeroRateCalculator";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import type { CurrencyCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

const HERO_AVATARS = [
  {
    src: "/images/hero/avatar-1.png",
    ring: "/images/hero/avatar-ring-1.svg",
    alt: "Quick Collect customer portrait",
  },
  {
    src: "/images/hero/avatar-2.png",
    ring: "/images/hero/avatar-ring-1.svg",
    alt: "Quick Collect freelancer portrait",
  },
  {
    src: "/images/hero/avatar-3.png",
    ring: "/images/hero/avatar-ring-2.svg",
    alt: "Quick Collect family sender portrait",
  },
  {
    src: "/images/hero/avatar-4.png",
    ring: "/images/hero/avatar-ring-2.svg",
    alt: "Quick Collect creator portrait",
  },
  {
    src: "/images/hero/avatar-5.png",
    ring: "/images/hero/avatar-ring-2.svg",
    alt: "Quick Collect global member portrait",
  },
];

const CURRENCY_TILES: Array<{
  code: CurrencyCode;
  label: string;
  src: string;
  alt: string;
  hoverRotate: number;
}> = [
  {
    code: "USD",
    label: "USD",
    src: "/images/hero/tile-usd.png",
    alt: "USD currency crystal tile",
    hoverRotate: -7,
  },
  {
    code: "GBP",
    label: "GBP",
    src: "/images/hero/tile-gbp.png",
    alt: "GBP currency crystal tile",
    hoverRotate: -3,
  },
  {
    code: "EUR",
    label: "EUR",
    src: "/images/hero/tile-eur.png",
    alt: "EUR currency crystal tile",
    hoverRotate: 3,
  },
  {
    code: "NGN",
    label: "NGN",
    src: "/images/hero/tile-ngn.png",
    alt: "NGN currency crystal tile",
    hoverRotate: 7,
  },
];

function PressPills() {
  return (
    <>
      <div className="flex h-[44px] shrink-0 items-center gap-[8px] rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <Image
          src="/images/press/business-wire.svg"
          alt=""
          width={19}
          height={19}
          className="size-[19px]"
          unoptimized
        />
        <span className="text-[15px] leading-[18px] tracking-[-0.15px] text-white">
          <span className="font-normal text-white/90">business</span>
          <span className="font-extrabold">wire</span>
        </span>
      </div>

      <div className="flex h-[44px] shrink-0 items-center rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <span className="text-[15px] leading-[18px] text-white">
          <span className="font-extrabold tracking-[0.6px]">NEWS</span>
          <span className="font-normal tracking-[0.9px] text-white/90">
            WIRE
          </span>
        </span>
      </div>

      <div className="flex h-[44px] shrink-0 items-center gap-[8px] rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <Image
          src="/images/press/techcrunch.svg"
          alt=""
          width={26}
          height={13}
          className="h-[13px] w-[26px]"
          unoptimized
        />
        <span className="text-[15px] leading-[18px] font-extrabold tracking-[-0.3px] text-white">
          TechCrunch
        </span>
      </div>

      <div className="flex h-[44px] shrink-0 items-center rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <span className="text-[17px] leading-[18px] font-extrabold tracking-[-0.51px] text-white">
          betakit
        </span>
      </div>

      <div className="flex h-[44px] shrink-0 items-center gap-[8px] rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <Image
          src="/images/press/techcabal.svg"
          alt=""
          width={18}
          height={18}
          className="size-[18px]"
          unoptimized
        />
        <span className="text-[15px] leading-[18px] font-extrabold tracking-[-0.3px] text-white">
          techcabal
        </span>
      </div>

      <div className="flex h-[44px] shrink-0 items-center gap-[8px] rounded-full border border-white/8 bg-[#15171F] px-[20px]">
        <Image
          src="/images/press/condia.svg"
          alt=""
          width={18}
          height={16}
          className="h-[16px] w-[18px]"
          unoptimized
        />
        <span className="text-[16px] leading-[18px] font-extrabold tracking-[-0.32px] text-white">
          Condia
        </span>
      </div>
    </>
  );
}

/**
 * Homepage Section 1 — Atmospheric Ember Hero + Live FX Rate Calculator + Press Marquee
 * Mirrors Figma 50:194 & 486:1171 with scroll-linked horizon parallax and interactive
 * spring-fanned crystal currency tiles.
 */
export function HeroSection() {
  const { t } = useRegionI18n();
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const deckPinned = Boolean(useChapterDeck()?.pinned);
  const [marqueeHovered, setMarqueeHovered] = useState(false);

  const heroWrapperRef = useRef<HTMLDivElement | null>(null);
  const tilesTrigger = useCenterViewportTrigger<HTMLDivElement>();
  // Above-the-fold marquee sits at the bottom edge of the hero (outside the
  // center focus band), so it runs whenever visible and pauses off-screen.
  const marqueeTrigger = useCenterViewportTrigger<HTMLDivElement>({
    aboveTheFold: true,
    rootMargin: "0px",
    threshold: 0,
  });

  // Subtle scroll-linked parallax on the ember horizon arc (works inside pinned deck & window)
  const rawHorizonY = useMotionValue(0);
  const rawStardustY = useMotionValue(0);
  const horizonY = useSpring(rawHorizonY, {
    stiffness: 150,
    damping: 26,
    mass: 0.6,
  });
  const stardustY = useSpring(rawStardustY, {
    stiffness: 150,
    damping: 26,
    mass: 0.6,
  });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") {
      rawHorizonY.set(0);
      rawStardustY.set(0);
      return;
    }

    const el = heroWrapperRef.current;
    const scroller = el?.closest<HTMLElement>('[data-deck-scroller="true"]');

    const updateParallax = () => {
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const maxRange = Math.max(1, window.innerHeight);
      const progress = Math.max(0, Math.min(1, scrollTop / maxRange));
      rawHorizonY.set(progress * 88);
      rawStardustY.set(-progress * 48);
    };

    updateParallax();
    const target: EventTarget = scroller ?? window;
    target.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax, { passive: true });
    return () => {
      target.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
    };
  }, [prefersReducedMotion, deckPinned, rawHorizonY, rawStardustY]);

  return (
    <ChapterSection
      id="hero"
      theme="dark"
      mode="curtain"
      isFirst
      zIndex={10}
      className="relative overflow-x-clip bg-[#060302] text-white"
    >
      <div ref={heroWrapperRef} className="relative">
        {/* Atmospheric Ember Horizon Background (Figma 50:195) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1080px] overflow-hidden select-none lg:h-[1320px]"
        >
          <div className="relative mx-auto h-full w-full max-w-[1440px]">
            <motion.div
              style={{ y: horizonY }}
              className="absolute inset-0 will-change-transform"
            >
              {/* 01 Ambient Sky Warmth */}
              <img
                src="/images/hero/ambient-sky.svg"
                alt=""
                className="absolute -top-[140px] left-1/2 h-[680px] w-[1240px] max-w-none -translate-x-1/2 mix-blend-screen"
              />

              {/* 02 Subtle Vertical Light Rays */}
              <div className="absolute inset-x-0 top-0 hidden h-[480px] md:block">
                {[
                  { left: "23%", width: 115, blur: true },
                  { left: "33%", width: 130, blur: false },
                  { left: "44%", width: 130, blur: false },
                  { left: "56%", width: 130, blur: false },
                  { left: "68%", width: 130, blur: false },
                ].map((ray) => (
                  <div
                    key={ray.left}
                    className={cn(
                      "absolute top-0 h-full mix-blend-screen",
                      ray.blur && "blur-[8px]",
                    )}
                    style={{
                      left: ray.left,
                      width: ray.width,
                      backgroundImage:
                        "linear-gradient(180deg, rgba(252,110,45,0.048) 0%, rgba(252,110,45,0.068) 35%, rgba(252,78,4,0.017) 72%, rgba(252,78,4,0) 100%)",
                    }}
                  />
                ))}
              </div>

              {/* 03 Upper Horizon Halo & Inner Occluder */}
              <img
                src="/images/hero/halo-wide.svg"
                alt=""
                className="absolute top-[19px] left-1/2 h-[290px] w-[680px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/halo-mid.svg"
                alt=""
                className="absolute top-[100px] left-1/2 h-[144px] w-[440px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/halo-peach.svg"
                alt=""
                className="absolute top-[144px] left-1/2 h-[64px] w-[240px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/inner-bowl.svg"
                alt=""
                className="absolute top-[179px] left-1/2 size-[970px] max-w-none -translate-x-1/2"
              />
              <img
                src="/images/hero/inner-rim.svg"
                alt=""
                className="absolute top-[148px] left-1/2 h-[96px] w-[380px] max-w-none -translate-x-1/2 mix-blend-screen"
              />

              {/* 04 Horizon Arc Rim */}
              <img
                src="/images/hero/arc-outer.svg"
                alt=""
                fetchPriority="high"
                className="absolute top-[160px] left-1/2 w-[780px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/arc-mid.svg"
                alt=""
                className="absolute top-[170px] left-1/2 w-[750px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/arc-core.svg"
                alt=""
                className="absolute top-[176px] left-1/2 w-[715px] max-w-none -translate-x-1/2 mix-blend-screen"
              />
              <img
                src="/images/hero/arc-flare.svg"
                alt=""
                className="absolute top-[162px] left-1/2 h-[32px] w-[240px] max-w-none -translate-x-1/2 mix-blend-screen"
              />

              {/* 05 Lower Frame Atmospheric Glow */}
              <img
                src="/images/hero/lower-mist.svg"
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute top-[560px] left-1/2 h-[360px] w-[1127px] max-w-none -translate-x-1/2 mix-blend-screen lg:top-[608px]"
              />
              <img
                src="/images/hero/lower-bloom.svg"
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute top-[660px] left-1/2 h-[190px] w-[706px] max-w-none -translate-x-1/2 mix-blend-screen lg:top-[709px]"
              />
            </motion.div>

            {/* 06 Stardust Particles (counter-parallax depth) */}
            <motion.img
              style={{ y: stardustY }}
              src="/images/hero/stardust.svg"
              alt=""
              className="absolute top-0 left-1/2 h-[1024px] w-[1440px] max-w-none -translate-x-1/2 will-change-transform"
            />
          </div>
        </div>

        {/* Main Hero Container */}
        <div className="qc-container relative z-10 pt-[202px] pb-14 md:pt-[210px] lg:pt-[218px] lg:pb-20">
          {/* Hero Center Copy & Social Proof */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="mx-auto flex max-w-[680px] flex-col items-center text-center"
          >
            {/* Overlapping Customer Avatars + 4.8 Rating */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center">
                {HERO_AVATARS.map((avatar, idx) => (
                  <motion.div
                    key={avatar.src}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -4, scale: 1.1, zIndex: 20 }
                    }
                    transition={qcSpring.snappy}
                    className={cn(
                      "relative size-[50px] shrink-0",
                      idx > 0 && "-ml-[20px]",
                    )}
                  >
                    <img
                      src={avatar.ring}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 size-[50px]"
                    />
                    <div className="absolute top-1/2 left-1/2 size-[36px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
                      <Image
                        src={avatar.src}
                        alt={avatar.alt}
                        width={36}
                        height={36}
                        className="size-full object-cover"
                        priority={idx < 3}
                      />
                      <img
                        src="/images/hero/avatar-mask.svg"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 size-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-[12px] leading-[16px] font-medium text-[#E5E5E5]">
                <Star
                  className="size-[14px] fill-[#FC4E04] text-[#FC4E04]"
                  aria-hidden="true"
                />
                <span>{t("home.hero.ratingProof")}</span>
              </div>
            </div>

            {/* Display H1 */}
            <h1 className="mt-6 tracking-[-1.2px] sm:tracking-[-1.5px]">
              <span className="block text-[40px] leading-[1.08] font-normal text-[#A3A3A3] sm:text-[52px] lg:text-[64px] lg:leading-[1.15]">
                {t("home.hero.headlineLine1")}
              </span>
              <span className="block text-[40px] leading-[1.08] font-extrabold text-white sm:text-[52px] lg:text-[64px] lg:leading-[1.15]">
                {t("home.hero.headlineLine2")}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="qc-body-lg mt-4 max-w-[508px] text-[#A3A3A3]">
              {t("home.hero.subheadline")}
            </p>

            {/* Primary Hero CTA (Full-width pill on mobile per Figma 92:3571) */}
            <div className="mt-7 w-full sm:w-auto">
              <DownloadAppButton
                label={t("home.hero.downloadCta")}
                showArrow
                onClick={() => {
                  playTap();
                  openDownloadModal();
                }}
                className="h-[50px] w-full px-[22px] text-[16px] leading-[24px] font-normal sm:w-auto"
              />
            </div>
          </motion.div>

          {/* Rate Calculator Showcase — Flattened on Mobile (Figma 92:3571), Outer Glass Bezel on Tablet/Desktop (53:1811) */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.1, ease: qcEase.decelerate }}
            className="mx-auto mt-12 w-full sm:mt-14 sm:rounded-[26px] sm:border sm:border-white/14 sm:bg-white/[0.06] sm:p-[13px] lg:mt-[104px]"
          >
            <div className="relative overflow-hidden rounded-[22px] border border-white/12 bg-[#12141C] sm:rounded-[20px] sm:border-0 sm:bg-[#0E1016]">
              {/* Subtle Card Noise Surface (Figma 92:3571) */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
                }}
                className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-overlay select-none"
              />

              {/* Top Inner Glass Reflection */}
              <img
                src="/images/hero/top-inner-reflection.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-[42px] left-1/2 h-[86px] w-[666px] max-w-none -translate-x-1/2 mix-blend-screen select-none"
              />

              {/* Subtle Vertical Obsidian Sheen Bars (Desktop only) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden lg:block"
              >
                {[12, 172, 332, 492, 652, 812, 972].map((left) => (
                  <div
                    key={left}
                    className="absolute top-[8px] bottom-[8px] w-[130px] mix-blend-screen"
                    style={{
                      left,
                      backgroundImage:
                        "linear-gradient(180deg, rgba(252,78,4,0.045) 0%, rgba(255,255,255,0.03) 35%, rgba(255,255,255,0.01) 78%, rgba(14,16,22,0) 100%)",
                    }}
                  />
                ))}
              </div>

              {/* 2-Column Showcase Grid */}
              <div className="relative z-10 grid grid-cols-1 items-center gap-8 px-[12px] pt-[16px] pb-[22px] sm:p-8 lg:grid-cols-[1fr_479px] lg:gap-10 lg:px-[56px] lg:py-[24px]">
                {/* Left Column (Desktop) / Below Calculator (Mobile & Tablet): Editorial Copy + Interactive Crystal Currency Tiles */}
                <div className="order-2 flex flex-col items-start px-1.5 sm:px-0 lg:order-1">
                  <h2 className="text-[32px] leading-[1.16] tracking-[-0.7px] sm:text-[40px] lg:text-[44px] lg:leading-[52px] lg:tracking-[-0.9px]">
                    <span className="font-extrabold text-white">
                      {t("home.hero.calcTitleLine1")}{" "}
                    </span>
                    <span className="block font-normal text-[#A3A3A3] sm:inline lg:block">
                      {t("home.hero.calcTitleLine2")}
                    </span>
                  </h2>

                  <p className="qc-body-md mt-4 max-w-[468px] text-[#A3A3A3]">
                    {t("home.hero.calcPrompt1")}{" "}
                    <strong className="font-extrabold text-white">
                      {t("home.hero.calcStrong1")}
                    </strong>{" "}
                    {t("home.hero.calcPrompt2")}{" "}
                    <strong className="font-extrabold text-white">
                      {t("home.hero.calcStrong2")}
                    </strong>
                  </p>

                  <p className="qc-body-md mt-5 max-w-[468px] text-[#A3A3A3]">
                    {t("home.hero.calcHint")}
                  </p>

                  {/* 4 Interactive Floating Crystal 3D Currency Tiles */}
                  <div
                    ref={tilesTrigger.ref}
                    className="mt-7 flex items-center"
                  >
                    {CURRENCY_TILES.map((tile, idx) => (
                      <motion.div
                        key={tile.code}
                        animate={
                          tilesTrigger.shouldAnimate
                            ? { y: [0, -5, 0] }
                            : { y: 0 }
                        }
                        transition={
                          tilesTrigger.shouldAnimate
                            ? {
                                repeat: Infinity,
                                duration: 3.2,
                                delay: idx * 0.35,
                                ease: "easeInOut",
                              }
                            : { duration: 0.2 }
                        }
                        className={cn(
                          "relative shrink-0 hover:z-30",
                          idx > 0 && "-ml-[22px] sm:-ml-[31px]",
                        )}
                      >
                        <motion.button
                          type="button"
                          aria-label={`View live ${tile.label} exchange rates`}
                          onMouseEnter={() => playTap()}
                          onClick={() => {
                            playTap();
                            openRateModal({
                              initialStep: 2,
                              from: tile.code === "NGN" ? "CAD" : tile.code,
                              to: tile.code === "NGN" ? "NGN" : "NGN",
                            });
                          }}
                          whileHover={
                            prefersReducedMotion
                              ? undefined
                              : {
                                  y: -14,
                                  scale: 1.12,
                                  rotate: tile.hoverRotate,
                                }
                          }
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.95 }
                          }
                          transition={qcSpring.snappy}
                          className="relative block size-[78px] cursor-pointer rounded-[18px] sm:size-[96px] lg:size-[102px]"
                        >
                          <Image
                            src={tile.src}
                            alt={tile.alt}
                            width={102}
                            height={102}
                            className="size-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)]"
                          />
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Right Column (Desktop) / First on Mobile & Tablet: Live Interactive FX Rate Calculator */}
                <div className="order-1 w-full lg:order-2">
                  <HeroRateCalculator variant="hero" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Infinite "AS FEATURED IN" Press Marquee (486:1171) */}
          <div
            ref={marqueeTrigger.ref}
            onMouseEnter={() => setMarqueeHovered(true)}
            onMouseLeave={() => setMarqueeHovered(false)}
            className="mt-14 flex flex-col items-center gap-[16px] lg:mt-[72px]"
          >
            <p className="text-[12px] leading-[16px] font-bold tracking-[1.2px] text-white/52 uppercase">
              {t("home.hero.asFeaturedIn")}
            </p>

            {prefersReducedMotion ? (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <PressPills />
              </div>
            ) : (
              <div className="qc-marquee-viewport relative h-[48px] w-full overflow-hidden">
                <div
                  className="qc-marquee-track items-center gap-[16px]"
                  style={{
                    animationPlayState:
                      marqueeTrigger.shouldAnimate && !marqueeHovered
                        ? "running"
                        : "paused",
                  }}
                >
                  <div className="flex items-center gap-[16px]">
                    <PressPills />
                  </div>
                  <div
                    className="flex items-center gap-[16px]"
                    aria-hidden="true"
                  >
                    <PressPills />
                  </div>
                </div>

                {/* Edge Feather Masks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[72px] bg-gradient-to-r from-[#060302] via-[#060302]/80 to-transparent sm:w-[130px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[72px] bg-gradient-to-l from-[#060302] via-[#060302]/80 to-transparent sm:w-[130px]"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
