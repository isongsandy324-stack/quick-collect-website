import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaFooter } from "@/components/layout/FinalCtaFooter";
import { ReferralTermsView } from "@/components/resources/ReferralTermsView";
import {
  REFERRAL_TERMS_BY_SLUG,
  REFERRAL_TERMS_LIST,
  isReferralCurrencySlug,
} from "@/lib/referral-terms-data";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return REFERRAL_TERMS_LIST.map((item) => ({
    currency: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ currency: string }>;
}): Promise<Metadata> {
  const { currency } = await params;
  const normalized = currency.toLowerCase();
  if (!isReferralCurrencySlug(normalized)) {
    return { title: "Referral Terms" };
  }
  const terms = REFERRAL_TERMS_BY_SLUG[normalized];
  return buildPageMetadata({
    title: `Referral Terms (${terms.currency})`,
    description: `Quick Collect Referral Terms for ${terms.countryName} (${terms.currency}): Earn ${terms.rewardAmount} each when your invitee sends ${terms.minimumTransfer} within ${terms.windowDays} days.`,
    path: `/referral-terms/${normalized}`,
  });
}

export default async function RegionalReferralTermsPage({
  params,
}: {
  params: Promise<{ currency: string }>;
}) {
  const { currency } = await params;
  const normalized = currency.toLowerCase();

  if (!isReferralCurrencySlug(normalized)) {
    notFound();
  }

  const terms = REFERRAL_TERMS_BY_SLUG[normalized];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Referral Terms", path: "/referral-terms" },
          {
            name: `Referral Terms (${terms.currency})`,
            path: `/referral-terms/${normalized}`,
          },
        ]}
      />
      <Navbar />
      <main className="relative">
        <ReferralTermsView initialCurrencySlug={normalized} />
        <FinalCtaFooter zIndex={20} />
      </main>
    </>
  );
}
