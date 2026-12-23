"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { REGIONS, type RegionCode } from "@/lib/regions";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

const SUPPORTED_STRIP_ORDER: RegionCode[] = ["CA", "GB", "US", "EU", "NG"];

function stripPlus(thresholdFormatted: string): string {
  return thresholdFormatted.replace(/\+$/, "");
}

/**
 * Referral Program · Section 4 — Qualifying Rules (Light Mode · Figma 735:1808)
 * - Pure #FFFFFF canvas aligned to the 1220px .qc-container rail
 * - Header with active "{region.name} ({region.currency}) rules · Change" pill & /referral-terms link
 * - Equal-height side-by-side comparison panels: "What qualifies" (soft mint #F3FBF7) vs
 *   "What does not count" (cool slate #F7F8FA), dynamically synced to the active Country
 * - Obsidian 5-region circular-flag strip where clicking any region chip switches country live
 */
export function ReferralRulesSection() {
  const { region, setCountry, openRegionPicker, t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });
  const termsArrowRef = useRef<AnimatedIconHandle | null>(null);

  const bonus = region.referral.bonusFormatted;
  const threshold = region.referral.thresholdFormatted;
  const thresholdBase = stripPlus(threshold);

  const qualifyingRules = [
    {
      title: t("referral.rules.q1Title"),
      description: t("referral.rules.q1Body"),
    },
    {
      title: t("referral.rules.q2Title", { threshold: thresholdBase }),
      description: t("referral.rules.q2Body", { thresholdPlus: threshold }),
    },
    {
      title: t("referral.rules.q3Title"),
      description: t("referral.rules.q3Body"),
    },
    {
      title: t("referral.rules.q4Title"),
      description: t("referral.rules.q4Body", { country: region.name }),
    },
  ];

  const exclusionRules = [
    {
      title: t("referral.rules.e1Title"),
      description: t("referral.rules.e1Body"),
    },
    {
      title: t("referral.rules.e2Title"),
      description: t("referral.rules.e2Body"),
    },
    {
      title: t("referral.rules.e3Title"),
      description: t("referral.rules.e3Body"),
    },
    {
      title: t("referral.rules.e4Title"),
      description: t("referral.rules.e4Body", { country: region.name }),
    },
  ];

  return (
    <ChapterSection
      id="referral-rules"
      theme="light"
      zIndex={40}
      className="bg-white text-[#0E1016]"
    >
      <div className="flex min-h-[100svh] w-full items-center pt-[124px] pb-[84px] sm:pt-[132px] lg:pt-[120px] lg:pb-[96px]">
        <div
          ref={sectionTrigger.ref}
          className="qc-container flex flex-col gap-[36px] lg:gap-[44px]"
        >
          {/* Section Header Row (Figma 735:1809) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="flex flex-col items-start justify-between gap-[20px] lg:flex-row lg:items-end"
          >
            <div className="flex flex-col items-start gap-[12px]">
              <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#D43B00] uppercase">
                {t("referral.rules.eyebrow")}
              </p>
              <h2 className="max-w-[520px] text-[34px] leading-[1.1] font-extrabold tracking-[-1.1px] text-[#0E1016] sm:text-[42px] lg:text-[48px] lg:leading-[53px] lg:tracking-[-1.44px]">
                {t("referral.rules.titleLine1")}
                <span className="block">{t("referral.rules.titleLine2")}</span>
              </h2>
            </div>

            <div className="flex flex-col items-start gap-[12px] lg:items-end lg:gap-[14px]">
              <motion.button
                type="button"
                onClick={() => {
                  playTap();
                  openRegionPicker("country");
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={qcSpring.snappy}
                className="inline-flex cursor-pointer items-center gap-[8px] rounded-full border border-[#E5E7EB] bg-[#F5F6F8] py-[7px] pr-[14px] pl-[9px] transition-colors hover:border-[#D1D5DB] hover:bg-white"
              >
                <CircularFlag
                  src={region.flagSrc}
                  alt={`${region.name} flag`}
                  size={18}
                />
                <span className="text-[13px] leading-[18px] font-bold text-[#0E1016]">
                  {t("referral.rules.rulesPill", {
                    country: region.name,
                    currency: region.currency,
                  })}
                </span>
                <span className="inline-flex items-center gap-[4px] text-[13px] leading-[18px] font-bold text-[#D43B00]">
                  <span>{t("common.changeRegion")}</span>
                  <img
                    src="/images/referral/chevron-down-brand.svg"
                    alt=""
                    width={13}
                    height={13}
                    className="block"
                  />
                </span>
              </motion.button>

              <Link
                href="/referral-terms"
                onClick={() => playTap()}
                onMouseEnter={() => termsArrowRef.current?.startAnimation()}
                onMouseLeave={() => termsArrowRef.current?.stopAnimation()}
                className="inline-flex items-center gap-[6px] text-[14px] leading-[20px] font-bold text-[#0E1016] underline underline-offset-4 transition-colors hover:text-[#D43B00]"
              >
                <span>{t("referral.rules.readFullTerms")}</span>
                <ArrowRightNudgeIcon
                  ref={termsArrowRef}
                  size={14}
                  trigger="manual"
                />
              </Link>
            </div>
          </motion.div>

          {/* Qualifying Comparison Grid (Figma 735:1832) */}
          <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-2 lg:gap-[24px]">
            {/* Left · What Qualifies (Soft Mint #F3FBF7) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || sectionTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{
                duration: 0.55,
                delay: 0.08,
                ease: qcEase.decelerate,
              }}
              className="flex flex-col gap-[24px] rounded-[26px] border border-[#CBEEDB] bg-[#F3FBF7] p-[24px] sm:p-[30px] lg:rounded-[28px] lg:p-[34px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-[12px]">
                  <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full bg-[#047857]">
                    <img
                      src="/images/referral/icon-check-white.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="block"
                    />
                  </span>
                  <h3 className="text-[20px] leading-[26px] font-extrabold tracking-[-0.3px] text-[#0E1016] sm:text-[22px] sm:leading-[28px]">
                    {t("referral.rules.whatQualifies")}
                  </h3>
                </div>

                <span className="qc-numeric inline-flex rounded-full bg-[#DCFCE7] px-[12px] py-[5px] text-[12px] leading-[16px] font-bold text-[#065F46]">
                  {t("referral.rules.bonusInstantPill", { bonus })}
                </span>
              </div>

              <ul className="flex flex-col">
                {qualifyingRules.map((rule, idx) => (
                  <li
                    key={rule.title}
                    className={cn(
                      "flex items-start gap-[14px]",
                      idx === 0
                        ? "pt-[4px] pb-[18px]"
                        : idx === qualifyingRules.length - 1
                          ? "pt-[18px] pb-[4px]"
                          : "py-[18px]",
                      idx < qualifyingRules.length - 1 &&
                        "border-b border-[#DDF3E7]",
                    )}
                  >
                    <span className="mt-0.5 inline-flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#DCFCE7]">
                      <img
                        src="/images/referral/icon-check-emerald.svg"
                        alt=""
                        width={13}
                        height={13}
                        className="block"
                      />
                    </span>
                    <div className="flex flex-col gap-[3px]">
                      <p className="qc-numeric text-[15.5px] leading-[22px] font-extrabold tracking-[-0.08px] text-[#0E1016] sm:text-[16px]">
                        {rule.title}
                      </p>
                      <p className="qc-numeric text-[14px] leading-[20px] font-normal text-[#525866]">
                        {rule.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Right · What Does Not Count (Cool Slate #F7F8FA) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || sectionTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{
                duration: 0.55,
                delay: 0.14,
                ease: qcEase.decelerate,
              }}
              className="flex flex-col gap-[24px] rounded-[26px] border border-[#EAECEF] bg-[#F7F8FA] p-[24px] sm:p-[30px] lg:rounded-[28px] lg:p-[34px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-[12px]">
                  <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full bg-[#111319]">
                    <img
                      src="/images/referral/icon-x-white.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="block"
                    />
                  </span>
                  <h3 className="text-[20px] leading-[26px] font-extrabold tracking-[-0.3px] text-[#0E1016] sm:text-[22px] sm:leading-[28px]">
                    {t("referral.rules.whatDoesNotCount")}
                  </h3>
                </div>

                <span className="inline-flex rounded-full bg-[#ECEEF2] px-[12px] py-[5px] text-[12px] leading-[16px] font-bold text-[#525866]">
                  {t("referral.rules.exclusionsBadge")}
                </span>
              </div>

              <ul className="flex flex-col">
                {exclusionRules.map((rule, idx) => (
                  <li
                    key={rule.title}
                    className={cn(
                      "flex items-start gap-[14px]",
                      idx === 0
                        ? "pt-[4px] pb-[18px]"
                        : idx === exclusionRules.length - 1
                          ? "pt-[18px] pb-[4px]"
                          : "py-[18px]",
                      idx < exclusionRules.length - 1 &&
                        "border-b border-[#EAECEF]",
                    )}
                  >
                    <span className="mt-0.5 inline-flex size-[26px] shrink-0 items-center justify-center rounded-full bg-[#E5E7EB]">
                      <img
                        src="/images/referral/icon-x-slate.svg"
                        alt=""
                        width={13}
                        height={13}
                        className="block"
                      />
                    </span>
                    <div className="flex flex-col gap-[3px]">
                      <p className="text-[15.5px] leading-[22px] font-extrabold tracking-[-0.08px] text-[#0E1016] sm:text-[16px]">
                        {rule.title}
                      </p>
                      <p className="text-[14px] leading-[20px] font-normal text-[#525866]">
                        {rule.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Supported Currencies & Regions Strip (Figma 735:1915 — Interactive Live Region Switcher) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{
              duration: 0.55,
              delay: 0.2,
              ease: qcEase.decelerate,
            }}
            className="flex flex-col items-start justify-between gap-[16px] rounded-[22px] bg-[#111319] px-[22px] py-[18px] text-white lg:flex-row lg:items-center lg:px-[28px] lg:py-[20px]"
          >
            <div className="flex flex-wrap items-center gap-[12px] lg:gap-[16px]">
              <span className="text-[13px] leading-[18px] font-bold text-[#9CA3AF]">
                {t("referral.rules.supportedRegions")}
              </span>

              <div className="flex flex-wrap items-center gap-[8px]">
                {SUPPORTED_STRIP_ORDER.map((code) => {
                  const r = REGIONS[code];
                  const isActive = region.code === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        playTap();
                        setCountry(code);
                      }}
                      aria-pressed={isActive}
                      className={cn(
                        "qc-numeric inline-flex cursor-pointer items-center gap-[7px] rounded-full border py-[6px] pr-[12px] pl-[8px] text-[12px] leading-[16px] transition-colors",
                        isActive
                          ? "border-[#FC4E04]/65 bg-[#FC4E04]/22 font-extrabold text-white"
                          : "border-white/10 bg-white/6 font-bold text-[#D1D5DB] hover:border-white/25 hover:text-white",
                      )}
                    >
                      <CircularFlag
                        src={r.flagSrc}
                        alt={`${r.name} flag`}
                        size={18}
                      />
                      <span>
                        {r.currency} · {r.referral.bonusFormatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[13px] leading-[18px] font-medium text-[#A3A8B4]">
              {t("referral.rules.paidOnceNote")}
            </p>
          </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
