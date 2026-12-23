"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatJournalDate } from "@/lib/blog-format";
import type { JournalPost } from "@/lib/blog-types";
import { useTactileSound } from "@/hooks/useTactileSound";
import { cn } from "@/lib/utils";

interface JournalCardProps {
  post: JournalPost;
  variant?: "grid" | "lead" | "lead-reversed";
  priority?: boolean;
  className?: string;
}

export function JournalCard({
  post,
  variant = "grid",
  priority = false,
  className,
}: JournalCardProps) {
  const { playTap } = useTactileSound();
  const isLead = variant === "lead" || variant === "lead-reversed";

  if (isLead) {
    const isReversed = variant === "lead-reversed";
    return (
      <Link
        href={`/blog/${post.slug}`}
        onClick={() => playTap()}
        className={cn(
          "group grid grid-cols-1 overflow-hidden rounded-[26px] border border-black/10 bg-[#111319] transition-colors duration-200 hover:border-[#FC4E04]/55 lg:grid-cols-12",
          className,
        )}
      >
        {/* 16:10 Moody Studio Visual */}
        <div
          className={cn(
            "relative aspect-[16/10] w-full overflow-hidden bg-[#0D0F15] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]",
            isReversed && "lg:order-2",
          )}
        >
          <Image
            src={post.coverImage}
            alt={post.coverAlt}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 720px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B0F]/45 via-transparent to-transparent"
          />
        </div>

        {/* Clean Editorial Content Column */}
        <div
          className={cn(
            "flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5 lg:p-10",
            isReversed && "lg:order-1",
          )}
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5 text-[12px] leading-[16px]">
              <span className="inline-flex items-center rounded-full border border-white/12 bg-white/6 px-3 py-1 font-bold tracking-[0.04em] text-white/88">
                {post.category.title}
              </span>
              <span className="qc-numeric text-white/48">
                {formatJournalDate(post.publishedAt)}
              </span>
              <span className="text-white/26">·</span>
              <span className="qc-numeric text-white/48">
                {post.readTimeMinutes} min read
              </span>
            </div>

            <h3 className="text-[26px] leading-[31px] font-extrabold tracking-[-0.025em] text-white transition-colors group-hover:text-[#FF8A4C] sm:text-[30px] sm:leading-[35px]">
              {post.title}
            </h3>

            <p className="line-clamp-3 text-[15px] leading-[24px] text-white/66">
              {post.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/8 pt-5">
            <span className="text-[13px] font-medium text-white/56">
              {post.author.name}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-white transition-colors group-hover:text-[#FC4E04]">
              <span>Read article</span>
              <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      onClick={() => playTap()}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[22px] border border-black/10 bg-[#111319] transition-colors duration-200 hover:border-[#FC4E04]/55",
        className,
      )}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0F15]">
        <Image
          src={post.coverImage}
          alt={post.coverAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 410px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B0F]/35 via-transparent to-transparent"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[12px] leading-[16px]">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-bold text-white/80">
              {post.category.title}
            </span>
            <span className="qc-numeric text-white/44">
              {post.readTimeMinutes} min read
            </span>
          </div>

          <h3 className="line-clamp-2 text-[19px] leading-[25px] font-extrabold tracking-[-0.02em] text-white transition-colors group-hover:text-[#FF8A4C]">
            {post.title}
          </h3>

          <p className="line-clamp-2 text-[14px] leading-[22px] text-white/60">
            {post.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/8 pt-3.5 text-[12.5px] text-white/48">
          <span className="qc-numeric">{formatJournalDate(post.publishedAt)}</span>
          <span className="inline-flex items-center gap-1 font-bold text-white/78 transition-colors group-hover:text-[#FC4E04]">
            <span>Read</span>
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
