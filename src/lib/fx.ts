import type { CurrencyCode } from "@/lib/regions";

export type RateMode = "standard" | "promo";

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  country: string;
  symbol: string;
  flagSrc: string;
  /** Value of 1 USD in this currency (anchored to exact Figma reference pairs) */
  usdRate: number;
  arrivalLabel: string;
  decimals: number;
}

/**
 * Anchored to CAD = 1.37 per USD so:
 * - 1 CAD = 998 NGN (Standard) / 1,015 NGN (Promo)
 * - 1 CAD = 10.95 GHS
 * - 1 CAD = 94.20 KES
 * - 1 CAD = 13.15 ZAR
 * - 1 CAD = 1,920 TZS
 * - 1 CAD = 0.73 USD
 * - 1 CAD = 0.57 GBP
 * - 1 CAD = 0.67 EUR
 */
const CAD_PER_USD = 1 / 0.73;

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  CAD: {
    code: "CAD",
    name: "Canadian Dollar",
    country: "Canada",
    symbol: "$",
    flagSrc: "/flags/ca.svg",
    usdRate: CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  USD: {
    code: "USD",
    name: "US Dollar",
    country: "United States",
    symbol: "$",
    flagSrc: "/flags/us.svg",
    usdRate: 1,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  GBP: {
    code: "GBP",
    name: "British Pound",
    country: "United Kingdom",
    symbol: "£",
    flagSrc: "/flags/gb.svg",
    usdRate: 0.57 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  EUR: {
    code: "EUR",
    name: "Euro",
    country: "Europe",
    symbol: "€",
    flagSrc: "/flags/eu.svg",
    usdRate: 0.67 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  NGN: {
    code: "NGN",
    name: "Nigerian Naira",
    country: "Nigeria",
    symbol: "₦",
    flagSrc: "/flags/ng.svg",
    usdRate: 998 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  GHS: {
    code: "GHS",
    name: "Ghanaian Cedi",
    country: "Ghana",
    symbol: "₵",
    flagSrc: "/flags/gh.svg",
    usdRate: 10.95 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  KES: {
    code: "KES",
    name: "Kenyan Shilling",
    country: "Kenya",
    symbol: "KSh",
    flagSrc: "/flags/ke.svg",
    usdRate: 94.2 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  ZAR: {
    code: "ZAR",
    name: "South African Rand",
    country: "South Africa",
    symbol: "R",
    flagSrc: "/flags/za.svg",
    usdRate: 13.15 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
  TZS: {
    code: "TZS",
    name: "Tanzanian Shilling",
    country: "Tanzania",
    symbol: "TSh",
    flagSrc: "/flags/tz.svg",
    usdRate: 1920 * CAD_PER_USD,
    arrivalLabel: "Minutes",
    decimals: 2,
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = [
  CURRENCIES.CAD,
  CURRENCIES.USD,
  CURRENCIES.GBP,
  CURRENCIES.EUR,
  CURRENCIES.NGN,
  CURRENCIES.GHS,
  CURRENCIES.KES,
  CURRENCIES.ZAR,
  CURRENCIES.TZS,
];

// No separate promo rate from API yet — Standard and Promo use the exact same rate
const PROMO_BOOST_MULTIPLIER = 1;

/**
 * Default starting send amount per sending currency across all Quick Collect
 * FX calculators: 10 for CAD/USD/EUR/GBP and 2,000 for NGN.
 */
export function getDefaultSendAmount(currency: CurrencyCode): number {
  switch (currency) {
    case "NGN":
      return 2000;
    case "TZS":
      return 20000;
    case "KES":
      return 1000;
    case "GHS":
    case "ZAR":
      return 100;
    case "CAD":
    case "USD":
    case "EUR":
    case "GBP":
    default:
      return 10;
  }
}

export function getExchangeRate(
  from: CurrencyCode,
  to: CurrencyCode,
  mode: RateMode = "standard",
): number {
  if (from === to) return 1;
  const fromCur = CURRENCIES[from];
  const toCur = CURRENCIES[to];
  const baseRate = toCur.usdRate / fromCur.usdRate;
  return mode === "promo" ? baseRate * PROMO_BOOST_MULTIPLIER : baseRate;
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  mode: RateMode = "standard",
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return amount * getExchangeRate(from, to, mode);
}

export function formatRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "0";
  if (rate >= 100) {
    return Math.round(rate).toLocaleString("en-US");
  }
  if (rate >= 10) {
    return rate.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  if (rate >= 1) {
    return rate.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  if (rate >= 0.05) {
    return rate.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return rate.toLocaleString("en-US", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
}

export function formatMoneyInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0.00";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function sanitizeNumericString(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("").slice(0, 2)}`;
}

export function parseNumericInput(raw: string): number {
  const numeric = Number.parseFloat(raw.replace(/,/g, ""));
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
}
