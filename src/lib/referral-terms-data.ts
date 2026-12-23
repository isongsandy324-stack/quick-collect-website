import type { RegionCode } from "@/lib/regions";

export type ReferralCurrencySlug = "cad" | "gbp" | "usd" | "eur" | "ngn";

export interface RegionalReferralTerms {
  slug: ReferralCurrencySlug;
  currency: "CAD" | "GBP" | "USD" | "EUR" | "NGN";
  regionCode: RegionCode;
  countryName: string;
  flagSrc: string;
  rewardAmount: string;
  minimumTransfer: string;
  windowDays: number;
  exclusions: string[];
}

export const REFERRAL_TERMS_BY_SLUG: Record<
  ReferralCurrencySlug,
  RegionalReferralTerms
> = {
  cad: {
    slug: "cad",
    currency: "CAD",
    regionCode: "CA",
    countryName: "Canada",
    flagSrc: "/flags/ca.svg",
    rewardAmount: "20 CAD",
    minimumTransfer: "250 CAD or more",
    windowDays: 90,
    exclusions: [
      "Wallet-to-wallet transfers",
      "A first transfer sent into your wallet",
      "Currency conversions",
      "Referring someone who is not registering from Canada",
    ],
  },
  gbp: {
    slug: "gbp",
    currency: "GBP",
    regionCode: "GB",
    countryName: "United Kingdom",
    flagSrc: "/flags/gb.svg",
    rewardAmount: "£10",
    minimumTransfer: "£150 or more",
    windowDays: 90,
    exclusions: [
      "Wallet-to-wallet transfers",
      "A first transfer sent into your wallet",
      "Currency conversions",
      "Referring someone who is not registering from United Kingdom",
    ],
  },
  usd: {
    slug: "usd",
    currency: "USD",
    regionCode: "US",
    countryName: "United States",
    flagSrc: "/flags/us.svg",
    rewardAmount: "10 USD",
    minimumTransfer: "200 USD or more",
    windowDays: 90,
    exclusions: [
      "Wallet-to-wallet transfers",
      "A first transfer sent into your wallet",
      "Currency conversions",
      "Referring someone who is not registering from United States",
    ],
  },
  eur: {
    slug: "eur",
    currency: "EUR",
    regionCode: "EU",
    countryName: "Europe",
    flagSrc: "/flags/eu.svg",
    rewardAmount: "€10",
    minimumTransfer: "€150 or more",
    windowDays: 90,
    exclusions: [
      "Wallet-to-wallet transfers",
      "A first transfer sent into your wallet",
      "Currency conversions",
      "Referring someone who is not registering from Europe",
    ],
  },
  ngn: {
    slug: "ngn",
    currency: "NGN",
    regionCode: "NG",
    countryName: "Nigeria",
    flagSrc: "/flags/ng.svg",
    rewardAmount: "₦1,000",
    minimumTransfer: "₦100,000 or more",
    windowDays: 90,
    exclusions: [
      "Wallet-to-wallet transfers",
      "A first transfer sent into your wallet",
      "Currency conversions",
      "Referring someone who is not registering from Nigeria",
    ],
  },
};

export const REFERRAL_TERMS_LIST: RegionalReferralTerms[] = [
  REFERRAL_TERMS_BY_SLUG.cad,
  REFERRAL_TERMS_BY_SLUG.gbp,
  REFERRAL_TERMS_BY_SLUG.usd,
  REFERRAL_TERMS_BY_SLUG.eur,
  REFERRAL_TERMS_BY_SLUG.ngn,
];

export function isReferralCurrencySlug(
  value: string,
): value is ReferralCurrencySlug {
  return value in REFERRAL_TERMS_BY_SLUG;
}

export function regionCodeToCurrencySlug(
  regionCode: RegionCode,
): ReferralCurrencySlug {
  switch (regionCode) {
    case "CA":
      return "cad";
    case "GB":
      return "gbp";
    case "US":
      return "usd";
    case "EU":
      return "eur";
    case "NG":
      return "ngn";
  }
}
