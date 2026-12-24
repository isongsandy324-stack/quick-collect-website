"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
import { DownloadAppButton } from "@/components/ui/DownloadAppButton";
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

export interface LightRateCalculatorCardProps {
  /** Optional external currency selection trigger (e.g. from the scrolling currency strip) */
  externalFromCurrency?: CurrencyCode | null;
  externalFromNonce?: number;
  className?: string;
}

/**
 * Floating White Live Rate Calculator Card (Figma 525:1564)
 * - Wired 100% to live Quick Collect exchange rates via useFxRates()
 * - Syncs defaults to active navbar Country context (RegionI18nContext)
 * - Uses site-wide <KineticWheelModal /> for sending/receiving currency selection
 * - Underlined "See Live Rates" opens the 2-Step RateCalculatorModal
 */
export function LightRateCalculatorCard({
  externalFromCurrency,
  externalFromNonce = 0,
  className,
}: LightRateCalculatorCardProps) {
  const { region, t } = useRegionI18n();
  const { getRate, convert, fetchPair, isPairLive, isPairLoading } =
    useFxRates();
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const toggleLayoutId = useId();

  const [mode, setMode] = useState<RateMode>("promo");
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
        "promo",
      ),
    ),
  );
  const [activeField, setActiveField] = useState<"send" | "receive" | null>(
    null,
  );
  const [swapCount, setSwapCount] = useState(0);
  const hasCustomAmountRef = useRef(false);

  // KineticWheelModal state
  const [pickerTarget, setPickerTarget] = useState<"send" | "receive" | null>(
    null,
  );
  const [draftCurrency, setDraftCurrency] =
    useState<CurrencyCode>(fromCurrency);

  const prevRegionCodeRef = useRef(region.code);

  // Sync defaults when user switches global Country in navbar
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

  // Apply external currency selection from scrolling strip pills
  useEffect(() => {
    if (!externalFromCurrency || externalFromNonce === 0) return;
    const nextFrom = externalFromCurrency;
    const nextTo: CurrencyCode =
      nextFrom === toCurrency
        ? nextFrom === "NGN"
          ? "CAD"
          : "NGN"
        : toCurrency;
    const numericSend = hasCustomAmountRef.current
      ? parseNumericInput(sendInput) || getDefaultSendAmount(nextFrom)
      : getDefaultSendAmount(nextFrom);
    setFromCurrency(nextFrom);
    setToCurrency(nextTo);
    if (!hasCustomAmountRef.current) {
      setSendInput(formatMoneyInput(numericSend));
    }
    setReceiveInput(
      formatMoneyInput(convert(numericSend, nextFrom, nextTo, mode)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalFromCurrency, externalFromNonce]);

  // Fetch live Quick Collect rate whenever corridor changes
  useEffect(() => {
    void fetchPair(fromCurrency, toCurrency);
  }, [fromCurrency, toCurrency, fetchPair]);

  const currentRate = useMemo(
    () => getRate(fromCurrency, toCurrency, mode),
    [getRate, fromCurrency, toCurrency, mode],
  );
  const pairIsLive = isPairLive(fromCurrency, toCurrency);
  const pairIsLoading = isPairLoading(fromCurrency, toCurrency);

  // Keep output amount synced seamlessly whenever live rate arrives or refreshes
  useEffect(() => {
    if (activeField === "receive") {
      const numericReceive = parseNumericInput(receiveInput);
      const nextSend = currentRate > 0 ? numericReceive / currentRate : 0;
      setSendInput(formatMoneyInput(nextSend));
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
        className={cn(
          "relative flex w-full max-w-[520px] flex-col items-center gap-[22px] rounded-[32px] border border-white/35 bg-white px-5 py-7 text-[#111319] shadow-[0_28px_72px_-8px_rgba(0,0,0,0.48)] sm:px-[28px] sm:py-[32px]",
          className,
        )}
      >
        {/* Promo / Standard Segmented Toggle (Figma 525:1565) */}
        <div className="flex items-center gap-[4px] rounded-full border border-[#E5E5EA] bg-[#F5F5F7] p-[4px]">
          {(["promo", "standard"] as const).map((tab) => {
            const isActive = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleModeChange(tab)}
                className="relative flex cursor-pointer items-center justify-center rounded-full px-[22px] py-[9px] text-[14px] leading-[1.2] outline-none sm:px-[24px]"
              >
                {isActive && (
                  <motion.span
                    layoutId={`qc-it-rate-mode-${toggleLayoutId}`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : qcSpring.snappy
                    }
                    className="absolute inset-0 rounded-full bg-[#111319]"
                  />
                )}
                <span
                  className={cn(
                    "relative z-10 font-bold transition-colors",
                    isActive ? "text-white" : "text-[#52525B]",
                  )}
                >
                  {tab === "promo" ? t("calc.promo") : t("calc.standard")}
                </span>
              </button>
            );
          })}
        </div>

        {/* Currency Input Wells + Floating Swap Button (Figma 525:1627) */}
        <div className="relative flex w-full flex-col gap-[14px]">
          {/* Well · You send */}
          <div
            className={cn(
              "flex w-full flex-col gap-[10px] rounded-[20px] border bg-[#F5F5F7] py-[20px] pr-[16px] pl-[20px] transition-colors sm:py-[22px]",
              activeField === "send"
                ? "border-[#FC4E04] bg-white"
                : "border-[#E5E5EA]",
            )}
          >
            <label
              htmlFor={`${toggleLayoutId}-send`}
              className="text-[13px] leading-[1.2] font-normal text-[#666B7A]"
            >
              {t("calc.youSend")}
            </label>
            <div className="flex items-center justify-between gap-3">
              <input
                id={`${toggleLayoutId}-send`}
                type="text"
                inputMode="decimal"
                aria-label="Amount you send"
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
                className="qc-numeric w-full min-w-0 bg-transparent text-[26px] leading-[1.15] font-extrabold tracking-[-0.8px] text-[#111319] outline-none placeholder:text-[#A3A3A3] focus-visible:shadow-none sm:text-[30px]"
                placeholder="0.00"
              />

              <button
                type="button"
                onClick={() => openCurrencyWheel("send")}
                aria-label={`Select sending currency (${fromConfig.code})`}
                className="inline-flex shrink-0 cursor-pointer items-center gap-[8px] rounded-full border border-[#E5E5EA] bg-white py-[7px] pr-[12px] pl-[8px] transition-colors hover:border-[#D4D4D8] active:scale-[0.98]"
              >
                <CircularFlag
                  src={fromConfig.flagSrc}
                  alt={`${fromConfig.country} flag`}
                  size={24}
                />
                <span className="qc-numeric text-[15px] leading-[1.2] font-bold tracking-[0.2px] text-[#111319]">
                  {fromConfig.code}
                </span>
                <ChevronDown
                  className="size-[14px] text-[#52525B]"
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>

          {/* Floating Centered Swap Button (Figma 520:3000) */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
            <motion.button
              type="button"
              onClick={handleSwap}
              aria-label="Swap sending and receiving currencies"
              animate={{ rotate: swapCount * 180 }}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : qcSpring.snappy
              }
              className="pointer-events-auto inline-flex size-[36px] cursor-pointer items-center justify-center rounded-full border border-[#E5E5EA] bg-white text-[#111319] shadow-[0_4px_14px_rgba(0,0,0,0.08)] transition-colors hover:bg-[#FAFAFA]"
            >
              <ArrowUpDown className="size-[16px]" strokeWidth={1.85} />
            </motion.button>
          </div>

          {/* Well · Recipient gets */}
          <div
            className={cn(
              "flex w-full flex-col gap-[10px] rounded-[20px] border bg-[#F5F5F7] py-[20px] pr-[16px] pl-[20px] transition-colors sm:py-[22px]",
              activeField === "receive"
                ? "border-[#FC4E04] bg-white"
                : "border-[#E5E5EA]",
            )}
          >
            <label
              htmlFor={`${toggleLayoutId}-receive`}
              className="text-[13px] leading-[1.2] font-normal text-[#666B7A]"
            >
              {t("calc.recipientGets")}
            </label>
            <div className="flex items-center justify-between gap-3">
              <input
                id={`${toggleLayoutId}-receive`}
                type="text"
                inputMode="decimal"
                aria-label="Amount recipient gets"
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
                className="qc-numeric w-full min-w-0 bg-transparent text-[26px] leading-[1.15] font-extrabold tracking-[-0.8px] text-[#111319] outline-none placeholder:text-[#A3A3A3] focus-visible:shadow-none sm:text-[30px]"
                placeholder="0.00"
              />

              <button
                type="button"
                onClick={() => openCurrencyWheel("receive")}
                aria-label={`Select receiving currency (${toConfig.code})`}
                className="inline-flex shrink-0 cursor-pointer items-center gap-[8px] rounded-full border border-[#E5E5EA] bg-white py-[7px] pr-[12px] pl-[8px] transition-colors hover:border-[#D4D4D8] active:scale-[0.98]"
              >
                <CircularFlag
                  src={toConfig.flagSrc}
                  alt={`${toConfig.country} flag`}
                  size={24}
                />
                <span className="qc-numeric text-[15px] leading-[1.2] font-bold tracking-[0.2px] text-[#111319]">
                  {toConfig.code}
                </span>
                <ChevronDown
                  className="size-[14px] text-[#52525B]"
                  strokeWidth={2}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Rate & Fee Breakdown (Figma 525:1661) */}
        <div className="flex w-full flex-col gap-[18px] px-[2px] py-[4px]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-[12px]">
              <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-[#E5E5EA] bg-[#FAFAFA] text-[#111319]">
                <ArrowLeftRight className="size-[16px]" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-[2px]">
                <span className="inline-flex items-center gap-1.5 text-[12px] leading-[1.2] text-[#666B7A]">
                  <span>{t("calc.exchangeRate")}</span>
                  {pairIsLive && (
                    <span
                      title="Live Quick Collect rate"
                      className="inline-flex size-[6px] rounded-full bg-[#12B76A]"
                    />
                  )}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${fromConfig.code}-${toConfig.code}-${formatRate(currentRate)}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 3 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -3 }
                    }
                    transition={{ duration: 0.14 }}
                    className={cn(
                      "qc-numeric text-[15px] leading-[1.2] font-bold tracking-[-0.2px] text-[#111319] transition-opacity",
                      pairIsLoading && "opacity-65",
                    )}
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
              className="shrink-0 cursor-pointer text-[13px] leading-[18px] text-[#525252] underline underline-offset-4 transition-colors hover:text-[#D43B00]"
            >
              {t("calc.seeLiveRates")}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-[12px]">
              <span className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-[#E5E5EA] bg-[#FAFAFA] text-[#111319]">
                <Tag className="size-[16px]" strokeWidth={1.75} />
              </span>
              <div className="flex flex-col gap-[2px]">
                <span className="text-[12px] leading-[1.2] text-[#666B7A]">
                  {t("calc.transferFee")}
                </span>
                <span className="qc-numeric text-[15px] leading-[1.2] font-bold tracking-[-0.2px] text-[#111319]">
                  {fromConfig.symbol}0.00
                </span>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center rounded-full bg-[#F5F5F7] px-[10px] py-[5px] text-[12px] leading-[1.2] font-bold text-[#52525B]">
              {t("calc.arrivesInMinutes")}
            </span>
          </div>
        </div>

        {/* Full-Width Primary CTA (Figma 520:2988) */}
        <DownloadAppButton
          label={t("calc.getAppNow")}
          showArrow
          onClick={() => {
            playConfirm();
            openDownloadModal();
          }}
          className="h-[50px] w-full text-[16px] leading-[24px] font-normal"
        />
      </div>

      {/* Site-Wide Kinetic Scroll-Wheel Currency Picker */}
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
