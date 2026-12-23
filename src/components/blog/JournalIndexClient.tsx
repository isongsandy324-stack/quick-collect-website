"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { JournalCard } from "@/components/blog/JournalCard";
import { useNavbarTheme } from "@/context/NavbarThemeContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { formatJournalDate } from "@/lib/blog-format";
import type { JournalCategory, JournalPost } from "@/lib/blog-types";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

interface JournalIndexClientProps {
  posts: JournalPost[];
  categories: JournalCategory[];
}

export function JournalIndexClient({
  posts,
  categories,
}: JournalIndexClientProps) {
  const { registerChapter, unregisterChapter } = useNavbarTheme();
  const { t } = useRegionI18n();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const spotlightRef = useRef<HTMLElement | null>(null);

  // Auto-adapt floating Liquid Glass Navbar between light canvas & dark spotlight band
  useEffect(() => {
    registerChapter("journal-base", "light", true, 10);
    const spotlightEl = spotlightRef.current;

    const handleScroll = () => {
      if (!spotlightEl) {
        registerChapter("journal-spotlight", "dark", false, 15);
        return;
      }
      const rect = spotlightEl.getBoundingClientRect();
      const overlapsDark = rect.top <= 96 && rect.bottom >= 40;
      registerChapter("journal-spotlight", "dark", overlapsDark, 15);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      unregisterChapter("journal-spotlight");
      unregisterChapter("journal-base");
    };
  }, [registerChapter, unregisterChapter, activeCategory, searchQuery]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered = activeCategory !== "all" || normalizedQuery.length > 0;

  const featuredPost = useMemo(
    () => posts.find((p) => p.featured) ?? posts[0] ?? null,
    [posts],
  );

  const editorsPick = useMemo(
    () =>
      posts.find((p) => p.editorsPick && p.slug !== featuredPost?.slug) ??
      posts.find((p) => p.slug !== featuredPost?.slug) ??
      null,
    [posts, featuredPost],
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCat =
        activeCategory === "all" || post.category.slug === activeCategory;
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      const hay =
        `${post.title} ${post.excerpt} ${post.category.title}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [posts, activeCategory, normalizedQuery]);

  // Group posts by category for the editorial chapter cadence on "All"
  // Exclude the top Featured Dispatch & Editor's Pick from duplicating in overview chapters,
  // and keep higher-volume corridors leading Chapter 01 ahead of niche routes.
  const chapters = useMemo(() => {
    const deprioritizedLeads = new Set(["send-money-to-zambia-from-canada"]);
    return categories
      .map((category) => {
        const items = posts
          .filter(
            (p) =>
              p.category.slug === category.slug &&
              p.slug !== featuredPost?.slug &&
              p.slug !== editorsPick?.slug,
          )
          .sort((a, b) => {
            const aDep = deprioritizedLeads.has(a.slug) ? 1 : 0;
            const bDep = deprioritizedLeads.has(b.slug) ? 1 : 0;
            return aDep - bDep;
          });
        return { category, items };
      })
      .filter((ch) => ch.items.length > 0);
  }, [categories, posts, featuredPost, editorsPick]);

  const firstChapters = chapters.slice(0, 1);
  const remainingChapters = chapters.slice(1);

  const handleSelectCategory = (slug: string) => {
    playTap();
    setActiveCategory(slug);
    if (typeof window !== "undefined" && window.scrollY > 420) {
      document
        .getElementById("journal-controls")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111319]">
      {/* ============================================================
          SECTION 1 · LIGHT EDITORIAL MASTHEAD + FEATURED DISPATCH
         ============================================================ */}
      <section
        style={{
          backgroundImage:
            "radial-gradient(ellipse 68% 42% at 50% 0%, rgba(252, 78, 4, 0.08) 0%, rgba(252, 78, 4, 0.02) 48%, rgba(255, 255, 255, 0) 100%)",
        }}
        className="relative overflow-hidden pt-[124px] pb-16 lg:pt-[152px] lg:pb-24"
      >
        <div className="qc-container flex flex-col gap-12 lg:gap-16">
          {/* Asymmetric Masthead Row */}
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#FAFAFA] px-3.5 py-1.5">
                <span className="size-1.5 rounded-full bg-[#FC4E04]" />
                <span className="text-[12px] leading-[16px] font-bold tracking-[0.09em] text-[#111319]/75 uppercase">
                  {t("blog.eyebrow")}
                </span>
              </div>

              <h1 className="text-[44px] leading-[46px] font-extrabold tracking-[-0.035em] text-[#111319] sm:text-[56px] sm:leading-[58px] lg:text-[68px] lg:leading-[70px]">
                {t("blog.title")}
              </h1>

              <p className="max-w-[540px] text-[16px] leading-[25px] text-[#4A4E59] sm:text-[17px] sm:leading-[26px]">
                {t("blog.subtitle")}
              </p>
            </div>

            {/* Clean Editorial Search Input */}
            <div className="flex flex-col items-stretch gap-3 lg:col-span-5 lg:items-end">
              <div className="relative w-full max-w-[440px]">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#6B707C]"
                />
                <input
                  id="journal-search"
                  name="q"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("blog.searchPlaceholder")}
                  aria-label={t("blog.searchPlaceholder")}
                  className="h-[48px] w-full rounded-full border border-[#E5E5E5] bg-[#FAFAFA] pr-11 pl-11 text-[14.5px] text-[#111319] placeholder:text-[#7A7F8B] outline-none transition-colors focus:border-[#FC4E04] focus:bg-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      playTap();
                      setSearchQuery("");
                    }}
                    className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/6 text-[#4A4E59] transition-colors hover:bg-black/12 hover:text-[#111319]"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <p className="qc-numeric text-[12.5px] text-[#5C606B]">
                {posts.length} {t("blog.articlesCount")} · {categories.length}{" "}
                {t("blog.topicsCount")}
              </p>
            </div>
          </div>

          {/* Sticky-Feel Category Filter Bar */}
          <div
            id="journal-controls"
            className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E5E5E5] py-4"
          >
            <div
              role="tablist"
              aria-label="Filter journal categories"
              className="flex flex-wrap items-center gap-2"
            >
              {[
                { slug: "all", title: t("blog.tabAll") },
                ...categories.map((c) => ({ slug: c.slug, title: c.title })),
              ].map((tab) => {
                const isSelected = activeCategory === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(tab.slug)}
                    className={cn(
                      "relative inline-flex h-[38px] cursor-pointer items-center justify-center rounded-full px-4.5 text-[13.5px] leading-[18px] outline-none transition-colors",
                      isSelected
                        ? "font-bold text-white"
                        : "border border-[#E5E5E5] bg-[#FAFAFA] text-[#4A4E59] hover:border-black/24 hover:bg-white hover:text-[#111319]",
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="qc-journal-active-tab"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : qcSpring.snappy
                        }
                        className="absolute inset-0 rounded-full bg-[#111319]"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">
                      {tab.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Masthead Story (only on unfiltered default view) */}
          {!isFiltered && featuredPost && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.09em] text-[#D43B00] uppercase">
                <span className="size-1.5 rounded-full bg-[#FC4E04]" />
                <span>{t("blog.featuredLabel")}</span>
              </div>
              <JournalCard post={featuredPost} variant="lead" priority />
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          FILTERED / SEARCH RESULTS VIEW
         ============================================================ */}
      <AnimatePresence mode="wait">
        {isFiltered ? (
          <motion.section
            key={`filtered-${activeCategory}-${normalizedQuery}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="pb-24"
          >
            <div className="qc-container flex flex-col gap-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-[28px] leading-[34px] font-extrabold tracking-[-0.025em] text-[#111319] sm:text-[34px] sm:leading-[40px]">
                    {activeCategory === "all"
                      ? t("blog.searchResults")
                      : categories.find((c) => c.slug === activeCategory)
                          ?.title}
                  </h2>
                  {activeCategory !== "all" && (
                    <p className="mt-2 max-w-[600px] text-[15px] leading-[23px] text-[#4A4E59]">
                      {
                        categories.find((c) => c.slug === activeCategory)
                          ?.description
                      }
                    </p>
                  )}
                </div>

                <span className="qc-numeric text-[13px] font-bold text-[#5C606B]">
                  {filteredPosts.length}{" "}
                  {filteredPosts.length === 1 ? "article" : "articles"}
                </span>
              </div>

              {filteredPosts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredPosts.map((post) => (
                    <JournalCard key={post.id} post={post} variant="grid" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 rounded-[26px] border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-16 text-center">
                  <p className="text-[20px] font-bold text-[#111319]">
                    {t("blog.noResultsTitle")}
                  </p>
                  <p className="max-w-[420px] text-[14.5px] leading-[22px] text-[#4A4E59]">
                    {t("blog.noResultsBody")}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      setSearchQuery("");
                      setActiveCategory("all");
                    }}
                    className="mt-2 inline-flex h-[44px] cursor-pointer items-center rounded-full bg-[#FC4E04] px-6 text-[14px] font-bold text-white transition-colors hover:bg-[#E04300]"
                  >
                    {t("blog.resetFilters")}
                  </button>
                </div>
              )}
            </div>
          </motion.section>
        ) : (
          <motion.div
            key="editorial-all"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* ============================================================
                CHAPTER 1 · TRANSFERS & FX (Lead + 3-Col Strip)
               ============================================================ */}
            {firstChapters.map(({ category, items }) => {
              const [lead, ...rest] = items;
              return (
                <section
                  key={category.slug}
                  className="border-t border-[#E5E5E5] bg-white py-16 lg:py-24"
                >
                  <div className="qc-container flex flex-col gap-10">
                    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                      <div className="flex flex-col gap-2">
                        <span className="qc-numeric text-[12px] font-bold tracking-[0.1em] text-[#D43B00] uppercase">
                          01 · {category.title}
                        </span>
                        <h2 className="text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-[#111319] sm:text-[40px] sm:leading-[44px]">
                          {category.title}
                        </h2>
                        <p className="max-w-[540px] text-[15px] leading-[23px] text-[#4A4E59]">
                          {category.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCategory(category.slug)}
                        className="inline-flex h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-4.5 text-[13.5px] font-bold text-[#111319] transition-colors hover:border-black/24 hover:bg-white"
                      >
                        <span>{t("blog.viewAll")}</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>

                    {lead && <JournalCard post={lead} variant="lead" />}

                    {rest.length > 0 && (
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {rest.slice(0, 3).map((post) => (
                          <JournalCard key={post.id} post={post} variant="grid" />
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}

            {/* ============================================================
                HIGH-CONTRAST OBSIDIAN EDITORIAL SPOTLIGHT BAND (#0E1016)
                (Magazine Rhythm Break — Unmistakably Quick Collect)
               ============================================================ */}
            {editorsPick && (
              <section
                ref={spotlightRef}
                style={{
                  backgroundImage:
                    "radial-gradient(ellipse 62% 55% at 85% 50%, rgba(252, 78, 4, 0.14) 0%, rgba(14, 16, 22, 0) 70%)",
                }}
                className="border-y border-white/10 bg-[#0E1016] py-20 text-white lg:py-28"
              >
                <div className="qc-container grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                  <div className="flex flex-col items-start gap-5 lg:col-span-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3.5 py-1.5">
                      <span className="size-1.5 rounded-full bg-[#FC4E04]" />
                      <span className="text-[12px] font-bold tracking-[0.09em] text-white/80 uppercase">
                        {t("blog.editorsPick")} · {editorsPick.category.title}
                      </span>
                    </div>

                    <blockquote className="text-[30px] leading-[36px] font-extrabold tracking-[-0.03em] text-white sm:text-[38px] sm:leading-[44px]">
                      “{editorsPick.pullQuote || editorsPick.title}”
                    </blockquote>

                    <p className="max-w-[520px] text-[15.5px] leading-[25px] text-white/68">
                      {editorsPick.excerpt}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <Link
                        href={`/blog/${editorsPick.slug}`}
                        onClick={() => playTap()}
                        className="inline-flex h-[48px] items-center gap-2 rounded-full bg-[#FC4E04] px-6 text-[14.5px] font-bold text-white transition-colors hover:bg-[#E04300]"
                      >
                        <span>{t("blog.readFullGuide")}</span>
                        <ArrowUpRight className="size-4" />
                      </Link>
                      <span className="qc-numeric text-[13px] font-medium text-white/54">
                        {formatJournalDate(editorsPick.publishedAt)} ·{" "}
                        {editorsPick.readTimeMinutes} min read
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${editorsPick.slug}`}
                    onClick={() => playTap()}
                    className="group relative aspect-[16/10] w-full overflow-hidden rounded-[28px] border border-white/12 bg-[#111319] lg:col-span-6"
                  >
                    <Image
                      src={editorsPick.coverImage}
                      alt={editorsPick.coverAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 620px"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </section>
            )}

            {/* ============================================================
                REMAINING EDITORIAL CHAPTERS (Alternating Magazine Cadence)
               ============================================================ */}
            {remainingChapters.map(({ category, items }, index) => {
              const chapterNum = String(index + 2).padStart(2, "0");
              const [lead, ...rest] = items;
              const reverseLead = index % 2 === 0;

              return (
                <section
                  key={category.slug}
                  className={cn(
                    "border-t border-[#E5E5E5] py-16 lg:py-24",
                    index % 2 === 1 ? "bg-[#FAFAFA]" : "bg-white",
                  )}
                >
                  <div className="qc-container flex flex-col gap-10">
                    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                      <div className="flex flex-col gap-2">
                        <span className="qc-numeric text-[12px] font-bold tracking-[0.1em] text-[#D43B00] uppercase">
                          {chapterNum} · {category.title}
                        </span>
                        <h2 className="text-[32px] leading-[36px] font-extrabold tracking-[-0.03em] text-[#111319] sm:text-[40px] sm:leading-[44px]">
                          {category.title}
                        </h2>
                        <p className="max-w-[540px] text-[15px] leading-[23px] text-[#4A4E59]">
                          {category.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCategory(category.slug)}
                        className="inline-flex h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-4.5 text-[13.5px] font-bold text-[#111319] transition-colors hover:border-black/24 hover:bg-white"
                      >
                        <span>{t("blog.viewAll")}</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>

                    {lead && (
                      <JournalCard
                        post={lead}
                        variant={reverseLead ? "lead-reversed" : "lead"}
                      />
                    )}

                    {rest.length > 0 && (
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {rest.slice(0, 3).map((post) => (
                          <JournalCard key={post.id} post={post} variant="grid" />
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
