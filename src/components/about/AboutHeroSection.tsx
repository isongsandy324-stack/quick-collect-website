"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

interface CommunityPortrait {
  id: string;
  src: string;
  alt: string;
  objectPosition?: string;
}

const COMMUNITY_PORTRAITS: CommunityPortrait[] = [
  {
    id: "community-01",
    src: "/images/about/community-01.jpg",
    alt: "Community members connecting at a Quick Collect outdoor pop-up booth",
    objectPosition: "50% 28%",
  },
  {
    id: "community-02",
    src: "/images/about/community-02.jpg",
    alt: "Quick Collect ambassador checking the app beside branded gift bags",
    objectPosition: "50% 28%",
  },
  {
    id: "community-03",
    src: "/images/about/community-03.jpg",
    alt: "Quick Collect sponsored football team posing on the pitch in branded jerseys",
    objectPosition: "50% 35%",
  },
  {
    id: "community-04",
    src: "/images/about/community-04.jpg",
    alt: "Quick Collect event team assisting a customer at the zero-fee showcase booth",
    objectPosition: "50% 28%",
  },
  {
    id: "community-05",
    src: "/images/about/community-05.jpg",
    alt: "Quick Collect brand ambassadors smiling beneath the event canopy",
    objectPosition: "50% 36%",
  },
  {
    id: "community-06",
    src: "/images/about/community-06.jpg",
    alt: "Quick Collect field team standing together in front of the brand backdrop and prize wheel",
    objectPosition: "50% 48%",
  },
  {
    id: "community-07",
    src: "/images/about/community-07.jpg",
    alt: "Quick Collect team celebrating with an award behind the branded merchandise table",
    objectPosition: "50% 40%",
  },
];

function PortraitRow({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      aria-hidden={duplicate || undefined}
      className="flex shrink-0 items-center gap-[14px] pr-[14px] sm:gap-[18px] sm:pr-[18px]"
    >
      {COMMUNITY_PORTRAITS.map((portrait, idx) => (
        <div
          key={`${duplicate ? "dup-" : ""}${portrait.id}`}
          className="relative h-[192px] w-[248px] shrink-0 overflow-hidden rounded-[20px] border border-white/8 bg-[#151822] sm:h-[218px] sm:w-[280px] lg:h-[236px] lg:w-[304px]"
        >
          <Image
            src={portrait.src}
            alt={duplicate ? "" : portrait.alt}
            fill
            priority={!duplicate && idx < 5}
            sizes="(min-width: 1024px) 304px, (min-width: 640px) 280px, 248px"
            style={{ objectPosition: portrait.objectPosition ?? "50% 35%" }}
            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * About Us · Section 1 — Hero (Dark Mode · Figma 640:1769)
 * - Deep obsidian #0E1016 canvas + centered warm ambient top halo + 4 twinkling spark accents
 * - Safe clearance below the floating 72px Liquid Glass Navbar ("Company" active)
 * - Centered mission statement ("A modern cross-border / financial service provider.")
 * - Brand orange Download the App -> CTA (user site-wide CTA rule) opening DownloadAppModal
 * - Full-bleed 5-card Panoramic Community Photo Strip with slow cinematic drift + 3-layer atmospheric veil
 */
export function AboutHeroSection() {
  const { openDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const arrowRef = useRef<AnimatedIconHandle | null>(null);
  const heroTrigger = useCenterViewportTrigger<HTMLDivElement>();
  const [stripHovered, setStripHovered] = useState(false);

  const shouldDrift =
    !prefersReducedMotion && heroTrigger.shouldAnimate && !stripHovered;

  return (
    <ChapterSection
      id="about-hero"
      theme="dark"
      isFirst
      zIndex={10}
      className="bg-[#0E1016] text-white"
    >
      <div
        ref={heroTrigger.ref}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[132px] pb-[44px] sm:pt-[148px] sm:pb-[56px] lg:pt-[156px] lg:pb-[64px]"
      >
        {/* Ambient Top Halo (Figma 640:1770 · exact 1040x600 SVG) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-240px] left-1/2 z-0 -translate-x-1/2 select-none"
        >
          <img
            src="/images/about/ambient-top-halo.svg"
            alt=""
            width={1040}
            height={600}
            className="block max-w-none"
          />
        </div>

        {/* 4 Subtle Twinkling Spark Accents (Figma 640:1771, 1773, 1775, 1777) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto hidden h-[520px] max-w-[1440px] md:block"
        >
          <motion.img
            src="/images/about/spark-1.svg"
            alt=""
            width={12}
            height={12}
            animate={
              prefersReducedMotion || !heroTrigger.shouldAnimate
                ? { opacity: 1, scale: 1 }
                : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.12, 0.9] }
            }
            transition={{
              duration: 4.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[224px] left-[78.2%]"
          />
          <motion.img
            src="/images/about/spark-2.svg"
            alt=""
            width={10}
            height={10}
            animate={
              prefersReducedMotion || !heroTrigger.shouldAnimate
                ? { opacity: 1, scale: 1 }
                : { opacity: [0.4, 1, 0.4], scale: [0.92, 1.1, 0.92] }
            }
            transition={{
              duration: 5.2,
              delay: 0.9,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[318px] left-[17.8%]"
          />
          <motion.img
            src="/images/about/spark-3.svg"
            alt=""
            width={13}
            height={13}
            animate={
              prefersReducedMotion || !heroTrigger.shouldAnimate
                ? { opacity: 1, scale: 1 }
                : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.14, 0.9] }
            }
            transition={{
              duration: 4.8,
              delay: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[422px] left-[26.5%]"
          />
          <motion.img
            src="/images/about/spark-4.svg"
            alt=""
            width={9}
            height={9}
            animate={
              prefersReducedMotion || !heroTrigger.shouldAnimate
                ? { opacity: 1, scale: 1 }
                : { opacity: [0.35, 1, 0.35], scale: [0.92, 1.12, 0.92] }
            }
            transition={{
              duration: 5.6,
              delay: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-[404px] left-[74.2%]"
          />
        </div>

        {/* Centered Editorial Mission Statement & CTA (Figma 640:1808 + 647:1748) */}
        <div className="qc-container relative z-10 flex flex-col items-center text-center">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: qcEase.decelerate }}
            className="text-[14px] leading-[18px] font-bold tracking-[0.3px] text-[#8D94A8]"
          >
            {t("about.hero.eyebrow")}
          </motion.p>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: qcEase.decelerate,
            }}
            className="mt-[20px] max-w-[900px] text-[36px] leading-[1.09] font-extrabold tracking-[-1.4px] text-white sm:text-[52px] sm:tracking-[-1.8px] lg:text-[64px] lg:leading-[70px] lg:tracking-[-2px]"
          >
            <span className="inline-flex flex-wrap items-center justify-center gap-x-[12px] sm:gap-x-[16px]">
              <span>{t("about.hero.line1Prefix")}</span>
              <span className="bg-gradient-to-r from-[#FC4E04] via-[#FF7733] via-[55%] to-[#FFA778] bg-clip-text text-transparent">
                {t("about.hero.line1Accent")}
              </span>
            </span>
            <span className="mt-[2px] block">{t("about.hero.line2")}</span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.16,
              ease: qcEase.decelerate,
            }}
            className="mt-[20px] max-w-[580px] text-[15.5px] leading-[25px] font-normal tracking-[-0.1px] text-[#9BA2B5] sm:text-[17px] sm:leading-[27px]"
          >
            {t("about.hero.subtitle")}
          </motion.p>

          {/* Primary Brand Orange CTA -> Opens Download App & QR Modal */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.24,
              ease: qcEase.decelerate,
            }}
            className="mt-[28px] sm:mt-[30px]"
          >
            <motion.button
              type="button"
              onClick={() => {
                playTap();
                openDownloadModal();
              }}
              onMouseEnter={() => arrowRef.current?.startAnimation()}
              onMouseLeave={() => arrowRef.current?.stopAnimation()}
              whileHover={
                prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={qcSpring.snappy}
              className="inline-flex h-[48px] cursor-pointer items-center justify-center gap-[10px] rounded-full bg-[#FC4E04] pr-[22px] pl-[26px] text-[15px] leading-[20px] font-normal tracking-[-0.2px] text-white shadow-[0_10px_26px_rgba(252,78,4,0.34)] transition-colors hover:bg-[#E04300]"
            >
              <span>{t("about.hero.cta")}</span>
              <ArrowRightNudgeIcon
                ref={arrowRef}
                size={16}
                color="#FFFFFF"
                trigger="manual"
              />
            </motion.button>
          </motion.div>
        </div>

        {/* Panoramic Community Photo Strip (Figma 640:1816 — Slow Cinematic Drift) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.28,
            ease: qcEase.decelerate,
          }}
          onMouseEnter={() => setStripHovered(true)}
          onMouseLeave={() => setStripHovered(false)}
          className="qc-marquee-viewport relative z-10 mt-[48px] w-full overflow-hidden sm:mt-[54px] lg:mt-[58px]"
        >
          {prefersReducedMotion ? (
            <div className="flex items-center justify-center overflow-hidden">
              <PortraitRow />
            </div>
          ) : (
            <div className="-ml-[48px] sm:-ml-[64px] lg:-ml-[76px]">
              <div
                className="qc-marquee-track items-center"
                style={{
                  animationDuration: "68s",
                  animationPlayState: shouldDrift ? "running" : "paused",
                }}
              >
                <PortraitRow />
                <PortraitRow duplicate />
              </div>
            </div>
          )}

          {/* Strip Atmospheric Veil (Figma 640:1822 — tuned to preserve vibrant community photos) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-[12px] inset-x-0 z-20"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(14, 16, 22, 0.56) 0%, rgba(14, 16, 22, 0.14) 28%, rgba(14, 16, 22, 0.24) 72%, rgba(14, 16, 22, 0.90) 100%)",
            }}
          />

          {/* Strip Edge Fade · Left (Figma 640:1823) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-[12px] left-0 z-30 w-[96px] bg-gradient-to-r from-[#0E1016] via-[#0E1016]/55 to-transparent sm:w-[180px] lg:w-[260px]"
          />

          {/* Strip Edge Fade · Right (Figma 640:1824) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-[12px] right-0 z-30 w-[96px] bg-gradient-to-l from-[#0E1016] via-[#0E1016]/55 to-transparent sm:w-[180px] lg:w-[260px]"
          />
        </motion.div>
      </div>
    </ChapterSection>
  );
}
