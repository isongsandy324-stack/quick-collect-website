"use client";

import Link from "next/link";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import {
  RESOURCE_TABS,
  type LegalBlock,
  type ParsedLegalDocument,
} from "@/lib/legal-types";
import type { TranslationKey } from "@/lib/i18n";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { cn } from "@/lib/utils";

const RESOURCE_TAB_KEY_BY_SLUG: Record<string, TranslationKey> = {
  "aml-kyc-policy": "nav.amlKycPolicy",
  "terms-and-condition": "nav.terms",
  "privacy-and-policy": "nav.privacy",
  "referral-terms": "nav.referralTerms",
  "prevent-fraud": "nav.security",
};

/**
 * Renders inline markdown formatting (`**bold**`, `` `code` ``, and clickable emails/URLs)
 * cleanly without dangerous HTML injection.
 */
function renderInlineText(text: string): ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|`[^`]+`|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-[#0E1016]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      const inner = part.slice(1, -1);
      if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(inner)) {
        return (
          <a
            key={idx}
            href={`mailto:${inner}`}
            className="font-bold text-[#D43B00] underline underline-offset-2 transition-colors hover:text-[#FC4E04]"
          >
            {inner}
          </a>
        );
      }
      return (
        <code
          key={idx}
          className="rounded-[6px] bg-[#F3F4F6] px-[6px] py-[2px] text-[13.5px] font-bold text-[#111319]"
        >
          {inner}
        </code>
      );
    }

    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
      return (
        <a
          key={idx}
          href={`mailto:${part}`}
          className="font-bold text-[#D43B00] underline underline-offset-2 transition-colors hover:text-[#FC4E04]"
        >
          {part}
        </a>
      );
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function renderBlock(block: LegalBlock, idx: number) {
  switch (block.type) {
    case "h3":
      return (
        <h3
          key={idx}
          className="pt-[6px] text-[17px] leading-[24px] font-extrabold tracking-[-0.2px] text-[#0E1016]"
        >
          {block.text}
        </h3>
      );

    case "paragraph":
      return (
        <p
          key={idx}
          className="text-[15px] leading-[25px] font-normal text-[#374151]"
        >
          {renderInlineText(block.text)}
        </p>
      );

    case "list":
      return (
        <ul key={idx} className="flex flex-col gap-[8px]">
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx} className="flex items-start gap-[10px]">
              {block.style === "check" ? (
                <span className="mt-[4px] inline-flex size-[16px] shrink-0 items-center justify-center">
                  <img
                    src="/images/resources/icon-check.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="block"
                  />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="mt-[1px] inline-block w-[11px] shrink-0 text-[15px] leading-[24px] font-bold text-[#D43B00]"
                >
                  •
                </span>
              )}
              <span className="text-[15px] leading-[24px] font-normal text-[#374151]">
                {renderInlineText(item)}
              </span>
            </li>
          ))}
        </ul>
      );

    case "table":
      return (
        <div
          key={idx}
          className="w-full overflow-x-auto rounded-[16px] border border-[#EAECEF] bg-white"
        >
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EAECEF] bg-[#F7F8FA]">
                {block.headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    scope="col"
                    className={cn(
                      "px-[18px] py-[12px] text-[11px] leading-[16px] font-bold tracking-[1.1px] text-[#6B7280] uppercase",
                      hIdx === 0 && block.headers.length === 2 && "w-[228px]",
                      hIdx === 0 && block.headers.length === 3 && "w-[116px]",
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className={cn(
                    rIdx < block.rows.length - 1 && "border-b border-[#EAECEF]",
                  )}
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={cn(
                        "px-[18px] py-[14px] align-top text-[14px] leading-[21px]",
                        cIdx === 0
                          ? "font-bold text-[#0E1016]"
                          : "font-normal text-[#374151]",
                      )}
                    >
                      {renderInlineText(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "callout":
      if (block.variant === "obsidian") {
        return (
          <div
            key={idx}
            className="flex flex-col gap-[6px] rounded-[16px] border border-[#111319] bg-[#111319] px-[20px] py-[18px]"
          >
            <p className="text-[13px] leading-[18px] font-extrabold text-[#FF8B57]">
              {block.title}
            </p>
            <div className="flex flex-col gap-[2px] text-[14px] leading-[22px] font-medium text-[#E5E7EB]">
              {block.lines.map((line, lIdx) => {
                const emailMatch = line.match(
                  /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/,
                );
                const phoneMatch = line.match(/(1\s*\(\d{3}\)\s*\d{3}-\d{4}|\+1\s*\(\d{3}\)\s*\d{3}-\d{4})/);
                if (emailMatch) {
                  const addr = emailMatch[1];
                  const prefix = line.slice(0, emailMatch.index);
                  return (
                    <p key={lIdx}>
                      {prefix}
                      <a
                        href={`mailto:${addr}`}
                        className="text-white underline underline-offset-2 transition-colors hover:text-[#FF8B57]"
                      >
                        {addr}
                      </a>
                    </p>
                  );
                }
                if (phoneMatch) {
                  const phoneDisplay = phoneMatch[1];
                  const digits = phoneDisplay.replace(/\D/g, "");
                  const prefix = line.slice(0, phoneMatch.index);
                  return (
                    <p key={lIdx}>
                      {prefix}
                      <a
                        href={`tel:+${digits}`}
                        className="qc-numeric text-white underline underline-offset-2 transition-colors hover:text-[#FF8B57]"
                      >
                        {phoneDisplay}
                      </a>
                    </p>
                  );
                }
                return <p key={lIdx}>{line}</p>;
              })}
            </div>
          </div>
        );
      }

      return (
        <div
          key={idx}
          className="flex flex-col gap-[6px] rounded-[16px] border border-[#FED7AA] bg-[#FFF7F2] px-[20px] py-[18px]"
        >
          <p className="text-[13px] leading-[18px] font-extrabold text-[#D43B00]">
            {block.title}
          </p>
          <div className="flex flex-col gap-1 text-[14px] leading-[22px] font-medium text-[#1F2937]">
            {block.lines.map((line, lIdx) => (
              <p key={lIdx}>{renderInlineText(line)}</p>
            ))}
          </div>
        </div>
      );
  }
}

export interface LegalDocumentLayoutProps {
  doc: ParsedLegalDocument;
  eyebrow?: string;
}

/**
 * Shared Resources Legal Document Template (Figma 738:1872 — AML & KYC Policy Master)
 * - Natural vertical scroll (`mode="flow"`) with persistent Light Liquid Glass Navbar
 * - Centered header + Effective/Updated dates + 5-tab Resources switcher pills
 * - 2-column reading layout: Sticky left Table of Contents (live scroll-spy + FINTRAC MSB card)
 *   paired with clean full-length legal copy, hairline tables, check lists, and callout boxes
 */
export function LegalDocumentLayout({
  doc,
  eyebrow,
}: LegalDocumentLayoutProps) {
  const { locale, t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const [activeId, setActiveId] = useState<string>(doc.sections[0]?.id ?? "");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const translatedDocTitleKey = RESOURCE_TAB_KEY_BY_SLUG[doc.slug];
  const displayTitle =
    locale === "en" || !translatedDocTitleKey
      ? doc.title
      : t(translatedDocTitleKey);
  const displayEyebrow = eyebrow ?? t("resources.eyebrow");

  // Live scroll-spy highlighting the currently visible legal section in the sticky left TOC
  useEffect(() => {
    const headings = doc.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (headings.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-115px 0px -70% 0px",
        threshold: 0,
      },
    );

    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [doc.sections]);

  const handleJumpToSection = (id: string) => {
    playTap();
    setActiveId(id);
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  const activeSectionTitle =
    doc.sections.find((s) => s.id === activeId)?.tocLabel ??
    doc.sections[0]?.tocLabel ??
    "On this page";

  return (
    <ChapterSection
      id={`legal-${doc.slug}`}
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
              {displayEyebrow}
            </p>

            <h1 className="max-w-[820px] text-[36px] leading-[1.08] font-extrabold tracking-[-1.4px] text-[#0E1016] sm:text-[48px] lg:text-[58px] lg:leading-[62px] lg:tracking-[-2px]">
              {displayTitle}
            </h1>

            {(doc.effectiveDate || doc.lastUpdated) && (
              <p className="text-[14px] leading-[20px] font-medium text-[#6B7280]">
                {doc.effectiveDate && (
                  <span>
                    {t("resources.effectiveDate")} {doc.effectiveDate}
                  </span>
                )}
                {doc.effectiveDate && doc.lastUpdated && (
                  <span> &nbsp;·&nbsp; </span>
                )}
                {doc.lastUpdated && (
                  <span>
                    {t("resources.lastUpdated")} {doc.lastUpdated}
                  </span>
                )}
              </p>
            )}

            {/* 5-Tab Resources Switcher Pills (Figma 738:1906) */}
            <nav
              aria-label="Legal and compliance resources"
              className="flex flex-wrap items-center justify-center gap-[8px] pt-[12px] sm:gap-[10px] lg:pt-[14px]"
            >
              {RESOURCE_TABS.map((tab) => {
                const isCurrent = tab.slug === doc.slug;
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

          {/* Header Divider (Figma 738:1917) */}
          <div className="h-px w-full bg-[#EAECEF]" />

          {/* ===============================================================
              2-COLUMN LEGAL READING LAYOUT (Figma 738:1918 · 1160px inner rail)
              =============================================================== */}
          <div className="mx-auto mt-[36px] grid max-w-[1160px] grid-cols-1 items-start gap-[36px] lg:mt-[56px] lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-[64px]">
            {/* Mobile / Tablet Collapsible TOC Drawer */}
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
                    {activeSectionTitle}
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
                  className="mt-2 flex max-h-[320px] flex-col gap-[4px] overflow-y-auto rounded-[16px] border border-[#EAECEF] bg-white p-[12px]"
                >
                  {doc.sections.map((section) => {
                    const isActive = activeId === section.id;
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => handleJumpToSection(section.id)}
                        className={cn(
                          "cursor-pointer rounded-[10px] px-[12px] py-[8px] text-left text-[13px] leading-[19px] transition-colors",
                          isActive
                            ? "bg-[#FFF7F2] font-bold text-[#D43B00]"
                            : "font-medium text-[#525866] hover:bg-[#F7F8FA] hover:text-[#0E1016]",
                        )}
                      >
                        {section.tocLabel}
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Desktop Left Sticky Table of Contents + FINTRAC Card (Figma 738:1919) */}
            <aside className="hidden lg:sticky lg:top-[116px] lg:flex lg:max-h-[calc(100svh-140px)] lg:flex-col lg:gap-[20px] lg:overflow-y-auto lg:pr-1 qc-no-scrollbar">
              <p className="text-[11px] leading-[15px] font-bold tracking-[1.54px] text-[#6B7280] uppercase">
                {t("resources.onThisPage")}
              </p>

              <nav
                aria-label="Table of contents"
                className="flex flex-col gap-[10px]"
              >
                {doc.sections.map((section) => {
                  const isActive = activeId === section.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => handleJumpToSection(section.id)}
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
                      <span className="line-clamp-2">{section.tocLabel}</span>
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

            {/* Right · Document Body (Figma 738:1975 · 826px measure) */}
            <article className="flex max-w-[826px] flex-col gap-[40px]">
              {locale !== "en" && (
                <div className="rounded-[14px] border border-[#EAECEF] bg-[#F7F8FA] px-[18px] py-[12px] text-[13px] leading-[20px] font-medium text-[#525866]">
                  {t("resources.officialEnglishNotice")}
                </div>
              )}
              {doc.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-[120px] flex flex-col gap-[14px]"
                >
                  <h2 className="text-[21px] leading-[28px] font-extrabold tracking-[-0.36px] text-[#0E1016] sm:text-[24px] sm:leading-[30px]">
                    {section.title}
                  </h2>

                  {section.blocks.map((block, bIdx) =>
                    renderBlock(block, bIdx),
                  )}
                </section>
              ))}
            </article>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
