"use client";

import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { WinkfoldBeamingStamp } from "@/components/ui/WinkfoldBeamingStamp";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase } from "@/tokens/motion-presets";

const COMPANY_FACTS: Array<{
  labelKey: TranslationKey;
  lineKeys: TranslationKey[];
}> = [
  {
    labelKey: "about.story.fact1Label",
    lineKeys: ["about.story.fact1Line1", "about.story.fact1Line2"],
  },
  {
    labelKey: "about.story.fact2Label",
    lineKeys: ["about.story.fact2Line1"],
  },
  {
    labelKey: "about.story.fact3Label",
    lineKeys: ["about.story.fact3Line1"],
  },
];

/**
 * About Us · Section 2 — Our Story & Vision (Dark Mode · Figma 652:1748)
 * - Seamless #0E1016 obsidian continuation with left-bleed Quick Collect logo watermark
 * - Part A: 3-column editorial split (Verified Metadata Rail · Our Mission · Why Quick Collect? + Team Signature)
 * - Subtle hairline divider leading into Part B: interactive 104x104 Winkfold stamps/beaming avatar
 *   above the monumental brand vision statement.
 */
export function AboutStoryVisionSection() {
  const { t } = useRegionI18n();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const storyTrigger = useCenterViewportTrigger<HTMLDivElement>({ once: true });
  const visionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });

  return (
    <ChapterSection
      id="about-story"
      theme="dark"
      zIndex={20}
      className="bg-[#0E1016] text-white"
    >
      <div className="relative min-h-[100svh] w-full overflow-hidden pt-[118px] pb-[88px] sm:pt-[128px] sm:pb-[104px] lg:pt-[132px] lg:pb-[116px]">
        {/* Left-Bleed Background Watermark · Quick Collect Logo (Figma 652:1749 · exact 440x457.255 SVG) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[79px] left-[-148px] z-0 hidden select-none lg:block"
        >
          <img
            src="/images/about/qc-watermark.svg"
            alt=""
            width={440}
            height={457}
            className="block max-w-none"
          />
        </div>

        <div className="qc-container relative z-10 flex flex-col">
          {/* ===============================================================
              PART A · Editorial Story Split (Figma 652:1752)
              =============================================================== */}
          <div
            ref={storyTrigger.ref}
            className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[196px_284px_minmax(0,1fr)] lg:gap-[56px] xl:gap-[68px]"
          >
            {/* Col 1 · Verified Metadata Rail (Figma 652:1753) */}
            <motion.dl
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={
                prefersReducedMotion || storyTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.55, ease: qcEase.decelerate }}
              className="grid grid-cols-3 gap-5 md:col-span-2 lg:col-span-1 lg:flex lg:flex-col lg:gap-[28px]"
            >
              {COMPANY_FACTS.map((fact) => (
                <div key={fact.labelKey} className="flex flex-col gap-[6px]">
                  <dt className="text-[13px] leading-[18px] font-bold tracking-[0.2px] text-[#7C8396]">
                    {t(fact.labelKey)}
                  </dt>
                  <dd className="text-[15px] leading-[22px] font-bold tracking-[-0.1px] text-white">
                    {fact.lineKeys.map((lineKey) => (
                      <span key={lineKey} className="block">
                        {t(lineKey)}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </motion.dl>

            {/* Col 2 · Our Mission (Figma 652:1763) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || storyTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{
                duration: 0.55,
                delay: 0.08,
                ease: qcEase.decelerate,
              }}
              className="flex flex-col gap-[12px]"
            >
              <p className="text-[13px] leading-[18px] font-bold tracking-[0.2px] text-[#FC4E04]">
                {t("about.story.missionEyebrow")}
              </p>
              <h2 className="text-[18px] leading-[28px] font-bold tracking-[-0.3px] text-white">
                {t("about.story.missionTitle")}
              </h2>
            </motion.div>

            {/* Col 3 · Why Quick Collect? Narrative & Team Signature (Figma 652:1766) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={
                prefersReducedMotion || storyTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 22 }
              }
              transition={{
                duration: 0.6,
                delay: 0.14,
                ease: qcEase.decelerate,
              }}
              className="flex max-w-[588px] flex-col gap-[18px]"
            >
              <h3 className="text-[16px] leading-[22px] font-extrabold tracking-[-0.2px] text-white">
                {t("about.story.whyTitle")}
              </h3>

              <p className="text-[15px] leading-[25px] font-normal tracking-[-0.1px] text-[#A2A8BA]">
                {t("about.story.whyP1")}
              </p>

              <p className="text-[15px] leading-[25px] font-normal tracking-[-0.1px] text-[#A2A8BA]">
                {t("about.story.whyP2")}
              </p>

              <p className="text-[15px] leading-[25px] font-normal tracking-[-0.1px] text-[#A2A8BA]">
                {t("about.story.whyP3")}
              </p>

              {/* Team Signature (Figma 652:1771) */}
              <div className="flex items-center gap-[10px] pt-[6px]">
                <span className="inline-flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[#FC4E04]">
                  <img
                    src="/images/about/qc-team-mark.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="block"
                  />
                </span>
                <p className="text-[13px] leading-[18px] font-extrabold text-[#D4D8E4]">
                  {t("about.story.signature")}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Editorial Hairline Divider (Figma 652:1777) */}
          <div className="my-[56px] h-px w-full bg-white/8 lg:my-[72px]" />

          {/* ===============================================================
              PART B · Monumental Vision Statement (Figma 652:1778)
              =============================================================== */}
          <motion.div
            ref={visionTrigger.ref}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={
              prefersReducedMotion || visionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
            }
            transition={{ duration: 0.65, ease: qcEase.decelerate }}
            className="flex flex-col items-center gap-[26px] text-center"
          >
            <WinkfoldBeamingStamp />

            <h2 className="max-w-[1000px] text-[28px] leading-[1.2] font-extrabold tracking-[-0.9px] sm:text-[38px] sm:tracking-[-1.2px] lg:text-[46px] lg:leading-[54px] lg:tracking-[-1.4px]">
              <span className="inline-flex flex-wrap items-center justify-center gap-x-[10px] sm:gap-x-[13px]">
                <span className="text-white">
                  {t("about.story.visionPrefix")}
                </span>
                <span className="bg-gradient-to-r from-[#FC4E04] via-[#FF7733] via-[60%] to-[#FFA778] bg-clip-text text-transparent">
                  {t("about.story.visionBrand")}
                </span>
                <span className="text-white">{t("about.story.visionMid")}</span>
              </span>
              <span className="mt-[4px] block text-[#8E95A9]">
                {t("about.story.visionLine2")}
              </span>
            </h2>
          </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
