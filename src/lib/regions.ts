export type RegionCode = "CA" | "GB" | "US" | "EU" | "NG";

export type CurrencyCode =
  | "CAD"
  | "GBP"
  | "USD"
  | "EUR"
  | "NGN"
  | "GHS"
  | "ZAR"
  | "TZS"
  | "KES";

export interface OfficeLocation {
  id: "toronto" | "london";
  city: string;
  country: string;
  label: string;
  address: string;
  flagSrc: string;
}

export interface RegionConfig {
  code: RegionCode;
  name: string;
  currency: Extract<CurrencyCode, "CAD" | "GBP" | "USD" | "EUR" | "NGN">;
  currencySymbol: string;
  flagSrc: string;
  defaultReceiveCurrency: CurrencyCode;
  defaultSendAmount: number;
  featuredCorridors: Array<{ from: CurrencyCode; to: CurrencyCode }>;
  fundingRail: string;
  walletPassLabel: string;
  exampleCreditedAmount: string;
  priorityOffice: "toronto" | "london";
  referral: {
    bonusAmount: number;
    bonusFormatted: string;
    thresholdAmount: number;
    thresholdFormatted: string;
    windowDays: 90;
    currencyStyle: "prefix" | "suffix";
  };
}

export const OFFICES: Record<"toronto" | "london", OfficeLocation> = {
  toronto: {
    id: "toronto",
    city: "Toronto",
    country: "Canada",
    label: "Canada Head Office",
    address: "3080 Yonge Street, Suite 6060, Toronto, Ontario, M4N 3N1, Canada",
    flagSrc: "/flags/ca.svg",
  },
  london: {
    id: "london",
    city: "London",
    country: "United Kingdom",
    label: "United Kingdom Office",
    address: "71–75 Shelton Street, Covent Garden, London, United Kingdom, WC2H 9JQ",
    flagSrc: "/flags/gb.svg",
  },
};

export const REGIONS: Record<RegionCode, RegionConfig> = {
  EU: {
    code: "EU",
    name: "Europe",
    currency: "EUR",
    currencySymbol: "€",
    flagSrc: "/flags/eu.svg",
    defaultReceiveCurrency: "NGN",
    defaultSendAmount: 150,
    featuredCorridors: [
      { from: "EUR", to: "NGN" },
      { from: "EUR", to: "GHS" },
      { from: "EUR", to: "KES" },
    ],
    fundingRail: "SEPA Instant",
    walletPassLabel: "EUR IBAN",
    exampleCreditedAmount: "€950.00",
    priorityOffice: "london",
    referral: {
      bonusAmount: 10,
      bonusFormatted: "€10",
      thresholdAmount: 150,
      thresholdFormatted: "€150+",
      windowDays: 90,
      currencyStyle: "prefix",
    },
  },
  US: {
    code: "US",
    name: "United States",
    currency: "USD",
    currencySymbol: "$",
    flagSrc: "/flags/us.svg",
    defaultReceiveCurrency: "NGN",
    defaultSendAmount: 200,
    featuredCorridors: [
      { from: "USD", to: "NGN" },
      { from: "USD", to: "GHS" },
      { from: "USD", to: "KES" },
    ],
    fundingRail: "ACH & Debit",
    walletPassLabel: "USD ACH / Wire",
    exampleCreditedAmount: "1,000.00 USD",
    priorityOffice: "toronto",
    referral: {
      bonusAmount: 10,
      bonusFormatted: "10 USD",
      thresholdAmount: 200,
      thresholdFormatted: "200 USD+",
      windowDays: 90,
      currencyStyle: "suffix",
    },
  },
  CA: {
    code: "CA",
    name: "Canada",
    currency: "CAD",
    currencySymbol: "$",
    flagSrc: "/flags/ca.svg",
    defaultReceiveCurrency: "NGN",
    defaultSendAmount: 250,
    featuredCorridors: [
      { from: "CAD", to: "NGN" },
      { from: "CAD", to: "GHS" },
      { from: "CAD", to: "KES" },
    ],
    fundingRail: "Interac e-Transfer",
    walletPassLabel: "CAD Interac",
    exampleCreditedAmount: "1,250.00 CAD",
    priorityOffice: "toronto",
    referral: {
      bonusAmount: 20,
      bonusFormatted: "20 CAD",
      thresholdAmount: 250,
      thresholdFormatted: "250 CAD+",
      windowDays: 90,
      currencyStyle: "suffix",
    },
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    flagSrc: "/flags/gb.svg",
    defaultReceiveCurrency: "NGN",
    defaultSendAmount: 150,
    featuredCorridors: [
      { from: "GBP", to: "NGN" },
      { from: "GBP", to: "GHS" },
      { from: "GBP", to: "KES" },
    ],
    fundingRail: "Faster Payments",
    walletPassLabel: "GBP Sort Code",
    exampleCreditedAmount: "£850.00",
    priorityOffice: "london",
    referral: {
      bonusAmount: 10,
      bonusFormatted: "£10",
      thresholdAmount: 150,
      thresholdFormatted: "£150+",
      windowDays: 90,
      currencyStyle: "prefix",
    },
  },
  NG: {
    code: "NG",
    name: "Nigeria",
    currency: "NGN",
    currencySymbol: "₦",
    flagSrc: "/flags/ng.svg",
    defaultReceiveCurrency: "CAD",
    defaultSendAmount: 100000,
    featuredCorridors: [
      { from: "NGN", to: "CAD" },
      { from: "NGN", to: "GBP" },
      { from: "NGN", to: "USD" },
    ],
    fundingRail: "Local bank transfer",
    walletPassLabel: "NGN Virtual Account",
    exampleCreditedAmount: "₦850,000",
    priorityOffice: "toronto",
    referral: {
      bonusAmount: 1000,
      bonusFormatted: "₦1,000",
      thresholdAmount: 100000,
      thresholdFormatted: "₦100,000+",
      windowDays: 90,
      currencyStyle: "prefix",
    },
  },
};

/**
 * Exact Figma kinetic wheel display order (474:1259):
 * Europe, United States, Canada (default center), United Kingdom, Nigeria
 */
export const REGION_LIST: RegionConfig[] = [
  REGIONS.EU,
  REGIONS.US,
  REGIONS.CA,
  REGIONS.GB,
  REGIONS.NG,
];

export const DEFAULT_REGION_CODE: RegionCode = "CA";

const EU_MEMBER_ISO_CODES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "NO", "CH", "IS",
]);

export function isRegionCode(value: string | undefined | null): value is RegionCode {
  return Boolean(value && value in REGIONS);
}

export function detectRegionFromCountryHeader(isoCountry?: string | null): RegionCode {
  if (!isoCountry) return DEFAULT_REGION_CODE;
  const upper = isoCountry.trim().toUpperCase();
  if (upper === "CA") return "CA";
  if (upper === "GB" || upper === "UK") return "GB";
  if (upper === "US") return "US";
  if (upper === "NG") return "NG";
  if (upper === "EU" || EU_MEMBER_ISO_CODES.has(upper)) return "EU";
  return DEFAULT_REGION_CODE;
}

export function formatReferralTotal(region: RegionConfig, friendsCount: number): string {
  const total = Math.max(0, Math.round(friendsCount)) * region.referral.bonusAmount;
  const formattedNumber = total.toLocaleString("en-US");
  if (region.referral.currencyStyle === "prefix") {
    return `${region.currencySymbol}${formattedNumber}`;
  }
  return `${formattedNumber} ${region.currency}`;
}

export function getOrderedOffices(region: RegionConfig): OfficeLocation[] {
  return region.priorityOffice === "london"
    ? [OFFICES.london, OFFICES.toronto]
    : [OFFICES.toronto, OFFICES.london];
}
