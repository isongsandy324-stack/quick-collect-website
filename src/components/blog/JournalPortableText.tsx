"use client";

import Image from "next/image";
import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { ArrowRight, Calculator, ShieldCheck, Sparkles, Info } from "lucide-react";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { urlForSanityImage } from "@/sanity/image";
import type { PortableTextBlock } from "@/lib/blog-types";
import type { CurrencyCode } from "@/lib/regions";

function extractPlainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return "";
}

function inferCorridorFromLink(
  text: string,
  href: string,
): { from?: CurrencyCode; to?: CurrencyCode } {
  const combined = `${text} ${href}`.toLowerCase();
  const codes: CurrencyCode[] = [
    "CAD",
    "USD",
    "GBP",
    "EUR",
    "NGN",
    "GHS",
    "ZAR",
    "TZS",
    "KES",
  ];
  const pairMatch = combined.match(
    /\b(cad|usd|gbp|eur|ngn|ghs|zar|tzs|kes)\s+(?:to|-|->)\s+(cad|usd|gbp|eur|ngn|ghs|zar|tzs|kes)\b/i,
  );
  if (pairMatch) {
    const from = pairMatch[1].toUpperCase() as CurrencyCode;
    const to = pairMatch[2].toUpperCase() as CurrencyCode;
    if (codes.includes(from) && codes.includes(to) && from !== to) {
      return { from, to };
    }
  }
  if (combined.includes("nigeria") || combined.includes("naira")) {
    return { from: "CAD", to: "NGN" };
  }
  if (combined.includes("south-africa") || combined.includes("zar")) {
    return { from: "CAD", to: "ZAR" };
  }
  if (combined.includes("kenya") || combined.includes("kes")) {
    return { from: "CAD", to: "KES" };
  }
  if (combined.includes("ghana") || combined.includes("ghs")) {
    return { from: "CAD", to: "GHS" };
  }
  return {};
}

interface JournalPortableTextProps {
  value: PortableTextBlock[];
  headingIds: Map<string, string>;
}

export function JournalPortableText({
  value,
  headingIds,
}: JournalPortableTextProps) {
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => (
        <p className="mb-5 text-[16.5px] leading-[28px] text-[#2A2D36]">
          {children}
        </p>
      ),
      h2: ({ children, value: block }) => {
        const key = (block as { _key?: string })?._key ?? "";
        const id = headingIds.get(key);
        return (
          <h2
            id={id}
            className="mt-11 mb-4 scroll-mt-[118px] text-[26px] leading-[32px] font-extrabold tracking-[-0.025em] text-[#111319] sm:text-[30px] sm:leading-[36px]"
          >
            {children}
          </h2>
        );
      },
      h3: ({ children }) => (
        <h3 className="mt-8 mb-3 text-[20px] leading-[26px] font-bold tracking-[-0.015em] text-[#111319] sm:text-[22px] sm:leading-[28px]">
          {children}
        </h3>
      ),
      blockquote: ({ children }) => (
        <blockquote className="my-7 rounded-r-[18px] border-l-[3px] border-[#FC4E04] bg-[#FAFAFA] py-5 pr-6 pl-6 text-[18px] leading-[28px] font-medium text-[#111319] italic">
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="mb-6 ml-5 list-disc space-y-2.5 text-[16px] leading-[27px] text-[#2A2D36] marker:text-[#FC4E04]">
          {children}
        </ul>
      ),
      number: ({ children }) => (
        <ol className="mb-6 ml-5 list-decimal space-y-2.5 text-[16px] leading-[27px] text-[#2A2D36] marker:font-bold marker:text-[#111319]">
          {children}
        </ol>
      ),
    },
    listItem: {
      bullet: ({ children }) => <li className="pl-1">{children}</li>,
      number: ({ children }) => <li className="pl-1">{children}</li>,
    },
    marks: {
      strong: ({ children }) => (
        <strong className="font-bold text-[#111319]">{children}</strong>
      ),
      em: ({ children }) => <em className="italic">{children}</em>,
      code: ({ children }) => (
        <code className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[14px] text-[#111319]">
          {children}
        </code>
      ),
      link: ({ value: markVal, children }) => {
        const href = (markVal as { href?: string })?.href ?? "#";
        const label = extractPlainText(children).trim();
        const linkClass =
          "inline cursor-pointer font-bold text-[#D43B00] underline decoration-[#D43B00]/35 underline-offset-4 transition-colors hover:decoration-[#D43B00]";

        const isQuickCollectDomain =
          /^https?:\/\/(www\.)?quickcollects\.com(\/|$|#)/i.test(href);
        const isInternalOrQc =
          isQuickCollectDomain || href.startsWith("/") || href.startsWith("#");

        // 1. Any calculator / converter / live-rate link -> open Quick Collect's live Rate Calculator modal
        const isCalculatorLink =
          isInternalOrQc &&
          (/calculator|converter|exchange rate|live rate|check it live/i.test(
            label,
          ) ||
            /calculator|live-rates|exchange-rate|Exchange%20rate/i.test(href));

        if (isCalculatorLink) {
          const corridor = inferCorridorFromLink(label, href);
          return (
            <button
              type="button"
              onClick={() => {
                playTap();
                if (corridor.from && corridor.to) {
                  openRateModal({
                    initialStep: 2,
                    from: corridor.from,
                    to: corridor.to,
                  });
                } else {
                  openRateModal();
                }
              }}
              className={linkClass}
            >
              {children}
            </button>
          );
        }

        // 2. App download mentions pointing to quickcollects.com -> open Download App & QR modal
        const isDownloadLink =
          isQuickCollectDomain &&
          (/download.*app|^download$|quick collect app/i.test(label) &&
            !/website/i.test(label));

        if (isDownloadLink) {
          return (
            <button
              type="button"
              onClick={() => {
                playTap();
                openDownloadModal();
              }}
              className={linkClass}
            >
              {children}
            </button>
          );
        }

        // 3. Rewrite legacy quickcollects.com URLs cleanly to internal routes
        if (isQuickCollectDomain) {
          let internalHref = "/";
          if (/\/faqs/i.test(href)) {
            internalHref = "/#faqs";
          } else if (/\/international-transfers/i.test(href)) {
            internalHref = "/international-transfers";
          } else if (/\/accounts/i.test(href)) {
            internalHref = "/accounts";
          } else if (/\/referral/i.test(href)) {
            internalHref = "/referral-program";
          } else if (/\/help|\/contact/i.test(href)) {
            internalHref = "/help-center";
          }
          return (
            <Link
              href={internalHref}
              onClick={() => playTap()}
              className={linkClass}
            >
              {children}
            </Link>
          );
        }

        const isExternal = href.startsWith("http");
        if (isExternal) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {children}
            </a>
          );
        }
        return (
          <Link href={href} onClick={() => playTap()} className={linkClass}>
            {children}
          </Link>
        );
      },
    },
    types: {
      image: ({ value: imgVal }) => {
        const src = urlForSanityImage(imgVal, 1200);
        if (!src) return null;
        return (
          <figure className="my-8 overflow-hidden rounded-[22px] border border-[#E5E5E5] bg-[#FAFAFA]">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={src}
                alt={imgVal.alt || "Quick Collect Journal illustration"}
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>
            {imgVal.caption && (
              <figcaption className="px-5 py-3 text-[13px] leading-[19px] text-[#5C606B]">
                {imgVal.caption}
              </figcaption>
            )}
          </figure>
        );
      },
      callout: ({ value: calloutVal }) => {
        const tone = calloutVal.tone ?? "tip";
        const Icon =
          tone === "security"
            ? ShieldCheck
            : tone === "takeaway"
              ? Sparkles
              : Info;
        return (
          <div className="my-8 rounded-[22px] border border-[#E5E5E5] bg-[#FAFAFA] p-6">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#111319] text-white">
                <Icon className="size-4 text-[#FC4E04]" />
              </span>
              <div>
                <p className="text-[16px] leading-[22px] font-bold text-[#111319]">
                  {calloutVal.title}
                </p>
                <p className="mt-1.5 text-[14.5px] leading-[23px] text-[#4A4E59]">
                  {calloutVal.body}
                </p>
              </div>
            </div>
          </div>
        );
      },
      rateCalculatorEmbed: ({ value: embedVal }) => (
        <div className="my-9 flex flex-col items-start justify-between gap-5 rounded-[24px] border border-white/10 bg-[#111319] p-6 text-white sm:flex-row sm:items-center sm:p-7">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.08em] text-[#FF8A4C] uppercase">
              <Calculator className="size-3.5" />
              Live FX Calculator
            </span>
            <p className="text-[19px] leading-[25px] font-extrabold tracking-[-0.02em] text-white">
              {embedVal.heading ||
                "Check today’s live exchange rate before you send"}
            </p>
            <p className="max-w-[440px] text-[14px] leading-[21px] text-white/65">
              {embedVal.subtitle ||
                "Preview real-time market rates and $0.00 transfer fees across 40+ currencies."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playTap();
              openRateModal();
            }}
            className="inline-flex h-[46px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#FC4E04] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#E04300]"
          >
            <span>See Live Rates</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      ),
      downloadAppCta: ({ value: ctaVal }) => (
        <div className="mt-11 flex flex-col items-start justify-between gap-5 rounded-[26px] border border-[#E5E5E5] bg-[#FAFAFA] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.08em] text-[#D43B00] uppercase">
              <span className="size-1.5 rounded-full bg-[#FC4E04]" />
              Quick Collect App
            </span>
            <p className="text-[21px] leading-[27px] font-extrabold tracking-[-0.02em] text-[#111319]">
              {ctaVal.heading || "Move money globally with Quick Collect"}
            </p>
            <p className="max-w-[450px] text-[14.5px] leading-[22px] text-[#4A4E59]">
              {ctaVal.body ||
                "Send across 40+ currencies in minutes and collect like a local with free multi-currency accounts."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playConfirm();
              openDownloadModal();
            }}
            className="inline-flex h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#FC4E04] px-6 text-[14.5px] font-bold text-white transition-colors hover:bg-[#E04300]"
          >
            <span>{ctaVal.buttonLabel || "Download the app"}</span>
            <ArrowRight className="size-4" />
          </button>
        </div>
      ),
    },
  };

  return (
    <div className="qc-journal-prose">
      <PortableText value={value as never} components={components} />
    </div>
  );
}
