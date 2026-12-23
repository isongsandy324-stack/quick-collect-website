"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Sparkles } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

type CardFinishId = "orange" | "emerald" | "sapphire";

const CARD_FINISH_OPTIONS: Array<{
  id: CardFinishId;
  label: string;
  swatch: string;
}> = [
  { id: "orange", label: "Ember", swatch: "#FC4E04" },
  { id: "emerald", label: "Emerald", swatch: "#14553F" },
  { id: "sapphire", label: "Sapphire", swatch: "#1D4ED8" },
];

const FEATURE_ROW_1_KEYS: TranslationKey[] = [
  "accounts.cards.pill1",
  "accounts.cards.pill2",
  "accounts.cards.pill3",
];

const FEATURE_ROW_2_KEYS: TranslationKey[] = [
  "accounts.cards.pill4",
  "accounts.cards.pill5",
  "accounts.cards.pill6",
];

/**
 * Accounts · Section 4 — Virtual Cards & Global eSIM (Coming Soon · Figma 624:1769)
 * - Deep `#111317` dark spotlight canvas + left-bleed Quick Collect watermark
 * - App emblem tile + "Coming soon to Quick Collect" live pill + two-tone headline + 6-pill feature cloud
 * - Tricolor 3D stacked Quick Collect metal cards emerging from titanium iPhone with
 *   center-viewport emergence, idle wave, pointer-tracked 3D tilt, and metallic sheen sweep
 * - Early access CTA + sculpted white bottom-right architectural corner cutout
 */
export function VirtualCardsEsimSection() {
  const { openDownloadModal } = useModals();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const cardsTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const ctaArrowRef = useRef<AnimatedIconHandle | null>(null);
  const cardStageRef = useRef<HTMLDivElement | null>(null);
  const [stageHovered, setStageHovered] = useState(false);
  const [peekedCard, setPeekedCard] = useState<CardFinishId | null>(null);

  // Interactive multi-depth pointer parallax (normalized -0.5..+0.5) & diagonal metallic sheen
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const rawGlintPct = useMotionValue(50);

  const springX = useSpring(rawPointerX, { stiffness: 150, damping: 22 });
  const springY = useSpring(rawPointerY, { stiffness: 150, damping: 22 });
  const glintPct = useSpring(rawGlintPct, { stiffness: 160, damping: 24 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-7, 7]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [5, -5]);

  // Distinct depth planes: iPhone grounded, Sapphire subtle, Emerald mid, Orange foreground
  const iphoneX = useTransform(springX, [-0.5, 0.5], [-4, 4]);
  const iphoneY = useTransform(springY, [-0.5, 0.5], [-3, 3]);

  const sapphireX = useTransform(springX, [-0.5, 0.5], [-10, 10]);
  const sapphireY = useTransform(springY, [-0.5, 0.5], [-7, 7]);

  const emeraldX = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const emeraldY = useTransform(springY, [-0.5, 0.5], [-11, 11]);

  const orangeX = useTransform(springX, [-0.5, 0.5], [-24, 24]);
  const orangeY = useTransform(springY, [-0.5, 0.5], [-16, 16]);

  const sheenBg = useTransform(
    glintPct,
    (pct) =>
      `linear-gradient(118deg, transparent ${pct - 20}%, rgba(255, 240, 224, 0.2) ${pct}%, transparent ${pct + 20}%)`,
  );

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = cardStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawPointerX.set(nx);
    rawPointerY.set(ny);
    rawGlintPct.set((nx + 0.5) * 100);
  };

  const handleStageMouseLeave = () => {
    setStageHovered(false);
    setPeekedCard(null);
    rawPointerX.set(0);
    rawPointerY.set(0);
    rawGlintPct.set(50);
  };

  const handleSelectFinish = (finish: CardFinishId) => {
    playTap();
    setPeekedCard((prev) => (prev === finish ? null : finish));
  };

  const hasEmerged = cardsTrigger.hasEnteredCenter || prefersReducedMotion;
  const idleWaveActive =
    cardsTrigger.shouldAnimate && !stageHovered && !peekedCard && !prefersReducedMotion;

  return (
    <ChapterSection
      id="virtual-cards-esim"
      theme="dark"
      mode="curtain"
      zIndex={40}
      className="bg-[#111317] text-white"
    >
      <div className="relative min-h-full w-full overflow-hidden pt-[120px] pb-24 lg:pt-[124px] lg:pb-[128px]">
        {/* Left-Bleed Quick Collect Watermark (Figma 624:1770) */}
        <img
          src="/images/accounts/qc-watermark.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-[150px] -left-[150px] w-[460px] max-w-none opacity-45 select-none lg:w-[540px]"
        />

        {/* Sculpted White Bottom-Right Architectural Corner Cutout (Figma 624:1773) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-20 hidden h-[72px] w-[320px] select-none sm:block"
        >
          <img
            src="/images/accounts/section4-corner-cutout.svg"
            alt=""
            className="size-full object-fill"
          />
        </div>

        <div className="qc-container relative z-10 flex flex-col items-center">
        {/* ===============================================================
            UPPER SPOTLIGHT HEADER & 6-PILL FEATURE CLOUD (Figma 624:1775)
            =============================================================== */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: qcEase.decelerate }}
          className="flex flex-col items-center gap-[20px] text-center lg:gap-[22px]"
        >
          {/* Quick Collect App Emblem Tile (Figma 624:1776) */}
          <div className="flex size-[60px] items-center justify-center rounded-[14px] bg-white shadow-[0_10px_24px_rgba(0,0,0,0.35)]">
            <Image
              src="/brand/qc-mark-orange.svg"
              alt="Quick Collect emblem"
              width={40}
              height={40}
              className="size-[40px]"
              unoptimized
            />
          </div>

          {/* Coming Soon Live Badge (Figma 624:1780) */}
          <div className="inline-flex items-center gap-[8px] rounded-full border border-white/13 bg-white/[0.06] py-[7px] pr-[16px] pl-[14px]">
            <span className="relative flex size-[7px] items-center justify-center">
              {!prefersReducedMotion && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#FC4E04] opacity-75" />
              )}
              <span className="relative inline-flex size-[7px] rounded-full bg-[#FC4E04]" />
            </span>
            <span className="text-[13px] leading-[16px] font-bold text-white/90">
              {t("accounts.cards.comingSoonBadge")}
            </span>
          </div>

          {/* Two-Tone Display Headline (Figma 624:1783) */}
          <h2 className="flex flex-col gap-[4px] text-[34px] leading-[1.1] font-extrabold tracking-[-1px] sm:text-[46px] lg:text-[54px] lg:leading-[60px] lg:tracking-[-1.5px]">
            <span className="text-white">
              {t("accounts.cards.headlineLine1")}
            </span>
            <span className="text-[#8A91A6]">
              {t("accounts.cards.headlineLine2")}
            </span>
          </h2>

          {/* Editorial Vertical Hairline Stem */}
          <div
            aria-hidden="true"
            className="h-[24px] w-px bg-gradient-to-b from-white/5 via-white/25 to-white/5"
          />

          {/* 6-Pill Feature Cloud (Figma 624:1787) */}
          <div className="flex flex-col items-center gap-[10px] sm:gap-[12px]">
            {[FEATURE_ROW_1_KEYS, FEATURE_ROW_2_KEYS].map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="flex flex-wrap items-center justify-center gap-[10px] sm:gap-[12px]"
              >
                {row.map((labelKey) => (
                  <motion.div
                    key={labelKey}
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }
                    }
                    transition={qcSpring.snappy}
                    className="inline-flex items-center gap-[8px] rounded-full border border-white/10 bg-[#141720] py-[10px] pr-[18px] pl-[15px] transition-colors hover:border-[#FC4E04]/45"
                  >
                    <Sparkles
                      className="size-[13px] shrink-0 text-[#FC4E04]"
                      strokeWidth={2}
                    />
                    <span className="text-[13px] leading-[18px] tracking-[-0.1px] whitespace-nowrap text-[#E5E8F0]">
                      {t(labelKey)}
                    </span>
                  </motion.div>
                ))}
              </div>
            ))}
          </div>
        </motion.div>

        {/* ===============================================================
            4-LAYER BLENDER 4.5 + MOTION 3D STACKED VIRTUAL CARDS (Figma 624:1816)
            =============================================================== */}
        <div
          ref={(node) => {
            cardStageRef.current = node;
            cardsTrigger.ref.current = node;
          }}
          onMouseEnter={() => {
            if (!prefersReducedMotion) {
              setStageHovered(true);
            }
          }}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          style={{ perspective: 1200 }}
          className="relative my-4 flex w-full max-w-[590px] flex-col items-center justify-center sm:my-6"
        >
          {/* Ambient Warm Glow Behind Tricolor Metal Cards */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(252, 78, 4, 0.22) 0%, rgba(252, 78, 4, 0.05) 48%, rgba(17, 19, 23, 0) 72%)",
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          />

          {prefersReducedMotion ? (
            <div className="relative aspect-square w-full max-w-[590px] overflow-hidden">
              <Image
                src="/images/accounts/qc-virtual-cards-3d-stack.jpg"
                alt="Three anodized Quick Collect metal virtual cards in burnt orange, emerald green, and royal sapphire emerging from a natural titanium iPhone"
                fill
                sizes="(max-width: 640px) 94vw, 590px"
                quality={90}
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[24%] bg-gradient-to-t from-[#111317] via-[#111317]/75 to-transparent"
              />
            </div>
          ) : (
            <motion.div
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }}
              className="relative aspect-square w-full max-w-[590px] select-none will-change-transform"
            >
              {/* LAYER 1 · Machined Natural-Titanium iPhone Base (Grounded) */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={
                  hasEmerged ? { opacity: 1, y: 0 } : { opacity: 0.7, y: 24 }
                }
                transition={{ duration: 0.72, ease: qcEase.decelerate }}
                style={{ x: iphoneX, y: iphoneY }}
                className="pointer-events-none absolute inset-0 z-10 will-change-transform"
              >
                <Image
                  src="/images/accounts/cards-3d/iphone-base.png"
                  alt="Machined natural-titanium iPhone frame"
                  fill
                  sizes="(max-width: 640px) 94vw, 590px"
                  quality={90}
                  className="object-contain"
                />
              </motion.div>

              {/* LAYER 2 · Back Card · Royal Sapphire Blue with Raised Chrome Circuit Traces */}
              <motion.div
                style={{ x: sapphireX, y: sapphireY }}
                className="pointer-events-none absolute inset-0 z-20 will-change-transform"
              >
                <motion.div
                  initial={{ opacity: 0, x: 46, y: 12, scale: 0.94 }}
                  animate={
                    peekedCard === "sapphire"
                      ? { opacity: 1, x: 18, y: -52, scale: 1.03, rotate: 2.2 }
                      : hasEmerged
                        ? idleWaveActive
                          ? {
                              opacity: 1,
                              x: 0,
                              y: [0, -7, 0],
                              scale: 1,
                              rotate: 0,
                            }
                          : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                        : { opacity: 0.25, x: 40, y: 10, scale: 0.95, rotate: 0 }
                  }
                  transition={
                    peekedCard === "sapphire"
                      ? qcSpring.snappy
                      : idleWaveActive
                        ? {
                            opacity: { duration: 0.55, delay: 0.08 },
                            x: { duration: 0.75, delay: 0.08, ease: qcEase.decelerate },
                            y: {
                              repeat: Infinity,
                              duration: 4.8,
                              delay: 0.9,
                              ease: "easeInOut",
                            },
                          }
                        : { duration: 0.72, delay: 0.08, ease: qcEase.decelerate }
                  }
                  className="relative size-full will-change-transform"
                >
                  <Image
                    src="/images/accounts/cards-3d/card-sapphire.png"
                    alt="Quick Collect royal sapphire blue metal virtual card with raised silver circuit traces"
                    fill
                    sizes="(max-width: 640px) 94vw, 590px"
                    quality={90}
                    className="object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
                  />
                </motion.div>
              </motion.div>

              {/* LAYER 3 · Middle Card · Tactile Emerald Green with Embossed Quick Collect Mark */}
              <motion.div
                style={{ x: emeraldX, y: emeraldY }}
                className="pointer-events-none absolute inset-0 z-30 will-change-transform"
              >
                <motion.div
                  initial={{ opacity: 0, x: 56, y: 16, scale: 0.94 }}
                  animate={
                    peekedCard === "emerald"
                      ? { opacity: 1, x: 12, y: -48, scale: 1.03, rotate: 1.6 }
                      : peekedCard === "sapphire"
                        ? { opacity: 0.92, x: -10, y: 14, scale: 0.985, rotate: -1 }
                        : hasEmerged
                          ? idleWaveActive
                            ? {
                                opacity: 1,
                                x: 0,
                                y: [0, -8, 0],
                                scale: 1,
                                rotate: 0,
                              }
                            : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                          : { opacity: 0.25, x: 50, y: 14, scale: 0.95, rotate: 0 }
                  }
                  transition={
                    peekedCard
                      ? qcSpring.snappy
                      : idleWaveActive
                        ? {
                            opacity: { duration: 0.55, delay: 0.18 },
                            x: { duration: 0.78, delay: 0.18, ease: qcEase.decelerate },
                            y: {
                              repeat: Infinity,
                              duration: 4.8,
                              delay: 0.45,
                              ease: "easeInOut",
                            },
                          }
                        : { duration: 0.76, delay: 0.18, ease: qcEase.decelerate }
                  }
                  className="relative size-full will-change-transform"
                >
                  <Image
                    src="/images/accounts/cards-3d/card-emerald.png"
                    alt="Quick Collect emerald green anodized metal virtual card with embossed emblem"
                    fill
                    sizes="(max-width: 640px) 94vw, 590px"
                    quality={90}
                    className="object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.52)]"
                  />
                </motion.div>
              </motion.div>

              {/* LAYER 4 · Front Signature Card · Burnt Orange-to-Obsidian Anodized Metal */}
              <motion.div
                style={{ x: orangeX, y: orangeY }}
                className="pointer-events-none absolute inset-0 z-40 will-change-transform"
              >
                <motion.div
                  initial={{ opacity: 0, x: 68, y: 20, scale: 0.94 }}
                  animate={
                    peekedCard === "orange"
                      ? { opacity: 1, x: -4, y: -18, scale: 1.03, rotate: -1 }
                      : peekedCard === "emerald" || peekedCard === "sapphire"
                        ? { opacity: 0.9, x: -16, y: 22, scale: 0.975, rotate: -1.6 }
                        : hasEmerged
                          ? idleWaveActive
                            ? {
                                opacity: 1,
                                x: 0,
                                y: [0, -10, 0],
                                scale: 1,
                                rotate: 0,
                              }
                            : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
                          : { opacity: 0.25, x: 60, y: 18, scale: 0.95, rotate: 0 }
                  }
                  transition={
                    peekedCard
                      ? qcSpring.snappy
                      : idleWaveActive
                        ? {
                            opacity: { duration: 0.55, delay: 0.28 },
                            x: { duration: 0.82, delay: 0.28, ease: qcEase.decelerate },
                            y: {
                              repeat: Infinity,
                              duration: 4.8,
                              delay: 0,
                              ease: "easeInOut",
                            },
                          }
                        : { duration: 0.8, delay: 0.28, ease: qcEase.decelerate }
                  }
                  className="relative size-full will-change-transform"
                >
                  <Image
                    src="/images/accounts/cards-3d/card-orange.png"
                    alt="Quick Collect burnt-orange and obsidian anodized metal virtual card"
                    fill
                    sizes="(max-width: 640px) 94vw, 590px"
                    quality={90}
                    className="object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.62)]"
                  />
                </motion.div>
              </motion.div>

              {/* Interactive Diagonal Specular Metallic Light Sweep */}
              <motion.div
                aria-hidden="true"
                style={{ backgroundImage: sheenBg }}
                animate={{ opacity: stageHovered ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 z-50 mix-blend-screen"
              />

              {/* Seamless Bottom #111317 Feather Fade for Grounded Titanium iPhone Base */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-50 h-[24%] bg-gradient-to-t from-[#111317] via-[#111317]/78 to-transparent"
              />
            </motion.div>
          )}

          {/* Subtle Interactive Card Finish Peek Selector (Hover or Tap any finish) */}
          {!prefersReducedMotion && (
            <div
              role="group"
              aria-label="Inspect virtual card finishes"
              className="relative z-50 -mt-10 mb-6 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141720]/90 p-1.5 backdrop-blur-md"
            >
              {CARD_FINISH_OPTIONS.map((opt) => {
                const isActive = peekedCard === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => {
                      playTap();
                      setPeekedCard(opt.id);
                    }}
                    onClick={() => handleSelectFinish(opt.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] leading-[16px] font-bold transition-colors",
                      isActive
                        ? "bg-white/14 text-white"
                        : "text-[#9BA2B4] hover:text-white",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full ring-1 ring-white/25"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ===============================================================
            BOTTOM EARLY ACCESS CTA BLOCK (Figma 624:1817)
            =============================================================== */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55, ease: qcEase.decelerate }}
          className="relative z-10 -mt-4 flex flex-col items-center gap-[20px] text-center sm:-mt-8"
        >
          <h3 className="max-w-[680px] text-[30px] leading-[1.14] font-extrabold tracking-[-0.9px] text-white sm:text-[38px] lg:text-[42px] lg:leading-[48px] lg:tracking-[-1.1px]">
            <span className="block">{t("accounts.cards.bottomLine1")}</span>
            <span className="block">{t("accounts.cards.bottomLine2")}</span>
          </h3>

          <motion.button
            type="button"
            onClick={() => {
              playConfirm();
              openDownloadModal();
            }}
            onMouseEnter={() => ctaArrowRef.current?.startAnimation()}
            onMouseLeave={() => ctaArrowRef.current?.stopAnimation()}
            whileHover={
              prefersReducedMotion ? undefined : { y: -3, scale: 1.03 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 14,
              mass: 0.7,
            }}
            className="inline-flex h-[50px] cursor-pointer items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[24px] pl-[28px] text-[15px] leading-[20px] font-normal tracking-[-0.2px] text-white shadow-[0_12px_28px_rgba(252,78,4,0.34)] transition-colors hover:bg-[#E54400]"
          >
            <span>{t("accounts.cards.cta")}</span>
            <ArrowRightNudgeIcon
              ref={ctaArrowRef}
              size={16}
              color="#FFFFFF"
              trigger="manual"
            />
          </motion.button>

          <p className="text-[13px] leading-[18px] text-[#8A91A6]">
            {t("accounts.cards.footnote")}
          </p>
        </motion.div>
        </div>
      </div>
    </ChapterSection>
  );
}
