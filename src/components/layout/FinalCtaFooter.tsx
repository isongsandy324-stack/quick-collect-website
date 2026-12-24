"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { SmartAppQrCode } from "@/components/ui/SmartAppQrCode";
import { useModals } from "@/context/ModalContext";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { useNearChapterMedia } from "@/hooks/useNearChapterMedia";
import { getOrderedOffices } from "@/lib/regions";
import { getComplianceDisclosure } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { qcSpring } from "@/tokens/motion-presets";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/quick_collect",
    icon: "/icons/social/instagram.svg",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/quick-collect/",
    icon: "/icons/social/linkedin.svg",
  },
  {
    name: "X",
    href: "https://x.com/quickcollects",
    icon: "/icons/social/x.svg",
  },
  {
    name: "TikTok",
    href: "https://tiktok.com",
    icon: "/icons/social/tiktok.svg",
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: "/icons/social/facebook.svg",
  },
];

/**
 * Homepage Section 9 & Site-Wide Unified Final CTA + Structured Dark Footer (Figma 467:1028)
 * - Top band: "Send Globally. Collect Easily." + Download the app CTA + 3D Kinetic Coin-Dock visual
 * - Structured Dark Footer: Brand + Socials, QR App Dock, 5-Column Sitemap,
 *   Region-ordered Toronto/London Offices, EN/FR-locked FINTRAC & Bank of Canada RPAA disclosures,
 *   and giant warm-ember "quick collect" brand horizon.
 */
export function FinalCtaFooter({
  zIndex = 80,
}: {
  zIndex?: number;
}) {
  const { openDownloadModal } = useModals();
  const { openPreferences: openCookiePreferences } = useCookieConsent();
  const { region, locale, t } = useRegionI18n();
  const compliance = getComplianceDisclosure(locale);
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const ctaTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });
  const shouldLoadMedia = useNearChapterMedia(ctaTrigger.ref, {
    hasEnteredCenter: ctaTrigger.hasEnteredCenter,
  });
  const arrowRef = useRef<AnimatedIconHandle | null>(null);
  const coinStageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync Blender 4.5 looping 3D video playback cleanly to center-viewport focus
  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || !shouldLoadMedia) return;
    if (ctaTrigger.shouldAnimate) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  }, [ctaTrigger.shouldAnimate, prefersReducedMotion, shouldLoadMedia]);

  // Subtle interactive 3D studio parallax on the Kinetic Coin-Dock sculpture
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const coinX = useSpring(rawX, { stiffness: 120, damping: 24 });
  const coinY = useSpring(rawY, { stiffness: 120, damping: 24 });

  const handleCoinMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const el = coinStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 14);
    rawY.set(ny * 10);
  };

  const handleCoinMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const orderedOffices = getOrderedOffices(region);

  return (
    <ChapterSection
      id="final-cta-footer"
      theme="dark"
      mode="curtain"
      zIndex={zIndex}
      className="bg-[#0A0B0F] text-white"
    >
      {/* Top Band · Final App Download CTA + 3D Kinetic Coin-Dock (Figma 467:1029) */}
      <div
        ref={(node) => {
          coinStageRef.current = node;
          ctaTrigger.ref.current = node;
        }}
        onMouseMove={handleCoinMouseMove}
        onMouseLeave={handleCoinMouseLeave}
        style={{
          backgroundImage:
            "radial-gradient(ellipse 56% 52% at 28% 14%, rgba(252, 78, 4, 0.13) 0%, rgba(252, 78, 4, 0.04) 50%, rgba(10, 11, 15, 0) 100%), linear-gradient(180deg, rgb(12, 13, 17) 0%, rgb(9, 10, 14) 60%, rgb(10, 11, 15) 100%)",
        }}
        className="relative overflow-hidden pt-[116px] pb-10 lg:min-h-[560px] lg:pt-[132px] lg:pb-0"
      >
        <div className="qc-container relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,560px)_1fr] lg:gap-6">
          {/* Editorial Copy & Primary Action */}
          <div className="relative z-10 flex flex-col items-start gap-[24px] lg:pb-16">
            <div className="flex flex-col gap-[18px]">
              <h2 className="text-[44px] leading-[46px] font-extrabold tracking-[-1.4px] text-white sm:text-[54px] sm:leading-[56px] lg:text-[64px] lg:leading-[66px] lg:tracking-[-1.92px]">
                <span className="block">{t("home.footer.ctaLine1")}</span>
                <span className="block">{t("home.footer.ctaLine2")}</span>
              </h2>
              <p className="max-w-[460px] text-[16px] leading-[24px] text-white/68 sm:text-[17px] sm:leading-[26px]">
                {t("home.footer.ctaSubtitle")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-[6px]">
              <motion.button
                type="button"
                onClick={() => {
                  playConfirm();
                  openDownloadModal();
                }}
                onMouseEnter={() => arrowRef.current?.startAnimation()}
                onMouseLeave={() => arrowRef.current?.stopAnimation()}
                whileHover={
                  prefersReducedMotion
                    ? undefined
                    : { y: -3, scale: 1.03 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 14,
                  mass: 0.7,
                }}
                className="inline-flex h-[54px] cursor-pointer items-center justify-center gap-[10px] rounded-full bg-white px-[28px] text-[16px] leading-[22px] font-normal text-[#111319] shadow-[0_12px_30px_rgba(0,0,0,0.32)] transition-colors hover:bg-[#FFF4ED]"
              >
                <span>{t("home.footer.downloadBtn")}</span>
                <ArrowRightNudgeIcon
                  ref={arrowRef}
                  size={18}
                  color="#111319"
                  trigger="manual"
                />
              </motion.button>

              <span className="text-[13px] leading-[18px] text-white/48">
                {t("home.footer.availableOn")}
              </span>
            </div>
          </div>

          {/* 3D Quick Collect Kinetic Coin-Dock — Transparent RGBA Blender 4.5 6s Loop (Figma 467:1030) */}
          <div className="relative h-[340px] w-full sm:h-[430px] lg:h-[510px]">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: coinX, y: coinY }
              }
              className="relative size-full will-change-transform"
            >
              {prefersReducedMotion ? (
                <Image
                  src="/images/footer/cta-coin-dock-3d-poster.png"
                  alt="Quick Collect 3D brushed-chrome global currency medallions rising from dark titanium dock"
                  fill
                  sizes="(max-width: 1024px) 100vw, 660px"
                  quality={95}
                  className="object-contain object-bottom lg:object-right-bottom"
                />
              ) : shouldLoadMedia ? (
                <video
                  ref={videoRef}
                  poster="/images/footer/cta-coin-dock-3d-poster.png"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Animated 3D Quick Collect kinetic currency medallions gliding smoothly out of dark titanium slots in a continuous wave"
                  className="size-full bg-transparent object-contain object-bottom lg:object-right-bottom"
                >
                  <source
                    src={mediaUrl("/videos/qc-cta-coin-dock.webm")}
                    type="video/webm"
                  />
                </video>
              ) : null}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Divider · CTA to Footer */}
      <div className="h-px w-full bg-white/9" />

      {/* Structured Dark Footer Content (1280px Container) */}
      <footer className="qc-container pt-14 lg:pt-[64px]">
        {/* Top Row: Brand & Socials + Quick Collect App Dock */}
        <div className="flex flex-col items-start justify-between gap-8 pb-12 lg:flex-row lg:items-center lg:pb-[52px]">
          <div className="flex flex-col items-start gap-[16px]">
            <Link
              href="/"
              onClick={() => playTap()}
              className="inline-flex items-center gap-[10px]"
            >
              <Image
                src="/brand/qc-mark-white.svg"
                alt="Quick Collect mark"
                width={32}
                height={32}
                className="size-[32px] shrink-0"
                unoptimized
              />
              <span className="inline-block translate-y-[0.09em] font-[family-name:var(--font-wordmark)] text-[24px] leading-none font-bold tracking-[-0.48px] text-white">
                Quick collect
              </span>
            </Link>

            <p className="max-w-[410px] text-[15px] leading-[23px] text-white/60">
              {t("home.footer.tagline")}
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-[10px] pt-[4px]">
              {SOCIAL_LINKS.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Quick Collect on ${social.name}`}
                  onClick={() => playTap()}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  transition={qcSpring.snappy}
                  className="inline-flex size-[38px] items-center justify-center rounded-[10px] border border-white/12 bg-white/5 transition-colors hover:border-[#FC4E04]/60 hover:bg-white/10"
                >
                  <img
                    src={social.icon}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="size-[17px]"
                  />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Collect App Dock (Figma 467:1071) */}
          <div className="flex w-full flex-col items-start gap-[16px] rounded-[22px] border border-white/9 bg-[#12141B] p-[14px] sm:w-auto sm:flex-row sm:items-center sm:gap-[18px] sm:pr-[20px]">
            <button
              type="button"
              aria-label="Enlarge Quick Collect QR code"
              onClick={() => {
                playTap();
                openDownloadModal();
              }}
              className="flex size-[72px] shrink-0 cursor-pointer items-center justify-center rounded-[14px] bg-white p-[6px] transition-transform hover:scale-105"
            >
              <SmartAppQrCode
                size={60}
                alt="Quick Collect app download QR code"
                className="size-[60px]"
              />
            </button>

            <div className="flex flex-col gap-[10px]">
              <div className="flex flex-col gap-[2px]">
                <p className="text-[15px] leading-[20px] font-bold text-white">
                  {t("home.footer.dockTitle")}
                </p>
                <p className="text-[12px] leading-[16px] text-white/52">
                  {t("home.footer.dockSubtitle")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-[8px]">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    openDownloadModal();
                  }}
                  className="inline-flex h-[34px] cursor-pointer items-center gap-[8px] rounded-full border border-white/14 bg-white/8 pr-[16px] pl-[14px] text-[13px] leading-[16px] font-bold text-white transition-colors hover:border-white/30 hover:bg-white/14"
                >
                  <img
                    src="/icons/apple-store.svg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="size-[15px]"
                  />
                  <span>App Store</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    openDownloadModal();
                  }}
                  className="inline-flex h-[34px] cursor-pointer items-center gap-[8px] rounded-full border border-white/14 bg-white/8 pr-[16px] pl-[14px] text-[13px] leading-[16px] font-bold text-white transition-colors hover:border-white/30 hover:bg-white/14"
                >
                  <img
                    src="/icons/google-play.svg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="size-[15px]"
                  />
                  <span>Google Play</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="h-px w-full bg-white/8" />

        {/* 5-Column Sitemap Navigation Grid (Figma 467:1090) */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[1.15fr_0.85fr_0.9fr_1.15fr_1.35fr] lg:py-[52px]">
          {/* Column 1 · PRODUCT */}
          <div className="flex flex-col gap-[18px]">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/44 uppercase">
              {t("home.footer.colProduct")}
            </p>
            <ul className="flex flex-col gap-[13px] text-[14px] leading-[20px] text-white/80">
              <li>
                <Link
                  href="/international-transfers"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.internationalTransfers")}
                </Link>
              </li>
              <li>
                <Link
                  href="/accounts"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.accounts")}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    window.dispatchEvent(
                      new CustomEvent("qc:deck-goto", {
                        detail: { id: "product-bento" },
                      }),
                    );
                  }}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  {t("home.bento.card3Tag")}
                </button>
              </li>
              <li className="flex items-center gap-[8px]">
                <span className="text-white/80">Virtual Cards</span>
                <span className="inline-flex items-center rounded-full border border-[#FC4E04]/34 bg-[#FC4E04]/16 px-[8px] py-[2px] text-[11px] leading-[14px] font-bold text-[#FF8A4C]">
                  {t("home.footer.soon")}
                </span>
              </li>
              <li className="flex items-center gap-[8px]">
                <span className="text-white/80">Global eSIM</span>
                <span className="inline-flex items-center rounded-full border border-[#FC4E04]/34 bg-[#FC4E04]/16 px-[8px] py-[2px] text-[11px] leading-[14px] font-bold text-[#FF8A4C]">
                  {t("home.footer.soon")}
                </span>
              </li>
            </ul>
          </div>

          {/* Column 2 · COMPANY */}
          <div className="flex flex-col gap-[18px]">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/44 uppercase">
              {t("home.footer.colCompany")}
            </p>
            <ul className="flex flex-col gap-[13px] text-[14px] leading-[20px] text-white/80">
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.aboutUs")}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.blog")}
                </Link>
              </li>
              <li>
                <Link
                  href="/help-center"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.helpCenter")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 · REWARDS */}
          <div className="flex flex-col gap-[18px]">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/44 uppercase">
              {t("home.footer.colRewards")}
            </p>
            <ul className="flex flex-col gap-[13px] text-[14px] leading-[20px] text-white/80">
              <li>
                <Link
                  href="/referral-program"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.referralProgram")}
                </Link>
              </li>
              <li>
                <Link
                  href="/referral-program#how-it-works"
                  className="transition-colors hover:text-white"
                >
                  {t("home.referral.inviteLine")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 · RESOURCES */}
          <div className="flex flex-col gap-[18px]">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/44 uppercase">
              {t("home.footer.colResources")}
            </p>
            <ul className="flex flex-col gap-[13px] text-[14px] leading-[20px] text-white/80">
              <li>
                <Link
                  href="/aml-kyc-policy"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.amlKycPolicy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-condition"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-and-policy"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.privacy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/referral-terms"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.referralTerms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/prevent-fraud"
                  className="transition-colors hover:text-white"
                >
                  {t("nav.security")}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    openCookiePreferences();
                  }}
                  className="cursor-pointer transition-colors hover:text-white"
                >
                  {t("cookie.footerTrigger")}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5 · SUPPORT & OFFICE */}
          <div className="col-span-2 flex flex-col gap-[18px] sm:col-span-2 lg:col-span-1">
            <p className="text-[12px] leading-[16px] font-bold tracking-[0.96px] text-white/44 uppercase">
              {t("home.footer.colSupport")}
            </p>
            <div className="flex flex-col gap-[12px]">
              <a
                href="mailto:support@quickcollects.com"
                className="text-[14px] leading-[20px] font-bold text-[#FF8A4C] transition-colors hover:text-[#FFA266]"
              >
                support@quickcollects.com
              </a>
              <a
                href="tel:+18009027554"
                className="qc-numeric text-[14px] leading-[20px] text-white/84 transition-colors hover:text-white"
              >
                +1 (800) 902 7554
              </a>
              <a
                href="https://api.whatsapp.com/send?phone=14168178648"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playTap()}
                className="text-[14px] leading-[20px] text-white/84 transition-colors hover:text-white"
              >
                WhatsApp Support · 24/7
              </a>

              <div className="flex flex-col gap-[12px] pt-[4px] text-[12px]">
                {orderedOffices.map((office) => (
                  <div key={office.id} className="flex flex-col gap-[2px]">
                    <p className="leading-[16px] font-bold text-white/72">
                      {office.country} Office
                    </p>
                    <p className="leading-[18px] text-white/48">
                      {office.address}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="h-px w-full bg-white/8" />

        {/* Regulatory Compliance & Legal Bar (Figma 467:1138) */}
        <div className="flex flex-col items-start justify-between gap-8 pt-9 pb-8 lg:flex-row lg:items-start lg:gap-12">
          <div className="flex shrink-0 flex-col items-start gap-[10px]">
            <div className="inline-flex items-center gap-[8px] rounded-full border border-white/11 bg-white/5 py-[6px] pr-[14px] pl-[12px]">
              <span className="size-[7px] rounded-full bg-[#32D583]" />
              <span className="text-[12px] leading-[16px] font-bold whitespace-nowrap text-white/88">
                FINTRAC Registered MSB · M20573040
              </span>
            </div>

            <div className="inline-flex items-center gap-[8px] rounded-full border border-white/11 bg-white/5 py-[6px] pr-[14px] pl-[12px]">
              <span className="size-[7px] rounded-full bg-[#32D583]" />
              <span className="text-[12px] leading-[16px] font-bold whitespace-nowrap text-white/88">
                Registered with the Bank of Canada · PSP
              </span>
            </div>

            <p className="pt-[4px] text-[12px] leading-[18px] text-white/42">
              {t("home.footer.copyright")}
            </p>
          </div>

          {/* EN/FR-Locked Official FINTRAC & Bank of Canada RPAA Disclosures */}
          <div className="flex max-w-[840px] flex-col gap-[12px] text-[12px]">
            <div className="flex flex-col gap-[4px]">
              <p className="leading-[18px] font-bold text-white/78">
                {locale === "fr"
                  ? "Enregistrée auprès de la Banque du Canada"
                  : "Registered with the Bank of Canada"}
              </p>
              <p className="leading-[19px] text-white/48">
                {compliance.bankOfCanada}
              </p>
            </div>
            <p className="leading-[19px] text-white/46">
              {compliance.fintrac} Head Office: 3080 Yonge Street, Suite 6060,
              Toronto, Ontario, M4N 3N1, Canada.
            </p>
          </div>
        </div>
      </footer>

      {/* Bottom Giant Warm-Ember Brand Horizon · quick collect (Figma 467:1153) */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 58% 68% at 50% 65%, rgba(252, 78, 4, 0.24) 0%, rgba(252, 78, 4, 0.08) 45%, rgba(10, 11, 15, 0) 100%), linear-gradient(90deg, rgb(10, 11, 15) 0%, rgb(10, 11, 15) 100%)",
        }}
        className="relative flex h-[112px] w-full items-end justify-center overflow-hidden select-none sm:h-[148px] lg:h-[176px]"
      >
        <p
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 138, 76, 0.16) 55%, rgba(255, 255, 255, 0.03) 100%)",
          }}
          className="translate-y-[18%] bg-clip-text font-[family-name:var(--font-wordmark)] text-[clamp(62px,14.8vw,212px)] leading-none font-bold tracking-[-0.04em] whitespace-nowrap text-transparent"
        >
          Quick collect
        </p>
      </div>
    </ChapterSection>
  );
}
