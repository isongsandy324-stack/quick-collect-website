"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { openIntercomChat } from "@/lib/intercom";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";

interface DirectoryRow {
  id: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  email: string;
  ctaKey: TranslationKey;
  mailtoHref: string;
  iconSrc: string;
}

const DIRECTORY_ROWS: DirectoryRow[] = [
  {
    id: "media-press",
    titleKey: "help.directory.pressTitle",
    descKey: "help.directory.pressBody",
    email: "support@quickcollects.com",
    ctaKey: "help.directory.pressCta",
    mailtoHref:
      "mailto:support@quickcollects.com?subject=Media%20%26%20Press%20Inquiry",
    iconSrc: "/images/help-center/icon-press.svg",
  },
  {
    id: "partnerships",
    titleKey: "help.directory.partnerTitle",
    descKey: "help.directory.partnerBody",
    email: "support@quickcollects.com",
    ctaKey: "help.directory.partnerCta",
    mailtoHref:
      "mailto:support@quickcollects.com?subject=Partnerships%20%26%20Corridors%20Inquiry",
    iconSrc: "/images/help-center/icon-partnerships.svg",
  },
];

const GLOBAL_OFFICES: Array<{
  id: string;
  cityKey: TranslationKey;
  tagKey: TranslationKey;
  tagClassName: string;
  flagSrc: string;
  flagAlt: string;
  lines: string[];
}> = [
  {
    id: "toronto-hq",
    cityKey: "about.impact.hubToronto",
    tagKey: "help.directory.hqTag",
    tagClassName: "bg-[#FFF1EB] text-[#D43B00]",
    flagSrc: "/flags/ca.svg",
    flagAlt: "Canada flag",
    lines: [
      "3080 Yonge Street, Suite 6060",
      "Toronto, Ontario, M4N 3N1, Canada",
    ],
  },
  {
    id: "london-uk",
    cityKey: "about.impact.hubLondon",
    tagKey: "help.directory.ukTag",
    tagClassName: "bg-[#ECEEF2] text-[#374151]",
    flagSrc: "/flags/gb.svg",
    flagAlt: "United Kingdom flag",
    lines: [
      "71–75 Shelton Street, Covent Garden",
      "London, United Kingdom, WC2H 9JQ",
    ],
  },
];

/**
 * Help Center · Section 3 — Media, Partnerships & Global Offices (Light Mode · Figma 693:1778)
 * - Seamless #FFFFFF architectural directory separated by 1px top hairline
 * - Left editorial anchor + flush 24/7 LIVE CHAT card ("Open live chat ->" triggers Intercom chat UI)
 * - Right hairline-divided Media & Press / Partnerships & Corridors rows + verified Toronto HQ & London UK office cards
 */
export function HelpCenterDirectorySection() {
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionTrigger = useCenterViewportTrigger<HTMLDivElement>({
    once: true,
  });
  const liveChatArrowRef = useRef<AnimatedIconHandle | null>(null);

  const handleOpenLiveChat = () => {
    playConfirm();
    const handledByIntercom = openIntercomChat();
    if (!handledByIntercom) {
      window.dispatchEvent(
        new CustomEvent("qc:help-select-topic", {
          detail: { topicId: "general" },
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
      id="help-directory"
      theme="light"
      zIndex={30}
      className="bg-white text-[#0E1016]"
    >
      <div className="flex min-h-[100svh] w-full flex-col justify-center pt-[118px] pb-[84px] sm:pt-[124px] sm:pb-[96px] lg:pt-[120px] lg:pb-[104px]">
        <div
          ref={sectionTrigger.ref}
          className="qc-container flex flex-col gap-[56px] lg:gap-[72px]"
        >
          {/* Top Architectural Hairline (Figma 693:1779) */}
          <div className="h-px w-full bg-[#EAECEF]" />

          {/* Asymmetric 2-Column Editorial Directory Split (Figma 693:1780) */}
          <div className="grid grid-cols-1 items-start gap-[48px] lg:grid-cols-[456px_minmax(0,1fr)] lg:gap-[64px]">
            {/* Left Anchor & 24/7 Live Chat Card (Figma 693:1781) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={
                prefersReducedMotion || sectionTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 20 }
              }
              transition={{ duration: 0.55, ease: qcEase.decelerate }}
              className="flex flex-col items-start gap-[40px] lg:gap-[80px]"
            >
              {/* Editorial Intro */}
              <div className="flex flex-col items-start gap-[14px]">
                <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#D43B00] uppercase">
                  {t("help.directory.eyebrow")}
                </p>
                <h2 className="text-[32px] leading-[1.13] font-extrabold tracking-[-1px] text-[#0E1016] sm:text-[38px] lg:text-[44px] lg:leading-[50px] lg:tracking-[-1.32px]">
                  {t("help.directory.title")}
                </h2>
                <p className="max-w-[440px] text-[15.5px] leading-[25px] font-normal text-[#525866] sm:text-[16px]">
                  {t("help.directory.subtitle")}
                </p>
              </div>

              {/* Intercom Live Chat Card (Figma 693:1786) */}
              <div className="flex w-full flex-col items-start gap-[18px] rounded-[24px] border border-[#EAECEF] bg-[#F5F6F8] p-[24px] sm:p-[26px]">
                <div className="inline-flex items-center gap-[8px]">
                  <span className="relative flex size-[8px] items-center justify-center">
                    {!prefersReducedMotion && (
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#16A34A] opacity-65" />
                    )}
                    <span className="relative inline-flex size-[8px] rounded-full bg-[#16A34A]" />
                  </span>
                  <span className="text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#15803D] uppercase">
                    {t("help.directory.liveChatBadge")}
                  </span>
                </div>

                <div className="flex flex-col gap-[6px]">
                  <h3 className="text-[20px] leading-[26px] font-extrabold tracking-[-0.3px] text-[#0E1016]">
                    {t("help.directory.liveChatTitle")}
                  </h3>
                  <p className="max-w-[390px] text-[14px] leading-[21px] font-normal text-[#525866]">
                    {t("help.directory.liveChatBody")}
                  </p>
                </div>

                <motion.button
                  type="button"
                  onClick={handleOpenLiveChat}
                  onMouseEnter={() =>
                    liveChatArrowRef.current?.startAnimation()
                  }
                  onMouseLeave={() =>
                    liveChatArrowRef.current?.stopAnimation()
                  }
                  whileHover={
                    prefersReducedMotion ? undefined : { y: -1.5, scale: 1.03 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={qcSpring.snappy}
                  className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-[8px] rounded-full bg-[#FC4E04] pr-[20px] pl-[22px] text-[14px] leading-[18px] font-normal text-white transition-colors hover:bg-[#E04300]"
                >
                  <span>{t("help.directory.openLiveChat")}</span>
                  <ArrowRightNudgeIcon
                    ref={liveChatArrowRef}
                    size={15}
                    color="#FFFFFF"
                    trigger="manual"
                  />
                </motion.button>
              </div>
            </motion.div>

            {/* Right Directory & Global Offices (Figma 693:1798) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={
                prefersReducedMotion || sectionTrigger.shouldAnimate
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 22 }
              }
              transition={{
                duration: 0.6,
                delay: 0.1,
                ease: qcEase.decelerate,
              }}
              className="flex flex-col gap-[36px]"
            >
              {/* Editorial Inquiry Directory (Figma 693:1799) */}
              <div className="flex flex-col">
                {DIRECTORY_ROWS.map((row, idx) => (
                  <div
                    key={row.id}
                    className={`flex flex-col items-start justify-between gap-[18px] border-b border-[#EAECEF] sm:flex-row sm:items-center ${
                      idx === 0 ? "pt-[4px] pb-[28px]" : "py-[28px]"
                    }`}
                  >
                    <div className="flex items-start gap-[16px] sm:gap-[18px]">
                      <span className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F5F6F8]">
                        <img
                          src={row.iconSrc}
                          alt=""
                          width={20}
                          height={20}
                          className="block"
                        />
                      </span>

                      <div className="flex max-w-[412px] flex-col gap-[6px]">
                        <h3 className="text-[20px] leading-[26px] font-extrabold tracking-[-0.3px] text-[#0E1016] sm:text-[21px]">
                          {t(row.titleKey)}
                        </h3>
                        <p className="text-[14px] leading-[21px] font-normal text-[#525866]">
                          {t(row.descKey)}
                        </p>
                        <a
                          href={row.mailtoHref}
                          onClick={() => playTap()}
                          className="w-fit text-[13px] leading-[18px] font-bold text-[#D43B00] transition-colors hover:underline"
                        >
                          {row.email}
                        </a>
                      </div>
                    </div>

                    <motion.a
                      href={row.mailtoHref}
                      onClick={() => playTap()}
                      whileHover={
                        prefersReducedMotion ? undefined : { y: -1.5 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.97 }
                      }
                      transition={qcSpring.snappy}
                      className="group inline-flex h-[42px] shrink-0 items-center justify-center gap-[6px] rounded-full border border-[#D5D9E2] bg-white pr-[16px] pl-[18px] text-[13px] leading-[18px] font-bold whitespace-nowrap text-[#111319] transition-colors hover:border-[#111319]/40 hover:bg-[#FAFAFC]"
                    >
                      <span>{t(row.ctaKey)}</span>
                      <img
                        src="/images/help-center/icon-arrow-up-right-dark.svg"
                        alt=""
                        width={14}
                        height={14}
                        className="block transition-transform duration-200 group-hover:translate-x-[1.5px] group-hover:-translate-y-[1.5px]"
                      />
                    </motion.a>
                  </div>
                ))}
              </div>

              {/* Global Offices Block (Figma 693:1835) */}
              <div className="flex flex-col gap-[16px]">
                <p className="text-[12px] leading-[16px] font-bold tracking-[1.44px] text-[#6B7280] uppercase">
                  {t("help.directory.officesEyebrow")}
                </p>

                <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                  {GLOBAL_OFFICES.map((office) => (
                    <div
                      key={office.id}
                      className="flex flex-col items-start gap-[18px] rounded-[22px] border border-[#EAECEF] bg-[#F5F6F8] p-[24px]"
                    >
                      <div className="flex w-full items-center justify-between gap-3">
                        <CircularFlag
                          src={office.flagSrc}
                          alt={office.flagAlt}
                          size={30}
                        />
                        <span
                          className={`inline-flex items-center rounded-full px-[10px] py-[4px] text-[10px] leading-[14px] font-bold tracking-[1px] uppercase ${office.tagClassName}`}
                        >
                          {t(office.tagKey)}
                        </span>
                      </div>

                      <div className="flex flex-col gap-[6px]">
                        <h3 className="text-[18px] leading-[24px] font-extrabold tracking-[-0.18px] text-[#0E1016]">
                          {t(office.cityKey)}
                        </h3>
                        <address className="text-[14px] leading-[21px] font-normal not-italic text-[#525866]">
                          {office.lines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </address>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
