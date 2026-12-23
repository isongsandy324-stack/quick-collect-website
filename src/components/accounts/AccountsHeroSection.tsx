"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { CurrencyCode } from "@/lib/regions";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

const ACCOUNT_CURRENCIES: Array<{
  code: CurrencyCode;
  country: string;
  flagSrc: string;
}> = [
  { code: "CAD", country: "Canada", flagSrc: "/flags/ca.svg" },
  { code: "USD", country: "United States", flagSrc: "/flags/us.svg" },
  { code: "GBP", country: "United Kingdom", flagSrc: "/flags/gb.svg" },
  { code: "EUR", country: "Europe", flagSrc: "/flags/eu.svg" },
  { code: "NGN", country: "Nigeria", flagSrc: "/flags/ng.svg" },
  { code: "GHS", country: "Ghana", flagSrc: "/flags/gh.svg" },
  { code: "ZAR", country: "South Africa", flagSrc: "/flags/za.svg" },
  { code: "TZS", country: "Tanzania", flagSrc: "/flags/tz.svg" },
  { code: "KES", country: "Kenya", flagSrc: "/flags/ke.svg" },
];

function AccountCurrencyPills({
  onSelect,
  prefersReducedMotion,
}: {
  onSelect: (code: CurrencyCode) => void;
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-[7px]">
      {ACCOUNT_CURRENCIES.map((item) => (
        <motion.button
          key={item.code}
          type="button"
          onClick={() => onSelect(item.code)}
          whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          transition={qcSpring.snappy}
          className="inline-flex shrink-0 cursor-pointer items-center gap-[6px] rounded-full border border-[#E5E5EA] bg-[#F7F7F9] py-[6px] pr-[11px] pl-[6px] transition-colors hover:border-[#111319]/25 hover:bg-white"
        >
          <CircularFlag
            src={item.flagSrc}
            alt={`${item.country} flag`}
            size={20}
          />
          <span className="qc-numeric text-[12px] leading-[1.2] font-bold tracking-[0.2px] whitespace-nowrap text-[#111319]">
            {item.code}
          </span>
        </motion.button>
      ))}
    </div>
  );
}

/**
 * Accounts · Section 1 — Hero (Light Mode · Figma 576:1559)
 * - Clean white canvas + subtle warm bottom sunrise wash
 * - Raised hand holding orange titanium iPhone with real Wallets UI (mix-blend-multiply)
 * - Flush white architectural bottom cutout (587:1654) + 9-currency looping marquee strip (587:1656)
 */
export function AccountsHeroSection() {
  const { openDownloadModal, openRateModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const arrowRef = useRef<AnimatedIconHandle | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const marqueeTrigger = useCenterViewportTrigger<HTMLDivElement>({
    aboveTheFold: true,
    rootMargin: "0px",
    threshold: 0,
  });
  const [marqueeHovered, setMarqueeHovered] = useState(false);

  // Gentle cursor parallax on the raised hand & iPhone
  const rawHandX = useMotionValue(0);
  const rawHandY = useMotionValue(0);
  const handX = useSpring(rawHandX, { stiffness: 120, damping: 24 });
  const handY = useSpring(rawHandY, { stiffness: 120, damping: 24 });

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawHandX.set(nx * 14);
    rawHandY.set(ny * 10);
  };

  const handleStageMouseLeave = () => {
    rawHandX.set(0);
    rawHandY.set(0);
  };

  const handleCurrencyClick = (code: CurrencyCode) => {
    playTap();
    if (
      code === "CAD" ||
      code === "USD" ||
      code === "GBP" ||
      code === "EUR" ||
      code === "NGN"
    ) {
      window.dispatchEvent(
        new CustomEvent("qc:accounts-select-wallet", { detail: { code } }),
      );
      window.dispatchEvent(
        new CustomEvent("qc:deck-goto", {
          detail: { id: "get-paid-like-a-local" },
        }),
      );
    } else {
      openRateModal({ initialStep: 2, from: "CAD", to: code });
    }
  };

  return (
    <ChapterSection
      id="accounts-hero"
      theme="light"
      mode="curtain"
      isFirst
      zIndex={10}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-white text-[#111319]"
    >
      <div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative flex flex-1 flex-col justify-between overflow-hidden"
      >
        {/* Subtle Bottom Sunrise Wash (Figma 584:1565) */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(248, 242, 238, 0.45) 58%, rgba(252, 234, 222, 0.48) 100%)",
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[340px] select-none"
        />

        {/* Main 2-Column Hero Stage */}
        <div className="qc-container relative z-10 flex flex-1 flex-col justify-between pt-[132px] lg:grid lg:grid-cols-[minmax(0,580px)_1fr] lg:items-center lg:gap-6 lg:pt-[112px]">
          {/* Left Editorial Column (Figma 576:1590) */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: qcEase.decelerate }}
            className="flex flex-col items-start gap-[24px] pb-8 lg:pb-[132px]"
          >
            <h1 className="text-[44px] leading-[1.02] font-extrabold tracking-[-1.6px] text-[#111319] sm:text-[56px] sm:tracking-[-2px] lg:text-[68px] lg:tracking-[-2.4px]">
              <span className="block">{t("accounts.hero.line1")}</span>
              <span className="block">{t("accounts.hero.line2")}</span>
              <span className="block">{t("accounts.hero.line3")}</span>
            </h1>

            <p className="max-w-[470px] text-[16px] leading-[1.5] font-normal text-[#52525B] sm:text-[17px]">
              {t("accounts.hero.subtitle")}
            </p>

            <div className="pt-[6px]">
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
                className="inline-flex h-[52px] cursor-pointer items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[26px] pl-[30px] text-[16px] leading-[1.2] font-normal text-white shadow-[0_10px_26px_rgba(252,78,4,0.28)] transition-colors hover:bg-[#E04300]"
              >
                <span>{t("accounts.hero.cta")}</span>
                <ArrowRightNudgeIcon
                  ref={arrowRef}
                  size={16}
                  color="#FFFFFF"
                  trigger="manual"
                />
              </motion.button>
            </div>
          </motion.div>

          {/* Right · Raised Hand Holding Quick Collect Wallets iPhone (Figma 576:1560) */}
          <div className="relative -mt-6 flex w-full items-end justify-center self-center sm:-mt-4 lg:mt-0 lg:h-full lg:w-auto lg:justify-end lg:self-end">
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 28, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.72, delay: 0.08, ease: qcEase.decelerate }}
              style={
                prefersReducedMotion ? undefined : { x: handX, y: handY }
              }
              className="relative aspect-[3/4] w-[430px] shrink-0 mix-blend-multiply will-change-transform sm:w-[500px] lg:h-[min(860px,calc(100svh-36px))] lg:w-auto"
            >
              <Image
                src="/images/accounts/accounts-hero-hand-wallets.jpg"
                alt="Hand holding burnt-orange titanium iPhone displaying Quick Collect multi-currency wallets"
                fill
                priority
                sizes="(max-width: 1024px) 440px, 690px"
                quality={95}
                className="object-contain object-bottom"
              />
            </motion.div>
          </div>
        </div>

        {/* Flush Architectural White Bottom Cutout (Figma 587:1654) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-[112px] select-none lg:block"
        >
          <img
            src="/images/accounts/hero-bottom-cutout.svg"
            alt=""
            className="size-full object-fill"
          />
        </div>

        {/* Bottom-Left Supported Account Currencies Strip (9-Currency Infinite Marquee · Figma 587:1656) */}
        <div
          ref={marqueeTrigger.ref}
          onMouseEnter={() => setMarqueeHovered(true)}
          onMouseLeave={() => setMarqueeHovered(false)}
          className="relative z-30 w-full bg-white py-5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-transparent lg:py-0 lg:pb-[22px]"
        >
          <div className="qc-container">
            <div className="flex w-full flex-col items-start gap-[10px] lg:max-w-[660px]">
              <p className="text-[11px] leading-[1.2] font-bold tracking-[1.4px] text-[#71717A] uppercase">
                {t("accounts.hero.supportedHeading")}
              </p>

              {prefersReducedMotion ? (
                <div className="flex flex-wrap items-center gap-[7px]">
                  <AccountCurrencyPills
                    onSelect={handleCurrencyClick}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              ) : (
                <div className="qc-marquee-viewport relative w-full overflow-hidden py-0.5">
                  <div
                    className="qc-marquee-track items-center gap-[7px]"
                    style={{
                      animationPlayState:
                        marqueeTrigger.shouldAnimate && !marqueeHovered
                          ? "running"
                          : "paused",
                    }}
                  >
                    <AccountCurrencyPills
                      onSelect={handleCurrencyClick}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                    <div aria-hidden="true">
                      <AccountCurrencyPills
                        onSelect={handleCurrencyClick}
                        prefersReducedMotion={prefersReducedMotion}
                      />
                    </div>
                  </div>

                  {/* Soft White Edge Feather Masks */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[28px] bg-gradient-to-r from-white to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[48px] bg-gradient-to-l from-white to-transparent"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
