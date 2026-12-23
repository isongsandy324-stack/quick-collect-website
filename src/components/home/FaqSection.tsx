"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

type FaqCategory = "all" | "transfers" | "accounts" | "rewards-security";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "all">;
  featured?: boolean;
  question: string;
  answer: string;
}

/**
 * Homepage Section 8 & Shared Product Closing — Interactive FAQs Accordion (Obsidian Stage · Figma 457:1028)
 * - 24 verified Quick Collect FAQs (8 Transfers · 8 Accounts · 8 Rewards & Security)
 * - Sliding `layoutId` topic filter tabs (All, Transfers, Accounts, Rewards & Security)
 * - Dynamically syncs Referral Program figures & local funding rails to the active navbar Country
 */
export function FaqSection() {
  const { region, t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeTab, setActiveTab] = useState<FaqCategory>("all");
  const [showAllOnDefault, setShowAllOnDefault] = useState(false);
  const [openId, setOpenId] = useState<string | null>("faq-01");

  const faqTabs = useMemo<Array<{ id: FaqCategory; label: string }>>(
    () => [
      { id: "all", label: t("home.faq.tabAll") },
      { id: "transfers", label: t("home.faq.tabTransfers") },
      { id: "accounts", label: t("home.faq.tabAccounts") },
      { id: "rewards-security", label: t("home.faq.tabRewardsSecurity") },
    ],
    [t],
  );

  const faqs = useMemo<FaqItem[]>(
    () => [
      {
        id: "faq-01",
        category: "transfers",
        featured: true,
        question: t("home.faq.q1"),
        answer: t("home.faq.a1"),
      },
      {
        id: "faq-02",
        category: "accounts",
        featured: true,
        question: t("home.faq.q2"),
        answer: t("home.faq.a2"),
      },
      {
        id: "faq-03",
        category: "transfers",
        featured: true,
        question: t("home.faq.q3"),
        answer: t("home.faq.a3"),
      },
      {
        id: "faq-04",
        category: "rewards-security",
        featured: true,
        question: t("home.faq.q4"),
        answer: t("home.faq.a4"),
      },
      {
        id: "faq-05",
        category: "rewards-security",
        featured: true,
        question: t("home.faq.q5", { bonus: region.referral.bonusFormatted }),
        answer: t("home.faq.a5", {
          country: region.name,
          threshold: region.referral.thresholdFormatted,
          days: region.referral.windowDays,
          bonus: region.referral.bonusFormatted,
        }),
      },
      {
        id: "faq-06",
        category: "accounts",
        featured: true,
        question: t("home.faq.q6"),
        answer: t("home.faq.a6"),
      },
      {
        id: "faq-07",
        category: "transfers",
        question: t("home.faq.q7", { country: region.name }),
        answer: t("home.faq.a7", {
          country: region.name,
          rail: region.fundingRail,
        }),
      },
      {
        id: "faq-08",
        category: "transfers",
        question: t("home.faq.q8"),
        answer: t("home.faq.a8"),
      },
      {
        id: "faq-09",
        category: "accounts",
        question: t("home.faq.q9"),
        answer: t("home.faq.a9"),
      },
      {
        id: "faq-10",
        category: "accounts",
        question: t("home.faq.q10"),
        answer: t("home.faq.a10"),
      },
      {
        id: "faq-11",
        category: "rewards-security",
        question: t("home.faq.q11"),
        answer: t("home.faq.a11"),
      },
      {
        id: "faq-12",
        category: "rewards-security",
        question: t("home.faq.q12"),
        answer: t("home.faq.a12"),
      },
      {
        id: "faq-13",
        category: "transfers",
        question: t("home.faq.q13"),
        answer: t("home.faq.a13"),
      },
      {
        id: "faq-14",
        category: "transfers",
        question: t("home.faq.q14"),
        answer: t("home.faq.a14"),
      },
      {
        id: "faq-15",
        category: "transfers",
        question: t("home.faq.q15"),
        answer: t("home.faq.a15"),
      },
      {
        id: "faq-16",
        category: "transfers",
        question: t("home.faq.q16"),
        answer: t("home.faq.a16"),
      },
      {
        id: "faq-17",
        category: "accounts",
        question: t("home.faq.q17"),
        answer: t("home.faq.a17"),
      },
      {
        id: "faq-18",
        category: "accounts",
        question: t("home.faq.q18"),
        answer: t("home.faq.a18"),
      },
      {
        id: "faq-19",
        category: "accounts",
        question: t("home.faq.q19"),
        answer: t("home.faq.a19"),
      },
      {
        id: "faq-20",
        category: "accounts",
        question: t("home.faq.q20"),
        answer: t("home.faq.a20"),
      },
      {
        id: "faq-21",
        category: "rewards-security",
        question: t("home.faq.q21"),
        answer: t("home.faq.a21", {
          country: region.name,
          threshold: region.referral.thresholdFormatted,
          days: region.referral.windowDays,
          bonus: region.referral.bonusFormatted,
        }),
      },
      {
        id: "faq-22",
        category: "rewards-security",
        question: t("home.faq.q22"),
        answer: t("home.faq.a22", {
          country: region.name,
        }),
      },
      {
        id: "faq-23",
        category: "rewards-security",
        question: t("home.faq.q23"),
        answer: t("home.faq.a23"),
      },
      {
        id: "faq-24",
        category: "rewards-security",
        question: t("home.faq.q24"),
        answer: t("home.faq.a24"),
      },
    ],
    [region, t],
  );

  const visibleFaqs = useMemo(() => {
    if (activeTab === "all") {
      return showAllOnDefault ? faqs : faqs.filter((item) => item.featured);
    }
    return faqs.filter((item) => item.category === activeTab);
  }, [activeTab, faqs, showAllOnDefault]);

  const handleTabChange = (nextTab: FaqCategory) => {
    if (nextTab === activeTab) return;
    playTap();
    setActiveTab(nextTab);
    const nextList =
      nextTab === "all"
        ? showAllOnDefault
          ? faqs
          : faqs.filter((item) => item.featured)
        : faqs.filter((item) => item.category === nextTab);
    setOpenId(nextList[0]?.id ?? null);
  };

  const handleToggleItem = (id: string) => {
    playTap();
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <ChapterSection
      id="faqs"
      theme="dark"
      mode="curtain"
      zIndex={70}
      className="flex min-h-[100svh] flex-col border-t border-black/6 bg-[#FAFAFA] pt-[112px] pb-12 lg:pt-[128px] lg:pb-[48px]"
    >
      <div className="qc-container my-auto">
      <div
        style={{
          backgroundImage:
            "radial-gradient(ellipse 62% 38% at 50% 4%, rgba(252, 78, 4, 0.16) 0%, rgba(252, 78, 4, 0.05) 48%, rgba(17, 19, 25, 0) 100%), linear-gradient(90deg, rgb(17, 19, 25) 0%, rgb(17, 19, 25) 100%)",
        }}
        className="flex w-full flex-col items-center gap-8 overflow-hidden rounded-[28px] border border-white/8 px-5 py-12 text-white sm:px-10 lg:gap-[34px] lg:rounded-[36px] lg:px-[72px] lg:py-[56px]"
      >
        {/* Centered Header (Figma 457:1030) */}
        <div className="flex max-w-[720px] flex-col items-center gap-[14px] text-center">
          <div className="inline-flex items-center gap-[8px] rounded-full border border-white/10 bg-white/5 px-[14px] py-[6px]">
            <span className="size-[6px] rounded-full bg-[#FC4E04]" />
            <span className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/78 uppercase">
              {t("home.faq.eyebrow")}
            </span>
          </div>

          <h2 className="text-[36px] leading-[40px] font-extrabold tracking-[-1.1px] text-white sm:text-[46px] sm:leading-[50px] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.68px]">
            <span className="block">{t("home.faq.titleLine1")}</span>
            <span className="block">{t("home.faq.titleLine2")}</span>
          </h2>

          <p className="max-w-[620px] text-[15px] leading-[23px] text-white/66 sm:text-[16px] sm:leading-[24px]">
            {t("home.faq.subtitle")}
          </p>
        </div>

        {/* Topic Filter Pills + Accordion Stack (max-w 860px) */}
        <div className="flex w-full max-w-[860px] flex-col items-center gap-[24px]">
          {/* Animated Sliding Pill Topic Filters */}
          <div
            role="tablist"
            aria-label="Filter FAQ topics"
            className="flex flex-wrap items-center justify-center gap-[10px]"
          >
            {faqTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "relative inline-flex h-[38px] cursor-pointer items-center justify-center rounded-full px-[20px] text-[14px] leading-[18px] outline-none transition-colors",
                    isSelected
                      ? "font-bold text-[#111319]"
                      : "border border-white/10 bg-white/4 text-white/72 hover:border-white/22 hover:text-white",
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="qc-faq-active-tab"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : qcSpring.snappy
                      }
                      className="absolute inset-0 rounded-full bg-white"
                    />
                  )}
                  <span className="relative z-10 whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Accordion Cards */}
          <div className="flex w-full flex-col gap-[12px]">
            {visibleFaqs.map((item, idx) => {
              const isExpanded = openId === item.id;
              const displayNumber = String(idx + 1).padStart(2, "0");
              return (
                <motion.div
                  key={item.id}
                  layout={!prefersReducedMotion}
                  transition={qcSpring.smooth}
                  className={cn(
                    "overflow-hidden rounded-[20px] border transition-colors duration-200",
                    isExpanded
                      ? "border-[#D4D4D4] bg-[#181B24]"
                      : "border-white/8 bg-[#15171F] hover:border-white/20",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => handleToggleItem(item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left outline-none sm:px-[28px] sm:py-[22px]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-[18px]">
                      <span
                        className={cn(
                          "qc-numeric w-[24px] shrink-0 text-[14px] leading-[20px] font-bold transition-colors",
                          isExpanded ? "text-[#FC4E04]" : "text-white/35",
                        )}
                      >
                        {displayNumber}
                      </span>
                      <span className="text-[16px] leading-[22px] font-bold tracking-[-0.09px] text-white sm:text-[18px] sm:leading-[24px]">
                        {item.question}
                      </span>
                    </div>

                    <motion.span
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { rotate: isExpanded ? 180 : 0 }
                      }
                      transition={qcSpring.snappy}
                      className={cn(
                        "inline-flex size-[36px] shrink-0 items-center justify-center rounded-full transition-colors",
                        isExpanded
                          ? "bg-white text-[#111319]"
                          : "border border-white/10 bg-white/6 text-white",
                      )}
                    >
                      {isExpanded ? (
                        <Minus className="size-[18px]" strokeWidth={2} />
                      ) : (
                        <Plus className="size-[18px]" strokeWidth={2} />
                      )}
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`${item.id}-panel`}
                        role="region"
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
                        <div className="px-5 pt-0 pb-6 pl-[54px] sm:pr-[64px] sm:pb-[26px] sm:pl-[70px]">
                          <p className="max-w-[700px] text-[14.5px] leading-[23px] text-white/72 sm:text-[15px] sm:leading-[24px]">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {activeTab === "all" && (
            <button
              type="button"
              onClick={() => {
                playTap();
                setShowAllOnDefault((prev) => !prev);
              }}
              className="mt-1 inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/6 px-6 text-[13.5px] leading-[18px] font-bold text-white/86 transition-colors hover:border-white/28 hover:bg-white/12 hover:text-white"
            >
              {showAllOnDefault
                ? t("home.faq.showLess")
                : t("home.faq.showAll", { count: faqs.length })}
            </button>
          )}
        </div>
      </div>
      </div>
    </ChapterSection>
  );
}
