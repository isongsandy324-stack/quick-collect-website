"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { EyeIcon } from "@/components/icons/EyeIcon";
import { ZapIcon } from "@/components/icons/ZapIcon";
import { HeartIcon } from "@/components/icons/HeartIcon";
import { ShieldCheckIcon } from "@/components/icons/ShieldCheckIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

type ValueIconKey = "eye" | "zap" | "heart" | "shield";

interface CoreValueItem {
  id: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: ValueIconKey;
}

const CORE_VALUES: CoreValueItem[] = [
  {
    id: "radical-transparency",
    titleKey: "about.values.v1Title",
    descKey: "about.values.v1Body",
    icon: "eye",
  },
  {
    id: "speed-that-respects-you",
    titleKey: "about.values.v2Title",
    descKey: "about.values.v2Body",
    icon: "zap",
  },
  {
    id: "human-first-empathy",
    titleKey: "about.values.v3Title",
    descKey: "about.values.v3Body",
    icon: "heart",
  },
  {
    id: "security-without-compromise",
    titleKey: "about.values.v4Title",
    descKey: "about.values.v4Body",
    icon: "shield",
  },
];

function CoreValueCard({
  item,
  index,
  revealed,
  prefersReducedMotion,
  title,
  description,
}: {
  item: CoreValueItem;
  index: number;
  revealed: boolean;
  prefersReducedMotion: boolean;
  title: string;
  description: string;
}) {
  const iconRef = useRef<AnimatedIconHandle | null>(null);

  const renderIcon = () => {
    switch (item.icon) {
      case "eye":
        return (
          <EyeIcon
            ref={iconRef}
            size={20}
            color="#111319"
            strokeWidth={1.75}
            trigger="manual"
          />
        );
      case "zap":
        return (
          <ZapIcon
            ref={iconRef}
            size={20}
            color="#111319"
            strokeWidth={1.75}
            trigger="manual"
          />
        );
      case "heart":
        return (
          <HeartIcon
            ref={iconRef}
            size={20}
            color="#111319"
            strokeWidth={1.7}
            trigger="manual"
          />
        );
      case "shield":
        return (
          <ShieldCheckIcon
            ref={iconRef}
            size={20}
            color="#111319"
            strokeWidth={1.75}
            trigger="manual"
          />
        );
    }
  };

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={
        prefersReducedMotion || revealed
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 20 }
      }
      transition={{
        duration: 0.5,
        delay: 0.08 * index,
        ease: qcEase.decelerate,
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      onMouseEnter={() => iconRef.current?.startAnimation()}
      onMouseLeave={() => iconRef.current?.stopAnimation()}
      onFocus={() => iconRef.current?.startAnimation()}
      onBlur={() => iconRef.current?.stopAnimation()}
      className="group flex flex-col items-start gap-[24px] rounded-[22px] border border-white/8 bg-[#1B1F2B] px-[26px] pt-[26px] pb-[28px] transition-colors duration-200 hover:border-white/18 sm:px-[32px] sm:pt-[30px] sm:pb-[32px] lg:min-h-[210px]"
    >
      <motion.span
        whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
        transition={qcSpring.snappy}
        className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-white text-[#111319]"
      >
        {renderIcon()}
      </motion.span>

      <div className="flex flex-col gap-[10px]">
        <h3 className="text-[19px] leading-[25px] font-extrabold tracking-[-0.4px] text-white sm:text-[20px] sm:leading-[26px]">
          {title}
        </h3>
        <p className="text-[14px] leading-[22px] font-normal tracking-[-0.1px] text-[#9BA2B5]">
          {description}
        </p>
      </div>
    </motion.article>
  );
}

/**
 * About Us · Section 3 — Our Core Values (Dark Mode · Figma 652:1789)
 * - Centered #141720 Showcase Panel aligned cleanly to the 1220px .qc-container rail
 * - Warm top atmospheric sheen + centered "OUR PRINCIPLES · Our core values" header
 * - Full-bleed rounded editorial feature photo ("Review your transfer" real UI in hand)
 * - Equal-height 2x2 flat #1B1F2B core values grid with parent-hover-triggered Snapicon badges
 */
export function AboutCoreValuesSection() {
  const { t } = useRegionI18n();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const headerTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });
  const gridTrigger = useCenterViewportTrigger<HTMLDivElement>({ once: true });

  return (
    <ChapterSection
      id="about-values"
      theme="dark"
      zIndex={30}
      className="bg-[#0E1016] text-white"
    >
      <div className="w-full pt-[116px] pb-[64px] sm:pt-[122px] sm:pb-[76px] lg:pt-[118px] lg:pb-[84px]">
        <div className="qc-container">
          {/* Core Values Showcase Panel (Figma 665:1760) */}
          <div className="relative overflow-hidden rounded-[28px] border border-white/8 bg-[#141720] px-[20px] py-[44px] sm:rounded-[32px] sm:px-[40px] sm:py-[58px] lg:rounded-[36px] lg:px-[110px] lg:py-[76px]">
            {/* Top Atmospheric Sheen (Figma 665:1761 · exact 960x480 SVG) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[-221px] left-1/2 z-0 -translate-x-1/2 select-none"
            >
              <img
                src="/images/about/values-top-sheen.svg"
                alt=""
                width={960}
                height={480}
                className="block max-w-none"
              />
            </div>

            {/* Section Header (Figma 667:1760) */}
            <motion.div
              ref={headerTrigger.ref}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || headerTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.55, ease: qcEase.decelerate }}
              className="relative z-10 mx-auto flex max-w-[600px] flex-col items-center gap-[14px] text-center"
            >
              <p className="text-[12px] leading-[16px] font-bold tracking-[1.4px] text-[#FC4E04] uppercase">
                {t("about.values.eyebrow")}
              </p>
              <h2 className="text-[36px] leading-[1.1] font-extrabold tracking-[-1.2px] text-white sm:text-[46px] lg:text-[52px] lg:leading-[58px] lg:tracking-[-1.6px]">
                {t("about.values.title")}
              </h2>
              <p className="max-w-[580px] text-[15px] leading-[24px] font-normal tracking-[-0.1px] text-[#9BA2B5] sm:text-[16px] sm:leading-[25px]">
                {t("about.values.subtitle")}
              </p>
            </motion.div>

            {/* Editorial Feature Photo · Review Your Transfer (Figma 665:1765) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={
                prefersReducedMotion || headerTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 24 }
              }
              transition={{
                duration: 0.65,
                delay: 0.1,
                ease: qcEase.decelerate,
              }}
              className="relative z-10 mx-auto mt-[40px] aspect-[1000/540] w-full max-w-[1000px] overflow-hidden rounded-[22px] border border-white/10 bg-[#0E1016] sm:mt-[48px] lg:mt-[54px] lg:rounded-[28px]"
            >
              <Image
                src="/images/about/about-values-hero.png"
                alt="Customer reviewing a live Quick Collect transfer on their phone in a sunlit courtyard"
                fill
                sizes="(min-width: 1280px) 1000px, (min-width: 768px) 88vw, 94vw"
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
            </motion.div>

            {/* Core Values 2x2 Grid (Figma 667:1764) */}
            <div
              ref={gridTrigger.ref}
              className="relative z-10 mx-auto mt-[28px] grid w-full max-w-[1000px] grid-cols-1 gap-[18px] sm:mt-[36px] md:grid-cols-2 lg:mt-[44px] lg:gap-[24px]"
            >
              {CORE_VALUES.map((item, idx) => (
                <CoreValueCard
                  key={item.id}
                  item={item}
                  index={idx}
                  revealed={gridTrigger.shouldAnimate}
                  prefersReducedMotion={prefersReducedMotion}
                  title={t(item.titleKey)}
                  description={t(item.descKey)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
