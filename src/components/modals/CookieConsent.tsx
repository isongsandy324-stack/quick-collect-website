"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cookie, ShieldCheck } from "lucide-react";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

/**
 * Privacy-First Cookie Consent Banner & Native <dialog> Preferences Sheet
 * - Positioned bottom-left so it never collides with Intercom's bottom-right launcher
 * - Equal-weight "Accept all" and "Reject non-essential" controls (PIPEDA / UK PECR / EU GDPR / NDPA)
 * - Strictly Necessary cookies always active; Analytics & Marketing stay denied until explicit opt-in
 */
export function CookieConsent() {
  const {
    consent,
    hasDecided,
    isHydrated,
    isPreferencesOpen,
    openPreferences,
    closePreferences,
    acceptAll,
    rejectNonEssential,
    savePreferences,
  } = useCookieConsent();
  const { t } = useRegionI18n();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);

  // Sync draft toggle state whenever the preferences modal opens
  useEffect(() => {
    if (!isPreferencesOpen) return;
    setAnalyticsEnabled(Boolean(consent?.analytics));
    setMarketingEnabled(Boolean(consent?.marketing));
  }, [isPreferencesOpen, consent]);

  // Native <dialog> open/close synchronization with scroll lock & Escape support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isPreferencesOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isPreferencesOpen]);

  const showBanner = isHydrated && !hasDecided && !isPreferencesOpen;

  return (
    <>
      {/* Non-Blocking Bottom-Left Floating Consent Card (clear of bottom-right Intercom) */}
      <AnimatePresence>
        {showBanner && (
          <motion.aside
            role="region"
            aria-label={t("cookie.eyebrow")}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            transition={qcSpring.smooth}
            className="fixed right-4 bottom-4 left-4 z-[95] sm:right-auto sm:bottom-5 sm:left-5 sm:w-[428px]"
          >
            <div className="rounded-[22px] border border-white/14 bg-[#111319]/96 p-5 text-white backdrop-blur-xl shadow-[0_24px_64px_-10px_rgba(0,0,0,0.62)]">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-[36px] shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-[#1A1D26] text-[#FC4E04]">
                  <Cookie className="size-[18px]" strokeWidth={1.9} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="size-[6px] rounded-full bg-[#FC4E04]" />
                    <span className="text-[11px] leading-[14px] font-extrabold tracking-[1.2px] text-white/55 uppercase">
                      {t("cookie.eyebrow")}
                    </span>
                  </div>
                  <h2 className="mt-1 text-[16px] leading-[21px] font-extrabold tracking-[-0.2px] text-white">
                    {t("cookie.bannerTitle")}
                  </h2>
                </div>
              </div>

              <p className="mt-3 text-[13px] leading-[19px] text-white/70">
                {t("cookie.bannerBody")}{" "}
                <Link
                  href="/privacy-and-policy"
                  onClick={() => playTap()}
                  className="font-bold text-[#FF8A4C] underline decoration-[#FF8A4C]/50 underline-offset-2 transition-colors hover:text-[#FFA266]"
                >
                  {t("cookie.privacyLink")}
                </Link>
              </p>

              {/* Equal-Weight Accept / Reject Controls + Manage Preferences */}
              <div className="mt-4 flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playConfirm();
                      acceptAll();
                    }}
                    className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-4 text-[13px] leading-[16px] font-bold text-white transition-colors hover:bg-[#E04300]"
                  >
                    {t("cookie.acceptAll")}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playTap();
                      rejectNonEssential();
                    }}
                    className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/8 px-3 text-[13px] leading-[16px] font-bold text-white transition-colors hover:border-white/32 hover:bg-white/14"
                  >
                    {t("cookie.rejectNonEssential")}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    openPreferences();
                  }}
                  className="inline-flex h-[36px] w-full cursor-pointer items-center justify-center rounded-full text-[12.5px] leading-[16px] font-bold text-white/70 transition-colors hover:bg-white/6 hover:text-white"
                >
                  {t("cookie.managePreferences")}
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Accessible Native <dialog> Cookie Preferences Modal */}
      <dialog
        ref={dialogRef}
        aria-label={t("cookie.modalTitle")}
        onCancel={(e) => {
          e.preventDefault();
          playTap();
          closePreferences();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            playTap();
            closePreferences();
          }
        }}
        className="backdrop:bg-black/78 backdrop:backdrop-blur-md fixed inset-0 z-[120] m-auto w-[min(94vw,540px)] overflow-visible bg-transparent p-0"
      >
        <AnimatePresence>
          {isPreferencesOpen && (
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.97, y: 8 }
              }
              transition={qcSpring.smooth}
              className="overflow-hidden rounded-[26px] border border-white/14 bg-[#111319] text-white shadow-[0_32px_90px_rgba(0,0,0,0.68)]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-[40px] shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-[#1A1D26] text-[#FC4E04]">
                    <ShieldCheck className="size-[20px]" strokeWidth={1.9} />
                  </span>
                  <div>
                    <h2 className="text-[18px] leading-[23px] font-extrabold tracking-[-0.3px] text-white">
                      {t("cookie.modalTitle")}
                    </h2>
                    <p className="mt-1 text-[13px] leading-[19px] text-white/64">
                      {t("cookie.modalSubtitle")}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={t("cookie.closeAria")}
                  onClick={() => {
                    playTap();
                    closePreferences();
                  }}
                  className="inline-flex size-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/6 text-white transition-colors hover:bg-white/14"
                >
                  <CloseIcon size={17} />
                </button>
              </div>

              {/* Cookie Category Switches */}
              <div className="flex max-h-[60svh] flex-col gap-3 overflow-y-auto px-6 py-5">
                {/* 1. Strictly Necessary (Locked Always On) */}
                <div className="rounded-[18px] border border-white/10 bg-[#161922] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[14.5px] leading-[20px] font-extrabold text-white">
                      {t("cookie.essentialTitle")}
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#32D583]/30 bg-[#32D583]/12 px-2.5 py-1 text-[11px] leading-[14px] font-bold text-[#6CE9A6]">
                      <span className="size-[6px] rounded-full bg-[#32D583]" />
                      {t("cookie.essentialBadge")}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-[18px] text-white/62">
                    {t("cookie.essentialDesc")}
                  </p>
                </div>

                {/* 2. Analytics & Performance */}
                <div className="rounded-[18px] border border-white/10 bg-[#161922] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p
                      id="qc-cookie-analytics-label"
                      className="text-[14.5px] leading-[20px] font-extrabold text-white"
                    >
                      {t("cookie.analyticsTitle")}
                    </p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={analyticsEnabled}
                      aria-labelledby="qc-cookie-analytics-label"
                      onClick={() => {
                        playTap();
                        setAnalyticsEnabled((prev) => !prev);
                      }}
                      className={cn(
                        "relative inline-flex h-[28px] w-[50px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-200",
                        analyticsEnabled
                          ? "border-[#FC4E04] bg-[#FC4E04]"
                          : "border-white/18 bg-white/10",
                      )}
                    >
                      <span
                        className={cn(
                          "block size-[20px] rounded-full bg-white shadow-sm transition-transform duration-200",
                          analyticsEnabled ? "translate-x-[22px]" : "translate-x-0",
                        )}
                      />
                    </button>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-[18px] text-white/62">
                    {t("cookie.analyticsDesc")}
                  </p>
                </div>

                {/* 3. Marketing & Campaigns */}
                <div className="rounded-[18px] border border-white/10 bg-[#161922] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p
                      id="qc-cookie-marketing-label"
                      className="text-[14.5px] leading-[20px] font-extrabold text-white"
                    >
                      {t("cookie.marketingTitle")}
                    </p>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={marketingEnabled}
                      aria-labelledby="qc-cookie-marketing-label"
                      onClick={() => {
                        playTap();
                        setMarketingEnabled((prev) => !prev);
                      }}
                      className={cn(
                        "relative inline-flex h-[28px] w-[50px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-200",
                        marketingEnabled
                          ? "border-[#FC4E04] bg-[#FC4E04]"
                          : "border-white/18 bg-white/10",
                      )}
                    >
                      <span
                        className={cn(
                          "block size-[20px] rounded-full bg-white shadow-sm transition-transform duration-200",
                          marketingEnabled ? "translate-x-[22px]" : "translate-x-0",
                        )}
                      />
                    </button>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-[18px] text-white/62">
                    {t("cookie.marketingDesc")}
                  </p>
                </div>

                <p className="pt-1 text-[12px] leading-[17px] text-white/50">
                  <Link
                    href="/privacy-and-policy"
                    onClick={() => {
                      playTap();
                      closePreferences();
                    }}
                    className="font-bold text-[#FF8A4C] underline decoration-[#FF8A4C]/50 underline-offset-2 hover:text-[#FFA266]"
                  >
                    {t("cookie.privacyLink")}
                  </Link>
                </p>
              </div>

              {/* Modal Action Bar */}
              <div className="flex flex-col-reverse gap-2.5 border-t border-white/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    rejectNonEssential();
                  }}
                  className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/8 px-4 text-[13px] leading-[16px] font-bold text-white transition-colors hover:border-white/34 hover:bg-white/14"
                >
                  {t("cookie.rejectNonEssential")}
                </button>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => {
                      playConfirm();
                      savePreferences({
                        analytics: analyticsEnabled,
                        marketing: marketingEnabled,
                      });
                    }}
                    className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full border border-white/24 bg-white px-5 text-[13px] leading-[16px] font-bold text-[#111319] transition-colors hover:bg-white/90"
                  >
                    {t("cookie.savePreferences")}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playConfirm();
                      acceptAll();
                    }}
                    className="inline-flex h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#FC4E04] px-5 text-[13px] leading-[16px] font-bold text-white transition-colors hover:bg-[#E04300]"
                  >
                    {t("cookie.acceptAll")}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>
    </>
  );
}
