"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { useNearChapterMedia } from "@/hooks/useNearChapterMedia";
import { mediaUrl } from "@/lib/media";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

type StepIndex = 0 | 1 | 2;

function stripPlus(thresholdFormatted: string): string {
  return thresholdFormatted.replace(/\+$/, "");
}

/**
 * Referral Program · Section 3 — How You Earn (Dark Mode · Figma 722:1808 + 722:1856)
 * - Deep Obsidian #0E1016 3-column showcase with center ember ambient glow
 * - Left: "How you earn." + interactive 3-step switcher (01 Marigold / 02 Violet / 03 Ember)
 * - Center: Sculptural 3-color interactive stacked card deck (all 3 cards built faithfully from
 *   Figma 722:1832 + 722:1856; clicking any peeking card or step pill shuffles it smoothly to front)
 * - Right: Country-synced explanation + brand-orange "Start earning ->" CTA opening DownloadAppModal
 */
export function ReferralHowYouEarnSection() {
  const { region, t } = useRegionI18n();
  const { openDownloadModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });
  const giftTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const shouldLoadGiftMedia = useNearChapterMedia(giftTrigger.ref, {
    hasEnteredCenter: giftTrigger.hasEnteredCenter,
  });
  const giftVideoRef = useRef<HTMLVideoElement | null>(null);
  const arrowRef = useRef<AnimatedIconHandle | null>(null);

  // Default to Step 03 front card matching Figma 722:1808; user can shuffle cleanly to 01 or 02
  const [activeStep, setActiveStep] = useState<StepIndex>(2);
  const [copiedCode, setCopiedCode] = useState(false);

  const shouldPlayGift =
    activeStep === 2 && giftTrigger.shouldAnimate && !prefersReducedMotion;

  useEffect(() => {
    const video = giftVideoRef.current;
    if (!video) return;
    if (shouldPlayGift) {
      if (video.paused) {
        void video.play().catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [shouldPlayGift]);

  const bonus = region.referral.bonusFormatted;
  const threshold = region.referral.thresholdFormatted;
  const thresholdBase = stripPlus(threshold);

  const steps = [
    {
      index: 0 as StepIndex,
      number: "01",
      shortLabel: t("referral.how.step1Short"),
      dotColor: "#FBBF24",
      eyebrow: t("referral.how.step1Eyebrow"),
      detail: t("referral.how.step1Detail"),
      footnote: t("referral.how.step1Foot"),
    },
    {
      index: 1 as StepIndex,
      number: "02",
      shortLabel: t("referral.how.step2Short"),
      dotColor: "#8B5CF6",
      eyebrow: t("referral.how.step2Eyebrow"),
      detail: t("referral.how.step2Detail", { country: region.name }),
      footnote: t("referral.how.step2Foot", { currency: region.currency }),
    },
    {
      index: 2 as StepIndex,
      number: "03",
      shortLabel: t("referral.how.step3Short", { bonus }),
      dotColor: "#FC4E04",
      eyebrow: t("referral.how.step3Eyebrow"),
      detail: t("referral.how.step3Detail", {
        bonus,
        threshold: thresholdBase,
      }),
      footnote: t("referral.how.step3Foot"),
    },
  ];

  const currentStep = steps[activeStep];

  const handleSelectStep = (idx: StepIndex) => {
    if (idx === activeStep) return;
    playTap();
    setActiveStep(idx);
  };

  const handleCopyDemoCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    playConfirm();
    try {
      void navigator.clipboard?.writeText("QC-ALEX10");
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  // Compute deck slot for each card so the active card sits centered at front (0deg)
  // while the two inactive cards peek cleanly behind at -7.5deg (left) and +7.5deg (right)
  const getDeckSlot = (cardIdx: StepIndex) => {
    if (cardIdx === activeStep) {
      return {
        zIndex: 30,
        rotate: 0,
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
      };
    }
    const others = ([0, 1, 2] as StepIndex[]).filter((i) => i !== activeStep);
    const isFirstPeek = others[0] === cardIdx;
    return isFirstPeek
      ? {
          zIndex: 10,
          rotate: -7.5,
          x: -24,
          y: -14,
          scale: 0.92,
          opacity: 0.92,
        }
      : {
          zIndex: 20,
          rotate: 7.5,
          x: 24,
          y: 16,
          scale: 0.93,
          opacity: 0.95,
        };
  };

  return (
    <ChapterSection
      id="how-it-works"
      theme="dark"
      zIndex={30}
      className="bg-[#0E1016] text-white"
    >
      <div className="relative flex min-h-[100svh] w-full items-center overflow-hidden pt-[124px] pb-[92px] sm:pt-[132px] lg:pt-[116px] lg:pb-[88px]">
        {/* Center Ember Ambient Glow (Figma 722:1809) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none"
        >
          <img
            src="/images/referral/step3-ambient-glow.svg"
            alt=""
            width={740}
            height={560}
            className="block max-w-none"
          />
        </div>

        <div
          ref={sectionTrigger.ref}
          className="qc-container relative z-10 grid grid-cols-1 items-center gap-[48px] lg:grid-cols-[296px_minmax(0,1fr)_300px] lg:gap-[28px] xl:gap-[40px]"
        >
          {/* Left · Heading & 3-Step Interactive Switcher (Figma 722:1810) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={
              prefersReducedMotion || sectionTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 20 }
            }
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="flex flex-col items-start gap-[28px] lg:gap-[36px]"
          >
            <div className="flex flex-col items-start gap-[12px]">
              <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#FC4E04] uppercase">
                {t("referral.how.eyebrow")}
              </p>
              <h2 className="text-[42px] leading-[1.04] font-extrabold tracking-[-1.6px] text-white sm:text-[52px] lg:text-[60px] lg:leading-[62px] lg:tracking-[-2.1px]">
                {t("referral.how.titleLine1")}
                <span className="block">{t("referral.how.titleLine2")}</span>
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="How referral invites work"
              className="flex w-full max-w-[320px] flex-col gap-[10px]"
            >
              {steps.map((step) => {
                const isActive = activeStep === step.index;
                return (
                  <button
                    key={step.number}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectStep(step.index)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-[12px] rounded-[18px] border px-[18px] py-[14px] text-left transition-colors duration-200",
                      isActive
                        ? "border-[#FC4E04]/55 bg-[#1A1D26]"
                        : "border-white/7 bg-white/[0.03] hover:border-white/16 hover:bg-white/[0.06]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-[9px] shrink-0 rounded-full"
                      style={{ backgroundColor: step.dotColor }}
                    />
                    <span
                      className={cn(
                        "qc-numeric text-[13px] leading-[18px] font-extrabold transition-colors",
                        isActive ? "text-[#FF8B57]" : "text-[#6B7280]",
                      )}
                    >
                      {step.number}
                    </span>
                    <span
                      className={cn(
                        "qc-numeric text-[15px] leading-[20px] transition-colors",
                        isActive
                          ? "font-extrabold text-white"
                          : "font-medium text-[#9CA3AF]",
                      )}
                    >
                      {step.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Center · Sculptural 3-Color Interactive Card Deck (Figma 722:1827 + 722:1856) */}
          <div className="relative mx-auto flex h-[540px] w-full max-w-[440px] items-center justify-center sm:h-[600px] lg:h-[640px]">
            {/* Card 01 · Sunburst Marigold · Grab Your Personal Code */}
            <motion.div
              animate={getDeckSlot(0)}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              onClick={() => handleSelectStep(0)}
              className={cn(
                "absolute flex h-[500px] w-[320px] flex-col justify-between overflow-hidden rounded-[32px] border border-white/25 bg-[#FBBF24] p-[24px] shadow-[0_24px_56px_-8px_rgba(0,0,0,0.45)] sm:h-[550px] sm:w-[376px] sm:rounded-[36px] sm:p-[28px] lg:h-[572px] lg:w-[388px]",
                activeStep !== 0 && "cursor-pointer",
              )}
            >
              <div className="flex flex-col items-start gap-[14px]">
                <span className="inline-flex rounded-full bg-black/12 px-[12px] py-[5px] text-[11px] leading-[14px] font-extrabold tracking-[1.1px] text-[#111319] uppercase">
                  {t("referral.how.card1Step")}
                </span>
                <h3 className="text-[32px] leading-[36px] font-extrabold tracking-[-1px] text-[#111319] sm:text-[38px] sm:leading-[40px]">
                  {t("referral.how.card1Line1")}
                  <span className="block">{t("referral.how.card1Line2")}</span>
                </h3>
                <p className="max-w-[320px] text-[14.5px] leading-[22px] font-medium text-[#451A03] sm:text-[15px]">
                  {t("referral.how.card1Body")}
                </p>
              </div>

              {/* Referral Code Ticket (Figma 722:1865) */}
              <div className="flex w-full flex-col gap-[14px] rounded-[24px] bg-[#111319] p-[20px] sm:p-[22px]">
                <span className="text-[10px] leading-[14px] font-bold tracking-[1.2px] text-[#FBBF24] uppercase">
                  {t("referral.how.yourReferralCode")}
                </span>
                <div className="flex items-center justify-between gap-3">
                  <span className="qc-numeric text-[22px] leading-[28px] font-extrabold tracking-[0.5px] text-white sm:text-[24px]">
                    QC-ALEX10
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyDemoCode}
                    className="inline-flex cursor-pointer items-center gap-[6px] rounded-full bg-[#FC4E04] px-[14px] py-[8px] text-[12px] leading-[16px] font-bold text-white transition-colors hover:bg-[#E04300]"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="size-[13px]" strokeWidth={2.5} />
                        <span>{t("referral.how.copied")}</span>
                      </>
                    ) : (
                      <>
                        <img
                          src="/images/referral/icon-copy-white.svg"
                          alt=""
                          width={13}
                          height={13}
                          className="block"
                        />
                        <span>{t("referral.how.copy")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Card 02 · Electric Violet · Share With Friends */}
            <motion.div
              animate={getDeckSlot(1)}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              onClick={() => handleSelectStep(1)}
              className={cn(
                "absolute flex h-[500px] w-[320px] flex-col justify-between overflow-hidden rounded-[32px] border border-white/22 bg-[#7C3AED] p-[24px] shadow-[0_24px_56px_-8px_rgba(0,0,0,0.45)] sm:h-[550px] sm:w-[376px] sm:rounded-[36px] sm:p-[28px] lg:h-[572px] lg:w-[388px]",
                activeStep !== 1 && "cursor-pointer",
              )}
            >
              <div className="flex flex-col items-start gap-[14px]">
                <span className="inline-flex rounded-full bg-white/16 px-[12px] py-[5px] text-[11px] leading-[14px] font-extrabold tracking-[1.1px] text-white uppercase">
                  {t("referral.how.card2Step")}
                </span>
                <h3 className="text-[32px] leading-[36px] font-extrabold tracking-[-1px] text-white sm:text-[38px] sm:leading-[40px]">
                  {t("referral.how.card2Line1")}
                  <span className="block">{t("referral.how.card2Line2")}</span>
                </h3>
                <p className="max-w-[320px] text-[14.5px] leading-[22px] font-medium text-[#EDE9FE] sm:text-[15px]">
                  {t("referral.how.card2Body", { country: region.name })}
                </p>
              </div>

              {/* Invite Message Preview (Figma 722:1880) */}
              <div className="flex w-full flex-col gap-[14px] rounded-[24px] border border-white/22 bg-white/14 p-[18px] sm:p-[20px]">
                <p className="qc-numeric text-[13.5px] leading-[21px] font-bold text-white sm:text-[14px]">
                  {t("referral.how.card2Preview", { bonus, threshold })}
                </p>
                <div className="flex flex-wrap items-center gap-[8px]">
                  <span className="inline-flex rounded-full bg-[#10B981] px-[12px] py-[6px] text-[11px] leading-[14px] font-bold text-white">
                    WhatsApp
                  </span>
                  <span className="inline-flex rounded-full bg-white/18 px-[12px] py-[6px] text-[11px] leading-[14px] font-bold text-white">
                    {t("referral.how.messages")}
                  </span>
                  <span className="inline-flex rounded-full bg-white/18 px-[12px] py-[6px] text-[11px] leading-[14px] font-bold text-white">
                    {t("referral.how.copyLink")}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Card 03 · Burnt Orange · Earn {bonus} Instantly (Default Front Card · Figma 722:1832) */}
            <motion.div
              animate={getDeckSlot(2)}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              onClick={() => handleSelectStep(2)}
              className={cn(
                "absolute flex h-[508px] w-[326px] flex-col justify-between overflow-hidden rounded-[32px] border-[1.5px] border-white/28 bg-[#F54E07] p-[24px] shadow-[0_28px_60px_-8px_rgba(0,0,0,0.45)] sm:h-[560px] sm:w-[384px] sm:rounded-[36px] sm:p-[26px] lg:h-[584px] lg:w-[396px]",
                activeStep !== 2 && "cursor-pointer",
              )}
            >
              <div>
                {/* Header Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-black/16 px-[12px] py-[5px] text-[11px] leading-[14px] font-extrabold tracking-[1.1px] text-black uppercase">
                    {t("referral.how.card3Step")}
                  </span>
                  <span className="text-[12px] leading-[16px] font-bold text-black/78">
                    {t("referral.how.instantPayout")}
                  </span>
                </div>

                {/* Card Headline */}
                <h3 className="qc-numeric mt-[18px] text-[34px] leading-[37px] font-extrabold tracking-[-1.1px] text-black sm:text-[40px] sm:leading-[42px] sm:tracking-[-1.2px]">
                  {t("referral.how.card3Line1", { bonus })}
                  <span className="block">{t("referral.how.card3Line2")}</span>
                </h3>
              </div>

              {/* 3D Reward Gift-Box Sculpture — Seamless Blender 4.5 Loop with 4-Edge #F54E07 Fade (Figma 722:1838) */}
              <div
                ref={giftTrigger.ref}
                className="relative mx-auto my-auto aspect-square w-[250px] overflow-hidden sm:w-[310px] lg:w-[330px]"
              >
                {prefersReducedMotion || !shouldLoadGiftMedia ? (
                  <Image
                    src="/images/referral/referral-step3-reward-poster.jpg"
                    alt="3D matte-obsidian and copper Quick Collect gift box overflowing with glowing currency coins"
                    fill
                    sizes="(min-width: 1024px) 330px, 280px"
                    className="object-cover"
                  />
                ) : (
                  <video
                    ref={giftVideoRef}
                    src={mediaUrl("/videos/qc-referral-reward-box.mp4")}
                    poster="/images/referral/referral-step3-reward-poster.jpg"
                    autoPlay={shouldPlayGift}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    onCanPlay={(e) => {
                      if (shouldPlayGift && e.currentTarget.paused) {
                        void e.currentTarget.play().catch(() => {});
                      }
                    }}
                    className="size-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[36px] bg-gradient-to-b from-[#F54E07] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[36px] bg-gradient-to-t from-[#F54E07] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[32px] bg-gradient-to-r from-[#F54E07] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[32px] bg-gradient-to-l from-[#F54E07] to-transparent"
                />
              </div>

              {/* Bottom Instant Credit Pill (Figma 722:1844) */}
              <div className="mx-auto inline-flex items-center gap-[8px] rounded-full border border-white/14 bg-[#111319] px-[18px] py-[11px]">
                <span className="size-[8px] shrink-0 rounded-full bg-[#22C55E]" />
                <span className="qc-numeric text-[13px] leading-[16px] font-bold whitespace-nowrap text-white">
                  {t("referral.how.creditedBoth", { bonus })}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right · Step Detail & Brand Orange CTA (Figma 722:1847) */}
          <div className="flex flex-col items-start gap-[22px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeStep}-${region.code}`}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
                }
                transition={{ duration: 0.22, ease: qcEase.decelerate }}
                className="flex flex-col items-start gap-[18px]"
              >
                <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#FF8B57] uppercase">
                  {currentStep.eyebrow}
                </p>

                <p className="qc-numeric text-[17.5px] leading-[27px] font-medium tracking-[-0.1px] text-[#F3F4F6] sm:text-[19px] sm:leading-[29px]">
                  {currentStep.detail}
                </p>

                <p className="text-[13px] leading-[20px] font-normal text-[#8B91A0]">
                  {currentStep.footnote}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Brand Orange Start earning CTA (per site-wide button rule) */}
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
              <span>{t("referral.how.startEarning")}</span>
              <ArrowRightNudgeIcon
                ref={arrowRef}
                size={16}
                color="#FFFFFF"
                trigger="manual"
              />
            </motion.button>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
