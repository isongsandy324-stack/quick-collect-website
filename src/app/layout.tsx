import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import "./globals.css";
import { qcFontVariables } from "@/lib/fonts";
import { Providers } from "@/components/Providers";
import {
  detectRegionFromCountryHeader,
  isRegionCode,
  type RegionCode,
} from "@/lib/regions";
import {
  DEFAULT_LOCALE,
  isLocaleCode,
  loadLocaleDictionary,
  type LocaleCode,
} from "@/lib/i18n";
import { getNavbarFeaturedPosts } from "@/lib/blog";

export const metadata: Metadata = {
  metadataBase: new URL("https://quickcollects.com"),
  title: {
    default: "Quick Collect: Cross-Border Money Transfers & Global Accounts",
    template: "%s | Quick Collect",
  },
  description:
    "Send international transfers fast with transparent exchange rates and collect global payments with multi-currency accounts. FINTRAC-registered MSB (M20573040).",
  openGraph: {
    type: "website",
    siteName: "Quick Collect",
    title: "Quick Collect: Cross-Border Money Transfers & Global Accounts",
    description:
      "Fast international money transfers and multi-currency accounts for global senders, freelancers, and creators.",
    url: "https://quickcollects.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quick Collect: Cross-Border Money Transfers & Global Accounts",
    description:
      "Fast international money transfers and multi-currency accounts for global senders, freelancers, and creators.",
  },
};

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://quickcollects.com/#website",
      name: "Quick Collect",
      url: "https://quickcollects.com",
      inLanguage: "en",
    },
    {
      "@type": ["Organization", "FinancialService"],
      "@id": "https://quickcollects.com/#organization",
      name: "Quick Collect",
      url: "https://quickcollects.com",
      logo: "https://quickcollects.com/icon.png",
      email: "support@quickcollects.com",
      telephone: "+1-800-902-7554",
      description:
        "Cross-border remittance and multi-currency global accounts platform. FINTRAC-registered Money Services Business (MSB Reg. No. M20573040) and Bank of Canada registered PSP under the RPAA.",
      sameAs: [
        "https://www.instagram.com/quick_collect",
        "https://www.linkedin.com/company/quick-collect/",
        "https://x.com/quickcollects",
      ],
      address: [
        {
          "@type": "PostalAddress",
          streetAddress: "3080 Yonge Street, Suite 6060",
          addressLocality: "Toronto",
          addressRegion: "ON",
          postalCode: "M4N 3N1",
          addressCountry: "CA",
        },
        {
          "@type": "PostalAddress",
          streetAddress: "71–75 Shelton Street, Covent Garden",
          addressLocality: "London",
          postalCode: "WC2H 9JQ",
          addressCountry: "GB",
        },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+1-800-902-7554",
          contactType: "customer support",
          email: "support@quickcollects.com",
          availableLanguage: ["English", "French"],
        },
      ],
    },
    {
      "@type": "SiteNavigationElement",
      name: [
        "International Transfers",
        "Multi-Currency Accounts",
        "Referral Program",
        "Quick Collect Journal",
        "About Quick Collect",
        "Help Center",
      ],
      url: [
        "https://quickcollects.com/international-transfers",
        "https://quickcollects.com/accounts",
        "https://quickcollects.com/referral-program",
        "https://quickcollects.com/blog",
        "https://quickcollects.com/about",
        "https://quickcollects.com/help-center",
      ],
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A0B0E",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();
  const headerStore = await headers();

  const cookieCountry = cookieStore.get("qc_country")?.value;
  const geoCountryHeader =
    headerStore.get("x-vercel-ip-country") ??
    headerStore.get("cf-ipcountry") ??
    headerStore.get("x-country");

  const initialCountry: RegionCode = isRegionCode(cookieCountry)
    ? cookieCountry
    : detectRegionFromCountryHeader(geoCountryHeader);

  const cookieLocale = cookieStore.get("qc_locale")?.value;
  const initialLocale: LocaleCode = isLocaleCode(cookieLocale)
    ? cookieLocale
    : DEFAULT_LOCALE;
  const [initialDictionary, navFeaturedPosts] = await Promise.all([
    loadLocaleDictionary(initialLocale),
    getNavbarFeaturedPosts(),
  ]);

  return (
    <html
      lang={initialLocale}
      className={qcFontVariables}
      data-qc-region={initialCountry}
      data-qc-locale={initialLocale}
      suppressHydrationWarning
    >
      <body
        className="min-h-dvh bg-canvas font-sans text-ink antialiased"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <Providers
          initialCountry={initialCountry}
          initialLocale={initialLocale}
          initialDictionary={initialDictionary}
          navFeaturedPosts={navFeaturedPosts}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
