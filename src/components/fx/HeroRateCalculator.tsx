"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeftRight,
  ArrowUpDown,
  ChevronDown,
  Tag,
} from "lucide-react";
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

export interface HeroRateCalculatorProps {
  variant?: "hero" | "modal";
  initialFrom?: CurrencyCode;
  initialTo?: CurrencyCode;
  onRequestChangeCorridor?: () => void;
  className?: string;
}

export function HeroRateCalculator({
  variant = "hero",
  initialFrom,
  initialTo,
  onRequestChangeCorridor,
  className,
}: HeroRateCalculatorProps) {
  const { region, t } = useRegionI18n();
  const { getRate, convert, fetchPair, isPairLive, isPairLoading } =
    useFxRates();
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const toggleLayoutId = useId();

  const [mode, setMode] = useState<RateMode>("standard");
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>(
    initialFrom ?? region.currency,
  );
  const [toCurrency, setToCurrency] = useState<CurrencyCode>(
    initialTo ?? region.defaultReceiveCurrency,
  );
  const [sendInput, setSendInput] = useState<string>(() =>
    formatMoneyInput(getDefaultSendAmount(initialFrom ?? region.currency)),
  );
  const [receiveInput, setReceiveInput] = useState<string>(() =>
    formatMoneyInput(
      convert(
        getDefaultSendAmount(initialFrom ?? region.currency),
        initialFrom ?? region.currency,
        initialTo ?? region.defaultReceiveCurrency,
        "standard",
      ),
    ),
  );
  const [activeField, setActiveField] = useState<"send" | "receive" | null>(
    null,
  );
  const [swapCount, setSwapCount] = useState(0);
  const hasCustomAmountRef = useRef(false);

  // KineticWheelModal currency picker state
  const [pickerTarget, setPickerTarget] = useState<"send" | "receive" | null>(
    null,
  );
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(fromCurrency);

  const prevRegionCodeRef = useRef(region.code);

  // Sync defaults when user switches global Country in navbar (hero mode)
  useEffect(() => {
    if (variant !== "hero") return;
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
  }, [variant, region, mode, convert]);

  // Sync when modal props change
  useEffect(() => {
    if (variant !== "modal") return;
    const nextFrom = initialFrom ?? region.currency;
    const nextTo = initialTo ?? region.defaultReceiveCurrency;
    const nextAmount = getDefaultSendAmount(nextFrom);
    hasCustomAmountRef.current = false;
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);
    setSendInput(formatMoneyInput(nextAmount));
    setReceiveInput(
      formatMoneyInput(convert(nextAmount, nextFrom, nextTo, mode)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, initialFrom, initialTo]);

  // Fetch live rate from /api/rates whenever active corridor changes
  useEffect(() => {
    void fetchPair(fromCurrency, toCurrency);
  }, [fromCurrency, toCurrency, fetchPair]);

  const currentRate = useMemo(
    () => getRate(fromCurrency, toCurrency, mode),
    [getRate, fromCurrency, toCurrency, mode],
  );
  const pairIsLive = isPairLive(fromCurrency, toCurrency);
  const pairIsLoading = isPairLoading(fromCurrency, toCurrency);

  // Keep output amount synced seamlessly whenever the live API rate arrives or updates
  useEffect(() => {
    if (activeField === "receive") {
      const numericReceive = parseNumericInput(receiveInput);
      const nextSend = currentRate > 0 ? numericReceive / currentRate : 0;
      setSendInput(formatMoneyInput(nextSend));
    } else {
      const numericSend = parseNumericInput(sendInput);
      setReceiveInput(formatMoneyInput(numericSend * currentRate));
    }
    // Intentionally triggered only when the resolved exchange rate updates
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
      const converted = convert(numeric, nextFrom, nextTo, nextMode);
      setReceiveInput(formatMoneyInput(converted));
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
      const sendNumeric = rate > 0 ? numeric / rate : 0;
      setSendInput(formatMoneyInput(sendNumeric));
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
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);

    const numericSend = hasCustomAmountRef.current
      ? parseNumericInput(sendInput)
      : getDefaultSendAmount(nextFrom);
    if (!hasCustomAmountRef.current) {
      setSendInput(formatMoneyInput(numericSend));
    }
    setReceiveInput(
      formatMoneyInput(
        convert(numericSend, nextFrom, nextTo, mode),
      ),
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
      const nextTo =
        nextFrom === toCurrency ? fromCurrency : toCurrency;
      const numericSend = hasCustomAmountRef.current
        ? parseNumericInput(sendInput)
        : getDefaultSendAmount(nextFrom);
      setFromCurrency(nextFrom);
      setToCurrency(nextTo);
      if (!hasCustomAmountRef.current) {
        setSendInput(formatMoneyInput(numericSend));
      }
      setReceiveInput(
        formatMoneyInput(
          convert(numericSend, nextFrom, nextTo, mode),
        ),
      );
    } else {
      const nextTo = draftCurrency;
      const nextFrom =
        nextTo === fromCurrency ? toCurrency : fromCurrency;
      const numericSend = hasCustomAmountRef.current
        ? parseNumericInput(sendInput)
        : getDefaultSendAmount(nextFrom);
      setFromCurrency(nextFrom);
      setToCurrency(nextTo);
      if (!hasCustomAmountRef.current) {
        setSendInput(formatMoneyInput(numericSend));
      }
      setReceiveInput(
        formatMoneyInput(
          convert(numericSend, nextFrom, nextTo, mode),
        ),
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
        className={cn(
          "relative flex w-full flex-col",
          variant === "hero"
            ? "rounded-none border-0 bg-transparent p-0 sm:rounded-[20px] sm:border sm:border-white/10 sm:bg-[#15171F] sm:p-6"
            : "rounded-[20px] border border-white/10 bg-[#15171F] p-5 sm:p-6",
          className,
        )}
      >
        {/* Standard / Promo Segmented Pill */}
        <div className="mx-auto flex h-[44px] items-center rounded-full border border-white/9 bg-[#0D0F15] p-1">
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
                    layoutId={`qc-rate-mode-${toggleLayoutId}`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : qcSpring.snappy
                    }
                    className="absolute inset-0 rounded-full bg-white shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.06)]"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 transition-colors",
                    isActive ? "font-bold text-black" : "text-[#A3A3A3]",
                  )}
                >
                  {tab === "standard" ? t("calc.standard") : t("calc.promo")}
                </span>
              </button>
            );
          })}
        </div>

        {/* Input Stack + Floating Swap Button */}
        <div className="relative mt-[16px] flex flex-col gap-[11px]">
          {/* You sending */}
          <div
            className={cn(
              "relative flex min-h-[96px] items-center justify-between gap-2.5 rounded-[12px] border bg-[#0A0C12] px-4 py-3.5 transition-colors sm:min-h-[100px] sm:gap-3 sm:rounded-[10px] sm:bg-[#0D0F15] sm:px-[17px] sm:py-[14px]",
              activeField === "send" ? "border-[#FC4E04]" : "border-white/10 sm:border-white/8",
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label
                htmlFor={`${toggleLayoutId}-send`}
                className="text-[12px] leading-[18px] text-[#FC4E04]"
              >
                {t("calc.youSending")}
              </label>
              <div className="flex min-w-0 items-baseline gap-1 sm:gap-[6px]">
                <span className="qc-numeric shrink-0 text-[20px] leading-[28px] font-semibold text-[#A3A3A3] sm:text-[22px] sm:leading-[28px]">
                  {fromConfig.symbol}
                </span>
                <input
                  id={`${toggleLayoutId}-send`}
                  type="text"
                  inputMode="decimal"
                  aria-label="Amount you are sending"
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
                  className="qc-numeric w-full min-w-0 bg-transparent text-[28px] leading-[34px] font-extrabold tracking-[-0.6px] text-white outline-none placeholder:text-white/30 focus-visible:shadow-none sm:text-[34px] sm:leading-[42px] sm:tracking-[-0.7px]"
                  placeholder="0.00"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => openCurrencyWheel("send")}
              aria-label={`Change sending currency (${fromConfig.code})`}
              className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-2 text-[#111319] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:h-[36px] sm:gap-1.5 sm:px-2.5"
            >
              <CircularFlag
                src={fromConfig.flagSrc}
                alt={`${fromConfig.country} flag`}
                size={22}
              />
              <span className="qc-numeric text-[12px] font-bold tracking-[0.2px] text-[#4D4D4D]">
                {fromConfig.code}
              </span>
              <ChevronDown className="size-3.5 text-[#4D4D4D]" strokeWidth={2} />
            </button>
          </div>

          {/* Floating Centered Swap Button */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <motion.button
              type="button"
              onClick={handleSwap}
              aria-label="Swap sending and receiving currencies"
              animate={{ rotate: swapCount * 180 }}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              className="pointer-events-auto inline-flex size-[36px] cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#111319] shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#F5F5F5]"
            >
              <ArrowUpDown className="size-[16px]" strokeWidth={1.85} />
            </motion.button>
          </div>

          {/* Receiver gets */}
          <div
            className={cn(
              "relative flex min-h-[96px] items-center justify-between gap-2.5 rounded-[12px] border bg-[#0A0C12] px-4 py-3.5 transition-colors sm:min-h-[100px] sm:gap-3 sm:rounded-[10px] sm:bg-[#0D0F15] sm:px-[17px] sm:py-[14px]",
              activeField === "receive" ? "border-[#FC4E04]" : "border-white/10 sm:border-white/8",
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label
                htmlFor={`${toggleLayoutId}-receive`}
                className="text-[12px] leading-[18px] text-[#FC4E04]"
              >
                {t("calc.receiverGets")}
              </label>
              <div className="flex min-w-0 items-baseline gap-1 sm:gap-[6px]">
                <span className="qc-numeric shrink-0 text-[20px] leading-[28px] font-extrabold text-[#A3A3A3] sm:text-[22px] sm:leading-[28px]">
                  {toConfig.symbol}
                </span>
                <input
                  id={`${toggleLayoutId}-receive`}
                  type="text"
                  inputMode="decimal"
                  aria-label="Amount receiver gets"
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
                  className="qc-numeric w-full min-w-0 bg-transparent text-[28px] leading-[34px] font-extrabold tracking-[-0.6px] text-white outline-none placeholder:text-white/30 focus-visible:shadow-none sm:text-[34px] sm:leading-[42px] sm:tracking-[-0.7px]"
                  placeholder="0.00"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => openCurrencyWheel("receive")}
              aria-label={`Change receiving currency (${toConfig.code})`}
              className="inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-2 text-[#111319] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:h-[36px] sm:gap-1.5 sm:px-2.5"
            >
              <CircularFlag
                src={toConfig.flagSrc}
                alt={`${toConfig.country} flag`}
                size={22}
              />
              <span className="qc-numeric text-[12px] font-bold tracking-[0.2px] text-[#4D4D4D]">
                {toConfig.code}
              </span>
              <ChevronDown className="size-3.5 text-[#4D4D4D]" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Rate & Fee Breakdown */}
        <div className="mt-[18px] flex flex-col gap-[14px]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-[12px]">
              <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/85">
                <ArrowLeftRight className="size-[17px]" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-[2px]">
                <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] text-[#A3A3A3]">
                  <span>{t("calc.byExchangeRate")}</span>
                  {pairIsLive && (
                    <span
                      title="Live Quick Collect rate"
                      className="inline-flex size-[6px] rounded-full bg-[#32D583]"
                    />
                  )}
                </span>
                <span
                  className={cn(
                    "qc-numeric text-[15px] leading-[20px] font-extrabold text-white transition-opacity",
                    pairIsLoading && "opacity-70",
                  )}
                >
                  1 {fromConfig.code} = {formatRate(currentRate)}{" "}
                  {toConfig.code}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                if (variant === "modal" && onRequestChangeCorridor) {
                  onRequestChangeCorridor();
                } else {
                  openRateModal({
                    initialStep: 1,
                    from: fromCurrency,
                    to: toCurrency,
                  });
                }
              }}
              className="shrink-0 cursor-pointer text-[13px] leading-[18px] text-white underline underline-offset-4 transition-colors hover:text-[#FD9F6B]"
            >
              {variant === "modal"
                ? t("calc.liveRates")
                : t("calc.seeLiveRates")}
            </button>
          </div>

          <div className="flex items-center gap-[12px]">
            <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/85">
              <Tag className="size-[17px]" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-[2px]">
              <span className="text-[12px] leading-[16px] text-[#A3A3A3]">
                {t("calc.transactionFee")}
              </span>
              <span className="qc-numeric text-[15px] leading-[20px] font-extrabold text-white">
                {fromConfig.symbol}0.00
              </span>
            </div>
          </div>
        </div>

        {/* Primary Brand Orange Pill CTA */}
        <motion.button
          type="button"
          onClick={() => {
            playConfirm();
            openDownloadModal();
          }}
          whileHover={
            prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }
          }
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 14,
            mass: 0.7,
          }}
          className="group mt-[22px] inline-flex h-[50px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-full bg-[#FC4E04] px-6 text-[16px] leading-[24px] font-normal text-white shadow-[0_8px_22px_rgba(252,78,4,0.28)] transition-colors hover:bg-[#E04300]"
        >
          <span>
            {variant === "modal"
              ? t("calc.sendMoneyNow")
              : t("calc.getAppNow")}
          </span>
          <Image
            src="/icons/arrow-circle-right-light.svg"
            alt=""
            width={24}
            height={24}
            aria-hidden="true"
            className={cn(
              "size-[24px] shrink-0",
              !prefersReducedMotion &&
                "transition-transform duration-300 ease-out group-hover:translate-x-1",
            )}
            unoptimized
          />
        </motion.button>
      </div>

      {/* Site-Wide Kinetic Scroll-Wheel Currency Selector Modal */}
      <KineticWheelModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        title={
          pickerTarget === "send"
            ? t("calc.selectSendingCurrency")
            : t("calc.selectReceivingCurrency")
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
        searchPlaceholder={t("calc.searchCurrencyPlaceholder")}
        noResultsLabel={t("modal.noResults")}
        closeAriaLabel={t("modal.close")}
        searchAriaLabel={t("modal.searchToggle")}
        itemSize="md"
      />
    </>
  );
}
