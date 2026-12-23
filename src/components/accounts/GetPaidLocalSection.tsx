"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { ChapterSection } from "@/components/layout/ChapterSection";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { ArrowRightNudgeIcon } from "@/components/icons/ArrowRightNudgeIcon";
import type { AnimatedIconHandle } from "@/components/icons/types";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { useModals } from "@/context/ModalContext";
import { useTactileSound } from "@/hooks/useTactileSound";
import { useCenterViewportTrigger } from "@/hooks/useCenterViewportTrigger";
import type { TranslationKey } from "@/lib/i18n";
import type { CurrencyCode } from "@/lib/regions";
import { qcEase, qcSpring } from "@/tokens/motion-presets";
import { cn } from "@/lib/utils";

type WalletPassCode = "CAD" | "USD" | "GBP" | "EUR" | "NGN";

interface WalletDetailRow {
  labelKey: TranslationKey;
  value?: string;
  skeletonWidthClass?: string;
}

interface WalletPassData {
  code: WalletPassCode;
  country: string;
  flagSrc: string;
  railKey: TranslationKey;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  walletHeader: string;
  isInterac?: boolean;
  rows: WalletDetailRow[];
}

const WALLET_ORDER: WalletPassCode[] = ["CAD", "USD", "GBP", "EUR", "NGN"];

const WALLET_PASSES: Record<WalletPassCode, WalletPassData> = {
  CAD: {
    code: "CAD",
    country: "Canada",
    flagSrc: "/flags/ca.svg",
    railKey: "accounts.local.cadRail",
    titleKey: "accounts.local.cadTitle",
    descKey: "accounts.local.cadDesc",
    walletHeader: "Interac",
    isInterac: true,
    rows: [
      {
        labelKey: "accounts.local.labelEmailAddress",
        value: "josephine@quickcollects.com",
      },
    ],
  },
  USD: {
    code: "USD",
    country: "United States",
    flagSrc: "/flags/us.svg",
    railKey: "accounts.local.usdRail",
    titleKey: "accounts.local.usdTitle",
    descKey: "accounts.local.usdDesc",
    walletHeader: "USD Wallet",
    rows: [
      {
        labelKey: "accounts.local.labelAccountHolder",
        value: "Josephine Adeyemi",
      },
      {
        labelKey: "accounts.local.labelAccountNumber",
        skeletonWidthClass: "w-[132px]",
      },
      {
        labelKey: "accounts.local.labelRoutingNumber",
        skeletonWidthClass: "w-[92px]",
      },
      {
        labelKey: "accounts.local.labelAccountType",
        skeletonWidthClass: "w-[164px]",
      },
    ],
  },
  GBP: {
    code: "GBP",
    country: "United Kingdom",
    flagSrc: "/flags/gb.svg",
    railKey: "accounts.local.gbpRail",
    titleKey: "accounts.local.gbpTitle",
    descKey: "accounts.local.gbpDesc",
    walletHeader: "GBP Wallet",
    rows: [
      {
        labelKey: "accounts.local.labelAccountHolder",
        value: "Josephine Adeyemi",
      },
      {
        labelKey: "accounts.local.labelAccountNumber",
        skeletonWidthClass: "w-[122px]",
      },
      {
        labelKey: "accounts.local.labelSortCode",
        skeletonWidthClass: "w-[82px]",
      },
      {
        labelKey: "accounts.local.labelSwiftIban",
        skeletonWidthClass: "w-[172px]",
      },
    ],
  },
  EUR: {
    code: "EUR",
    country: "Europe",
    flagSrc: "/flags/eu.svg",
    railKey: "accounts.local.eurRail",
    titleKey: "accounts.local.eurTitle",
    descKey: "accounts.local.eurDesc",
    walletHeader: "EUR Wallet",
    rows: [
      {
        labelKey: "accounts.local.labelAccountHolder",
        value: "Josephine Adeyemi",
      },
      {
        labelKey: "accounts.local.labelIban",
        skeletonWidthClass: "w-[166px]",
      },
      {
        labelKey: "accounts.local.labelBicSwift",
        skeletonWidthClass: "w-[96px]",
      },
      {
        labelKey: "accounts.local.labelSettlementRail",
        skeletonWidthClass: "w-[130px]",
      },
    ],
  },
  NGN: {
    code: "NGN",
    country: "Nigeria",
    flagSrc: "/flags/ng.svg",
    railKey: "accounts.local.ngnRail",
    titleKey: "accounts.local.ngnTitle",
    descKey: "accounts.local.ngnDesc",
    walletHeader: "NGN Wallet",
    rows: [
      {
        labelKey: "accounts.local.labelBankName",
        skeletonWidthClass: "w-[144px]",
      },
      {
        labelKey: "accounts.local.labelAccountNumber",
        skeletonWidthClass: "w-[98px]",
      },
      {
        labelKey: "accounts.local.labelAccountName",
        skeletonWidthClass: "w-[160px]",
      },
    ],
  },
};

/**
 * 5 Left-to-Right Fanned Deck Slot Positions (exact Figma 601:1866–601:2119 choreography)
 */
const FAN_SLOTS = [
  {
    x: 0,
    y: 0,
    rotate: -1.8,
    scale: 1,
    zIndex: 50,
    veilOpacity: 0,
    bg: "#221B19",
    border: "rgba(252, 78, 4, 0.48)",
  },
  {
    x: 186,
    y: 18,
    rotate: 1.4,
    scale: 0.96,
    zIndex: 40,
    veilOpacity: 0.14,
    bg: "#1B1E29",
    border: "rgba(255, 255, 255, 0.17)",
  },
  {
    x: 342,
    y: 34,
    rotate: 3.8,
    scale: 0.92,
    zIndex: 30,
    veilOpacity: 0.25,
    bg: "#181B25",
    border: "rgba(255, 255, 255, 0.14)",
  },
  {
    x: 486,
    y: 52,
    rotate: 6.4,
    scale: 0.88,
    zIndex: 20,
    veilOpacity: 0.36,
    bg: "#161922",
    border: "rgba(255, 255, 255, 0.12)",
  },
  {
    x: 618,
    y: 72,
    rotate: 9.0,
    scale: 0.84,
    zIndex: 10,
    veilOpacity: 0.48,
    bg: "#14161E",
    border: "rgba(255, 255, 255, 0.10)",
  },
] as const;

const PAYOUT_NOTIFICATION_BODY_KEYS: TranslationKey[] = [
  "accounts.local.notif1Body",
  "accounts.local.notif2Body",
  "accounts.local.notif3Body",
];

interface OrbitBrand {
  name: string;
  angleDeg: number;
  bgClass: string;
  borderClass: string;
  logoSrc?: string;
  logoClass?: string;
  isPayoneer?: boolean;
  isToptal?: boolean;
}

/**
 * 6 Official Freelance & Contractor Brand Medallions placed evenly every 60° around the orbit
 */
const ORBIT_BRANDS: OrbitBrand[] = [
  {
    name: "Upwork",
    angleDeg: -90,
    bgClass: "bg-[#14A800]",
    borderClass: "border-white/25",
    logoSrc: "/images/accounts/brands/upwork.svg",
    logoClass: "size-[32px]",
  },
  {
    name: "Deel",
    angleDeg: -30,
    bgClass: "bg-white",
    borderClass: "border-white",
    logoSrc: "/images/accounts/brands/deel.svg",
    logoClass: "h-[17px] w-[40px]",
  },
  {
    name: "Stripe",
    angleDeg: 30,
    bgClass: "bg-[#635BFF]",
    borderClass: "border-white/25",
    logoSrc: "/images/accounts/brands/stripe.svg",
    logoClass: "size-[26px]",
  },
  {
    name: "Payoneer",
    angleDeg: 90,
    bgClass: "bg-white",
    borderClass: "border-white",
    isPayoneer: true,
  },
  {
    name: "Fiverr",
    angleDeg: 150,
    bgClass: "bg-[#1DBF73]",
    borderClass: "border-white/25",
    logoSrc: "/images/accounts/brands/fiverr.svg",
    logoClass: "size-[30px]",
  },
  {
    name: "Toptal",
    angleDeg: 210,
    bgClass: "bg-white",
    borderClass: "border-white",
    logoSrc: "/images/accounts/brands/toptal.svg",
    isToptal: true,
  },
];

function isWalletPassCode(code: string): code is WalletPassCode {
  return (WALLET_ORDER as string[]).includes(code);
}

/**
 * Accounts · Section 2 — Get Paid Like a Local (Figma 591:1743)
 * - Upper Stage: 5-Card Interactive Fanned Wallet Stack synced to active Country context
 * - Lower Stage: 3-Pillar Benefits (Faster Payouts, Tactile Zero-Friction Toggle, 360° Freelance Brand Orbit)
 */
export function GetPaidLocalSection() {
  const { region, t } = useRegionI18n();
  const { openDownloadModal, openRateModal } = useModals();
  const { playTap, playConfirm } = useTactileSound();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const headerArrowRef = useRef<AnimatedIconHandle | null>(null);
  const ratesArrowRef = useRef<AnimatedIconHandle | null>(null);
  const benefitsTrigger = useCenterViewportTrigger<HTMLDivElement>({
    rootMargin: "-15% 0px -15% 0px",
  });

  // Active wallet pass defaults to visitor's active Country currency (CAD/USD/GBP/EUR/NGN)
  const [activeWallet, setActiveWallet] = useState<WalletPassCode>(() =>
    isWalletPassCode(region.currency) ? region.currency : "CAD",
  );
  const [hoveredRearCode, setHoveredRearCode] =
    useState<WalletPassCode | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Benefit 01 interactive notification cycler
  const [payoutIndex, setPayoutIndex] = useState(0);
  // Benefit 02 interactive tactile hardware switch
  const [switchEnabled, setSwitchEnabled] = useState(true);
  // Benefit 03 hovered brand tooltip
  const [hoveredBrand, setHoveredBrand] = useState<string | null>(null);

  const prevRegionCurrencyRef = useRef(region.currency);

  // Shuffle visitor's local pass to the front-left focal slot when navbar Country changes
  useEffect(() => {
    if (prevRegionCurrencyRef.current === region.currency) return;
    prevRegionCurrencyRef.current = region.currency;
    if (isWalletPassCode(region.currency)) {
      setActiveWallet(region.currency);
    }
  }, [region.currency]);

  // Listen for hero currency pill jumps
  useEffect(() => {
    const onSelectEvent = (e: Event) => {
      const code = (e as CustomEvent<{ code?: string }>).detail?.code;
      if (code && isWalletPassCode(code)) {
        setActiveWallet(code);
      }
    };
    window.addEventListener("qc:accounts-select-wallet", onSelectEvent);
    return () =>
      window.removeEventListener("qc:accounts-select-wallet", onSelectEvent);
  }, []);

  // Auto-cycle Benefit 01 payout toast while centered in viewport
  useEffect(() => {
    if (!benefitsTrigger.shouldAnimate || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setPayoutIndex((i) => (i + 1) % PAYOUT_NOTIFICATION_BODY_KEYS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [benefitsTrigger.shouldAnimate, prefersReducedMotion]);

  // Compute cyclic fan order starting from activeWallet at slot 0
  const orderedCodes = useMemo<WalletPassCode[]>(() => {
    const startIdx = WALLET_ORDER.indexOf(activeWallet);
    if (startIdx < 0) return WALLET_ORDER;
    return [
      ...WALLET_ORDER.slice(startIdx),
      ...WALLET_ORDER.slice(0, startIdx),
    ];
  }, [activeWallet]);

  const handleSelectWallet = (code: WalletPassCode) => {
    if (code === activeWallet) return;
    playTap();
    setHoveredRearCode(null);
    setActiveWallet(code);
  };

  const handleCopyDemo = (key: string, textToCopy?: string) => {
    playConfirm();
    if (textToCopy && typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1400);
  };

  const activePayoutBodyKey = PAYOUT_NOTIFICATION_BODY_KEYS[payoutIndex];

  return (
    <ChapterSection
      id="get-paid-like-a-local"
      theme="light"
      mode="curtain"
      zIndex={20}
      className="border-t border-black/6 bg-white pt-[116px] pb-24 text-[#111319] lg:pt-[128px] lg:pb-[112px]"
    >
      <div className="qc-container flex flex-col gap-[36px] lg:gap-[40px]">
        {/* ===============================================================
            SECTION HEADER ROW (Figma 591:1744)
            =============================================================== */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-[12px]">
            <h2 className="text-[36px] leading-[1.04] font-extrabold tracking-[-1.2px] text-[#111319] sm:text-[46px] lg:text-[54px] lg:tracking-[-1.8px]">
              {t("accounts.local.title")}
            </h2>
            <p className="max-w-[580px] text-[16px] leading-[1.48] font-normal text-[#52525B] sm:text-[17px]">
              {t("accounts.local.subtitle")}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => {
              playConfirm();
              openDownloadModal();
            }}
            onMouseEnter={() => headerArrowRef.current?.startAnimation()}
            onMouseLeave={() => headerArrowRef.current?.stopAnimation()}
            whileHover={
              prefersReducedMotion ? undefined : { y: -2, scale: 1.025 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={qcSpring.snappy}
            className="inline-flex h-[48px] shrink-0 cursor-pointer items-center gap-[10px] rounded-full bg-[#FC4E04] pr-[22px] pl-[26px] text-[14px] leading-[1.2] font-normal text-white shadow-[0_8px_22px_rgba(252,78,4,0.26)] transition-colors hover:bg-[#E04300]"
          >
            <span>{t("accounts.local.openAccountCta")}</span>
            <ArrowRightNudgeIcon
              ref={headerArrowRef}
              size={15}
              color="#FFFFFF"
              trigger="manual"
            />
          </motion.button>
        </div>

        {/* ===============================================================
            UPPER STAGE · 5-Card Interactive Fanned Wallet Stack (591:1761)
            =============================================================== */}
        <div className="relative flex w-full flex-col items-center justify-between overflow-hidden rounded-[28px] border border-white/8 bg-[#111319] px-5 pt-8 pb-9 text-white sm:px-8 lg:h-[804px] lg:rounded-[32px] lg:pt-[37px] lg:pb-[38px]">
          {/* Warm Top Atmospheric Glow + Concentric Orbit Hairlines */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 58% 58% at 50% 0%, rgba(252, 78, 4, 0.22) 0%, rgba(252, 78, 4, 0.06) 46%, rgba(17, 19, 25, 0) 80%)",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[360px] select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[210px] left-1/2 hidden size-[820px] -translate-x-1/2 rounded-full border border-white/[0.045] select-none lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[330px] left-1/2 hidden size-[560px] -translate-x-1/2 rounded-full border border-white/[0.05] select-none lg:block"
          />

          {/* Top 5-Currency Filter Bar (CAD · USD · GBP · EUR · NGN · Figma 601:1787) */}
          <div
            role="tablist"
            aria-label="Select local account pass"
            className="relative z-30 flex flex-wrap items-center justify-center gap-[6px] rounded-full border border-white/10 bg-white/[0.05] p-[6px] sm:gap-[8px]"
          >
            {WALLET_ORDER.map((code) => {
              const pass = WALLET_PASSES[code];
              const isSelected = activeWallet === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectWallet(code)}
                  className="relative inline-flex cursor-pointer items-center gap-[7px] rounded-full py-[7px] pr-[14px] pl-[8px] outline-none"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="qc-accounts-wallet-filter-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : qcSpring.snappy
                      }
                      className="absolute inset-0 rounded-full bg-white"
                    />
                  )}
                  <span className="relative z-10 inline-flex shrink-0">
                    <CircularFlag
                      src={pass.flagSrc}
                      alt={`${pass.country} flag`}
                      size={18}
                    />
                  </span>
                  <span
                    className={cn(
                      "qc-numeric relative z-10 text-[13px] leading-[1.2] font-bold transition-colors",
                      isSelected
                        ? "text-[#111319]"
                        : "text-white/80 hover:text-white",
                    )}
                  >
                    {code}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 5-Card Fanned Wallet Deck (Desktop Fanned Arc · Mobile/Tablet Focused Card) */}
          <div className="relative z-20 my-8 flex w-full items-center justify-center lg:my-0 lg:h-[550px]">
            {/* Desktop Interactive Left-to-Right Fanned Deck (`>= 1024px`) */}
            <div className="relative hidden h-[520px] w-[1010px] lg:block">
              {WALLET_ORDER.map((code) => {
                const pass = WALLET_PASSES[code];
                const slotIndex = orderedCodes.indexOf(code);
                const slot = FAN_SLOTS[slotIndex] ?? FAN_SLOTS[4];
                const isFront = slotIndex === 0;
                const isRearHovered = !isFront && hoveredRearCode === code;

                return (
                  <motion.div
                    key={code}
                    role={isFront ? undefined : "button"}
                    tabIndex={isFront ? undefined : 0}
                    aria-label={
                      isFront
                        ? undefined
                        : `Inspect ${pass.code} ${t(pass.railKey)} wallet details`
                    }
                    onClick={() => {
                      if (!isFront) handleSelectWallet(code);
                    }}
                    onKeyDown={(e) => {
                      if (!isFront && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        handleSelectWallet(code);
                      }
                    }}
                    onMouseEnter={() => {
                      if (!isFront) setHoveredRearCode(code);
                    }}
                    onMouseLeave={() => {
                      if (hoveredRearCode === code) setHoveredRearCode(null);
                    }}
                    animate={
                      prefersReducedMotion
                        ? {
                            opacity: isFront ? 1 : 0.72,
                            x: slot.x,
                            y: slot.y,
                            rotate: slot.rotate,
                            scale: slot.scale,
                          }
                        : {
                            x: slot.x,
                            y: isRearHovered ? slot.y - 14 : slot.y,
                            rotate: isRearHovered
                              ? slot.rotate - 0.8
                              : slot.rotate,
                            scale: isRearHovered ? slot.scale + 0.015 : slot.scale,
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 26,
                      mass: 0.85,
                    }}
                    style={{
                      zIndex: slot.zIndex,
                      backgroundColor: slot.bg,
                      borderColor: slot.border,
                    }}
                    className={cn(
                      "absolute top-[16px] left-[10px] flex h-[488px] w-[370px] flex-col justify-between overflow-hidden rounded-[26px] border-[1.5px] px-[24px] pt-[26px] pb-[24px] shadow-[18px_20px_46px_-4px_rgba(0,0,0,0.65)] outline-none will-change-transform",
                      !isFront && "cursor-pointer",
                    )}
                  >
                    {/* Top Header: Rail Pill + Right-Aligned Currency Code & Flag */}
                    <div className="flex flex-col gap-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-[10px] py-[5px] text-[11px] leading-[1.2] font-bold tracking-[0.6px] uppercase",
                            isFront
                              ? "bg-[#FC4E04]/18 text-[#FC4E04]"
                              : "bg-white/8 text-white/72",
                          )}
                        >
                          {t(pass.railKey)}
                        </span>

                        <div className="flex items-center gap-[8px]">
                          <span className="qc-numeric text-[21px] leading-[1.15] font-extrabold tracking-[-0.4px] text-white">
                            {pass.code}
                          </span>
                          <span className="inline-flex size-[30px] items-center justify-center rounded-full border border-white/24">
                            <CircularFlag
                              src={pass.flagSrc}
                              alt={`${pass.country} flag`}
                              size={28}
                            />
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-[5px]">
                        <h3 className="text-[16px] leading-[1.25] font-bold tracking-[-0.2px] text-white">
                          {t(pass.titleKey)}
                        </h3>
                        <p className="text-[13px] leading-[1.42] text-white/62">
                          {t(pass.descKey)}
                        </p>
                      </div>
                    </div>

                    {/* White Account Details Slip + Stacked Bottom Edge */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-[274px] w-full flex-col gap-[16px] rounded-[18px] bg-white p-[20px] text-[#111319]">
                        {/* Slip Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-[9px]">
                            {pass.isInterac ? (
                              <span className="flex size-[30px] flex-col items-center justify-center gap-[1.5px] rounded-[6px] bg-[#F7B500]">
                                <span className="text-[6.5px] leading-none font-extrabold tracking-[-0.25px] text-black">
                                  Interac
                                </span>
                                <span className="h-[1.8px] w-[20px] rounded-[1px] bg-black" />
                              </span>
                            ) : (
                              <span className="inline-flex size-[28px] items-center justify-center rounded-full bg-[#FC4E04]">
                                <Image
                                  src="/brand/qc-mark-white.svg"
                                  alt=""
                                  width={18}
                                  height={18}
                                  className="size-[18px]"
                                  unoptimized
                                />
                              </span>
                            )}
                            <span className="text-[14px] leading-[1.2] font-bold text-[#111319]">
                              {pass.walletHeader}
                            </span>
                          </div>

                          {!pass.isInterac && (
                            <span className="text-[11px] leading-[1.2] font-bold text-[#848894]">
                              {pass.walletHeader}
                            </span>
                          )}
                        </div>

                        {/* Detail Rows */}
                        <div className="flex flex-col gap-[15px]">
                          {pass.rows.map((row) => {
                            const rowLabel = t(row.labelKey);
                            const rowCopyKey = `${pass.code}-${row.labelKey}`;
                            const isCopied = copiedKey === rowCopyKey;
                            return (
                              <div
                                key={row.labelKey}
                                className="flex items-center justify-between gap-2"
                              >
                                <div className="flex min-w-0 flex-col gap-[5px]">
                                  <span className="text-[11px] leading-[1.2] text-[#848894]">
                                    {rowLabel}
                                  </span>
                                  {row.value ? (
                                    <span className="truncate text-[13.5px] leading-[1.25] font-bold text-[#111319]">
                                      {row.value}
                                    </span>
                                  ) : (
                                    <span
                                      aria-hidden="true"
                                      className={cn(
                                        "qc-skeleton-bar block h-[8.5px] rounded-full",
                                        row.skeletonWidthClass ?? "w-[130px]",
                                      )}
                                    />
                                  )}
                                </div>

                                {isFront ? (
                                  <button
                                    type="button"
                                    aria-label={`Copy ${rowLabel}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCopyDemo(
                                        rowCopyKey,
                                        row.value ?? `${pass.code} ${rowLabel}`,
                                      );
                                    }}
                                    className="inline-flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[#F5F5F7] text-[#52525B] transition-colors hover:bg-[#EBEBEF] hover:text-[#111319]"
                                  >
                                    {isCopied ? (
                                      <Check
                                        className="size-[13px] text-[#12B76A]"
                                        strokeWidth={2.5}
                                      />
                                    ) : (
                                      <Copy
                                        className="size-[13px]"
                                        strokeWidth={1.85}
                                      />
                                    )}
                                  </button>
                                ) : (
                                  <span
                                    aria-hidden="true"
                                    className="inline-flex size-[28px] shrink-0 items-center justify-center rounded-[8px] text-[#A1A1AA]"
                                  >
                                    <Copy
                                      className="size-[13px]"
                                      strokeWidth={1.85}
                                    />
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div
                        aria-hidden="true"
                        className="h-[8px] w-[80%] rounded-b-[12px] bg-white/22"
                      />
                    </div>

                    {/* Depth Recession Veil on Rear Cards */}
                    {slot.veilOpacity > 0 && (
                      <div
                        aria-hidden="true"
                        style={{
                          opacity: isRearHovered
                            ? Math.max(0.06, slot.veilOpacity - 0.14)
                            : slot.veilOpacity,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[#0A0B0F] transition-opacity duration-200"
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile & Tablet Active Pass Card (`< 1024px`) */}
            <div className="w-full max-w-[380px] lg:hidden">
              <AnimatePresence mode="wait" initial={false}>
                {(() => {
                  const pass = WALLET_PASSES[activeWallet];
                  return (
                    <motion.div
                      key={pass.code}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 12, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -10, scale: 0.98 }
                      }
                      transition={{ duration: 0.24, ease: qcEase.decelerate }}
                      className="flex min-h-[452px] w-full flex-col justify-between rounded-[26px] border-[1.5px] border-[#FC4E04]/48 bg-[#221B19] p-[22px] shadow-[0_20px_44px_-6px_rgba(0,0,0,0.55)]"
                    >
                      <div className="flex flex-col gap-[12px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-full bg-[#FC4E04]/18 px-[10px] py-[5px] text-[11px] font-bold tracking-[0.6px] text-[#FC4E04] uppercase">
                            {t(pass.railKey)}
                          </span>
                          <div className="flex items-center gap-[8px]">
                            <span className="qc-numeric text-[20px] font-extrabold text-white">
                              {pass.code}
                            </span>
                            <CircularFlag
                              src={pass.flagSrc}
                              alt={`${pass.country} flag`}
                              size={28}
                            />
                          </div>
                        </div>
                        <div>
                          <h3 className="text-[16px] font-bold text-white">
                            {t(pass.titleKey)}
                          </h3>
                          <p className="mt-1 text-[13px] leading-[1.42] text-white/62">
                            {t(pass.descKey)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-col items-center">
                        <div className="flex w-full flex-col gap-[15px] rounded-[18px] bg-white p-[18px] text-[#111319]">
                          <div className="flex items-center gap-[9px]">
                            {pass.isInterac ? (
                              <span className="flex size-[28px] flex-col items-center justify-center gap-[1.5px] rounded-[6px] bg-[#F7B500]">
                                <span className="text-[6px] leading-none font-extrabold text-black">
                                  Interac
                                </span>
                                <span className="h-[1.6px] w-[18px] rounded-[1px] bg-black" />
                              </span>
                            ) : (
                              <span className="inline-flex size-[26px] items-center justify-center rounded-full bg-[#FC4E04]">
                                <Image
                                  src="/brand/qc-mark-white.svg"
                                  alt=""
                                  width={16}
                                  height={16}
                                  className="size-[16px]"
                                  unoptimized
                                />
                              </span>
                            )}
                            <span className="text-[14px] font-bold text-[#111319]">
                              {pass.walletHeader}
                            </span>
                          </div>

                          {pass.rows.map((row) => (
                            <div
                              key={row.labelKey}
                              className="flex items-center justify-between gap-2"
                            >
                              <div className="flex min-w-0 flex-col gap-[5px]">
                                <span className="text-[11px] text-[#848894]">
                                  {t(row.labelKey)}
                                </span>
                                {row.value ? (
                                  <span className="truncate text-[13.5px] font-bold text-[#111319]">
                                    {row.value}
                                  </span>
                                ) : (
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "qc-skeleton-bar block h-[8px] rounded-full",
                                      row.skeletonWidthClass ?? "w-[130px]",
                                    )}
                                  />
                                )}
                              </div>
                              <Copy className="size-[14px] shrink-0 text-[#848894]" />
                            </div>
                          ))}
                        </div>
                        <div className="h-[7px] w-[82%] rounded-b-[12px] bg-white/22" />
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Centered Liquid Glass CTA · See Live Rates (Figma 601:2153) */}
          <motion.button
            type="button"
            onClick={() => {
              playTap();
              openRateModal({
                initialStep: 1,
                from: activeWallet as CurrencyCode,
                to: activeWallet === "NGN" ? "CAD" : "NGN",
              });
            }}
            onMouseEnter={() => ratesArrowRef.current?.startAnimation()}
            onMouseLeave={() => ratesArrowRef.current?.stopAnimation()}
            whileHover={
              prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }
            }
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={qcSpring.snappy}
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.02) 100%), linear-gradient(90deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.08) 100%)",
              boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.28)",
            }}
            className="relative z-30 inline-flex h-[50px] cursor-pointer items-center justify-center gap-[10px] rounded-full border border-white/24 pr-[24px] pl-[28px] text-[15px] leading-[1.2] font-bold text-white backdrop-blur-[11px] transition-colors hover:border-white/40"
          >
            <span>{t("accounts.local.seeLiveRates")}</span>
            <ArrowRightNudgeIcon
              ref={ratesArrowRef}
              size={16}
              color="#FFFFFF"
              trigger="manual"
            />
          </motion.button>
        </div>

        {/* ===============================================================
            LOWER STAGE · 3-Pillar Global Payout Benefits (Figma 591:1999)
            =============================================================== */}
        <div
          ref={benefitsTrigger.ref}
          className="grid w-full grid-cols-1 gap-[20px] lg:grid-cols-3 lg:gap-[24px]"
        >
          {/* Benefit 01 · Faster Payouts (Figma 591:2000) */}
          <div className="relative flex h-[480px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 bg-[#15171E] text-white lg:h-[504px]">
            <div className="relative z-10 flex flex-col gap-[12px] p-7 lg:px-[32px] lg:pt-[34px]">
              <h3 className="text-[24px] leading-[1.15] font-extrabold tracking-[-0.6px] text-white sm:text-[26px]">
                {t("accounts.local.pillar1Title")}
              </h3>
              <p className="max-w-[340px] text-[15px] leading-[1.5] text-white/76">
                {t("accounts.local.pillar1Body")}
              </p>
            </div>

            {/* Sculpted Twin Forward Flow Blades */}
            <img
              src="/images/accounts/flow-blades.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -left-6 h-[320px] w-[380px] max-w-none select-none"
            />

            {/* 3-Layer Depth-Stacked Interactive Liquid Glass Notification */}
            <div className="relative z-10 mt-auto h-[270px] w-full">
              <div
                aria-hidden="true"
                className="absolute top-[116px] left-[92px] h-[64px] w-[310px] rounded-[18px] border border-white/14 bg-white/12 sm:left-[126px]"
              />
              <div
                aria-hidden="true"
                className="absolute top-[96px] left-[70px] h-[72px] w-[326px] rounded-[20px] border border-white/26 bg-white/24 sm:left-[104px]"
              />

              <motion.button
                type="button"
                aria-label="Preview next payout notification"
                onClick={() => {
                  playTap();
                  setPayoutIndex(
                    (i) => (i + 1) % PAYOUT_NOTIFICATION_BODY_KEYS.length,
                  );
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -4, scale: 1.02 }
                }
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={qcSpring.snappy}
                className="absolute top-[64px] right-[18px] left-[18px] flex cursor-pointer items-center gap-[14px] rounded-[24px] border border-white/92 bg-gradient-to-r from-white/98 to-[#F4F4F7]/92 py-[16px] pr-[20px] pl-[16px] text-left shadow-[0_20px_44px_-6px_rgba(0,0,0,0.42)] backdrop-blur-md sm:right-[24px] sm:left-[24px]"
              >
                <span className="inline-flex size-[46px] shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-b from-[#FF6A1A] to-[#FC4E04]">
                  <Image
                    src="/brand/qc-mark-white.svg"
                    alt=""
                    width={28}
                    height={28}
                    className="size-[28px]"
                    unoptimized
                  />
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={payoutIndex}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 5 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -5 }
                    }
                    transition={{ duration: 0.18 }}
                    className="min-w-0 flex-1"
                  >
                    <p className="text-[15.5px] leading-[1.2] font-extrabold tracking-[-0.3px] text-[#111319]">
                      {t("accounts.local.notifTitle")}
                    </p>
                    <p className="mt-1 text-[13px] leading-[1.4] text-[#52525B]">
                      {t(activePayoutBodyKey)}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* Benefit 02 · Effortless From Day One (Figma 608:1769) */}
          <div className="relative flex h-[480px] flex-col justify-between overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-[#F5F6F8] text-[#111319] lg:h-[504px]">
            <div className="relative z-10 flex flex-col gap-[10px] p-7 lg:px-[31px] lg:pt-[34px]">
              <h3 className="text-[24px] leading-[1.2] font-extrabold tracking-[-0.5px] text-[#111319] sm:text-[26px]">
                {t("accounts.local.pillar2Title")}
              </h3>
              <p className="max-w-[346px] text-[15px] leading-[23px] tracking-[-0.1px] text-[#575C6B]">
                {t("accounts.local.pillar2Body")}
              </p>
            </div>

            {/* Interactive Tactile Hardware Toggle Stage */}
            <div className="relative flex flex-1 items-center justify-center">
              {/* Precision Concentric Halo Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[278px] rounded-full border border-[#111319]/[0.055]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[368px] rounded-full border border-[#111319]/[0.04]"
              />

              {/* Warm Ember Studio Glow */}
              <motion.div
                aria-hidden="true"
                animate={{ opacity: switchEnabled ? 0.85 : 0.15 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute h-[110px] w-[230px] rounded-full bg-[#FC4E04]/28 blur-2xl"
              />

              {/* Proof Pill · $0.00 monthly fees */}
              <motion.div
                animate={
                  benefitsTrigger.shouldAnimate && !prefersReducedMotion
                    ? { y: [0, -3, 0] }
                    : { y: 0 }
                }
                transition={{
                  repeat: Infinity,
                  duration: 3.8,
                  ease: "easeInOut",
                }}
                className="absolute top-[20px] left-[24px] z-20 inline-flex items-center gap-[10px] rounded-full border border-[#E4E6EC] bg-white py-[9px] pr-[17px] pl-[13px] shadow-[0_8px_20px_rgba(17,19,25,0.06)]"
              >
                <span className="inline-flex size-[16px] items-center justify-center rounded-full bg-[#22C55E]/18">
                  <span className="size-[7px] rounded-full bg-[#16A34A]" />
                </span>
                <span className="qc-numeric text-[13.5px] leading-[18px] tracking-[-0.2px] text-[#111319]">
                  {t("accounts.local.zeroMonthlyFees")}
                </span>
              </motion.div>

              {/* Recessed Interactive Tactile Hardware Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={switchEnabled}
                aria-label="Toggle zero-friction account activation"
                onClick={() => {
                  playConfirm();
                  setSwitchEnabled((v) => !v);
                }}
                className="relative z-10 flex h-[112px] w-[274px] cursor-pointer items-center rounded-full border-[1.5px] border-white/95 bg-gradient-to-b from-[#E3E5EB] to-[#FAFBFD] p-[9px] shadow-[inset_0_4px_10px_rgba(17,19,25,0.09),0_2px_4px_rgba(17,19,25,0.04)] outline-none"
              >
                {/* Inner Active Ember Track */}
                <motion.span
                  animate={{
                    background: switchEnabled
                      ? "linear-gradient(90deg, #E84502 0%, #FC4E04 52%, #FF6B2B 100%)"
                      : "linear-gradient(90deg, #D1D5DB 0%, #E5E7EB 100%)",
                  }}
                  transition={{ duration: 0.28 }}
                  className="relative flex size-full items-center rounded-full px-[10px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.16)]"
                >
                  {/* Recessed Track Detents */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none ml-[28px] flex items-center gap-[14px] transition-opacity duration-200",
                      switchEnabled ? "opacity-100" : "opacity-30",
                    )}
                  >
                    <span className="h-[22px] w-[2.5px] rounded-full bg-white/90" />
                    <span className="size-[4px] rounded-full bg-white/55" />
                    <span className="size-[4px] rounded-full bg-white/45" />
                    <span className="size-[4px] rounded-full bg-white/35" />
                  </span>

                  {/* Sliding Tactile White Ceramic Knob */}
                  <motion.span
                    animate={{ x: switchEnabled ? 156 : 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.05 }
                        : { type: "spring", stiffness: 420, damping: 28 }
                    }
                    className="absolute left-[10px] inline-flex size-[78px] items-center justify-center rounded-full bg-gradient-to-b from-white to-[#F3F4F6] text-[#111319] shadow-[0_8px_18px_rgba(17,19,25,0.22),inset_0_1px_1px_white]"
                  >
                    <Check
                      className={cn(
                        "size-[26px] transition-opacity duration-200",
                        switchEnabled ? "opacity-100" : "opacity-35",
                      )}
                      strokeWidth={2.4}
                    />
                  </motion.span>
                </motion.span>
              </button>

              {/* Proof Pill · No minimum balance */}
              <motion.div
                animate={
                  benefitsTrigger.shouldAnimate && !prefersReducedMotion
                    ? { y: [0, 3, 0] }
                    : { y: 0 }
                }
                transition={{
                  repeat: Infinity,
                  duration: 4.1,
                  delay: 0.4,
                  ease: "easeInOut",
                }}
                className="absolute right-[22px] bottom-[28px] z-20 inline-flex items-center gap-[10px] rounded-full border border-white/12 bg-[#15171E] py-[9px] pr-[17px] pl-[13px] shadow-[0_10px_24px_rgba(17,19,25,0.16)]"
              >
                <span className="inline-flex size-[16px] items-center justify-center rounded-full bg-[#FC4E04]/24">
                  <span className="size-[7px] rounded-full bg-[#FC4E04]" />
                </span>
                <span className="text-[13.5px] leading-[18px] tracking-[-0.2px] text-white">
                  {t("accounts.local.noMinimumBalance")}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Benefit 03 · Works Where You Earn — 360° Freelance Brand Orbit (Figma 591:2033) */}
          <div className="relative flex h-[480px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/8 bg-[#15171E] text-white lg:h-[504px]">
            <div className="relative z-10 flex flex-col gap-[10px] p-7 lg:px-[31px] lg:pt-[32px]">
              <h3 className="text-[24px] leading-[1.18] font-extrabold tracking-[-0.5px] text-white">
                {t("accounts.local.pillar3Title")}
              </h3>
              <p className="max-w-[347px] text-[15px] leading-[1.48] text-white/68">
                {t("accounts.local.pillar3Body")}
              </p>
            </div>

            {/* 360° Circular Freelance Brand Orbit (No center logo · Counter-rotated upright marks) */}
            <div className="qc-brand-orbit-stage relative flex flex-1 items-center justify-center">
              {/* Warm Ambient Orbit Glow */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(252, 78, 4, 0.2) 0%, rgba(252, 78, 4, 0.04) 55%, rgba(21, 23, 30, 0) 76%)",
                }}
                className="pointer-events-none absolute size-[240px] rounded-full"
              />

              {/* Concentric Precision Orbit Tracks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[272px] rounded-full border border-dashed border-white/[0.09]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[208px] rounded-full border border-white/[0.11]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[112px] rounded-full border border-white/[0.08]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute size-[56px] rounded-full border border-white/[0.09]"
              />

              {/* Subtle Hovered Brand Label in Quiet Core (only appears on hover) */}
              <AnimatePresence>
                {hoveredBrand && (
                  <motion.span
                    key={hoveredBrand}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.16 }}
                    className="pointer-events-none relative z-20 rounded-full border border-white/14 bg-[#111319]/90 px-3 py-1 text-[11px] font-bold tracking-[0.2px] text-white shadow-md"
                  >
                    {hoveredBrand}
                  </motion.span>
                )}
              </AnimatePresence>

              {/* Rotating 360° Orbital Ring + Orange Kinetic Sweep Arc */}
              <div
                style={{
                  animationPlayState:
                    benefitsTrigger.shouldAnimate && !prefersReducedMotion
                      ? "running"
                      : "paused",
                }}
                className="qc-brand-orbit-spin absolute size-[272px]"
              >
                {/* Synced #FC4E04 Kinetic Sweep Arc */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 216 216"
                  className="pointer-events-none absolute top-1/2 left-1/2 size-[216px] -translate-x-1/2 -translate-y-1/2"
                >
                  <circle
                    cx="108"
                    cy="108"
                    r="104"
                    fill="none"
                    stroke="url(#qcOrbitSweepGrad)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray="120 540"
                  />
                  <defs>
                    <linearGradient
                      id="qcOrbitSweepGrad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#FC4E04" stopOpacity="0" />
                      <stop
                        offset="55%"
                        stopColor="#FC4E04"
                        stopOpacity="0.95"
                      />
                      <stop offset="100%" stopColor="#FFA266" stopOpacity="1" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* 6 Evenly Spaced Official Brand Medallions (radius = 104px around 136,136 center) */}
                {ORBIT_BRANDS.map((brand) => {
                  const rad = (brand.angleDeg * Math.PI) / 180;
                  const cx = 136 + Math.cos(rad) * 104;
                  const cy = 136 + Math.sin(rad) * 104;
                  return (
                    <div
                      key={brand.name}
                      style={{
                        left: cx - 29,
                        top: cy - 29,
                      }}
                      className="absolute size-[58px]"
                    >
                      {/* Counter-Rotated Medallion keeps every brand mark 100% upright */}
                      <button
                        type="button"
                        aria-label={`Receive payouts from ${brand.name}`}
                        onMouseEnter={() => {
                          playTap();
                          setHoveredBrand(brand.name);
                        }}
                        onMouseLeave={() => setHoveredBrand(null)}
                        onFocus={() => setHoveredBrand(brand.name)}
                        onBlur={() => setHoveredBrand(null)}
                        style={{
                          animationPlayState:
                            benefitsTrigger.shouldAnimate &&
                            !prefersReducedMotion
                              ? "running"
                              : "paused",
                        }}
                        className={cn(
                          "qc-brand-orbit-counter flex size-full cursor-pointer items-center justify-center rounded-full border-[1.5px] shadow-[0_10px_22px_-2px_rgba(0,0,0,0.42)] transition-transform duration-200 hover:scale-110",
                          brand.bgClass,
                          brand.borderClass,
                        )}
                      >
                        {brand.isPayoneer ? (
                          <span
                            aria-hidden="true"
                            style={{
                              background:
                                "conic-gradient(from 90deg, #FF4800 0deg, #FF006E 58deg, #6C3BFF 122deg, #008CFF 187deg, #00C853 252deg, #FFD400 306deg, #FF4800 360deg)",
                            }}
                            className="inline-flex size-[28px] items-center justify-center rounded-full p-[5px]"
                          >
                            <span className="size-full rounded-full bg-white" />
                          </span>
                        ) : brand.isToptal ? (
                          <img
                            src={brand.logoSrc}
                            alt=""
                            aria-hidden="true"
                            className="h-[16px] w-[24px] -rotate-45 object-contain"
                          />
                        ) : (
                          <img
                            src={brand.logoSrc}
                            alt=""
                            aria-hidden="true"
                            className={cn("object-contain", brand.logoClass)}
                          />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ChapterSection>
  );
}
