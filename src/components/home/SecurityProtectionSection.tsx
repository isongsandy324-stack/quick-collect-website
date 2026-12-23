"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ShieldCheckIcon } from "@/components/icons/ShieldCheckIcon";
import { LockIcon } from "@/components/icons/LockIcon";
import { EyeIcon } from "@/components/icons/EyeIcon";
import { GlobeIcon } from "@/components/icons/GlobeIcon";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { qcSpring } from "@/tokens/motion-presets";

type CardIconKey = "shield" | "lock" | "eye" | "globe";

interface SecurityCardData {
  index: string;
  frontLines: [string, string];
  backTitle: string;
  backBody: string;
  hoverLabel: string;
  tapLabel: string;
  icon: CardIconKey;
}

function SecurityFlipCard({
  card,
  isFlipped,
  prefersReducedMotion,
  onActivate,
  onToggle,
}: {
  card: SecurityCardData;
  isFlipped: boolean;
  prefersReducedMotion: boolean;
  onActivate: () => void;
  onToggle: () => void;
}) {
  const backIconRef = useRef<AnimatedIconHandle | null>(null);
  const frontIconRef = useRef<AnimatedIconHandle | null>(null);

  const renderIcon = (
    ref: React.RefObject<AnimatedIconHandle | null>,
    color: string,
  ) => {
    const commonProps = {
      ref,
      size: 20,
      color,
      trigger: "manual" as const,
      strokeWidth: 1.85,
    };
    switch (card.icon) {
      case "shield":
        return <ShieldCheckIcon {...commonProps} />;
      case "lock":
        return <LockIcon {...commonProps} />;
      case "eye":
        return <EyeIcon {...commonProps} />;
      case "globe":
        return <GlobeIcon {...commonProps} />;
    }
  };

  const triggerIcons = () => {
    window.setTimeout(() => {
      backIconRef.current?.startAnimation();
      frontIconRef.current?.startAnimation();
    }, 180);
  };

  return (
    <div
      style={{ perspective: 1100 }}
      className="h-[268px] w-full sm:h-[276px]"
    >
      <motion.button
        type="button"
        aria-pressed={isFlipped}
        aria-label={`${card.backTitle} — ${isFlipped ? "showing details" : "flip card for details"}`}
        onMouseEnter={() => {
          onActivate();
          triggerIcons();
        }}
        onFocus={() => {
          onActivate();
          triggerIcons();
        }}
        onClick={() => {
          onToggle();
          triggerIcons();
        }}
        animate={
          prefersReducedMotion
            ? { rotateY: 0 }
            : { rotateY: isFlipped ? 180 : 0 }
        }
        transition={{
          type: "spring",
          stiffness: 210,
          damping: 24,
          mass: 0.85,
        }}
        style={
          prefersReducedMotion
            ? undefined
            : { transformStyle: "preserve-3d" }
        }
        className="relative size-full cursor-pointer rounded-[26px] text-left outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-[#FC4E04] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111319]"
      >
        {/* Front Face — Dark #15171F Outlined (Figma 439:901) */}
        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            opacity: prefersReducedMotion ? (isFlipped ? 0 : 1) : 1,
          }}
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/22 bg-[#15171F] p-[26px] transition-opacity duration-200 hover:border-white/38"
        >
          <div className="text-[24px] leading-[30px] font-extrabold tracking-[-0.54px] text-white sm:text-[26px] sm:leading-[32px]">
            <p>{card.frontLines[0]}</p>
            <p>{card.frontLines[1]}</p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="qc-numeric text-[12px] leading-[16px] text-[#6E7585]">
              {card.index} &nbsp;·&nbsp;{" "}
              <span className="lg:hidden">{card.tapLabel}</span>
              <span className="hidden lg:inline">{card.hoverLabel}</span>
            </span>
            <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-white text-[#111319]">
              {renderIcon(frontIconRef, "#111319")}
            </span>
          </div>
        </div>

        {/* Back Face — Crisp White Active Card (Figma 439:892) */}
        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: prefersReducedMotion ? "none" : "rotateY(180deg)",
            opacity: prefersReducedMotion ? (isFlipped ? 1 : 0) : 1,
            pointerEvents: prefersReducedMotion && !isFlipped ? "none" : "auto",
          }}
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-white bg-white p-[26px] shadow-[0_16px_42px_rgba(0,0,0,0.3)] transition-opacity duration-200"
        >
          <div className="flex flex-col gap-[14px]">
            <h3 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.18px] text-[#111319]">
              {card.backTitle}
            </h3>
            <p className="text-[14.5px] leading-[22px] text-[#404040]">
              {card.backBody}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="qc-numeric text-[12px] leading-[16px] font-extrabold tracking-[0.72px] text-[#D43B00]">
              {card.index}
            </span>
            <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#111319] text-white">
              {renderIcon(backIconRef, "#FFFFFF")}
            </span>
          </div>
        </div>
      </motion.button>
    </div>
  );
}

/**
 * Homepage Section 7 — Security & Protection (Dark Stage on White · Figma 439:870)
 * - Centered Obsidian Stage with architectural contours, cursor-reactive 3D Security
 *   Shield sculpture, two floating Liquid Glass live protection pills, 4 tactile 3D
 *   flip cards with animated Snapicon badges, and Learn how we protect you CTA.
 */
export function SecurityProtectionSection() {
  const { t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const securityCards = useMemo<SecurityCardData[]>(
    () => [
      {
        index: "01",
        frontLines: [
          t("home.security.card1Front1"),
          t("home.security.card1Front2"),
        ],
        backTitle: t("home.security.card1Title"),
        backBody: t("home.security.card1Body"),
        hoverLabel: t("home.security.hoverToFlip"),
        tapLabel: t("home.security.tapToFlip"),
        icon: "shield",
      },
      {
        index: "02",
        frontLines: [
          t("home.security.card2Front1"),
          t("home.security.card2Front2"),
        ],
        backTitle: t("home.security.card2Title"),
        backBody: t("home.security.card2Body"),
        hoverLabel: t("home.security.hoverToFlip"),
        tapLabel: t("home.security.tapToFlip"),
        icon: "lock",
      },
      {
        index: "03",
        frontLines: [
          t("home.security.card3Front1"),
          t("home.security.card3Front2"),
        ],
        backTitle: t("home.security.card3Title"),
        backBody: t("home.security.card3Body"),
        hoverLabel: t("home.security.hoverToFlip"),
        tapLabel: t("home.security.tapToFlip"),
        icon: "eye",
      },
      {
        index: "04",
        frontLines: [
          t("home.security.card4Front1"),
          t("home.security.card4Front2"),
        ],
        backTitle: t("home.security.card4Title"),
        backBody: t("home.security.card4Body"),
        hoverLabel: t("home.security.hoverToFlip"),
        tapLabel: t("home.security.tapToFlip"),
        icon: "globe",
      },
    ],
    [t],
  );

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });

  // Card 01 defaults to flipped-active (matching Figma 439:892); hovering/tapping any card flips it
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const arrowRef = useRef<AnimatedIconHandle | null>(null);
  const shieldStageRef = useRef<HTMLDivElement | null>(null);

  // Subtle pointer parallax on the 3D Security Shield sculpture
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const shieldX = useSpring(rawX, { stiffness: 120, damping: 22 });
  const shieldY = useSpring(rawY, { stiffness: 120, damping: 22 });

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = shieldStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 16);
    rawY.set(ny * 12);
  };

  const handleStageMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <ChapterSection
      id="security-protection"
      theme="dark"
      mode="curtain"
      zIndex={60}
      className="border-t border-black/6 bg-white pt-[112px] pb-12 lg:pt-[128px] lg:pb-[64px]"
    >
      <div className="qc-container">
      <div
        ref={sectionTrigger.ref}
        className="relative w-full overflow-hidden rounded-[28px] border border-white/8 bg-gradient-to-b from-[#16171B] via-[#1E2026] via-[56%] to-[#111319] px-6 py-12 text-white sm:px-10 lg:rounded-[36px] lg:px-[56px] lg:pt-[58px] lg:pb-[52px]"
      >
        {/* Centered Architectural Contours Backdrop */}
        <img
          src="/images/security/security-contours.svg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute top-[40px] left-1/2 w-[1040px] max-w-none -translate-x-1/2 opacity-90 select-none"
        />

        {/* Centered Editorial Header */}
        <div className="relative z-10 mx-auto flex max-w-[846px] flex-col items-center gap-[14px] text-center">
          <div className="flex items-center gap-[10px]">
            <span className="size-[7px] rounded-full bg-[#FC4E04]" />
            <span className="text-[12px] leading-[16px] font-extrabold tracking-[1.44px] text-[#9CA3B4] uppercase">
              {t("home.security.kicker")}
            </span>
          </div>

          <h2 className="text-[34px] leading-[38px] font-extrabold tracking-[-1px] text-white sm:text-[42px] sm:leading-[48px] lg:text-[48px] lg:leading-[54px] lg:tracking-[-1.44px]">
            {t("home.security.title")}
          </h2>

          <p className="max-w-[580px] text-[15px] leading-[23px] text-[#9AA1B2] sm:text-[16px] sm:leading-[24px]">
            {t("home.security.subtitle")}
          </p>
        </div>

        {/* Centered 3D Security Shield Sculpture + Floating Liquid Glass Status Pills */}
        <div
          ref={shieldStageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="relative z-10 mx-auto my-6 flex min-h-[340px] max-w-[1160px] items-center justify-center sm:min-h-[440px] lg:my-2 lg:min-h-[540px]"
        >
          {/* Floating Left Liquid Glass Pill — 256 bit encryption */}
          <motion.div
            animate={
              sectionTrigger.shouldAnimate
                ? { y: [0, -6, 0] }
                : { y: 0 }
            }
            transition={
              sectionTrigger.shouldAnimate
                ? { repeat: Infinity, duration: 3.8, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            style={{
              backgroundImage:
                "linear-gradient(178deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.56) 0%, rgba(17, 19, 25, 0.56) 100%)",
            }}
            className="absolute top-[18%] left-0 z-20 hidden items-center gap-[8px] rounded-full border border-white/24 py-[9px] pr-[16px] pl-[12px] backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.28)] md:inline-flex lg:left-[48px]"
          >
            <span className="relative flex size-[7px] items-center justify-center">
              {sectionTrigger.shouldAnimate && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#32D583] opacity-75" />
              )}
              <span className="relative inline-flex size-[7px] rounded-full bg-[#32D583]" />
            </span>
            <span className="text-[12px] leading-[15px] font-extrabold whitespace-nowrap text-white">
              {t("home.security.pillEncryption")}
            </span>
          </motion.div>

          {/* 3D Security Shield Centerpiece */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { x: shieldX, y: shieldY }
            }
            className="relative h-[310px] w-full max-w-[680px] will-change-transform sm:h-[420px] lg:h-[520px]"
          >
            <Image
              src="/images/security/security-shield-3d.png"
              alt="Quick Collect 3D glass security shield atop titanium vault blocks"
              fill
              sizes="(max-width: 768px) 92vw, 680px"
              quality={95}
              className="object-contain"
            />
          </motion.div>

          {/* Floating Right Liquid Glass Pill — 24/7 fraud protection */}
          <motion.div
            animate={
              sectionTrigger.shouldAnimate
                ? { y: [0, 6, 0] }
                : { y: 0 }
            }
            transition={
              sectionTrigger.shouldAnimate
                ? {
                    repeat: Infinity,
                    duration: 4.2,
                    delay: 0.6,
                    ease: "easeInOut",
                  }
                : { duration: 0.2 }
            }
            style={{
              backgroundImage:
                "linear-gradient(178deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 85%), linear-gradient(90deg, rgba(17, 19, 25, 0.56) 0%, rgba(17, 19, 25, 0.56) 100%)",
            }}
            className="absolute right-0 bottom-[22%] z-20 hidden items-center gap-[8px] rounded-full border border-white/24 py-[9px] pr-[16px] pl-[12px] backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.28)] md:inline-flex lg:right-[40px]"
          >
            <span className="relative flex size-[7px] items-center justify-center">
              {sectionTrigger.shouldAnimate && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#FC4E04] opacity-75" />
              )}
              <span className="relative inline-flex size-[7px] rounded-full bg-[#FC4E04]" />
            </span>
            <span className="text-[12px] leading-[15px] font-extrabold whitespace-nowrap text-white">
              {t("home.security.pillFraud")}
            </span>
          </motion.div>
        </div>

        {/* 4 Tactile 3D Flip Cards Row (Figma 439:891) */}
        <div className="relative z-10 grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[20px]">
          {securityCards.map((card, idx) => (
            <SecurityFlipCard
              key={card.index}
              card={card}
              isFlipped={activeCardIndex === idx}
              prefersReducedMotion={prefersReducedMotion}
              onActivate={() => {
                if (activeCardIndex !== idx) {
                  playTap();
                  setActiveCardIndex(idx);
                }
              }}
              onToggle={() => {
                playTap();
                setActiveCardIndex((prev) => (prev === idx ? -1 : idx));
              }}
            />
          ))}
        </div>

        {/* Bottom CTA — Learn how we protect you */}
        <div className="relative z-10 mt-10 flex justify-center lg:mt-[36px]">
          <motion.div
            whileHover={
              prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={qcSpring.snappy}
          >
            <Link
              href="/prevent-fraud"
              onClick={() => playTap()}
              onMouseEnter={() => arrowRef.current?.startAnimation()}
              onMouseLeave={() => arrowRef.current?.stopAnimation()}
              className="inline-flex h-[48px] items-center gap-[10px] rounded-full border border-white/16 bg-white/7 pr-[22px] pl-[26px] text-[14px] leading-[20px] font-normal text-white transition-colors hover:border-white/32 hover:bg-white/12"
            >
              <span>{t("home.security.cta")}</span>
              <ArrowRightNudgeIcon
                ref={arrowRef}
                size={16}
                trigger="manual"
              />
            </Link>
          </motion.div>
        </div>
      </div>
      </div>
    </ChapterSection>
  );
}
