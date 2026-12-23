export type LegalRouteSlug =
  | "aml-kyc-policy"
  | "terms-and-condition"
  | "privacy-and-policy"
  | "referral-terms"
  | "prevent-fraud";

export interface ResourceTabItem {
  slug: LegalRouteSlug;
  href: string;
  label: string;
}

export const RESOURCE_TABS: ResourceTabItem[] = [
  {
    slug: "aml-kyc-policy",
    href: "/aml-kyc-policy",
    label: "AML & KYC Policy",
  },
  {
    slug: "terms-and-condition",
    href: "/terms-and-condition",
    label: "Terms & Conditions",
  },
  {
    slug: "privacy-and-policy",
    href: "/privacy-and-policy",
    label: "Privacy Policy",
  },
  {
    slug: "referral-terms",
    href: "/referral-terms",
    label: "Referral Terms",
  },
  {
    slug: "prevent-fraud",
    href: "/prevent-fraud",
    label: "Security & Fraud",
  },
];

export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; style: "check" | "bullet"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | {
      type: "callout";
      variant: "ember" | "obsidian";
      title: string;
      lines: string[];
    };

export interface LegalSection {
  id: string;
  title: string;
  tocLabel: string;
  blocks: LegalBlock[];
}

export interface ParsedLegalDocument {
  slug: LegalRouteSlug;
  title: string;
  effectiveDate?: string;
  lastUpdated?: string;
  sections: LegalSection[];
}
