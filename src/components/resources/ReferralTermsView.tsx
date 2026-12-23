"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { RESOURCE_TABS } from "@/lib/legal-types";
import {
  REFERRAL_TERMS_BY_SLUG,
  REFERRAL_TERMS_LIST,
  regionCodeToCurrencySlug,
  type ReferralCurrencySlug,
} from "@/lib/referral-terms-data";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import type { TranslationKey } from "@/lib/i18n";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

const RESOURCE_TAB_KEY_BY_SLUG: Record<string, TranslationKey> = {
  "aml-kyc-policy": "nav.amlKycPolicy",
  "terms-and-condition": "nav.terms",
  "privacy-and-policy": "nav.privacy",
  "referral-terms": "nav.referralTerms",
  "prevent-fraud": "nav.security",
};

interface ReferralTermsViewProps {
  /**
   * When rendered on a direct regional URL like `/referral-terms/ngn`,
   * locks the initial view to that exact currency while still allowing
   * one-click switching to any of the 5 supported regions.
   */
  initialCurrencySlug?: ReferralCurrencySlug;
}

const TOC_ITEMS: Array<{ id: string; labelKey: TranslationKey }> = [
  { id: "the-reward", labelKey: "resources.toc1" },
  { id: "what-your-invitee-needs-to-do", labelKey: "resources.toc2" },
  { id: "what-does-not-count", labelKey: "resources.toc3" },
  { id: "all-supported-regions", labelKey: "resources.toc4" },
  { id: "final-note", labelKey: "resources.toc5" },
];

/**
 * Referral Terms Legal Page View (Master Resources Template 738:1872)
 * Supports `/referral-terms` (synced live to active navbar Country) AND
 * direct region URLs `/referral-terms/ngn`, `/cad`, `/usd`, `/eur`, `/gbp`.
 */
export function ReferralTermsView({
  initialCurrencySlug,
}: ReferralTermsViewProps) {
  const { countryCode, setCountry, t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const activeSlug: ReferralCurrencySlug =
    initialCurrencySlug ?? regionCodeToCurrencySlug(countryCode);
  const terms = REFERRAL_TERMS_BY_SLUG[activeSlug];

  const [activeTocId, setActiveTocId] = useState(TOC_ITEMS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const programArrowRef = useRef<AnimatedIconHandle | null>(null);

  useEffect(() => {
    const headings = TOC_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (headings.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveTocId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-115px 0px -70% 0px",
        threshold: 0,
      },
    );

    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleJump = (id: string) => {
    playTap();
    setActiveTocId(id);
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const activeTocItem =
    TOC_ITEMS.find((item) => item.id === activeTocId) ?? TOC_ITEMS[0];
  const activeTocLabel = t(activeTocItem.labelKey);

  const translatedExclusions = [
    t("resources.exWalletToWallet"),
    t("resources.exFirstIntoWallet"),
    t("resources.exCurrencyConversion"),
    t("resources.exNotRegisteringFrom", { country: terms.countryName }),
  ];

  return (
    <ChapterSection
      id="legal-referral-terms"
      theme="light"
      mode="flow"
      isFirst
      zIndex={10}
      className="bg-white text-[#0E1016]"
    >
      <div className="w-full pt-[144px] pb-[88px] sm:pt-[156px] lg:pt-[168px] lg:pb-[112px]">
        <div className="qc-container">
          {/* ===============================================================
              DOCUMENT HEADER & 5-TAB RESOURCES SWITCHER (Figma 738:1902)
              =============================================================== */}
          <header className="flex flex-col items-center gap-[16px] pb-[44px] text-center lg:pb-[52px]">
            <p className="text-[12px] leading-[16px] font-bold tracking-[1.68px] text-[#D43B00] uppercase">
              {t("resources.eyebrow")}
            </p>

            <h1 className="max-w-[820px] text-[36px] leading-[1.08] font-extrabold tracking-[-1.4px] text-[#0E1016] sm:text-[48px] lg:text-[58px] lg:leading-[62px] lg:tracking-[-2px]">
              {t("resources.refTermsTitle", { currency: terms.currency })}
            </h1>

            <p className="qc-numeric text-[14px] leading-[20px] font-medium text-[#6B7280]">
              {t("resources.refTermsSubtitle", {
                country: terms.countryName,
                currency: terms.currency,
                reward: terms.rewardAmount,
                days: terms.windowDays,
              })}
            </p>

            {/* 5-Tab Resources Switcher Pills */}
            <nav
              aria-label="Legal and compliance resources"
              className="flex flex-wrap items-center justify-center gap-[8px] pt-[12px] sm:gap-[10px] lg:pt-[14px]"
            >
              {RESOURCE_TABS.map((tab) => {
                const isCurrent = tab.slug === "referral-terms";
                const tabKey = RESOURCE_TAB_KEY_BY_SLUG[tab.slug];
                return (
                  <Link
                    key={tab.slug}
                    href={tab.href}
                    onClick={() => playTap()}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center justify-center rounded-full border px-[18px] py-[9px] text-[13px] leading-[18px] font-bold whitespace-nowrap transition-colors sm:px-[20px] sm:py-[10px]",
                      isCurrent
                        ? "border-[#111319] bg-[#111319] text-white"
                        : "border-[#E5E7EB] bg-[#F5F6F8] text-[#374151] hover:border-[#CFD4DF] hover:bg-white hover:text-[#0E1016]",
                    )}
                  >
                    {tabKey ? t(tabKey) : tab.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* Header Divider */}
          <div className="h-px w-full bg-[#EAECEF]" />

          {/* ===============================================================
              2-COLUMN LEGAL READING LAYOUT (Figma 738:1918 · 1160px inner rail)
              =============================================================== */}
          <div className="mx-auto mt-[36px] grid max-w-[1160px] grid-cols-1 items-start gap-[36px] lg:mt-[56px] lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-[64px]">
            {/* Mobile / Tablet Collapsible TOC */}
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMobileTocOpen((prev) => !prev);
                }}
                aria-expanded={mobileTocOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] border border-[#EAECEF] bg-[#F7F8FA] px-[18px] py-[14px] text-left"
              >
                <span className="flex flex-col gap-[2px] overflow-hidden">
                  <span className="text-[10px] leading-[14px] font-bold tracking-[1.4px] text-[#6B7280] uppercase">
                    {t("resources.onThisPage")}
                  </span>
                  <span className="truncate text-[14px] leading-[20px] font-bold text-[#0E1016]">
                    {activeTocLabel}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    "size-[18px] shrink-0 text-[#525866] transition-transform duration-200",
                    mobileTocOpen && "rotate-180",
                  )}
                />
              </button>

              {mobileTocOpen && (
                <nav
                  aria-label="Table of contents"
                  className="mt-2 flex flex-col gap-[4px] rounded-[16px] border border-[#EAECEF] bg-white p-[12px]"
                >
                  {TOC_ITEMS.map((item) => {
                    const isActive = activeTocId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleJump(item.id)}
                        className={cn(
                          "cursor-pointer rounded-[10px] px-[12px] py-[8px] text-left text-[13px] leading-[19px] transition-colors",
                          isActive
                            ? "bg-[#FFF7F2] font-bold text-[#D43B00]"
                            : "font-medium text-[#525866] hover:bg-[#F7F8FA] hover:text-[#0E1016]",
                        )}
                      >
                        {t(item.labelKey)}
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Desktop Left Sticky Table of Contents + FINTRAC Badge */}
            <aside className="hidden lg:sticky lg:top-[116px] lg:flex lg:flex-col lg:gap-[20px]">
              <p className="text-[11px] leading-[15px] font-bold tracking-[1.54px] text-[#6B7280] uppercase">
                {t("resources.onThisPage")}
              </p>

              <nav
                aria-label="Table of contents"
                className="flex flex-col gap-[10px]"
              >
                {TOC_ITEMS.map((item) => {
                  const isActive = activeTocId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.id)}
                      className={cn(
                        "group flex cursor-pointer items-center text-left text-[13px] leading-[19px] transition-colors",
                        isActive
                          ? "gap-[10px] font-bold text-[#D43B00]"
                          : "pl-[12px] font-medium text-[#525866] hover:text-[#0E1016]",
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-[18px] w-[2px] shrink-0 rounded-[2px] bg-[#FC4E04]"
                        />
                      )}
                      <span>{t(item.labelKey)}</span>
                    </button>
                  );
                })}
              </nav>

              {/* FINTRAC Regulatory Badge Card (Dark Theme) */}
              <div className="mt-[4px] flex flex-col gap-[8px] rounded-[16px] border border-white/10 bg-[#111319] p-[18px]">
                <p className="text-[10px] leading-[14px] font-bold tracking-[1.2px] text-[#FF8B57] uppercase">
                  {t("resources.regulatedMsb")}
                </p>
                <p className="qc-numeric text-[13px] leading-[18px] font-extrabold text-white">
                  {t("resources.fintracNo")}
                </p>
                <div className="text-[12px] leading-[18px] font-normal text-[#9CA3AF]">
                  <p>{t("resources.complianceInquiries")}</p>
                  <a
                    href="mailto:compliance@quickcollects.com"
                    className="font-bold text-white underline-offset-2 transition-colors hover:text-[#FF8B57] hover:underline"
                  >
                    compliance@quickcollects.com
                  </a>
                </div>
              </div>
            </aside>

            {/* Right · Regional Referral Terms Document Body (826px measure) */}
            <article className="flex max-w-[826px] flex-col gap-[40px]">
              {/* Interactive 5-Region Currency Route Switcher Card (Dark Theme) */}
              <div className="flex flex-col gap-[14px] rounded-[20px] border border-white/10 bg-[#111319] p-[20px] sm:p-[24px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[12px] leading-[16px] font-bold tracking-[1.2px] text-[#9CA3AF] uppercase">
                    {t("resources.selectReferralRegion")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-[8px]">
                  {REFERRAL_TERMS_LIST.map((item) => {
                    const isSelected = item.slug === terms.slug;
                    return (
                      <Link
                        key={item.slug}
                        href={`/referral-terms/${item.slug}`}
                        onClick={() => {
                          playTap();
                          setCountry(item.regionCode);
                        }}
                        aria-current={isSelected ? "page" : undefined}
                        className={cn(
                          "qc-numeric inline-flex items-center gap-[8px] rounded-full border py-[8px] pr-[14px] pl-[10px] text-[13px] leading-[18px] transition-colors",
                          isSelected
                            ? "border-[#FC4E04]/70 bg-[#FC4E04]/22 font-extrabold text-white"
                            : "border-white/10 bg-white/6 font-bold text-[#D1D5DB] hover:border-white/25 hover:bg-white/10 hover:text-white",
                        )}
                      >
                        <CircularFlag
                          src={item.flagSrc}
                          alt={`${item.countryName} flag`}
                          size={18}
                        />
                        <span>
                          {item.currency} · {item.rewardAmount}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Active Region Verbatim Clauses */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={terms.slug}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: 0.2, ease: qcEase.decelerate }}
                  className="flex flex-col gap-[40px]"
                >
                  {/* 1. The reward */}
                  <section
                    id="the-reward"
                    className="scroll-mt-[120px] flex flex-col gap-[14px]"
                  >
                    <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                      {t("resources.sec1Title", { currency: terms.currency })}
                    </h2>
                    <p className="qc-numeric text-[15px] leading-[25px] font-normal text-[#374151]">
                      {t("resources.sec1Body", { reward: terms.rewardAmount })}
                    </p>
                  </section>

                  {/* 2. What your invitee needs to do */}
                  <section
                    id="what-your-invitee-needs-to-do"
                    className="scroll-mt-[120px] flex flex-col gap-[14px]"
                  >
                    <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                      {t("resources.sec2Title")}
                    </h2>
                    <p className="qc-numeric text-[15px] leading-[25px] font-normal text-[#374151]">
                      {t("resources.sec2Body", {
                        days: terms.windowDays,
                        minimum: terms.minimumTransfer,
                      })}
                    </p>
                  </section>

                  {/* 3. What does not count */}
                  <section
                    id="what-does-not-count"
                    className="scroll-mt-[120px] flex flex-col gap-[14px]"
                  >
                    <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                      {t("resources.sec3Title")}
                    </h2>
                    <ul className="flex flex-col gap-[8px]">
                      {translatedExclusions.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-[10px]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[1px] inline-block w-[11px] shrink-0 text-[15px] leading-[24px] font-bold text-[#D43B00]"
                          >
                            •
                          </span>
                          <span className="text-[15px] leading-[24px] font-normal text-[#374151]">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </motion.div>
              </AnimatePresence>

              {/* 4. All Supported Regions Comparison Table */}
              <section
                id="all-supported-regions"
                className="scroll-mt-[120px] flex flex-col gap-[14px]"
              >
                <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                  {t("resources.sec4Title")}
                </h2>
                <p className="text-[15px] leading-[25px] font-normal text-[#374151]">
                  {t("resources.sec4Body")}
                </p>

                <div className="w-full overflow-x-auto rounded-[16px] border border-[#EAECEF] bg-white">
                  <table className="w-full min-w-[540px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#EAECEF] bg-[#F7F8FA]">
                        <th
                          scope="col"
                          className="px-[18px] py-[12px] text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#6B7280] uppercase"
                        >
                          {t("resources.colRegion")}
                        </th>
                        <th
                          scope="col"
                          className="px-[18px] py-[12px] text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#6B7280] uppercase"
                        >
                          {t("resources.colReward")}
                        </th>
                        <th
                          scope="col"
                          className="px-[18px] py-[12px] text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#6B7280] uppercase"
                        >
                          {t("resources.colQualifying")}
                        </th>
                        <th
                          scope="col"
                          className="px-[18px] py-[12px] text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#6B7280] uppercase"
                        >
                          {t("resources.colWindow")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {REFERRAL_TERMS_LIST.map((row, idx) => {
                        const isActiveRow = row.slug === terms.slug;
                        return (
                          <tr
                            key={row.slug}
                            className={cn(
                              idx < REFERRAL_TERMS_LIST.length - 1 &&
                                "border-b border-[#EAECEF]",
                              isActiveRow && "bg-[#FFF9F6]",
                            )}
                          >
                            <td className="px-[18px] py-[14px] text-[14px] leading-[21px] font-bold text-[#0E1016]">
                              <Link
                                href={`/referral-terms/${row.slug}`}
                                onClick={() => {
                                  playTap();
                                  setCountry(row.regionCode);
                                }}
                                className="inline-flex items-center gap-[8px] transition-colors hover:text-[#D43B00]"
                              >
                                <CircularFlag
                                  src={row.flagSrc}
                                  alt={`${row.countryName} flag`}
                                  size={18}
                                />
                                <span>
                                  {row.countryName} ({row.currency})
                                </span>
                              </Link>
                            </td>
                            <td className="qc-numeric px-[18px] py-[14px] text-[14px] leading-[21px] font-bold text-[#D43B00]">
                              {row.rewardAmount}
                            </td>
                            <td className="qc-numeric px-[18px] py-[14px] text-[14px] leading-[21px] font-normal text-[#374151]">
                              {row.minimumTransfer}
                            </td>
                            <td className="qc-numeric px-[18px] py-[14px] text-[14px] leading-[21px] font-normal text-[#374151]">
                              {t("resources.daysLabel", {
                                days: row.windowDays,
                              })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 5. Final Note Callout + Referral Program CTA */}
              <section
                id="final-note"
                className="scroll-mt-[120px] flex flex-col gap-[20px]"
              >
                <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                  {t("resources.sec5Title")}
                </h2>

                <div className="flex flex-col gap-[6px] rounded-[16px] border border-[#FED7AA] bg-[#FFF7F2] px-[20px] py-[18px]">
                  <p className="text-[13px] leading-[18px] font-extrabold text-[#D43B00]">
                    {t("resources.supportedCalloutTitle")}
                  </p>
                  <p className="text-[14px] leading-[22px] font-medium text-[#1F2937]">
                    {t("resources.supportedCalloutBody")}
                  </p>
                </div>

                <div className="pt-[4px]">
                  <motion.div
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -1.5, scale: 1.02 }
                    }
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    transition={qcSpring.snappy}
                    className="inline-block"
                  >
                    <Link
                      href="/referral-program"
                      onClick={() => playTap()}
                      onMouseEnter={() =>
                        programArrowRef.current?.startAnimation()
                      }
                      onMouseLeave={() =>
                        programArrowRef.current?.stopAnimation()
                      }
                      className="inline-flex h-[48px] items-center justify-center gap-[9px] rounded-full bg-[#FC4E04] pr-[22px] pl-[26px] text-[15px] leading-[20px] font-normal text-white shadow-[0_10px_24px_rgba(252,78,4,0.28)] transition-colors hover:bg-[#E04300]"
                    >
                      <span>{t("resources.exploreReferralCta")}</span>
                      <ArrowRightNudgeIcon
                        ref={programArrowRef}
                        size={16}
                        color="#FFFFFF"
                        trigger="manual"
                      />
                    </Link>
                  </motion.div>
                </div>
              </section>
            </article>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
