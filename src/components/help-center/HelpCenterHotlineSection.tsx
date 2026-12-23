"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { openIntercomChat } from "@/lib/intercom";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

interface DirectChannel {
  id: string;
  labelKey: TranslationKey;
  value: string;
  subKey: TranslationKey;
  href: string;
  external?: boolean;
  iconSrc: string;
  valueSizeClass?: string;
}

const DIRECT_CHANNELS: DirectChannel[] = [
  {
    id: "toll-free",
    labelKey: "help.hotline.ch1Label",
    value: "+1 (800) 902-7554",
    subKey: "help.hotline.ch1Sub",
    href: "tel:+18009027554",
    iconSrc: "/images/help-center/icon-phone.svg",
  },
  {
    id: "whatsapp",
    labelKey: "help.hotline.ch2Label",
    value: "+1 (416) 817-8648",
    subKey: "help.hotline.ch2Sub",
    href: "https://api.whatsapp.com/send?phone=14168178648",
    external: true,
    iconSrc: "/images/help-center/icon-whatsapp.svg",
  },
  {
    id: "email",
    labelKey: "help.hotline.ch3Label",
    value: "support@quickcollects.com",
    subKey: "help.hotline.ch3Sub",
    href: "mailto:support@quickcollects.com",
    iconSrc: "/images/help-center/icon-mail.svg",
    valueSizeClass: "text-[18.5px] sm:text-[19.5px] lg:text-[21px]",
  },
];

/**
 * Help Center · Section 2 — 24/7 Direct Hotline & Security (Light Mode · Figma 687:1778)
 * - Pure #FFFFFF canvas (morphs floating Liquid Glass Navbar to Light Mode)
 * - 3 equal verified #F5F6F8 direct contact channel cards (Toll Free, WhatsApp, Email)
 * - Obsidian "Something doesn't look right?" security escalation bar (Report now -> Intercom chat UI)
 * - Standalone glossy #FC4E04 3D rotary telephone sculpture on matte white plinth with seamless 4-edge fade
 */
export function HelpCenterHotlineSection() {
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const contentTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });
  const phoneTrigger = useCenterViewportTrigger<HTMLDivElement>();
  const reportArrowRef = useRef<AnimatedIconHandle | null>(null);

  const handleReportClick = () => {
    playConfirm();
    const handledByIntercom = openIntercomChat(
      "Hi Quick Collect Security Team — I'd like to report suspicious activity or an unrecognized transfer.",
    );
    if (!handledByIntercom) {
      window.dispatchEvent(
        new CustomEvent("qc:help-select-topic", {
          detail: { topicId: "security" },
        }),
      );
      window.dispatchEvent(
        new CustomEvent("qc:chapter-navigate", {
          detail: { id: "help-hero" },
        }),
      );
      const heroEl = document.getElementById("help-hero");
      heroEl?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <ChapterSection
      id="help-hotline"
      theme="light"
      zIndex={20}
      className="bg-white text-[#0E1016]"
    >
      <div className="flex min-h-[100svh] w-full flex-col items-center pt-[120px] pb-[28px] sm:pt-[126px] lg:pt-[120px] lg:pb-[32px]">
        <div
          ref={contentTrigger.ref}
          className="qc-container flex flex-col items-center gap-[36px] lg:gap-[44px]"
        >
          {/* Section Header (Figma 692:1779) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={
              prefersReducedMotion || contentTrigger.shouldAnimate
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 20 }
            }
            transition={{ duration: 0.55, ease: qcEase.decelerate }}
            className="flex max-w-[700px] flex-col items-center gap-[14px] text-center"
          >
            <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#D43B00] uppercase">
              {t("help.hotline.eyebrow")}
            </p>
            <h2 className="max-w-[680px] text-[32px] leading-[1.12] font-extrabold tracking-[-1.1px] text-[#0E1016] sm:text-[42px] lg:text-[48px] lg:leading-[54px] lg:tracking-[-1.44px]">
              {t("help.hotline.title")}
            </h2>
            <p className="max-w-[580px] text-[15.5px] leading-[25px] font-normal text-[#525866] sm:text-[17px] sm:leading-[26px]">
              {t("help.hotline.subtitle")}
            </p>
          </motion.div>

          {/* Channels & Security Stack (Figma 692:1783) */}
          <div className="flex w-full flex-col gap-[20px]">
            {/* 3 Direct Channel Cards Row (Figma 692:1784) */}
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3 lg:gap-[20px]">
              {DIRECT_CHANNELS.map((channel, idx) => (
                <motion.a
                  key={channel.id}
                  href={channel.href}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  onClick={() => playTap()}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 20 }
                  }
                  animate={
                    prefersReducedMotion || contentTrigger.shouldAnimate
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 20 }
                  }
                  transition={{
                    duration: 0.5,
                    delay: 0.08 * idx,
                    ease: qcEase.decelerate,
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  className="group flex flex-col items-start gap-[22px] rounded-[24px] border border-[#EAECEF] bg-[#F5F6F8] px-[24px] py-[24px] transition-colors duration-200 hover:border-[#D3D8E3] hover:bg-[#F9FAFC] lg:px-[28px] lg:py-[26px]"
                >
                  {/* Card Header: Icon Badge + Action Arrow */}
                  <div className="flex w-full items-center justify-between">
                    <span className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-white">
                      <img
                        src={channel.iconSrc}
                        alt=""
                        width={20}
                        height={20}
                        className="block"
                      />
                    </span>
                    <span className="inline-flex size-[32px] shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
                      <img
                        src="/images/help-center/icon-arrow-up-right.svg"
                        alt=""
                        width={16}
                        height={16}
                        className="block"
                      />
                    </span>
                  </div>

                  {/* Channel Info */}
                  <div className="flex w-full flex-col gap-[6px]">
                    <span className="text-[13px] leading-[18px] font-bold text-[#525866]">
                      {t(channel.labelKey)}
                    </span>
                    <span
                      className={`qc-numeric leading-[30px] font-extrabold tracking-[-0.36px] break-all text-[#0E1016] sm:break-normal ${
                        channel.valueSizeClass ??
                        "text-[22px] lg:text-[24px]"
                      }`}
                    >
                      {channel.value}
                    </span>
                    <span className="text-[14px] leading-[20px] font-normal text-[#6B7280]">
                      {t(channel.subKey)}
                    </span>
                  </div>
                </motion.a>
              ))}
            </div>

            {/* Security Escalation Bar (Figma 692:1825) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || contentTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{
                duration: 0.55,
                delay: 0.22,
                ease: qcEase.decelerate,
              }}
              className="flex w-full flex-col items-start justify-between gap-[20px] rounded-[24px] border border-white/8 bg-black px-[24px] py-[22px] sm:flex-row sm:items-center lg:px-[30px] lg:py-[24px]"
            >
              <div className="flex items-start gap-[16px] sm:items-center lg:gap-[18px]">
                <span className="inline-flex size-[48px] shrink-0 items-center justify-center rounded-full border border-[#FC4E04]/34 bg-[#FC4E04]/14">
                  <img
                    src="/images/help-center/icon-shield-alert.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="block"
                  />
                </span>
                <div className="flex flex-col gap-[4px]">
                  <h3 className="text-[18px] leading-[24px] font-extrabold tracking-[-0.19px] text-white sm:text-[19px]">
                    {t("help.hotline.securityTitle")}
                  </h3>
                  <p className="text-[14px] leading-[20px] font-normal text-[#A3A8B4]">
                    {t("help.hotline.securityBody")}
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={handleReportClick}
                onMouseEnter={() => reportArrowRef.current?.startAnimation()}
                onMouseLeave={() => reportArrowRef.current?.stopAnimation()}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -1.5, scale: 1.03 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={qcSpring.snappy}
                className="inline-flex h-[46px] shrink-0 cursor-pointer items-center justify-center gap-[8px] rounded-full bg-[#FC4E04] pr-[22px] pl-[24px] text-[15px] leading-[20px] font-normal text-white transition-colors hover:bg-[#E04300]"
              >
                <span>{t("help.hotline.reportCta")}</span>
                <ArrowRightNudgeIcon
                  ref={reportArrowRef}
                  size={16}
                  color="#FFFFFF"
                  trigger="manual"
                />
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Standalone 3D Sculpture · Quick Collect Glossy Orange Rotary Phone (Figma 692:1840) */}
        <motion.div
          ref={phoneTrigger.ref}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={
            prefersReducedMotion || contentTrigger.shouldAnimate
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 24 }
          }
          transition={{ duration: 0.65, delay: 0.28, ease: qcEase.decelerate }}
          className="relative mt-[12px] aspect-[740/492] w-full max-w-[740px] overflow-hidden select-none"
        >
          <motion.div
            animate={
              prefersReducedMotion || !phoneTrigger.shouldAnimate
                ? { y: 0 }
                : { y: [0, -6, 0] }
            }
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-x-0 top-[-10.5%] h-[112.8%]"
          >
            <Image
              src="/images/help-center/qc-rotary-phone-3d.png"
              alt="Glossy Quick Collect orange 3D rotary telephone resting on a matte white pedestal"
              fill
              sizes="(min-width: 768px) 740px, 100vw"
              className="object-cover"
            />
          </motion.div>

          {/* Downward Fade Overlay (Figma 692:1842) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[46.8%]"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.45) 45%, rgba(255, 255, 255, 0.92) 80%, rgb(255, 255, 255) 100%)",
            }}
          />

          {/* Top, Left & Right Seamless White Edge Feathers (Figma 692:1844-1846) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[48px] bg-gradient-to-b from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[48px] bg-gradient-to-r from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[48px] bg-gradient-to-l from-white to-transparent"
          />
        </motion.div>
      </div>
    </ChapterSection>
  );
}
