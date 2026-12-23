"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

const PROOF_FLAGS = [
  { country: "Canada", src: "/flags/ca.svg" },
  { country: "Nigeria", src: "/flags/ng.svg" },
  { country: "United Kingdom", src: "/flags/gb.svg" },
  { country: "United States", src: "/flags/us.svg" },
];

interface ZigzagStep {
  number: string;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  pointKeys: [TranslationKey, TranslationKey];
  align: "left-numeral" | "right-numeral";
}

const HOW_IT_WORKS_STEPS: ZigzagStep[] = [
  {
    number: "01",
    titleKey: "transfers.peace.step1Title",
    bodyKey: "transfers.peace.step1Body",
    pointKeys: ["transfers.peace.step1Point1", "transfers.peace.step1Point2"],
    align: "left-numeral",
  },
  {
    number: "02",
    titleKey: "transfers.peace.step2Title",
    bodyKey: "transfers.peace.step2Body",
    pointKeys: ["transfers.peace.step2Point1", "transfers.peace.step2Point2"],
    align: "right-numeral",
  },
  {
    number: "03",
    titleKey: "transfers.peace.step3Title",
    bodyKey: "transfers.peace.step3Body",
    pointKeys: ["transfers.peace.step3Point1", "transfers.peace.step3Point2"],
    align: "left-numeral",
  },
];

const NUMERAL_FADE_GRADIENT =
  "linear-gradient(180deg, rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0.94) 36%, rgba(0, 0, 0, 0.42) 64%, rgba(0, 0, 0, 0) 88%)";

/**
 * International Transfers · Section 2 — Peace of Mind Editorial Showcase + Monumental 01/02/03 Zigzag
 * Mirrors Figma 533:1515 (`1440×2655`) aligned flush to the unified 1220px rail.
 */
export function PeaceOfMindSection() {
  const { openDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [ctaHovered, setCtaHovered] = useState(false);

  return (
    <ChapterSection
      id="peace-of-mind"
      theme="light"
      mode="curtain"
      zIndex={20}
      className="bg-white pt-[116px] pb-24 text-[#111319] lg:pt-[132px] lg:pb-[124px]"
    >
      <div className="qc-container flex flex-col gap-20 lg:gap-[112px]">
        {/* ===============================================================
            PART A · Editorial Lead & Panoramic Photo Showcase (533:1516)
            =============================================================== */}
        <div className="flex w-full flex-col gap-9 lg:gap-[48px]">
          {/* Headline & Global Currencies Proof Row (533:1517) */}
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            {/* Display Headline Stack (533:1518) */}
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: qcEase.decelerate }}
              className="flex flex-col gap-[4px]"
            >
              <h2 className="text-[40px] leading-[1.06] tracking-[-1.4px] text-[#111319] sm:text-[52px] sm:tracking-[-1.8px] lg:text-[64px] lg:tracking-[-2.2px]">
                <span className="block font-normal">
                  {t("transfers.peace.line1")}
                </span>
                <span className="block font-normal">
                  {t("transfers.peace.line2")}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-4 sm:gap-[22px]">
                  <span className="font-bold">
                    {t("transfers.peace.line3Bold")}
                  </span>

                  {/* Long Editorial Arrow (Figma 533:1523) */}
                  <motion.svg
                    aria-hidden="true"
                    width="48"
                    height="28"
                    viewBox="0 0 48 28"
                    fill="none"
                    animate={
                      ctaHovered && !prefersReducedMotion
                        ? { x: 6 }
                        : { x: 0 }
                    }
                    transition={qcSpring.snappy}
                    className="hidden h-[24px] w-[42px] shrink-0 text-[#111319] sm:block lg:h-[28px] lg:w-[48px]"
                  >
                    <path
                      d="M2 14H45M45 14L34.5 4M45 14L34.5 24"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>

                  {/* Primary Dark Pill CTA (Figma 533:1525) */}
                  <motion.button
                    type="button"
                    onMouseEnter={() => {
                      playTap();
                      setCtaHovered(true);
                    }}
                    onMouseLeave={() => setCtaHovered(false)}
                    onClick={() => {
                      playConfirm();
                      openDownloadModal();
                    }}
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.97 }
                    }
                    transition={qcSpring.snappy}
                    className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-[24px] text-[15px] leading-[1.2] font-normal tracking-normal text-white shadow-[0_8px_22px_rgba(252,78,4,0.26)] transition-colors hover:bg-[#E04300] sm:h-[50px] sm:px-[28px] sm:text-[16px]"
                  >
                    {t("transfers.peace.cta")}
                  </motion.button>
                </span>
              </h2>
            </motion.div>

            {/* Right · Global Currencies Proof Block (Figma 533:1527) */}
            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.08, ease: qcEase.decelerate }}
              className="flex shrink-0 flex-col items-start gap-[10px] pb-[6px]"
            >
              <div className="flex items-center">
                {PROOF_FLAGS.map((flag, idx) => (
                  <motion.div
                    key={flag.country}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -3, scale: 1.12, zIndex: 20 }
                    }
                    transition={qcSpring.snappy}
                    className={cn(
                      "relative flex size-[34px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-white bg-white",
                      idx > 0 && "-ml-[9px]",
                    )}
                  >
                    <CircularFlag
                      src={flag.src}
                      alt={`${flag.country} flag`}
                      size={29}
                    />
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-col gap-[2px]">
                <p className="qc-numeric text-[28px] leading-[1.1] font-extrabold tracking-[-0.8px] text-[#111319]">
                  40+
                </p>
                <p className="text-[14px] leading-[1.3] font-normal text-[#71717A]">
                  {t("transfers.peace.globalCurrencies")}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Panoramic Editorial Lifestyle Photo (Figma 573:3262) */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 20, scale: 0.99 }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: qcEase.decelerate }}
            className="group relative h-[320px] w-full overflow-hidden rounded-[20px] bg-[#15171E] sm:h-[440px] lg:h-[580px] lg:rounded-[24px]"
          >
            <Image
              src="/images/international-transfers/it-peace-of-mind-figma.png"
              alt="Customer sending money on Quick Collect with transparent live exchange rates and zero hidden fees"
              fill
              sizes="(max-width: 1280px) 100vw, 1220px"
              quality={90}
              className="object-cover object-[center_42%] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            />
          </motion.div>
        </div>

        {/* ===============================================================
            PART B · How Quick Collect Works (01 / 02 / 03 Zigzag · 536:1559)
            =============================================================== */}
        <div className="flex w-full flex-col items-center gap-14 py-4 lg:gap-[88px] lg:py-[24px]">
          {/* Centered Header (536:1560) */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="flex flex-col items-center gap-[14px] text-center"
          >
            <h2 className="flex flex-wrap items-center justify-center gap-x-[10px] gap-y-1 text-[36px] leading-[1.08] tracking-[-1.2px] sm:text-[48px] sm:tracking-[-1.8px] lg:gap-x-[12px] lg:text-[58px] lg:tracking-[-2.2px]">
              <span className="font-normal text-[#111319]">
                {t("transfers.peace.howPrefix")}
              </span>
              <span className="font-extrabold text-[#FC4E04]">
                Quick Collect
              </span>
              <span className="font-normal text-[#111319]">
                {t("transfers.peace.howSuffix")}
              </span>
            </h2>
            <p className="max-w-[520px] text-[16px] leading-[1.45] font-normal text-[#52525B] sm:text-[17px]">
              {t("transfers.peace.howSubtitle")}
            </p>
          </motion.div>

          {/* Monumental 01 / 02 / 03 Zigzag Steps Container (536:1566) */}
          <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-16 lg:gap-[76px]">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const isRightNumeral = step.align === "right-numeral";
              return (
                <motion.div
                  key={step.number}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 28 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, ease: qcEase.decelerate }}
                  className={cn(
                    "flex w-full flex-col items-start gap-4 lg:flex-row lg:items-center",
                    isRightNumeral
                      ? "lg:justify-between lg:pr-[12px] lg:pl-[48px]"
                      : "lg:gap-[44px] lg:pl-[24px]",
                  )}
                >
                  {/* Monumental Bottom-Fading Numeral */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 select-none",
                      isRightNumeral && "lg:order-2",
                    )}
                  >
                    <p
                      style={{ backgroundImage: NUMERAL_FADE_GRADIENT }}
                      className="qc-numeric bg-clip-text text-[170px] leading-[0.88] font-normal tracking-[-10px] text-transparent sm:text-[240px] sm:tracking-[-13px] lg:text-[340px] lg:tracking-[-16px] xl:text-[400px] xl:tracking-[-18px]"
                    >
                      {step.number}
                    </p>
                  </div>

                  {/* Step Editorial Copy & Checkmark Points */}
                  <div
                    className={cn(
                      "flex flex-col gap-[20px] lg:pt-[16px]",
                      isRightNumeral
                        ? "max-w-[540px] lg:order-1"
                        : "max-w-[470px]",
                    )}
                  >
                    <div className="flex flex-col gap-[10px]">
                      <h3 className="text-[24px] leading-[1.14] font-extrabold tracking-[-0.6px] text-[#111319] sm:text-[28px] lg:text-[30px] lg:tracking-[-0.9px]">
                        {t(step.titleKey)}
                      </h3>
                      <p className="max-w-[460px] text-[15.5px] leading-[1.48] font-normal text-[#52525B] sm:text-[16px]">
                        {t(step.bodyKey)}
                      </p>
                    </div>

                    <ul className="flex flex-col gap-[12px]">
                      {step.pointKeys.map((pointKey) => (
                        <motion.li
                          key={pointKey}
                          whileHover={
                            prefersReducedMotion ? undefined : { x: 4 }
                          }
                          transition={qcSpring.snappy}
                          className="flex items-center gap-[12px]"
                        >
                          <span className="inline-flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#FC4E04] text-white">
                            <Check className="size-[14px]" strokeWidth={2.6} />
                          </span>
                          <span className="text-[15.5px] leading-[1.3] font-normal tracking-[-0.2px] text-[#111319] sm:text-[16px]">
                            {t(pointKey)}
                          </span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
