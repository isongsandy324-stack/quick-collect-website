"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import { ZapIcon } from "@/components/icons/ZapIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { useNearChapterMedia } from "@/hooks/useNearChapterMedia";
import { qcSpring } from "@/tokens/motion-presets";
import { mediaUrl } from "@/lib/media";
import type { RegionConfig } from "@/lib/regions";

function formatAnimatedBonus(region: RegionConfig, value: number): string {
  const rounded = Math.max(0, Math.round(value));
  const formatted = rounded.toLocaleString("en-US");
  if (region.referral.currencyStyle === "prefix") {
    return `${region.currencySymbol}${formatted}`;
  }
  return `${formatted} ${region.currency}`;
}

/**
 * Homepage Section 5 — Referral Program Spotlight (Light Mode · Figma 417:910)
 * - 3-column symmetric editorial layout sized cleanly to 100svh for instant LemFi deck snaps
 * - Dynamic Country-synced reward & threshold figures (CA: 20 CAD, UK: £10, US: 10 USD, EU: €10, NG: ₦1,000)
 * - Center anodized burnt-orange titanium iPhone 15 Pro with interactive cursor-tracked
 *   3D keycap parallax, diagonal glass sheen, press ripple, animated bonus counter, and Snapicon Zap/Arrow
 */
export function ReferralProgramSection() {
  const { region, t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const shouldLoadMedia = useNearChapterMedia(sectionTrigger.ref, {
    hasEnteredCenter: sectionTrigger.hasEnteredCenter,
  });

  const zapRef = useRef<AnimatedIconHandle | null>(null);
  const arrowRef = useRef<AnimatedIconHandle | null>(null);
  const keycapStageRef = useRef<HTMLDivElement | null>(null);
  const keycapVideoRef = useRef<HTMLVideoElement | null>(null);

  // Sync Blender 4.5 looping 4s Referral Keycap video cleanly to center-viewport focus
  useEffect(() => {
    const video = keycapVideoRef.current;
    if (!video || prefersReducedMotion || !shouldLoadMedia) return;
    if (sectionTrigger.shouldAnimate) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [sectionTrigger.shouldAnimate, prefersReducedMotion, shouldLoadMedia]);

  // Interactive cursor parallax + diagonal glass light glint across the keycap tile
  const [keycapHovered, setKeycapHovered] = useState(false);
  const [keycapPressed, setKeycapPressed] = useState(false);

  const rawShiftX = useMotionValue(0);
  const rawShiftY = useMotionValue(0);
  const rawGlintX = useMotionValue(50);

  const keycapX = useSpring(rawShiftX, { stiffness: 180, damping: 20 });
  const keycapY = useSpring(rawShiftY, { stiffness: 180, damping: 20 });
  const glintPct = useSpring(rawGlintX, { stiffness: 170, damping: 24 });
  const glintBg = useTransform(
    glintPct,
    (pct) =>
      `linear-gradient(120deg, transparent ${pct - 26}%, rgba(255, 226, 200, 0.32) ${pct}%, transparent ${pct + 26}%)`,
  );

  // Animated bonus tick-up (0 -> region.referral.bonusAmount) when centered in viewport
  const [displayBonus, setDisplayBonus] = useState<number>(
    region.referral.bonusAmount,
  );

  useEffect(() => {
    const target = region.referral.bonusAmount;
    if (prefersReducedMotion || !sectionTrigger.shouldAnimate) {
      setDisplayBonus(target);
      return;
    }

    let rafId = 0;
    const duration = 680;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayBonus(Math.round(target * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    setDisplayBonus(0);
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    region.referral.bonusAmount,
    sectionTrigger.shouldAnimate,
    prefersReducedMotion,
  ]);

  // Trigger ZapIcon micro-spark once when entering center viewport
  useEffect(() => {
    if (!sectionTrigger.shouldAnimate || prefersReducedMotion) return;
    const timer = window.setTimeout(() => {
      zapRef.current?.startAnimation();
    }, 340);
    return () => window.clearTimeout(timer);
  }, [sectionTrigger.shouldAnimate, prefersReducedMotion]);

  const handleKeycapMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = keycapStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawShiftX.set(nx * 14);
    rawShiftY.set(ny * 10);
    rawGlintX.set((nx + 0.5) * 100);
  };

  const handleKeycapMouseLeave = () => {
    setKeycapHovered(false);
    setKeycapPressed(false);
    rawShiftX.set(0);
    rawShiftY.set(0);
    rawGlintX.set(50);
  };

  const bonusLabel = region.referral.bonusFormatted;
  const thresholdLabel = region.referral.thresholdFormatted;
  const animatedBonusLabel = formatAnimatedBonus(region, displayBonus);

  return (
    <ChapterSection
      id="referral-program"
      theme="light"
      mode="curtain"
      zIndex={40}
      className="flex min-h-[100svh] flex-col border-t border-[#E5E5E5] bg-[#FAFAFA] pt-[116px] pb-14 text-[#111319] lg:pt-[124px] lg:pb-10"
    >
      <div
        ref={sectionTrigger.ref}
        className="qc-container my-auto flex w-full flex-col items-center justify-between gap-12 lg:grid lg:grid-cols-[minmax(0,390px)_auto_minmax(0,350px)] lg:items-center lg:gap-8 xl:gap-12"
      >
        {/* Left · Referral Display Headline (Figma 417:912) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={
            sectionTrigger.hasEnteredCenter || prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0.92, y: 12 }
          }
          transition={qcSpring.smooth}
          className="flex w-full max-w-[440px] flex-col items-center gap-[18px] text-center lg:max-w-none lg:items-start lg:text-left"
        >
          <div className="flex items-center gap-[10px]">
            <span className="size-[7px] rounded-full bg-[#FC4E04]" />
            <span className="text-[12px] leading-[16px] font-extrabold tracking-[1.44px] text-[#737373] uppercase">
              {t("home.referral.kicker")}
            </span>
          </div>

          <h2 className="flex flex-col gap-[2px] text-[42px] leading-[46px] font-extrabold tracking-[-1.4px] sm:text-[52px] sm:leading-[55px] lg:text-[58px] lg:leading-[60px] lg:tracking-[-2.03px]">
            <span className="text-[#111319]">{t("home.referral.inviteLine")}</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={`earn-${region.code}`}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                }
                transition={{ duration: 0.22 }}
                className="qc-numeric text-[#D43B00]"
              >
                {t("home.referral.earnLine", { bonus: bonusLabel })}
              </motion.span>
            </AnimatePresence>
          </h2>

          <p className="text-[13px] leading-[19px] text-[#737373]">
            {t("home.referral.stepsLine", {
              threshold: thresholdLabel,
              bonus: bonusLabel,
            })}
          </p>
        </motion.div>

        {/* Center · Anodized Burnt-Orange Titanium iPhone 15 Pro Rewards Mockup (Figma 420:910) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 24 }}
          animate={
            sectionTrigger.shouldAnimate || prefersReducedMotion
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0.96, scale: 0.97, y: 8 }
          }
          transition={qcSpring.smooth}
          className="relative flex items-center justify-center"
        >
          {/* Responsive scale guard so the titanium iPhone always sits cleanly below the floating navbar */}
          <div className="relative h-[610px] w-[310px] sm:h-[660px] sm:w-[334px] lg:h-[min(660px,calc(100svh-172px))] lg:w-[calc(min(660px,calc(100svh-172px))*354/700)]">
            {/* Hardware Side Buttons */}
            <span
              aria-hidden="true"
              className="absolute top-[18%] left-0 h-[4%] w-[3px] rounded-[2px] border-[0.5px] border-[#FF945C]/55 bg-[#E04302]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[24.5%] left-0 h-[7.4%] w-[3px] rounded-[2px] border-[0.5px] border-[#FF945C]/55 bg-[#E04302]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[33.7%] left-0 h-[7.4%] w-[3px] rounded-[2px] border-[0.5px] border-[#FF945C]/55 bg-[#E04302]"
            />
            <span
              aria-hidden="true"
              className="absolute top-[26.8%] right-0 h-[10.8%] w-[3px] rounded-[2px] border-[0.5px] border-[#FF945C]/55 bg-[#E04302]"
            />

            {/* Titanium Outer Chassis */}
            <div
              style={{
                backgroundImage:
                  "linear-gradient(109deg, rgb(255, 132, 68) 0%, rgb(252, 78, 4) 20%, rgb(194, 52, 0) 49%, rgb(255, 112, 44) 72%)",
              }}
              className="absolute inset-x-[3px] inset-y-[2px] rounded-[48px] border border-[#992900]/85 p-[4px] shadow-[0_10px_22px_-2px_rgba(10,12,18,0.14),0_26px_54px_-8px_rgba(160,48,4,0.18)] sm:rounded-[52px]"
            >
              {/* Inner Glass Bezel */}
              <div className="relative size-full overflow-hidden rounded-[44px] border-[0.75px] border-white/14 bg-[#050608] p-[7px] sm:rounded-[48px]">
                {/* OLED Screen · Quick Collect Rewards */}
                <div className="relative flex size-full flex-col justify-between overflow-hidden rounded-[38px] bg-[#111319] sm:rounded-[41px]">
                  {/* Subtle Architectural Screen Grid */}
                  <img
                    src="/images/referral/screen-subtle-grid.svg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="pointer-events-none absolute inset-0 size-full object-cover opacity-90"
                  />

                  {/* iOS Status Bar Overlay */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-[24px] pt-[15px]">
                    <span className="font-[family-name:var(--font-diacritic-fallback)] text-[12px] leading-[15px] font-bold text-white">
                      9:41
                    </span>
                    <img
                      src="/images/referral/dynamic-island.svg"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[22px] w-[78px]"
                    />
                    <img
                      src="/images/referral/ios-status-icons.svg"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[11px] w-[52px]"
                    />
                  </div>

                  {/* Interactive Keycap Hero Artwork Stage (Figma 424:911) */}
                  <div
                    ref={keycapStageRef}
                    role="button"
                    tabIndex={0}
                    aria-label="Press Quick Collect Referral keycap"
                    onMouseEnter={() => {
                      setKeycapHovered(true);
                      playTap();
                    }}
                    onMouseMove={handleKeycapMouseMove}
                    onMouseLeave={handleKeycapMouseLeave}
                    onMouseDown={() => {
                      setKeycapPressed(true);
                      playConfirm();
                      zapRef.current?.startAnimation();
                    }}
                    onMouseUp={() => setKeycapPressed(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        playConfirm();
                        setKeycapPressed(true);
                        zapRef.current?.startAnimation();
                        window.setTimeout(() => setKeycapPressed(false), 180);
                      }
                    }}
                    className="relative mt-[28px] h-[39%] w-full shrink-0 cursor-pointer overflow-hidden outline-none select-none"
                  >
                    <motion.div
                      animate={
                        keycapPressed && !prefersReducedMotion
                          ? { scale: 0.965 }
                          : { scale: keycapHovered ? 1.055 : 1.02 }
                      }
                      transition={
                        keycapPressed ? qcSpring.snappy : qcSpring.smooth
                      }
                      style={
                        prefersReducedMotion
                          ? undefined
                          : { x: keycapX, y: keycapY }
                      }
                      className="relative size-full will-change-transform"
                    >
                      {prefersReducedMotion || !shouldLoadMedia ? (
                        <Image
                          src="/images/referral/referral-hero-keycap-poster.jpg"
                          alt="Glowing frosted-glass Quick Collect Referral Program keycap"
                          fill
                          sizes="340px"
                          quality={90}
                          className="object-cover"
                        />
                      ) : (
                        <video
                          ref={keycapVideoRef}
                          src={mediaUrl("/videos/qc-referral-keycap.mp4")}
                          poster="/images/referral/referral-hero-keycap-poster.jpg"
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          aria-label="Animated 3D glowing frosted-glass Quick Collect Referral Program keycap pressing smoothly with a warm amber light ripple across neighboring metallic keys"
                          className="size-full object-cover"
                        />
                      )}
                    </motion.div>

                    {/* Warm Amber Keypress Ripple */}
                    <AnimatePresence>
                      {keycapPressed && !prefersReducedMotion && (
                        <motion.div
                          aria-hidden="true"
                          initial={{ opacity: 0.65, scale: 0.6 }}
                          animate={{ opacity: 0, scale: 1.45 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                          className="pointer-events-none absolute top-1/2 left-1/2 z-20 size-[160px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FC4E04]/45 blur-xl"
                        />
                      )}
                    </AnimatePresence>

                    {/* Diagonal Glass Specular Glint */}
                    {!prefersReducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        style={{ backgroundImage: glintBg }}
                        animate={{ opacity: keycapHovered ? 1 : 0 }}
                        transition={{ duration: 0.22 }}
                        className="pointer-events-none absolute inset-0 z-20"
                      />
                    )}

                    {/* Top Status Bar Scrim */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          "linear-gradient(180deg, rgb(17, 19, 25) 0%, rgba(17, 19, 25, 0.72) 35%, rgba(17, 19, 25, 0.2) 72%, rgba(17, 19, 25, 0) 100%)",
                      }}
                      className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[64px]"
                    />

                    {/* Bottom Obsidian Fade Scrim */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          "linear-gradient(180deg, rgba(17, 19, 25, 0) 0%, rgba(17, 19, 25, 0.42) 38%, rgba(17, 19, 25, 0.92) 76%, rgb(17, 19, 25) 100%)",
                      }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[96px]"
                    />
                  </div>

                  {/* Rewards Screen Copy (Figma 420:939) */}
                  <div className="relative z-10 flex flex-1 flex-col justify-between px-[22px] pt-[12px] pb-[14px]">
                    <div className="flex flex-col gap-[10px]">
                      <p className="text-[13px] leading-[18px] font-extrabold text-[#FF6B2B]">
                        {t("home.referral.screenKicker")}
                      </p>

                      <div className="qc-numeric text-[32px] leading-[37px] font-extrabold tracking-[-0.9px] text-white sm:text-[35px] sm:leading-[40px]">
                        <p>
                          {t("home.referral.forYou", {
                            bonus: animatedBonusLabel,
                          })}
                        </p>
                        <p>
                          {t("home.referral.forThem", {
                            bonus: animatedBonusLabel,
                          })}
                        </p>
                      </div>

                      <p className="max-w-[250px] text-[12.5px] leading-[19px] text-[#8E95A5]">
                        {t("home.referral.creditedAuto")}
                      </p>
                    </div>

                    {/* Bottom Rewards Benefit Pill + Home Indicator */}
                    <div className="flex flex-col items-center gap-[14px] pt-3">
                      <motion.div
                        onMouseEnter={() => {
                          playTap();
                          zapRef.current?.startAnimation();
                        }}
                        onMouseLeave={() => zapRef.current?.stopAnimation()}
                        whileHover={
                          prefersReducedMotion
                            ? undefined
                            : { scale: 1.03, y: -1 }
                        }
                        transition={qcSpring.snappy}
                        className="inline-flex cursor-default items-center gap-[9px] rounded-full border border-white/12 bg-white/6 py-[6px] pr-[14px] pl-[7px]"
                      >
                        <span className="inline-flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#FC4E04] text-[#111319]">
                          <ZapIcon
                            ref={zapRef}
                            size={14}
                            trigger="manual"
                            strokeWidth={2.2}
                          />
                        </span>
                        <span className="text-[11.5px] leading-[16px] whitespace-nowrap text-[#E5E7EB]">
                          {t("home.referral.benefitPill")}
                        </span>
                      </motion.div>

                      <span
                        aria-hidden="true"
                        className="h-[4px] w-[112px] rounded-full bg-white/36"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right · Referral Copy & CTA (Figma 417:939) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={
            sectionTrigger.hasEnteredCenter || prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0.92, y: 12 }
          }
          transition={{ ...qcSpring.smooth, delay: 0.08 }}
          className="flex w-full max-w-[380px] flex-col items-center gap-[16px] text-center lg:max-w-none lg:items-start lg:text-left"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={`share-${region.code}`}
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }
              }
              transition={{ duration: 0.2 }}
              className="qc-numeric text-[26px] leading-[32px] font-extrabold tracking-[-0.56px] text-[#111319] sm:text-[28px] sm:leading-[34px]"
            >
              {t("home.referral.shareEarnLine", { bonus: bonusLabel })}
            </motion.h3>
          </AnimatePresence>

          <p className="text-[15px] leading-[24px] text-[#525252] sm:text-[16px] sm:leading-[25px]">
            {t("home.referral.body", {
              threshold: thresholdLabel,
              bonus: bonusLabel,
            })}
          </p>

          <div className="flex flex-col items-center gap-[12px] pt-[8px] lg:items-start">
            <motion.div
              whileHover={
                prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={qcSpring.snappy}
            >
              <Link
                href="/referral-program"
                onClick={() => playTap()}
                onMouseEnter={() => arrowRef.current?.startAnimation()}
                onMouseLeave={() => arrowRef.current?.stopAnimation()}
                className="inline-flex h-[52px] items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[24px] pl-[28px] text-[15px] leading-[22px] font-normal text-white shadow-[0_8px_22px_rgba(252,78,4,0.26)] transition-colors hover:bg-[#E04300]"
              >
                <span>{t("home.referral.learnMore")}</span>
                <ArrowRightNudgeIcon
                  ref={arrowRef}
                  size={18}
                  trigger="manual"
                />
              </Link>
            </motion.div>

            <p className="text-[13px] leading-[18px] text-[#737373]">
              {t("home.referral.noCap")}
            </p>
          </div>
        </motion.div>
      </div>
    </ChapterSection>
  );
}
