"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import { CircularFlag } from "@/components/ui/CircularFlag";
import {
  KineticWheelModal,
  type KineticWheelOption,
} from "@/components/ui/KineticWheelModal";
import { VolumeIcon } from "@/components/icons/VolumeIcon";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import { formatReferralTotal } from "@/lib/regions";
import { qcSpring } from "@/tokens/motion-presets";

const ACCOUNT_CURRENCY_OPTIONS: KineticWheelOption[] = [
  { id: "CAD", label: "Canadian Dollar", badge: "CAD", keywords: ["canada", "interac"] },
  { id: "USD", label: "US Dollar", badge: "USD", keywords: ["united states", "ach", "wire"] },
  { id: "GBP", label: "British Pound", badge: "GBP", keywords: ["united kingdom", "uk", "faster payments"] },
  { id: "EUR", label: "Euro", badge: "EUR", keywords: ["europe", "sepa", "iban"] },
  { id: "NGN", label: "Nigerian Naira", badge: "NGN", keywords: ["nigeria"] },
  { id: "GHS", label: "Ghanaian Cedi", badge: "GHS", keywords: ["ghana"] },
  { id: "ZAR", label: "South African Rand", badge: "ZAR", keywords: ["south africa"] },
  { id: "TZS", label: "Tanzanian Shilling", badge: "TZS", keywords: ["tanzania"] },
  { id: "KES", label: "Kenyan Shilling", badge: "KES", keywords: ["kenya"] },
];

export function FoundationWorkbench() {
  const {
    region,
    language,
    orderedOffices,
    complianceNotice,
    openRegionPicker,
    t,
  } = useRegionI18n();
  const { soundEnabled, canPlaySound, toggleSound, playTap, playWheelTick } =
    useTactileSound();

  const [standaloneOpen, setStandaloneOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("CAD");
  const [draftCurrency, setDraftCurrency] = useState("CAD");
  const [inviteCount, setInviteCount] = useState(10);

  const centerDemo = useCenterViewportTrigger<HTMLDivElement>();

  const activeCurrencyOption =
    ACCOUNT_CURRENCY_OPTIONS.find((c) => c.id === draftCurrency) ??
    ACCOUNT_CURRENCY_OPTIONS[0];

  const handleAdjustInvites = (delta: number) => {
    setInviteCount((prev) => {
      const next = Math.max(1, Math.min(20, prev + delta));
      if (next !== prev) playWheelTick();
      return next;
    });
  };

  return (
    <main className="min-h-dvh bg-[#0A0B0E] text-white">
      {/* Top Floating Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0B0E]/85 backdrop-blur-md">
        <div className="qc-container flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#FC4E04] text-[14px] font-extrabold text-black">
              Q
            </span>
            <span className="font-wordmark text-[20px] font-bold tracking-[-0.03em] text-white">
              Quick collect
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                toggleSound();
                playTap();
              }}
              aria-label={soundEnabled ? t("common.soundOn") : t("common.soundOff")}
              title={soundEnabled ? t("common.soundOn") : t("common.soundOff")}
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-[13px] font-medium text-white/90 transition-colors hover:bg-white/[0.12]"
            >
              <VolumeIcon size={16} isMuted={!canPlaySound} trigger="hover" />
              <span className="hidden sm:inline">
                {canPlaySound ? t("common.soundOn") : t("common.soundOff")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                openRegionPicker("country");
              }}
              className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 text-[13px] font-bold text-white transition-colors hover:bg-white/[0.14]"
            >
              <CircularFlag
                src={region.flagSrc}
                alt={`${region.name} flag`}
                size={20}
              />
              <span className="qc-numeric">{region.currency}</span>
              <span className="text-white/40">·</span>
              <span className="text-[#FD9F6B]">{language.badge}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Verification Band */}
      <section className="qc-container py-16 md:py-24">
        <div className="max-w-[780px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-[12px] font-medium tracking-[0.02em] text-white/80">
            <span className="size-2 rounded-full bg-[#FC4E04]" />
            {t("foundation.badge")}
          </span>

          <h1
            className={`qc-display-xl mt-6 text-white ${language.needsDiacriticFont ? "font-diacritic" : ""}`}
          >
            {t("foundation.headline")}
          </h1>

          <p className="qc-body-lg mt-5 max-w-[640px] text-white/70">
            {t("foundation.subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playTap();
                openRegionPicker("country");
              }}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#FC4E04] px-6 text-[15px] font-extrabold text-black transition-colors hover:bg-[#D43B00] hover:text-white"
            >
              <span>{t("foundation.openPickerCta")}</span>
              <ArrowRightNudgeIcon size={18} strokeWidth={2} trigger="hover" />
            </button>

            <button
              type="button"
              onClick={() => {
                playTap();
                setDraftCurrency(selectedCurrency);
                setStandaloneOpen(true);
              }}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 text-[14px] font-bold text-white transition-colors hover:bg-white/[0.12]"
            >
              <span>{t("foundation.openCurrencyPickerCta")}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[12px] text-[#FD9F6B] qc-numeric">
                {selectedCurrency}
              </span>
            </button>
          </div>
        </div>

        {/* Live Context Readout Grid */}
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Dynamic Country & Referral Card */}
          <div className="rounded-[24px] border border-white/10 bg-[#15171E] p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <CircularFlag
                  src={region.flagSrc}
                  alt={`${region.name} flag`}
                  size={24}
                />
                <span className="text-[13px] font-bold text-white/85">
                  {t("common.showingRewards", {
                    country: region.name,
                    currency: region.currency,
                  })}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  openRegionPicker("country");
                }}
                className="cursor-pointer text-[12px] font-bold text-[#FD9F6B] underline-offset-4 hover:underline"
              >
                {t("common.changeRegion")}
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${region.code}-${language.code}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-5"
              >
                <p className="qc-h3 qc-numeric text-white">
                  {t("common.inviteHeadline", {
                    bonus: region.referral.bonusFormatted,
                  })}
                </p>
                <p className="qc-body-sm mt-2 text-white/65">
                  {t("common.qualifyingCopy", {
                    threshold: region.referral.thresholdFormatted,
                  })}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Mini Live Estimator using useTactileSound */}
            <div className="mt-6 flex items-center justify-between rounded-[16px] border border-white/10 bg-[#0A0B0E] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAdjustInvites(-1)}
                  aria-label="Decrease invited friends"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[16px] font-bold text-white hover:bg-white/15"
                >
                  −
                </button>
                <span className="qc-numeric min-w-[68px] text-center text-[13px] font-bold text-white">
                  {inviteCount} friends
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustInvites(1)}
                  aria-label="Increase invited friends"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[16px] font-bold text-white hover:bg-white/15"
                >
                  +
                </button>
              </div>
              <span className="qc-numeric text-[20px] font-extrabold text-[#FC4E04]">
                {formatReferralTotal(region, inviteCount)}
              </span>
            </div>
          </div>

          {/* Regional Personalization Card */}
          <div className="rounded-[24px] border border-white/10 bg-[#15171E] p-7">
            <p className="text-[12px] font-bold tracking-[0.08em] text-white/50 uppercase">
              {region.name} · {region.currency}
            </p>
            <dl className="mt-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <dt className="text-[13px] text-white/60">
                  {t("common.defaultCorridorLabel")}
                </dt>
                <dd className="qc-numeric text-[14px] font-bold text-white">
                  {region.currency} → {region.defaultReceiveCurrency}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <dt className="text-[13px] text-white/60">
                  {t("common.fundingRailLabel")}
                </dt>
                <dd className="text-[14px] font-bold text-white">
                  {region.fundingRail}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[13px] text-white/60">
                  {t("common.priorityOfficeLabel")}
                </dt>
                <dd className="flex items-center gap-2 text-[14px] font-bold text-white">
                  <CircularFlag
                    src={orderedOffices[0].flagSrc}
                    alt={orderedOffices[0].country}
                    size={18}
                  />
                  <span>
                    {orderedOffices[0].city}, {orderedOffices[0].country}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Compliance Guardrail Card (EN/FR locked) */}
          <div className="rounded-[24px] border border-white/10 bg-[#15171E] p-7">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold tracking-[0.08em] text-white/50 uppercase">
                FINTRAC &amp; RPAA Guardrail
              </span>
              <span className="rounded-full border border-white/12 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-white/75">
                {language.code === "fr" ? "FR Legal" : "EN Legal"}
              </span>
            </div>
            <p className="qc-body-sm mt-4 text-white/80">
              {complianceNotice.fintrac}
            </p>
            <p className="qc-body-sm mt-3 text-white/60">
              {complianceNotice.bankOfCanada}
            </p>
          </div>
        </div>
      </section>

      {/* Light Surface Contrast Section — Testing useCenterViewportTrigger */}
      <section className="bg-white py-24 text-[#000000]">
        <div className="qc-container">
          <div
            ref={centerDemo.ref}
            className="rounded-[28px] border border-[#E5E5E5] bg-[#FAFAFA] p-8 md:p-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-bold tracking-[0.08em] text-[#D43B00] uppercase">
                  useCenterViewportTrigger()
                </p>
                <h2 className="qc-h2 mt-2 text-black">
                  {t("foundation.viewportTitle")}
                </h2>
              </div>

              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors ${
                  centerDemo.shouldAnimate
                    ? "border-[#A6F4C5] bg-[#ECFDF3] text-[#067647]"
                    : "border-[#E5E5E5] bg-white text-[#525252]"
                }`}
              >
                <span
                  className={`size-2.5 rounded-full ${
                    centerDemo.shouldAnimate ? "bg-[#079455]" : "bg-[#A3A3A3]"
                  }`}
                />
                {centerDemo.shouldAnimate
                  ? t("foundation.viewportActive")
                  : t("foundation.viewportPaused")}
              </span>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <motion.div
                  key={idx}
                  animate={
                    centerDemo.shouldAnimate
                      ? { y: [0, -6, 0], borderColor: "#FC4E04" }
                      : { y: 0, borderColor: "#E5E5E5" }
                  }
                  transition={
                    centerDemo.shouldAnimate
                      ? {
                          y: {
                            repeat: Infinity,
                            duration: 2.2,
                            delay: idx * 0.25,
                            ease: "easeInOut",
                          },
                          borderColor: qcSpring.smooth,
                        }
                      : { duration: 0.2 }
                  }
                  className="rounded-[20px] border bg-white p-6"
                >
                  <p className="qc-numeric text-[13px] font-bold text-[#D43B00]">
                    0{idx + 1}
                  </p>
                  <p className="qc-h4 mt-2 text-black">
                    {idx === 0 && "Paused Off-Screen"}
                    {idx === 1 && "Center Focus Band"}
                    {idx === 2 && "Auto-Resumes Cleanly"}
                  </p>
                  <p className="qc-body-sm mt-1.5 text-[#525252]">
                    {idx === 0 &&
                      "Zero wasted GPU frames while scrolled outside the middle 50% viewport band."}
                    {idx === 1 &&
                      "Activates via rootMargin -25% 0px -25% 0px so users witness every beat from frame 1."}
                    {idx === 2 &&
                      "Respects prefers-reduced-motion automatically via MotionConfig."}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Reusable KineticWheelModal Demo (Single-List Mode) */}
      <KineticWheelModal
        open={standaloneOpen}
        onClose={() => setStandaloneOpen(false)}
        title="Select Account Currency"
        options={ACCOUNT_CURRENCY_OPTIONS}
        value={draftCurrency}
        onChange={setDraftCurrency}
        onApply={() => {
          setSelectedCurrency(draftCurrency);
          setStandaloneOpen(false);
        }}
        summary={{
          key: draftCurrency,
          primary: `${activeCurrencyOption.label} (${activeCurrencyOption.badge})`,
          secondary: "Multi-Currency Virtual Account",
        }}
        applyLabel={t("modal.apply")}
        searchPlaceholder="Search currency (CAD, USD, NGN, KES...)"
        noResultsLabel={t("modal.noResults")}
        closeAriaLabel={t("modal.close")}
        searchAriaLabel={t("modal.searchToggle")}
        itemSize="md"
      />
    </main>
  );
}
