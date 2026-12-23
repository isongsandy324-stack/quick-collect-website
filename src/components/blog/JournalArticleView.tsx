"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Clock, Link2 } from "lucide-react";
import { JournalCard } from "@/components/blog/JournalCard";
import { JournalPortableText } from "@/components/blog/JournalPortableText";
import { useNavbarTheme } from "@/context/NavbarThemeContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { formatJournalDate } from "@/lib/blog-format";
import type { JournalPost } from "@/lib/blog-types";
import { cn } from "@/lib/utils";

interface JournalArticleViewProps {
  post: JournalPost;
  related: JournalPost[];
  toc: Array<{ id: string; text: string }>;
}

export function JournalArticleView({
  post,
  related,
  toc,
}: JournalArticleViewProps) {
  const { registerChapter, unregisterChapter } = useNavbarTheme();
  const { t } = useRegionI18n();
  const { openRateModal } = useModals();
  const { playTap } = useTactileSound();

  const [copied, setCopied] = useState(false);
  const [activeHeading, setActiveHeading] = useState<string>(toc[0]?.id ?? "");

  // Map PortableText h2 block _key → TOC id for smooth anchor links
  const headingIds = useMemo(() => {
    const map = new Map<string, string>();
    let idx = 0;
    for (const block of post.body ?? []) {
      if (block._type === "block" && block.style === "h2" && block.children) {
        const text = block.children
          .map((c) => c.text)
          .join("")
          .trim();
        if (text && toc[idx]) {
          map.set(block._key, toc[idx].id);
          idx += 1;
        }
      }
    }
    return map;
  }, [post.body, toc]);

  // Keep Liquid Glass Navbar in light mode across the white article canvas (footer overrides at zIndex 20)
  useEffect(() => {
    registerChapter("journal-article-base", "light", true, 10);

    const handleScroll = () => {
      if (toc.length > 0) {
        let current = toc[0].id;
        for (const item of toc) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 160) {
            current = item.id;
          }
        }
        setActiveHeading(current);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      unregisterChapter("journal-article-base");
    };
  }, [registerChapter, unregisterChapter, toc]);

  const handleCopyLink = async () => {
    playTap();
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <article className="min-h-screen bg-white text-[#111319]">
      {/* ============================================================
          LIGHT EDITORIAL ARTICLE HEADER
         ============================================================ */}
      <header
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 42% at 50% 0%, rgba(252, 78, 4, 0.08) 0%, rgba(255, 255, 255, 0) 100%)",
        }}
        className="pt-[124px] pb-12 lg:pt-[148px] lg:pb-16"
      >
        <div className="qc-container flex max-w-[1040px] flex-col gap-7">
          {/* Back Breadcrumb + Category */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/blog"
              onClick={() => playTap()}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-1.5 text-[13px] font-bold text-[#111319] transition-colors hover:border-black/24 hover:bg-white"
            >
              <ArrowLeft className="size-3.5" />
              <span>{t("blog.backToJournal")}</span>
            </Link>

            <div className="flex items-center gap-2.5 text-[12.5px]">
              <span className="inline-flex items-center rounded-full border border-[#FC4E04]/25 bg-[#FFF4ED] px-3 py-1 font-bold text-[#D43B00]">
                {post.category.title}
              </span>
              <span className="qc-numeric inline-flex items-center gap-1.5 text-[#5C606B]">
                <Clock className="size-3.5" />
                {post.readTimeMinutes} min read
              </span>
            </div>
          </div>

          {/* Headline & Summary */}
          <div className="flex flex-col gap-4">
            <h1 className="text-[36px] leading-[41px] font-extrabold tracking-[-0.03em] text-[#111319] sm:text-[46px] sm:leading-[52px] lg:text-[54px] lg:leading-[60px]">
              {post.title}
            </h1>
            <p className="max-w-[780px] text-[17px] leading-[27px] text-[#4A4E59] sm:text-[19px] sm:leading-[29px]">
              {post.excerpt}
            </p>
          </div>

          {/* Author & Share Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-5">
            <div className="flex items-center gap-3.5">
              <div className="flex size-10 items-center justify-center rounded-full border border-black/10 bg-[#111319] text-[13px] font-extrabold text-[#FC4E04]">
                QC
              </div>
              <div className="flex flex-col">
                <span className="text-[14.5px] font-bold text-[#111319]">
                  {post.author.name}
                </span>
                <span className="qc-numeric text-[12.5px] text-[#5C606B]">
                  {post.author.location || "Toronto & London"} ·{" "}
                  {formatJournalDate(post.publishedAt)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-[13px] font-bold text-[#111319] transition-colors hover:border-black/24 hover:bg-white"
            >
              {copied ? (
                <>
                  <Check className="size-3.5 text-[#059669]" />
                  <span>{t("blog.linkCopied")}</span>
                </>
              ) : (
                <>
                  <Link2 className="size-3.5" />
                  <span>{t("blog.shareLink")}</span>
                </>
              )}
            </button>
          </div>

          {/* Moody 16:10 Editorial Cover */}
          <div className="relative mt-2 aspect-[16/10] w-full overflow-hidden rounded-[26px] border border-black/10 bg-[#111319] lg:rounded-[32px]">
            <Image
              src={post.coverImage}
              alt={post.coverAlt}
              fill
              priority
              sizes="(max-width: 1040px) 100vw, 1040px"
              className="object-cover"
            />
          </div>
        </div>
      </header>

      {/* ============================================================
          LIGHT HIGH-READABILITY EDITORIAL BODY (#FFFFFF)
         ============================================================ */}
      <section className="bg-white pt-4 pb-16 text-[#111319] lg:pt-6 lg:pb-24">
        <div className="qc-container grid grid-cols-1 gap-12 lg:grid-cols-[260px_minmax(0,740px)] lg:justify-center lg:gap-16">
          {/* Sticky Desktop Table of Contents */}
          <aside className="hidden lg:block">
            <div className="sticky top-[118px] flex flex-col gap-6">
              {toc.length > 0 && (
                <div className="flex flex-col gap-3 border-l border-[#E5E5E5] pl-4">
                  <p className="text-[11.5px] font-bold tracking-[0.09em] text-[#5C606B] uppercase">
                    {t("blog.onThisPage")}
                  </p>
                  <nav aria-label="Article table of contents" className="flex flex-col gap-2.5">
                    {toc.map((item) => {
                      const isActive = activeHeading === item.id;
                      return (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          onClick={() => playTap()}
                          className={cn(
                            "text-[13.5px] leading-[19px] transition-colors",
                            isActive
                              ? "font-bold text-[#D43B00]"
                              : "text-[#5C606B] hover:text-[#111319]",
                          )}
                        >
                          {item.text}
                        </a>
                      );
                    })}
                  </nav>
                </div>
              )}

              {/* Compact Rate Calculator Sidebar Card */}
              <div className="rounded-[20px] border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                <p className="text-[11.5px] font-bold tracking-[0.08em] text-[#D43B00] uppercase">
                  Quick Collect FX
                </p>
                <p className="mt-2 text-[15px] leading-[21px] font-bold text-[#111319]">
                  {t("blog.sidebarCalcTitle")}
                </p>
                <p className="mt-1.5 text-[13px] leading-[19px] text-[#5C606B]">
                  {t("blog.sidebarCalcBody")}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    openRateModal();
                  }}
                  className="mt-4 inline-flex h-[40px] w-full cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#E04300]"
                >
                  {t("calc.seeLiveRates")}
                </button>
              </div>
            </div>
          </aside>

          {/* Main Long-Form Editorial Column */}
          <div className="min-w-0">
            <JournalPortableText
              value={post.body ?? []}
              headingIds={headingIds}
            />
          </div>
        </div>
      </section>

      {/* ============================================================
          RELATED STORIES STRIP (#FAFAFA WITH OBSIDIAN CARDS)
         ============================================================ */}
      {related.length > 0 && (
        <section className="border-t border-[#E5E5E5] bg-[#FAFAFA] py-16 text-[#111319] lg:py-24">
          <div className="qc-container flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[12px] font-bold tracking-[0.09em] text-[#D43B00] uppercase">
                  {t("blog.keepReading")}
                </p>
                <h2 className="mt-2 text-[30px] leading-[36px] font-extrabold tracking-[-0.025em] text-[#111319] sm:text-[36px] sm:leading-[42px]">
                  {t("blog.relatedArticles")}
                </h2>
              </div>

              <Link
                href="/blog"
                onClick={() => playTap()}
                className="inline-flex h-[40px] items-center rounded-full border border-[#E5E5E5] bg-white px-5 text-[13.5px] font-bold text-[#111319] transition-colors hover:border-black/24"
              >
                {t("blog.allArticles")} →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <JournalCard key={item.id} post={item} variant="grid" />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
