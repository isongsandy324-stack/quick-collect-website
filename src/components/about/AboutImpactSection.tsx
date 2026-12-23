"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

const OFFICE_HUBS: Array<{
  id: string;
  labelKey: TranslationKey;
  flagSrc: string;
  flagAlt: string;
}> = [
  {
    id: "toronto",
    labelKey: "about.impact.hubToronto",
    flagSrc: "/flags/ca.svg",
    flagAlt: "Canada flag",
  },
  {
    id: "london",
    labelKey: "about.impact.hubLondon",
    flagSrc: "/flags/gb.svg",
    flagAlt: "United Kingdom flag",
  },
];

/**
 * About Us · Section 4 — Making a Difference Together (Light Mode · Figma 652:1843)
 * - Pure #FFFFFF contrast break (morphs the floating Liquid Glass Navbar to Light Mode)
 * - Centered #F5F6F8 pearl showcase card aligned to the 1220px .qc-container rail
 * - Ember community emblem, mission statement, verified Toronto & London circular-flag pills,
 *   and golden-hour editorial community portrait (copy stacks above media on mobile).
 */
export function AboutImpactSection() {
  const { t } = useRegionI18n();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });

  return (
    <ChapterSection
      id="about-impact"
      theme="light"
      zIndex={40}
      className="bg-white text-[#111319]"
    >
      <div className="flex min-h-[100svh] w-full items-center pt-[124px] pb-[72px] sm:pt-[132px] sm:pb-[84px] lg:pt-[120px] lg:pb-[64px]">
        <div ref={sectionTrigger.ref} className="qc-container">
          {/* Impact Showcase Card (Figma 652:1844) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
            }
            transition={{ duration: 0.6, ease: qcEase.decelerate }}
            className="grid grid-cols-1 items-center gap-[32px] overflow-hidden rounded-[28px] border border-[#E6E8EE] bg-[#F5F6F8] p-[24px] sm:rounded-[32px] sm:p-[36px] lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-[48px] lg:rounded-[36px] lg:py-[48px] lg:pr-[48px] lg:pl-[56px] xl:grid-cols-[minmax(0,1fr)_560px]"
          >
            {/* Left · Impact Copy Column (Figma 652:1845) */}
            <div className="flex flex-col items-start gap-[20px] lg:gap-[22px]">
              {/* Ember Community Emblem (Figma 652:1846) */}
              <motion.div
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { scale: 1.07, rotate: -3 }
                }
                transition={qcSpring.snappy}
                className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-[16px] border border-[#FC4E04]/22 bg-[#FFF0E8]"
              >
                <img
                  src="/images/about/ember-community-icon.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="block"
                />
              </motion.div>

              <h2 className="text-[32px] leading-[1.12] font-extrabold tracking-[-1px] text-[#111319] sm:text-[40px] lg:text-[44px] lg:leading-[50px] lg:tracking-[-1.3px]">
                {t("about.impact.titleLine1")}
                <span className="block">{t("about.impact.titleLine2")}</span>
              </h2>

              <p className="max-w-[504px] text-[15.5px] leading-[25px] font-normal tracking-[-0.1px] text-[#4B4F5C] sm:text-[16px] sm:leading-[26px]">
                {t("about.impact.body")}
              </p>

              {/* Verified Office Hubs (Figma 652:1851) */}
              <div className="flex flex-wrap items-center gap-[12px] pt-[2px]">
                {OFFICE_HUBS.map((hub) => (
                  <motion.div
                    key={hub.id}
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -1.5 }
                    }
                    transition={qcSpring.snappy}
                    className="inline-flex items-center gap-[8px] rounded-full border border-[#E4E6EC] bg-white py-[9px] pr-[16px] pl-[10px] transition-colors hover:border-[#D0D4DF]"
                  >
                    <CircularFlag
                      src={hub.flagSrc}
                      alt={hub.flagAlt}
                      size={20}
                    />
                    <span className="text-[13px] leading-[18px] font-bold tracking-[-0.1px] whitespace-nowrap text-[#111319]">
                      {t(hub.labelKey)}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right · Editorial Impact Portrait · Joyful Community (Figma 652:1872) */}
            <div className="relative aspect-[584/444] w-full overflow-hidden rounded-[22px] bg-[#E8EAEF] lg:rounded-[26px]">
              <Image
                src="/images/about/about-impact-friends.png"
                alt="Two friends laughing together outdoors during golden hour"
                fill
                sizes="(min-width: 1280px) 560px, (min-width: 1024px) 520px, 92vw"
                style={{ objectPosition: "50% 24%" }}
                className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
