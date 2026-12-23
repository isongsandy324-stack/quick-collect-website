"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { formatReferralTotal } from "@/lib/regions";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

const MIN_FRIENDS = 1;
const MAX_FRIENDS = 20;
const SCALE_TICKS = [1, 5, 10, 15, 20] as const;

function stripPlus(thresholdFormatted: string): string {
  return thresholdFormatted.replace(/\+$/, "");
}

/**
 * Referral Program · Section 2 — Live Earnings Estimator & Editorial Mockup (Light Mode · Figma 703:1808)
 * - Pure #FFFFFF contrast break with Sunburst Marigold region eyebrow
 * - Sleek Obsidian (#111319) Live Earnings Estimator with tactile +/- stepper, interactive #FC4E04 slider,
 *   monumental country-synced payout readout, Emerald friends combined bonus badge, and country sync footnote
 * - Full-bleed cobalt Black-hands editorial mockup displaying the Refer and Earn UI
 */
export function ReferralEstimatorSection() {
  const { region, openRegionPicker, t } = useRegionI18n();
  const { playWheelTick, playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });

  const [friendsCount, setFriendsCount] = useState(10);

  const bonus = region.referral.bonusFormatted;
  const threshold = region.referral.thresholdFormatted;
  const thresholdBase = stripPlus(threshold);
  const totalFormatted = formatReferralTotal(region, friendsCount);
  const progressPct =
    ((friendsCount - MIN_FRIENDS) / (MAX_FRIENDS - MIN_FRIENDS)) * 100;

  const updateFriends = (next: number) => {
    const clamped = Math.max(MIN_FRIENDS, Math.min(MAX_FRIENDS, next));
    if (clamped !== friendsCount) {
      playWheelTick();
      setFriendsCount(clamped);
    }
  };

  return (
    <ChapterSection
      id="referral-estimator"
      theme="light"
      zIndex={20}
      className="bg-white text-[#0E1016]"
    >
      <div className="flex min-h-[100svh] w-full items-center pt-[124px] pb-[84px] sm:pt-[132px] lg:pt-[120px] lg:pb-[88px]">
        <div
          ref={sectionTrigger.ref}
          className="qc-container grid grid-cols-1 items-center gap-[40px] lg:grid-cols-[minmax(0,608px)_minmax(0,556px)] lg:justify-between lg:gap-[48px]"
        >
          {/* Left · Live Estimator Column (Figma 734:1808) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 22 }
            }
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="flex flex-col items-start gap-[28px] lg:gap-[34px]"
          >
            {/* Header */}
            <div className="flex flex-col items-start gap-[14px]">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  openRegionPicker("country");
                }}
                className="inline-flex cursor-pointer items-center rounded-full bg-[#FBBF24] px-[12px] py-[5px] text-[11px] leading-[15px] font-extrabold tracking-[1.1px] text-[#111319] uppercase transition-opacity hover:opacity-90"
              >
                {t("referral.estimator.eyebrow", {
                  country: region.name.toUpperCase(),
                  currency: region.currency,
                })}
              </button>

              <h2 className="max-w-[580px] text-[34px] leading-[1.1] font-extrabold tracking-[-1.1px] text-[#0E1016] sm:text-[42px] lg:text-[48px] lg:leading-[53px] lg:tracking-[-1.44px]">
                {t("referral.estimator.titleLine1")}
                <span className="block">
                  {t("referral.estimator.titleLine2")}
                </span>
              </h2>

              <p className="qc-numeric max-w-[560px] text-[15.5px] leading-[25px] font-normal text-[#525866] sm:text-[16px]">
                {t("referral.estimator.subtitle", {
                  threshold: thresholdBase,
                  bonus,
                })}
              </p>
            </div>

            {/* Obsidian Live Earnings Estimator Card (Figma 734:1814) */}
            <div className="flex w-full flex-col gap-[24px] rounded-[24px] border border-white/8 bg-[#111319] px-[22px] pt-[26px] pb-[24px] text-white sm:rounded-[28px] sm:gap-[26px] sm:px-[30px] sm:pt-[30px] sm:pb-[28px]">
              {/* Counter Row & Stepper */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-col gap-[2px]">
                  <p className="text-[16px] leading-[22px] font-extrabold text-white">
                    {t("referral.estimator.friendsInvited")}
                  </p>
                  <p className="qc-numeric text-[13px] leading-[18px] font-normal text-[#9CA3AF]">
                    {t("referral.estimator.whoEachSend", { threshold })}
                  </p>
                </div>

                {/* Invite Stepper (- / N friends / +) */}
                <div className="inline-flex items-center gap-[12px] rounded-full border border-white/12 bg-[#1B1E28] px-[8px] py-[6px] sm:gap-[14px]">
                  <motion.button
                    type="button"
                    aria-label="Decrease invited friends"
                    disabled={friendsCount <= MIN_FRIENDS}
                    onClick={() => updateFriends(friendsCount - 1)}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                    transition={qcSpring.snappy}
                    className="inline-flex size-[32px] cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#272B38] text-white transition-colors hover:bg-[#323747] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="size-[14px]" strokeWidth={2.2} />
                  </motion.button>

                  <span className="qc-numeric min-w-[78px] text-center text-[15px] leading-[20px] font-extrabold text-white">
                    {friendsCount}{" "}
                    {friendsCount === 1
                      ? t("referral.estimator.friendSingular")
                      : t("referral.estimator.friendPlural")}
                  </span>

                  <motion.button
                    type="button"
                    aria-label="Increase invited friends"
                    disabled={friendsCount >= MAX_FRIENDS}
                    onClick={() => updateFriends(friendsCount + 1)}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                    transition={qcSpring.snappy}
                    className="inline-flex size-[32px] cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#272B38] text-white transition-colors hover:bg-[#323747] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-[14px]" strokeWidth={2.2} />
                  </motion.button>
                </div>
              </div>

              {/* Interactive Range Slider (Figma 734:1827) */}
              <div className="flex flex-col gap-[12px]">
                <div className="relative flex h-[28px] w-full items-center">
                  {/* Track Background */}
                  <div className="h-[8px] w-full overflow-hidden rounded-full bg-[#262A36]">
                    <div
                      className="h-full rounded-full bg-[#FC4E04] transition-[width] duration-75"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Glowing White-Core Thumb */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 size-[26px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3.5px] border-[#FC4E04] bg-white shadow-[0_0_0_5px_rgba(252,78,4,0.22),0_4px_12px_rgba(0,0,0,0.4)] transition-[left] duration-75"
                    style={{ left: `${progressPct}%` }}
                  />

                  {/* Native Accessible Range Input Overlay */}
                  <input
                    type="range"
                    aria-label="Number of friends invited"
                    min={MIN_FRIENDS}
                    max={MAX_FRIENDS}
                    step={1}
                    value={friendsCount}
                    onChange={(e) => updateFriends(Number(e.target.value))}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>

                {/* Clickable Scale Tick Labels */}
                <div className="flex items-center justify-between text-[12px] leading-[16px]">
                  {SCALE_TICKS.map((tick) => {
                    const isExact = friendsCount === tick;
                    return (
                      <button
                        key={tick}
                        type="button"
                        onClick={() => updateFriends(tick)}
                        className={cn(
                          "qc-numeric cursor-pointer transition-colors",
                          isExact
                            ? "font-extrabold text-[#FF8B57]"
                            : "font-medium text-[#6B7280] hover:text-white",
                        )}
                      >
                        {tick === 20
                          ? t("referral.estimator.twentyFriends")
                          : tick}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hairline Divider */}
              <div className="h-px w-full bg-white/9" />

              {/* Calculated Reward Readout Row (Figma 734:1839) */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[13px] leading-[18px] font-bold text-[#9CA3AF]">
                    {t("referral.estimator.yourInstantBonus")}
                  </span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.p
                      key={`${region.code}-${friendsCount}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.16, ease: qcEase.decelerate }}
                      className="qc-numeric text-[40px] leading-[46px] font-extrabold tracking-[-1.4px] text-white sm:text-[54px] sm:leading-[56px] sm:tracking-[-1.62px]"
                    >
                      {totalFormatted}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Emerald Collective Friends Bonus Badge */}
                <div className="flex flex-col items-end gap-[2px] rounded-[16px] border border-[#10B981]/34 bg-[#10B981]/14 px-[16px] py-[12px]">
                  <span className="text-[12px] leading-[16px] font-medium text-[#A7F3D0]">
                    {t("referral.estimator.friendsAlsoEarn")}
                  </span>
                  <span className="qc-numeric text-[16px] leading-[22px] font-extrabold tracking-[-0.16px] text-[#34D399]">
                    {t("referral.estimator.combined", {
                      total: totalFormatted,
                    })}
                  </span>
                </div>
              </div>

              {/* Region Sync Footnote */}
              <button
                type="button"
                onClick={() => {
                  playTap();
                  openRegionPicker("country");
                }}
                className="group inline-flex w-fit cursor-pointer items-center gap-[8px] text-left"
              >
                <CircularFlag
                  src={region.flagSrc}
                  alt={`${region.name} flag`}
                  size={18}
                />
                <span className="qc-numeric text-[12px] leading-[17px] font-medium text-[#9CA3AF] transition-colors group-hover:text-white">
                  {t("referral.estimator.regionFootnote", {
                    bonus,
                    country: region.name,
                  })}
                </span>
              </button>
            </div>
          </motion.div>

          {/* Right Stage · Editorial Refer & Earn Hand Mockup (Figma 705:1968) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
            }
            transition={{
              duration: 0.65,
              delay: 0.12,
              ease: qcEase.decelerate,
            }}
            className="relative aspect-[556/660] w-full overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-[#F3F4F6] lg:rounded-[32px]"
          >
            <Image
              src="/images/referral/referral-stage-cobalt-hands.png"
              alt="Hands holding a cobalt-framed smartphone displaying the Quick Collect Refer and Earn screen"
              fill
              sizes="(min-width: 1280px) 556px, (min-width: 1024px) 46vw, 94vw"
              className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
            />
          </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
