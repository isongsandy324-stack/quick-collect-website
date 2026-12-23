"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ChevronDown, Search } from "lucide-react";
import { useModals } from "@/context/ModalContext";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useFxRates } from "@/context/FxRatesContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { CircularFlag } from "@/components/ui/CircularFlag";
import {
  KineticWheelModal,
  type KineticWheelOption,
} from "@/components/ui/KineticWheelModal";
import { HeroRateCalculator } from "@/components/fx/HeroRateCalculator";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import {
  CURRENCIES,
  CURRENCY_LIST,
  formatRate,
} from "@/lib/fx";
import { REGION_LIST, type CurrencyCode } from "@/lib/regions";
import { qcModalDialog, qcModalOverlay } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

/**
 * Global 2-Step Rate Calculator Pop-Up (Figma 447:852)
 * Triggered by "See Live Rates" across the site:
 * - Step 1: Choose your transfer corridor (with KineticWheelModal sending selector + search + corridor cards)
 * - Step 2: Live Rate calculator preloaded with the chosen corridor + right-aligned "● Live rate" pill
 */
export function RateCalculatorModal() {
  const { isRateModalOpen, rateModalConfig, closeRateModal } = useModals();
  const { region, t } = useRegionI18n();
  const { getRate, fetchCorridorsFor } = useFxRates();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoreFocusOnCloseRef = useRef(false);
  const closeIconRef = useRef<AnimatedIconHandle | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>(
    region.currency,
  );
  const [toCurrency, setToCurrency] = useState<CurrencyCode>(
    region.defaultReceiveCurrency,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sendingWheelOpen, setSendingWheelOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState<CurrencyCode>(region.currency);

  // Sync open state + initial config
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isRateModalOpen) {
      setStep(rateModalConfig.initialStep ?? 1);
      setFromCurrency(rateModalConfig.from ?? region.currency);
      setToCurrency(rateModalConfig.to ?? region.defaultReceiveCurrency);
      setSearchQuery("");

      const activeEl =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      previousFocusRef.current = activeEl;
      let openedViaKeyboard = false;
      try {
        openedViaKeyboard = Boolean(activeEl?.matches(":focus-visible"));
      } catch {
        openedViaKeyboard = false;
      }
      restoreFocusOnCloseRef.current = openedViaKeyboard;
      if (!openedViaKeyboard) {
        activeEl?.blur();
      }

      if (!dialog.open) {
        dialog.showModal();
      }
      setIsVisible(true);

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const frame = window.requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true });
      });

      return () => {
        window.cancelAnimationFrame(frame);
        document.body.style.overflow = previousOverflow;
      };
    } else {
      setIsVisible(false);
      setSendingWheelOpen(false);
    }
  }, [isRateModalOpen, rateModalConfig, region]);

  const handleExitComplete = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    if (restoreFocusOnCloseRef.current) {
      previousFocusRef.current?.focus({ preventScroll: true });
    }
    previousFocusRef.current = null;
    restoreFocusOnCloseRef.current = false;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (sendingWheelOpen) {
        setSendingWheelOpen(false);
        return;
      }
      restoreFocusOnCloseRef.current = true;
      closeRateModal();
    };

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [closeRateModal, sendingWheelOpen]);

  // Batch-fetch live rates for all corridors from `fromCurrency` whenever the modal is open
  useEffect(() => {
    if (!isRateModalOpen) return;
    void fetchCorridorsFor(fromCurrency);
  }, [isRateModalOpen, fromCurrency, fetchCorridorsFor]);

  const handleClose = useCallback(() => {
    playTap();
    closeIconRef.current?.startAnimation();
    closeRateModal();
  }, [playTap, closeRateModal]);

  const destinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CURRENCY_LIST.filter((c) => c.code !== fromCurrency).filter((c) => {
      if (!q) return true;
      return (
        c.country.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
      );
    });
  }, [fromCurrency, searchQuery]);

  const sendingWheelOptions = useMemo<KineticWheelOption[]>(
    () =>
      CURRENCY_LIST.map((c) => ({
        id: c.code,
        label: `${c.country} · ${c.code}`,
        leading: (
          <CircularFlag src={c.flagSrc} alt={`${c.country} flag`} size={30} />
        ),
        keywords: [c.code, c.country, c.name],
      })),
    [],
  );

  const fromConfig = CURRENCIES[fromCurrency];
  const draftFromConfig = CURRENCIES[draftFrom];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="qc-dialog fixed inset-0 z-[400] h-dvh w-dvw overflow-y-auto bg-transparent"
    >
      <AnimatePresence onExitComplete={handleExitComplete}>
        {isVisible && (
          <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
            <motion.div
              aria-hidden="true"
              onClick={handleClose}
              initial={
                prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.initial
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : qcModalOverlay.animate
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : qcModalOverlay.exit
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalOverlay.transition
              }
              className="fixed inset-0 bg-black/70 backdrop-blur-[6px]"
            />

            <motion.div
              ref={panelRef}
              tabIndex={-1}
              initial={
                prefersReducedMotion ? { opacity: 0 } : qcModalDialog.initial
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : qcModalDialog.animate
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : qcModalDialog.exit
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.1 }
                  : qcModalDialog.transition
              }
              className={cn(
                "relative z-10 my-auto w-full overflow-hidden rounded-[28px] border border-white/12 bg-[#111319] text-white outline-none",
                "shadow-[0_8px_20px_rgba(8,10,16,0.2),0_28px_64px_-10px_rgba(8,10,16,0.42)]",
                step === 1 ? "max-w-[740px]" : "max-w-[520px]",
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                {step === 1 ? (
                  <motion.div
                    key="rate-step-1"
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -12 }
                    }
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="p-6 sm:p-[30px]"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="size-1.5 rounded-full bg-[#FC4E04]" />
                          <span className="text-[11px] leading-[14px] font-extrabold tracking-[1.1px] text-[#9CA3B4] uppercase">
                            {t("rateModal.stepKicker")}
                          </span>
                        </div>
                        <h2
                          id={titleId}
                          className="mt-1.5 text-[24px] leading-[30px] font-extrabold tracking-[-0.5px] text-white sm:text-[28px] sm:leading-[34px]"
                        >
                          {t("rateModal.title")}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close rate calculator"
                        className="inline-flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white transition-colors hover:bg-white/[0.12]"
                      >
                        <CloseIcon ref={closeIconRef} size={15} trigger="hover" />
                      </button>
                    </div>

                    {/* Sending From + Search */}
                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[240px_1fr]">
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setDraftFrom(fromCurrency);
                          setSendingWheelOpen(true);
                        }}
                        className="flex h-[52px] cursor-pointer items-center justify-between gap-2 rounded-[14px] border border-white/12 bg-[#1A1D26] px-3.5 text-left transition-colors hover:border-white/25"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <CircularFlag
                            src={fromConfig.flagSrc}
                            alt={`${fromConfig.country} flag`}
                            size={24}
                          />
                          <div className="min-w-0">
                            <p className="text-[11px] leading-[13px] text-[#9CA3B4]">
                              {t("rateModal.sendingFrom")}
                            </p>
                            <p className="truncate text-[13px] leading-[16px] font-extrabold text-white">
                              {fromConfig.country} · {fromConfig.code}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className="size-4 shrink-0 text-[#9CA3B4]"
                          strokeWidth={1.75}
                        />
                      </button>

                      <div className="relative flex h-[52px] items-center rounded-[14px] border border-white/12 bg-[#1A1D26] px-4 transition-colors focus-within:border-white/30">
                        <Search
                          className="mr-2.5 size-4 shrink-0 text-[#9CA3B4]"
                          strokeWidth={1.75}
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={t("rateModal.searchCorridors")}
                          className="qc-search-input w-full bg-transparent text-[14px] text-white placeholder:text-[#7C8292] focus:outline-none focus-visible:shadow-none"
                        />
                      </div>
                    </div>

                    {/* Quick Region Chips */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-[12px] text-[#9CA3B4]">
                        {t("rateModal.fromLabel")}
                      </span>
                      {REGION_LIST.map((r) => {
                        const isSelected = r.currency === fromCurrency;
                        return (
                          <button
                            key={r.code}
                            type="button"
                            onClick={() => {
                              playTap();
                              setFromCurrency(r.currency);
                              if (toCurrency === r.currency) {
                                setToCurrency(r.defaultReceiveCurrency);
                              }
                            }}
                            className={cn(
                              "inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-bold transition-colors",
                              isSelected
                                ? "border-[#FC4E04] bg-[#FC4E04]/15 text-white"
                                : "border-white/10 bg-white/[0.04] text-[#D4D4D4] hover:border-white/25",
                            )}
                          >
                            <CircularFlag
                              src={r.flagSrc}
                              alt={`${r.name} flag`}
                              size={16}
                            />
                            <span>{r.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Destinations Header */}
                    <div className="mt-6 flex items-center justify-between gap-2">
                      <p className="text-[13px] font-bold text-white">
                        {t("rateModal.popularFrom", {
                          country: fromConfig.country,
                        })}
                      </p>
                      <span className="text-[12px] text-[#9CA3B4]">
                        {t("rateModal.selectCorridorHint")}
                      </span>
                    </div>

                    {/* 2-Column Corridor Grid */}
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {destinations.map((dest) => {
                        const rate = getRate(
                          fromCurrency,
                          dest.code,
                          "standard",
                        );
                        const isHighlighted = dest.code === toCurrency;
                        return (
                          <button
                            key={dest.code}
                            type="button"
                            onClick={() => {
                              playTap();
                              setToCurrency(dest.code);
                              setStep(2);
                            }}
                            className={cn(
                              "group flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-3.5 py-3 text-left transition-colors",
                              isHighlighted
                                ? "border-[#FC4E04] bg-[#1A1D26]"
                                : "border-white/10 bg-[#171A22] hover:border-white/25 hover:bg-[#1D212B]",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <CircularFlag
                                src={dest.flagSrc}
                                alt={`${dest.country} flag`}
                                size={28}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-[14px] leading-[18px] font-extrabold text-white">
                                  {dest.country}
                                </p>
                                <p className="text-[12px] leading-[15px] text-[#9CA3B4]">
                                  {dest.code} · {dest.arrivalLabel}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5 text-[12px] font-bold">
                              <span
                                className={cn(
                                  "qc-numeric",
                                  isHighlighted
                                    ? "text-[#FD9F6B]"
                                    : "text-[#D4D4D4]",
                                )}
                              >
                                1 {fromCurrency} = {formatRate(rate)}{" "}
                                {dest.code}
                              </span>
                              <ArrowRightNudgeIcon
                                size={14}
                                className={
                                  isHighlighted
                                    ? "text-[#FC4E04]"
                                    : "text-[#9CA3B4] group-hover:text-white"
                                }
                                trigger="hover"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Footer Row */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <p className="text-[12px] text-[#9CA3B4]">
                        {t("rateModal.footerNote")}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setDraftFrom(fromCurrency);
                          setSendingWheelOpen(true);
                        }}
                        className="inline-flex h-[38px] cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 text-[13px] font-bold text-white transition-colors hover:bg-white/[0.12]"
                      >
                        <span>{t("rateModal.switchSending")}</span>
                        <ChevronDown className="size-3.5" strokeWidth={2} />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="rate-step-2"
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 12 }
                    }
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="p-5 sm:p-6"
                  >
                    {/* Step 2 Top Bar */}
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setStep(1);
                        }}
                        className="inline-flex h-[36px] cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-[13px] font-bold text-white transition-colors hover:bg-white/[0.12]"
                      >
                        <ArrowLeft className="size-3.5" strokeWidth={2} />
                        <span>{t("rateModal.changeCorridor")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close rate calculator"
                        className="inline-flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white transition-colors hover:bg-white/[0.12]"
                      >
                        <CloseIcon ref={closeIconRef} size={15} trigger="hover" />
                      </button>
                    </div>

                    {/* Right-Aligned Live Rate Pill */}
                    <div className="mt-4 flex justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#12B76A]/35 bg-[#053321]/80 px-3 py-1 text-[12px] font-bold text-[#6CE9A6]">
                        <span className="size-1.5 rounded-full bg-[#32D583]" />
                        {t("rateModal.liveRate")}
                      </span>
                    </div>

                    {/* Embedded HeroRateCalculator */}
                    <HeroRateCalculator
                      variant="modal"
                      initialFrom={fromCurrency}
                      initialTo={toCurrency}
                      onRequestChangeCorridor={() => setStep(1)}
                      className="mt-3"
                    />

                    <p className="mt-4 text-center text-[12px] text-[#9CA3B4]">
                      {t("rateModal.step2Footer")}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sending Currency Kinetic Wheel */}
      <KineticWheelModal
        open={sendingWheelOpen}
        onClose={() => setSendingWheelOpen(false)}
        title={t("rateModal.sendingFrom")}
        options={sendingWheelOptions}
        value={draftFrom}
        onChange={(id) => setDraftFrom(id as CurrencyCode)}
        onApply={() => {
          setFromCurrency(draftFrom);
          if (draftFrom === toCurrency) {
            setToCurrency(draftFrom === "NGN" ? "CAD" : "NGN");
          }
          setSendingWheelOpen(false);
        }}
        summary={{
          key: draftFrom,
          leading: (
            <CircularFlag
              src={draftFromConfig.flagSrc}
              alt={`${draftFromConfig.country} flag`}
              size={28}
            />
          ),
          primary: `${draftFromConfig.country} · ${draftFromConfig.code} (${draftFromConfig.symbol})`,
          secondary: draftFromConfig.name,
        }}
        applyLabel={t("modal.apply")}
        searchPlaceholder={t("rateModal.searchCurrency")}
        noResultsLabel={t("modal.noResults")}
        closeAriaLabel={t("modal.close")}
        searchAriaLabel={t("modal.searchToggle")}
        itemSize="md"
      />
    </dialog>
  );
}
