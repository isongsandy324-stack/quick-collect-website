"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

function stripPlus(thresholdFormatted: string): string {
  return thresholdFormatted.replace(/\+$/, "");
}

/**
 * Referral Program · Section 1 — Hero (Figma 699:1790)
 * - Deep obsidian #0A0B0F canvas paired with the crisp Light Liquid Glass Navbar (Figma 716:1808)
 * - Dynamic Country Context pill opening the site-wide <KineticWheelModal />
 * - Country-synced reward headline ("Invite friends. / Earn {bonus} each."), brand-orange Start earning CTA,
 *   and Referral Terms link
 * - Spotlight-lit burnt-orange cotton pocket + iPhone showcase flanked by 4 vibrant jewel-tone cards
 *   (Royal Cobalt, Sunburst Marigold, Lush Emerald, Electric Violet)
 */
export function ReferralHeroSection() {
  const { region, openRegionPicker, t } = useRegionI18n();
  const { openDownloadModal } = useModals();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const heroTrigger = useCenterViewportTrigger<HTMLDivElement>({
    aboveTheFold: true,
  });
  const arrowRef = useRef<AnimatedIconHandle | null>(null);

  const bonus = region.referral.bonusFormatted;
  const threshold = region.referral.thresholdFormatted;
  const thresholdBase = stripPlus(threshold);

  return (
    <ChapterSection
      id="referral-hero"
      theme="dark"
      isFirst
      zIndex={10}
      className="bg-[#0A0B0F] text-white"
    >
      <div
        ref={heroTrigger.ref}
        className="relative flex min-h-[100svh] w-full flex-col items-center overflow-hidden bg-[#0A0B0F] pt-[124px] pb-[56px] sm:pt-[130px] lg:pt-[128px] lg:pb-[64px]"
      >
        {/* ===============================================================
            HERO HEADER STACK (Figma 705:1850)
            =============================================================== */}
        <div className="qc-container relative z-20 flex flex-col items-center gap-[18px] text-center">
          {/* Dynamic Country Context Pill (Figma 705:1851) */}
          <motion.button
            type="button"
            onClick={() => {
              playTap();
              openRegionPicker("country");
            }}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1.5, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={qcSpring.snappy}
            className="inline-flex cursor-pointer items-center gap-[8px] rounded-full bg-white py-[7px] pr-[15px] pl-[9px] shadow-[0_6px_18px_rgba(120,30,0,0.16)] transition-colors hover:bg-[#FFF9F6]"
          >
            <CircularFlag
              src={region.flagSrc}
              alt={`${region.name} flag`}
              size={20}
            />
            <span className="text-[12.5px] leading-[18px] font-bold text-[#0E1016] sm:text-[13px]">
              {t("common.showingRewards", {
                country: region.name,
                currency: region.currency,
              })}
            </span>
            <span
              aria-hidden="true"
              className="size-[3px] shrink-0 rounded-full bg-[#9CA3AF]"
            />
            <span className="inline-flex items-center gap-[4px] text-[12.5px] leading-[18px] font-bold text-[#D43B00] sm:text-[13px]">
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

          {/* Dynamic Display Headline (Figma 705:1865) */}
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.06,
              ease: qcEase.decelerate,
            }}
            className="max-w-[780px] text-[42px] leading-[1.06] font-extrabold tracking-[-1.6px] text-white sm:text-[56px] sm:tracking-[-2px] lg:text-[70px] lg:leading-[74px] lg:tracking-[-2.45px]"
          >
            <span className="block">{t("referral.hero.inviteLine")}</span>
            <span className="qc-numeric block">
              {t("referral.hero.earnPrefix")}{" "}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={region.code}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 10 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10 }
                  }
                  transition={{ duration: 0.22, ease: qcEase.decelerate }}
                  className="inline-block"
                >
                  {bonus}
                </motion.span>
              </AnimatePresence>{" "}
              {t("referral.hero.earnSuffix")}
            </span>
          </motion.h1>

          {/* Dynamic Subtitle (Figma 731:1820) */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.14,
              ease: qcEase.decelerate,
            }}
            className="qc-numeric max-w-[610px] text-[15.5px] leading-[25px] font-normal text-[#D1D5DB] sm:text-[18px] sm:leading-[27px]"
          >
            {t("referral.hero.subtitle", {
              threshold: thresholdBase,
              bonus,
            })}
          </motion.p>

          {/* Hero CTA Row (Figma 705:1867 — Brand Orange CTA per site-wide rule) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.2,
              ease: qcEase.decelerate,
            }}
            className="flex flex-wrap items-center justify-center gap-[20px] pt-[6px]"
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
              className="inline-flex h-[52px] cursor-pointer items-center justify-center gap-[9px] rounded-full bg-[#FC4E04] pr-[24px] pl-[28px] text-[15px] leading-[20px] font-normal text-white shadow-[0_10px_28px_rgba(252,78,4,0.34)] transition-colors hover:bg-[#E04300]"
            >
              <span>{t("referral.hero.startEarning")}</span>
              <ArrowRightNudgeIcon
                ref={arrowRef}
                size={16}
                color="#FFFFFF"
                trigger="manual"
              />
            </motion.button>

            <Link
              href="/referral-terms"
              onClick={() => playTap()}
              className="text-[14px] leading-[20px] font-bold text-white underline underline-offset-4 transition-colors hover:text-[#FFA778]"
            >
              {t("referral.hero.termsApply")}
            </Link>
          </motion.div>
        </div>

        {/* ===============================================================
            SPOTLIGHT STAGE & 4 JEWEL-TONE COMPLEMENTARY CARDS (Figma 731:1808 + 705:1874-1904)
            =============================================================== */}
        <div className="qc-container relative z-10 mt-[20px] flex w-full flex-col items-center lg:mt-[-10px]">
          <div className="relative flex w-full flex-col items-center lg:min-h-[760px] lg:justify-center">
            {/* Center Spotlight Reveal · Orange Pocket iPhone (Figma 731:1808) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.7,
                delay: 0.16,
                ease: qcEase.decelerate,
              }}
              className="relative aspect-square w-full max-w-[440px] overflow-hidden bg-[#0A0B0F] sm:max-w-[580px] lg:w-[760px] lg:max-w-[760px] xl:w-[820px] xl:max-w-[820px]"
            >
              <Image
                src="/images/referral/referral-hero-pocket-spotlight.png"
                alt="iPhone tucked into a burnt-orange cotton pocket displaying the Quick Collect Refer and Earn screen"
                fill
                priority
                sizes="(min-width: 1280px) 820px, (min-width: 1024px) 760px, 94vw"
                className="object-cover"
              />

              {/* Warm Spotlight Illumination (Figma 731:1810) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[16%] left-[17%] h-[65%] w-[65%] mix-blend-screen"
              >
                <img
                  src="/images/referral/hero-warm-spotlight.svg"
                  alt=""
                  width={560}
                  height={560}
                  className="block size-full object-contain"
                />
              </div>

              {/* Black Canvas Spotlight Aperture (Figma 731:1811) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 50% 50%, rgba(10,11,15,0) 0%, rgba(10,11,15,0) 42%, rgba(10,11,15,0.48) 64%, rgba(10,11,15,0.9) 82%, rgba(10,11,15,1) 96%)",
                }}
              />

              {/* 4-Edge Black Seals melting cleanly into #0A0B0F */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-[#0A0B0F] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-t from-[#0A0B0F] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[14%] bg-gradient-to-r from-[#0A0B0F] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-[14%] bg-gradient-to-l from-[#0A0B0F] to-transparent"
              />
            </motion.div>

            {/* 4 Complementary Jewel-Tone Cards (Floating flanks on Desktop, 2x2 Grid on Mobile/Tablet) */}
            <div className="mt-4 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:block">
              {/* Card 1 · Royal Cobalt · Paid Instantly (Top Left) */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: -24, rotate: 2.2 }
                }
                animate={{ opacity: 1, x: 0, rotate: 2.2 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { rotate: 0, y: -4, scale: 1.02 }
                }
                transition={qcSpring.snappy}
                className="lg:pointer-events-auto lg:absolute lg:top-[116px] lg:left-0 lg:w-[292px] xl:w-[304px]"
              >
                <div className="flex flex-col items-start gap-[14px] rounded-[26px] border border-white/16 bg-[#1D4ED8] px-[24px] py-[22px] shadow-[0_18px_36px_rgba(10,12,18,0.34)]">
                  <div className="flex items-center gap-[12px]">
                    <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-white/16">
                      <img
                        src="/images/referral/icon-zap-white.svg"
                        alt=""
                        width={19}
                        height={19}
                        className="block"
                      />
                    </span>
                    <span className="text-[11px] leading-[15px] font-bold tracking-[1.1px] text-[#DBEAFE] uppercase">
                      {t("referral.hero.c1Tag")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[5px]">
                    <h2 className="text-[20px] leading-[25px] font-extrabold tracking-[-0.24px] text-white">
                      {t("referral.hero.c1Title")}
                    </h2>
                    <p className="qc-numeric text-[14px] leading-[20px] font-normal text-[#DBEAFE]">
                      {t("referral.hero.c1Body", { bonus, threshold })}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Card 2 · Sunburst Marigold · 5 Supported Regions (Bottom Left — Clickable Country Switcher) */}
              <motion.button
                type="button"
                onClick={() => {
                  playTap();
                  openRegionPicker("country");
                }}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: -24, rotate: -1.8 }
                }
                animate={{ opacity: 1, x: 0, rotate: -1.8 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { rotate: 0, y: -4, scale: 1.02 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={qcSpring.snappy}
                className="cursor-pointer text-left lg:pointer-events-auto lg:absolute lg:bottom-[138px] lg:left-[18px] lg:w-[276px] xl:w-[280px]"
              >
                <div className="flex flex-col items-start gap-[14px] rounded-[24px] border border-[#111319]/10 bg-[#FBBF24] px-[24px] py-[22px] shadow-[0_18px_36px_rgba(10,12,18,0.34)]">
                  <div className="flex items-center gap-[12px]">
                    <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#111319]/10">
                      <img
                        src="/images/referral/icon-globe-dark.svg"
                        alt=""
                        width={19}
                        height={19}
                        className="block"
                      />
                    </span>
                    <span className="text-[11px] leading-[15px] font-bold tracking-[1.1px] text-[#78350F] uppercase">
                      {t("referral.hero.c2Tag")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[5px]">
                    <h2 className="text-[18px] leading-[25px] font-extrabold tracking-[-0.22px] text-[#111319]">
                      {t("referral.hero.c2Title")}
                    </h2>
                    <p className="text-[14px] leading-[20px] font-normal text-[#292524]">
                      {t("referral.hero.c2Body")}
                    </p>
                  </div>
                </div>
              </motion.button>

              {/* Card 3 · Lush Emerald · 90 Days Window (Top Right) */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: 24, rotate: -2.2 }
                }
                animate={{ opacity: 1, x: 0, rotate: -2.2 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { rotate: 0, y: -4, scale: 1.02 }
                }
                transition={qcSpring.snappy}
                className="lg:pointer-events-auto lg:absolute lg:top-[126px] lg:right-0 lg:w-[292px] xl:w-[304px]"
              >
                <div className="flex flex-col items-start gap-[14px] rounded-[26px] border border-white/16 bg-[#047857] px-[24px] py-[22px] shadow-[0_18px_36px_rgba(10,12,18,0.34)]">
                  <div className="flex items-center gap-[12px]">
                    <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-white/16">
                      <img
                        src="/images/referral/icon-calendar-white.svg"
                        alt=""
                        width={19}
                        height={19}
                        className="block"
                      />
                    </span>
                    <span className="text-[11px] leading-[15px] font-bold tracking-[1.1px] text-[#D1FAE5] uppercase">
                      {t("referral.hero.c3Tag")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[5px]">
                    <h2 className="text-[20px] leading-[25px] font-extrabold tracking-[-0.24px] text-white">
                      {t("referral.hero.c3Title")}
                    </h2>
                    <p className="qc-numeric text-[14px] leading-[20px] font-normal text-[#D1FAE5]">
                      {t("referral.hero.c3Body", { threshold })}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Card 4 · Electric Violet · Unlimited Invites (Bottom Right) */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: 24, rotate: 1.8 }
                }
                animate={{ opacity: 1, x: 0, rotate: 1.8 }}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { rotate: 0, y: -4, scale: 1.02 }
                }
                transition={qcSpring.snappy}
                className="lg:pointer-events-auto lg:absolute lg:right-[14px] lg:bottom-[118px] lg:w-[278px] xl:w-[284px]"
              >
                <div className="flex flex-col items-start gap-[14px] rounded-[24px] border border-white/16 bg-[#6D28D9] px-[24px] py-[22px] shadow-[0_18px_36px_rgba(10,12,18,0.34)]">
                  <div className="flex items-center gap-[12px]">
                    <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-white/16">
                      <img
                        src="/images/referral/icon-gift-white.svg"
                        alt=""
                        width={19}
                        height={19}
                        className="block"
                      />
                    </span>
                    <span className="text-[11px] leading-[15px] font-bold tracking-[1.1px] text-[#EDE9FE] uppercase">
                      {t("referral.hero.c4Tag")}
                    </span>
                  </div>
                  <div className="flex flex-col gap-[5px]">
                    <h2 className="qc-numeric text-[18px] leading-[25px] font-extrabold tracking-[-0.22px] text-white">
                      {t("referral.hero.c4Title", { bonus })}
                    </h2>
                    <p className="text-[14px] leading-[20px] font-normal text-[#EDE9FE]">
                      {t("referral.hero.c4Body")}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
