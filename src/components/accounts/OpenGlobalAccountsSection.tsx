"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Share2, ShieldCheck, Wallet } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

interface OnboardingStep {
  index: number;
  stepNumber: string;
  stageBadgeKey: TranslationKey;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  screenSrc: string;
  screenAlt: string;
  icon: "shield" | "wallet" | "share";
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    index: 0,
    stepNumber: "01",
    stageBadgeKey: "accounts.onboarding.step1Badge",
    titleKey: "accounts.onboarding.step1Title",
    descKey: "accounts.onboarding.step1Body",
    screenSrc: "/images/accounts/app-screen-verification.png",
    screenAlt: "Quick Collect identity verification checklist screen",
    icon: "shield",
  },
  {
    index: 1,
    stepNumber: "02",
    stageBadgeKey: "accounts.onboarding.step2Badge",
    titleKey: "accounts.onboarding.step2Title",
    descKey: "accounts.onboarding.step2Body",
    screenSrc: "/images/accounts/app-screen-wallets-list.png",
    screenAlt: "Quick Collect multi-currency wallets list screen",
    icon: "wallet",
  },
  {
    index: 2,
    stepNumber: "03",
    stageBadgeKey: "accounts.onboarding.step3Badge",
    titleKey: "accounts.onboarding.step3Title",
    descKey: "accounts.onboarding.step3Body",
    screenSrc: "/images/accounts/app-screen-usd-wallet.png",
    screenAlt: "Quick Collect USD Wallet account details screen",
    icon: "share",
  },
];

const STEP_AUTO_ADVANCE_MS = 5500;

function StepIcon({ icon }: { icon: OnboardingStep["icon"] }) {
  switch (icon) {
    case "shield":
      return <ShieldCheck className="size-[18px]" strokeWidth={1.85} />;
    case "wallet":
      return <Wallet className="size-[18px]" strokeWidth={1.85} />;
    case "share":
      return <Share2 className="size-[17px]" strokeWidth={1.85} />;
  }
}

/**
 * Accounts · Section 3 — Open Your Global Accounts (Figma 618:1769)
 * - Left 3-step interactive onboarding accordion with #7FA6ED auto-advance loader bar
 * - Right #040506 obsidian stage with Quick Collect watermark, Step 0X of 03 pill,
 *   and stationary machined titanium iPhone cross-fading all 3 real Quick Collect UIs
 */
export function OpenGlobalAccountsSection() {
  const { openDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const arrowRef = useRef<AnimatedIconHandle | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(2);
  const [stepCycleKey, setStepCycleKey] = useState<number>(0);
  const [accordionHovered, setAccordionHovered] = useState(false);

  const shouldAutoAdvance =
    sectionTrigger.shouldAnimate &&
    !accordionHovered &&
    !prefersReducedMotion;

  // Auto-advance across all 3 onboarding steps every 5.5s when centered in viewport
  useEffect(() => {
    if (!shouldAutoAdvance) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % ONBOARDING_STEPS.length);
      setStepCycleKey((k) => k + 1);
    }, STEP_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, stepCycleKey, shouldAutoAdvance]);

  const handleSelectStep = (idx: number) => {
    playTap();
    setActiveIndex(idx);
    setStepCycleKey((k) => k + 1);
  };

  const activeStep = ONBOARDING_STEPS[activeIndex];

  return (
    <ChapterSection
      id="open-global-accounts"
      theme="light"
      mode="curtain"
      zIndex={30}
      className="flex min-h-[100svh] flex-col border-t border-black/6 bg-white pt-[116px] pb-16 text-[#111319] lg:pt-[112px] lg:pb-10"
    >
      <div
        ref={sectionTrigger.ref}
        className="qc-container my-auto grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,540px)_1fr] lg:gap-[56px] xl:gap-[72px]"
      >
        {/* ===============================================================
            LEFT COLUMN · Header + 3-Step Interactive Accordion (618:1771)
            =============================================================== */}
        <div className="flex flex-col items-start gap-[28px] lg:gap-[32px]">
          <div className="flex flex-col gap-[14px]">
            <h2 className="text-[36px] leading-[1.1] font-extrabold tracking-[-1px] text-[#111319] sm:text-[42px] lg:text-[46px] lg:leading-[52px] lg:tracking-[-1.2px]">
              <span className="block">{t("accounts.onboarding.titleLine1")}</span>
              <span className="block">{t("accounts.onboarding.titleLine2")}</span>
            </h2>
            <p className="max-w-[500px] text-[15.5px] leading-[24px] tracking-[-0.1px] text-[#575B66] sm:text-[16px] sm:leading-[25px]">
              {t("accounts.onboarding.subtitle")}
            </p>
          </div>

          {/* 3-Step Interactive Onboarding Accordion (Figma 618:1775) */}
          <div
            onMouseEnter={() => setAccordionHovered(true)}
            onMouseLeave={() => setAccordionHovered(false)}
            className="flex w-full flex-col gap-[12px]"
          >
            {ONBOARDING_STEPS.map((step) => {
              const isExpanded = step.index === activeIndex;
              return (
                <motion.div
                  key={step.stepNumber}
                  layout={!prefersReducedMotion}
                  transition={qcSpring.smooth}
                  className={cn(
                    "relative overflow-hidden rounded-[20px] border transition-colors duration-200",
                    isExpanded
                      ? "border-[#E4E6EC] bg-[#F5F6F8]"
                      : "border-[#ECEEF2] bg-white hover:border-[#D8DCE6]",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => handleSelectStep(step.index)}
                    className="flex w-full cursor-pointer items-center gap-[14px] px-[20px] py-[18px] text-left outline-none"
                  >
                    <span
                      className={cn(
                        "inline-flex size-[36px] shrink-0 items-center justify-center rounded-full text-[#111319] transition-colors",
                        isExpanded
                          ? "border border-[#E6E8EE] bg-white"
                          : "bg-[#F5F6F8]",
                      )}
                    >
                      <StepIcon icon={step.icon} />
                    </span>
                    <span
                      className={cn(
                        "text-[17px] leading-[24px] tracking-[-0.3px] text-[#111319] sm:text-[18px]",
                        isExpanded ? "font-extrabold" : "font-bold",
                      )}
                    >
                      {t(step.titleKey)}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { height: 0, opacity: 0 }
                        }
                        animate={{ height: "auto", opacity: 1 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { height: 0, opacity: 0 }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                        }
                        className="overflow-hidden"
                      >
                        <div className="pr-[24px] pb-[24px] pl-[70px]">
                          <p className="text-[14.5px] leading-[23px] tracking-[-0.1px] text-[#4B4F5C] sm:text-[15px]">
                            {t(step.descKey)}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Active #7FA6ED Bottom Progress Loader Bar (Figma 618:1801–1802) */}
                  {isExpanded && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E6E8EE]"
                    >
                      <motion.div
                        key={`loader-${step.index}-${stepCycleKey}-${shouldAutoAdvance}`}
                        initial={{
                          width: prefersReducedMotion ? "100%" : "0%",
                        }}
                        animate={{
                          width: shouldAutoAdvance ? "100%" : "42%",
                        }}
                        transition={
                          shouldAutoAdvance
                            ? {
                                duration: STEP_AUTO_ADVANCE_MS / 1000,
                                ease: "linear",
                              }
                            : { duration: 0.2 }
                        }
                        className="h-full bg-[#7FA6ED]"
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* CTA · Get the Quick Collect app (Figma 618:1803) */}
          <motion.button
            type="button"
            onClick={() => {
              playConfirm();
              openDownloadModal();
            }}
            onMouseEnter={() => arrowRef.current?.startAnimation()}
            onMouseLeave={() => arrowRef.current?.stopAnimation()}
            whileHover={
              prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={qcSpring.snappy}
            className="inline-flex h-[48px] cursor-pointer items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[22px] pl-[26px] text-[15px] leading-[20px] font-normal tracking-[-0.2px] text-white shadow-[0_8px_22px_rgba(252,78,4,0.26)] transition-colors hover:bg-[#E04300]"
          >
            <span>{t("accounts.onboarding.cta")}</span>
            <ArrowRightNudgeIcon
              ref={arrowRef}
              size={16}
              color="#FFFFFF"
              trigger="manual"
            />
          </motion.button>
        </div>

        {/* ===============================================================
            RIGHT STAGE · #040506 Obsidian Interactive App Preview (618:1808)
            =============================================================== */}
        <div className="relative flex h-[540px] w-full flex-col items-center justify-between overflow-hidden rounded-[28px] border border-white/6 bg-[#040506] pt-[28px] sm:h-[620px] lg:h-[min(680px,calc(100svh-148px))] lg:rounded-[32px] lg:pt-[33px]">
          {/* Oversized Faded Quick Collect Watermark (Figma 623:1769) */}
          <img
            src="/images/accounts/qc-watermark.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-[42px] left-1/2 w-[390px] max-w-none -translate-x-1/2 opacity-90 select-none"
          />

          {/* Top Floating Stage Step Indicator Pill (Figma 618:1812) */}
          <div className="relative z-20 inline-flex items-center gap-[8px] rounded-full border border-white/13 bg-white/[0.07] py-[8px] pr-[16px] pl-[14px] backdrop-blur-md">
            <span className="relative flex size-[7px] items-center justify-center">
              {sectionTrigger.shouldAnimate && !prefersReducedMotion && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#FC4E04] opacity-75" />
              )}
              <span className="relative inline-flex size-[7px] rounded-full bg-[#FC4E04]" />
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={activeStep.stepNumber}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }
                }
                transition={{ duration: 0.18 }}
                className="qc-numeric text-[12.5px] leading-[16px] font-bold tracking-[-0.1px] whitespace-nowrap text-white/92 sm:text-[13px]"
              >
                {t(activeStep.stageBadgeKey)}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Stationary Machined Titanium iPhone Mockup (Figma 618:1818) */}
          <div className="relative z-10 mt-6 flex flex-1 items-end justify-center">
            <div className="relative -mb-[74px] h-[550px] w-[266px] sm:-mb-[62px] sm:h-[600px] sm:w-[290px] lg:-mb-[52px] lg:h-[621px] lg:w-[298px]">
              {/* Side Hardware Buttons */}
              <span
                aria-hidden="true"
                className="absolute top-[114px] -left-[2.5px] h-[36px] w-[3px] rounded-[2px] bg-[#3A3E4C]"
              />
              <span
                aria-hidden="true"
                className="absolute top-[162px] -left-[2.5px] h-[36px] w-[3px] rounded-[2px] bg-[#3A3E4C]"
              />
              <span
                aria-hidden="true"
                className="absolute top-[136px] -right-[2.5px] h-[56px] w-[3px] rounded-[2px] bg-[#3A3E4C]"
              />

              {/* Titanium Outer Chassis */}
              <div
                style={{
                  backgroundImage:
                    "linear-gradient(98deg, rgb(44, 48, 61) 0%, rgb(24, 26, 34) 38%, rgb(36, 40, 52) 77%)",
                }}
                className="relative size-full overflow-hidden rounded-[48px] border-[1.5px] border-white/24 p-[9.5px] shadow-[0_24px_56px_rgba(0,0,0,0.55)]"
              >
                {/* Inner OLED Screen Display Mask */}
                <div className="relative size-full overflow-hidden rounded-[38px] bg-white">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeStep.stepNumber}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12, scale: 0.99 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.99 }
                      }
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={activeStep.screenSrc}
                        alt={activeStep.screenAlt}
                        fill
                        sizes="280px"
                        quality={90}
                        className="object-cover object-top"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Dynamic Island Pill */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[10px] left-1/2 z-20 h-[24px] w-[84px] -translate-x-1/2 rounded-full bg-[#0A0B0E]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
