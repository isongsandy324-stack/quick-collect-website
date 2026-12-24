"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftRight, ArrowUpDown, ChevronDown, Tag } from "lucide-react";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useFxRates } from "@/context/FxRatesContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { CircularFlag } from "@/components/ui/CircularFlag";
import {
  KineticWheelModal,
  type KineticWheelOption,
} from "@/components/ui/KineticWheelModal";
import {
  CURRENCIES,
  CURRENCY_LIST,
  formatMoneyInput,
  formatRate,
  getDefaultSendAmount,
  parseNumericInput,
  sanitizeNumericString,
  type RateMode,
} from "@/lib/fx";
import type { CurrencyCode } from "@/lib/regions";
import { qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

export interface SmokedGlassConverterProps {
  className?: string;
}

/**
 * Bento Card 03 — Smoked Glass Mini Currency Converter (Figma 355:1387)
 * Interactive, bi-directionally editable, synced to RegionI18nContext,
 * with KineticWheelModal currency pickers and Live rates modal link.
 */
export function SmokedGlassConverter({ className }: SmokedGlassConverterProps) {
  const { region, t } = useRegionI18n();
  const { getRate, convert, fetchPair, isPairLive } = useFxRates();
  const { openRateModal } = useModals();
  const { playTap } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const converterId = useId();

  const [mode, setMode] = useState<RateMode>("standard");
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>(
    region.currency,
  );
  const [toCurrency, setToCurrency] = useState<CurrencyCode>(
    region.defaultReceiveCurrency,
  );
  const [sendInput, setSendInput] = useState<string>(() =>
    formatMoneyInput(getDefaultSendAmount(region.currency)),
  );
  const [receiveInput, setReceiveInput] = useState<string>(() =>
    formatMoneyInput(
      convert(
        getDefaultSendAmount(region.currency),
        region.currency,
        region.defaultReceiveCurrency,
        "standard",
      ),
    ),
  );
  const [activeField, setActiveField] = useState<"send" | "receive" | null>(
    null,
  );
  const [swapCount, setSwapCount] = useState(0);
  const hasCustomAmountRef = useRef(false);
  const [pickerTarget, setPickerTarget] = useState<"send" | "receive" | null>(
    null,
  );
  const [draftCurrency, setDraftCurrency] =
    useState<CurrencyCode>(fromCurrency);

  const prevRegionCodeRef = useRef(region.code);

  // Sync default corridor when navbar Country changes
  useEffect(() => {
    if (prevRegionCodeRef.current === region.code) return;
    prevRegionCodeRef.current = region.code;

    const nextFrom = region.currency;
    const nextTo = region.defaultReceiveCurrency;
    const nextAmount = getDefaultSendAmount(nextFrom);
    hasCustomAmountRef.current = false;
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);
    setSendInput(formatMoneyInput(nextAmount));
    setReceiveInput(
      formatMoneyInput(convert(nextAmount, nextFrom, nextTo, mode)),
    );
  }, [region, mode, convert]);

  // Fetch live rate from /api/rates whenever active corridor changes
  useEffect(() => {
    void fetchPair(fromCurrency, toCurrency);
  }, [fromCurrency, toCurrency, fetchPair]);

  const currentRate = useMemo(
    () => getRate(fromCurrency, toCurrency, mode),
    [getRate, fromCurrency, toCurrency, mode],
  );
  const pairIsLive = isPairLive(fromCurrency, toCurrency);

  // Sync displayed amount whenever live API rate arrives or updates
  useEffect(() => {
    if (activeField === "receive") {
      const numericReceive = parseNumericInput(receiveInput);
      setSendInput(
        formatMoneyInput(currentRate > 0 ? numericReceive / currentRate : 0),
      );
    } else {
      const numericSend = parseNumericInput(sendInput);
      setReceiveInput(formatMoneyInput(numericSend * currentRate));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRate]);

  const recalculateFromSend = useCallback(
    (
      nextSendRaw: string,
      nextFrom = fromCurrency,
      nextTo = toCurrency,
      nextMode = mode,
    ) => {
      const sanitized = sanitizeNumericString(nextSendRaw);
      hasCustomAmountRef.current = true;
      setSendInput(sanitized);
      const numeric = parseNumericInput(sanitized);
      setReceiveInput(
        formatMoneyInput(convert(numeric, nextFrom, nextTo, nextMode)),
      );
    },
    [convert, fromCurrency, toCurrency, mode],
  );

  const recalculateFromReceive = useCallback(
    (
      nextReceiveRaw: string,
      nextFrom = fromCurrency,
      nextTo = toCurrency,
      nextMode = mode,
    ) => {
      const sanitized = sanitizeNumericString(nextReceiveRaw);
      hasCustomAmountRef.current = true;
      setReceiveInput(sanitized);
      const numeric = parseNumericInput(sanitized);
      const rate = getRate(nextFrom, nextTo, nextMode);
      setSendInput(formatMoneyInput(rate > 0 ? numeric / rate : 0));
    },
    [getRate, fromCurrency, toCurrency, mode],
  );

  const handleModeChange = (nextMode: RateMode) => {
    if (nextMode === mode) return;
    playTap();
    setMode(nextMode);
    const numericSend = parseNumericInput(sendInput);
    setReceiveInput(
      formatMoneyInput(
        convert(numericSend, fromCurrency, toCurrency, nextMode),
      ),
    );
  };

  const handleSwap = () => {
    playTap();
    setSwapCount((c) => c + 1);
    const nextFrom = toCurrency;
    const nextTo = fromCurrency;
    const numericSend = hasCustomAmountRef.current
      ? parseNumericInput(sendInput)
      : getDefaultSendAmount(nextFrom);
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);
    if (!hasCustomAmountRef.current) {
      setSendInput(formatMoneyInput(numericSend));
    }
    setReceiveInput(
      formatMoneyInput(convert(numericSend, nextFrom, nextTo, mode)),
    );
  };

  const openCurrencyWheel = (target: "send" | "receive") => {
    playTap();
    setDraftCurrency(target === "send" ? fromCurrency : toCurrency);
    setPickerTarget(target);
  };

  const handleApplyCurrency = () => {
    if (!pickerTarget) return;

    if (pickerTarget === "send") {
      const nextFrom = draftCurrency;
      const nextTo = nextFrom === toCurrency ? fromCurrency : toCurrency;
      const numericSend = hasCustomAmountRef.current
        ? parseNumericInput(sendInput)
        : getDefaultSendAmount(nextFrom);
      setFromCurrency(nextFrom);
      setToCurrency(nextTo);
      if (!hasCustomAmountRef.current) {
        setSendInput(formatMoneyInput(numericSend));
      }
      setReceiveInput(
        formatMoneyInput(convert(numericSend, nextFrom, nextTo, mode)),
      );
    } else {
      const nextTo = draftCurrency;
      const nextFrom = nextTo === fromCurrency ? toCurrency : fromCurrency;
      const numericSend = hasCustomAmountRef.current
        ? parseNumericInput(sendInput)
        : getDefaultSendAmount(nextFrom);
      setFromCurrency(nextFrom);
      setToCurrency(nextTo);
      if (!hasCustomAmountRef.current) {
        setSendInput(formatMoneyInput(numericSend));
      }
      setReceiveInput(
        formatMoneyInput(convert(numericSend, nextFrom, nextTo, mode)),
      );
    }
    setPickerTarget(null);
  };

  const currencyWheelOptions = useMemo<KineticWheelOption[]>(
    () =>
      CURRENCY_LIST.map((c) => ({
        id: c.code,
        label: `${c.code} · ${c.country}`,
        leading: (
          <CircularFlag src={c.flagSrc} alt={`${c.country} flag`} size={30} />
        ),
        keywords: [c.code, c.name, c.country, c.symbol],
      })),
    [],
  );

  const fromConfig = CURRENCIES[fromCurrency];
  const toConfig = CURRENCIES[toCurrency];
  const draftConfig = CURRENCIES[draftCurrency];

  return (
    <>
      <div
        style={{
          backgroundImage:
            "linear-gradient(132deg, rgba(255, 255, 255, 0.032) -3%, rgba(255, 255, 255, 0.006) 28%, rgba(173, 214, 255, 0.016) 67%), linear-gradient(90deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.08) 100%)",
        }}
        className={cn(
          "relative flex w-full flex-col gap-[16px] rounded-[20px] border border-white/12 p-5 backdrop-blur-md shadow-[0_18px_42px_-4px_rgba(0,0,0,0.42)] sm:px-6 sm:pt-[22px] sm:pb-[24px]",
          className,
        )}
      >
        {/* Standard / Promo Toggle */}
        <div className="mx-auto flex h-[44px] items-center rounded-full border border-white/14 bg-black/32 p-1">
          {(["standard", "promo"] as const).map((tab) => {
            const isActive = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleModeChange(tab)}
                className="relative flex h-[36px] cursor-pointer items-center justify-center rounded-full px-[20px] text-[14px] leading-[18px] outline-none"
              >
                {isActive && (
                  <motion.span
                    layoutId={`qc-smoked-mode-${converterId}`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : qcSpring.snappy
                    }
                    className="absolute inset-0 rounded-full bg-white/96 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.06)]"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 capitalize transition-colors",
                    isActive ? "font-normal text-black" : "text-white/68",
                  )}
                >
                  {tab}
                </span>
              </button>
            );
          })}
        </div>

        {/* Translucent Input Wells + Floating Swap */}
        <div className="relative flex flex-col gap-[12px]">
          {/* You sending */}
          <div
            className={cn(
              "flex flex-col gap-[6px] rounded-[10px] border bg-white/[0.06] px-[18px] pt-[12px] pb-[14px] transition-colors",
              activeField === "send" ? "border-[#FC6E2D]" : "border-white/13",
            )}
          >
            <label
              htmlFor={`${converterId}-send`}
              className="text-[13px] leading-[18px] font-medium text-[#FC6E2D]"
            >
              You sending
            </label>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-baseline gap-[6px]">
                <span className="qc-numeric shrink-0 text-[20px] leading-[28px] text-white/55 sm:text-[22px]">
                  {fromConfig.symbol}
                </span>
                <input
                  id={`${converterId}-send`}
                  type="text"
                  inputMode="decimal"
                  aria-label="Conversion sending amount"
                  value={sendInput}
                  onFocus={() => {
                    playTap();
                    setActiveField("send");
                    const clean = sendInput.replace(/,/g, "");
                    setSendInput(clean === "0.00" ? "" : clean);
                  }}
                  onBlur={() => {
                    setActiveField(null);
                    setSendInput(formatMoneyInput(parseNumericInput(sendInput)));
                  }}
                  onChange={(e) => recalculateFromSend(e.target.value)}
                  className="qc-numeric w-full min-w-0 bg-transparent text-[28px] leading-[36px] font-extrabold tracking-[-0.6px] text-white outline-none focus-visible:shadow-none sm:text-[32px] sm:leading-[40px]"
                />
              </div>

              <button
                type="button"
                onClick={() => openCurrencyWheel("send")}
                aria-label={`Select sending currency (${fromConfig.code})`}
                className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/22 bg-white/12 px-2.5 text-white transition-colors hover:bg-white/20"
              >
                <CircularFlag
                  src={fromConfig.flagSrc}
                  alt={`${fromConfig.country} flag`}
                  size={22}
                />
                <span className="qc-numeric text-[12px] font-medium text-white">
                  {fromConfig.code}
                </span>
                <ChevronDown className="size-3.5 text-white/80" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Floating Swap Button */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <motion.button
              type="button"
              onClick={handleSwap}
              aria-label="Swap conversion currencies"
              animate={{ rotate: swapCount * 180 }}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              className="pointer-events-auto inline-flex size-[28px] cursor-pointer items-center justify-center rounded-full bg-white text-[#111319] shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-colors hover:bg-[#F5F5F5]"
            >
              <ArrowUpDown className="size-[14px]" strokeWidth={2} />
            </motion.button>
          </div>

          {/* Receiver gets */}
          <div
            className={cn(
              "flex flex-col gap-[6px] rounded-[10px] border bg-white/[0.06] px-[18px] pt-[12px] pb-[14px] transition-colors",
              activeField === "receive"
                ? "border-[#FC6E2D]"
                : "border-white/13",
            )}
          >
            <label
              htmlFor={`${converterId}-receive`}
              className="text-[13px] leading-[18px] font-medium text-[#FC6E2D]"
            >
              Receiver gets
            </label>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-baseline gap-[6px]">
                <span className="qc-numeric shrink-0 text-[20px] leading-[28px] text-white/55 sm:text-[22px]">
                  {toConfig.symbol}
                </span>
                <input
                  id={`${converterId}-receive`}
                  type="text"
                  inputMode="decimal"
                  aria-label="Conversion receiving amount"
                  value={receiveInput}
                  onFocus={() => {
                    playTap();
                    setActiveField("receive");
                    const clean = receiveInput.replace(/,/g, "");
                    setReceiveInput(clean === "0.00" ? "" : clean);
                  }}
                  onBlur={() => {
                    setActiveField(null);
                    setReceiveInput(
                      formatMoneyInput(parseNumericInput(receiveInput)),
                    );
                  }}
                  onChange={(e) => recalculateFromReceive(e.target.value)}
                  className="qc-numeric w-full min-w-0 bg-transparent text-[28px] leading-[36px] font-extrabold tracking-[-0.6px] text-white outline-none focus-visible:shadow-none sm:text-[32px] sm:leading-[40px]"
                />
              </div>

              <button
                type="button"
                onClick={() => openCurrencyWheel("receive")}
                aria-label={`Select receiving currency (${toConfig.code})`}
                className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/22 bg-white/12 px-2.5 text-white transition-colors hover:bg-white/20"
              >
                <CircularFlag
                  src={toConfig.flagSrc}
                  alt={`${toConfig.country} flag`}
                  size={22}
                />
                <span className="qc-numeric text-[12px] font-medium text-white">
                  {toConfig.code}
                </span>
                <ChevronDown className="size-3.5 text-white/80" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* Rate & Fee Breakdown */}
        <div className="flex flex-col gap-[12px]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-[12px]">
              <span className="inline-flex size-[36px] shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/8 text-white/90">
                <ArrowLeftRight className="size-[16px]" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-[1px]">
                <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] text-[#B8BDC7]">
                  <span>By exchange rate</span>
                  {pairIsLive && (
                    <span
                      title="Live Quick Collect rate"
                      className="inline-flex size-[6px] rounded-full bg-[#32D583]"
                    />
                  )}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${fromConfig.code}-${toConfig.code}-${mode}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 4 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{ duration: 0.16 }}
                    className="qc-numeric text-[14px] leading-[20px] font-extrabold text-white sm:text-[15px]"
                  >
                    1 {fromConfig.code} = {formatRate(currentRate)}{" "}
                    {toConfig.code}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                openRateModal({
                  initialStep: 1,
                  from: fromCurrency,
                  to: toCurrency,
                });
              }}
              className="shrink-0 cursor-pointer text-[13px] leading-[18px] text-white/86 underline underline-offset-4 transition-colors hover:text-[#FD9F6B]"
            >
              Live rates
            </button>
          </div>

          <div className="flex items-center gap-[12px]">
            <span className="inline-flex size-[36px] shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/8 text-white/90">
              <Tag className="size-[16px]" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-[1px]">
              <span className="text-[12px] leading-[16px] text-[#B8BDC7]">
                Transaction fee
              </span>
              <span className="qc-numeric text-[14px] leading-[20px] font-extrabold text-white sm:text-[15px]">
                {fromConfig.symbol}0.00
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Site-Wide Kinetic Scroll-Wheel Currency Picker */}
      <KineticWheelModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        title={
          pickerTarget === "send"
            ? "Select sending currency"
            : "Select receiving currency"
        }
        options={currencyWheelOptions}
        value={draftCurrency}
        onChange={(id) => setDraftCurrency(id as CurrencyCode)}
        onApply={handleApplyCurrency}
        summary={{
          key: draftCurrency,
          leading: (
            <CircularFlag
              src={draftConfig.flagSrc}
              alt={`${draftConfig.country} flag`}
              size={28}
            />
          ),
          primary: `${draftConfig.country} · ${draftConfig.code} (${draftConfig.symbol})`,
          secondary: draftConfig.name,
        }}
        applyLabel={t("modal.apply")}
        searchPlaceholder="Search currency (CAD, NGN, GBP, KES...)"
        noResultsLabel={t("modal.noResults")}
        closeAriaLabel={t("modal.close")}
        searchAriaLabel={t("modal.searchToggle")}
        itemSize="md"
      />
    </>
  );
}
