import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";

const QUICK_LINKS = [
  { label: "International Transfers", href: "/international-transfers" },
  { label: "Multi-Currency Accounts", href: "/accounts" },
  { label: "Referral Program", href: "/referral-program" },
  { label: "Quick Collect Journal", href: "/blog" },
  { label: "Help Center", href: "/help-center" },
];

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main
        style={{
          backgroundImage:
            "radial-gradient(ellipse 68% 45% at 50% 0%, rgba(252, 78, 4, 0.16) 0%, rgba(252, 78, 4, 0.04) 48%, rgba(10, 11, 15, 0) 100%)",
        }}
        className="flex min-h-dvh flex-col items-center justify-center bg-[#0A0B0F] px-5 pt-[120px] pb-16 text-white"
      >
        <div className="mx-auto flex w-full max-w-[680px] flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5">
            <span className="size-1.5 rounded-full bg-[#FC4E04]" />
            <span className="qc-numeric text-[12px] leading-[16px] font-bold tracking-[0.09em] text-white/80 uppercase">
              Error 404 · Page Not Found
            </span>
          </div>

          <h1 className="mt-6 text-[44px] leading-[46px] font-extrabold tracking-[-0.035em] text-white sm:text-[58px] sm:leading-[60px]">
            This page couldn’t be found.
          </h1>

          <p className="mt-4 max-w-[480px] text-[16px] leading-[25px] text-white/66">
            The link you followed may have moved or no longer exists. Head back
            to the homepage or jump directly to one of our core pages below.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#FC4E04] px-6 text-[14.5px] font-bold text-white transition-colors hover:bg-[#E04300]"
            >
              <ArrowLeft className="size-4" />
              <span>Back to homepage</span>
            </Link>
            <Link
              href="/help-center"
              className="inline-flex h-[48px] items-center justify-center rounded-full border border-white/14 bg-white/6 px-6 text-[14.5px] font-bold text-white transition-colors hover:border-white/28 hover:bg-white/12"
            >
              Contact support
            </Link>
          </div>

          <nav
            aria-label="Popular Quick Collect pages"
            className="mt-12 flex w-full flex-wrap items-center justify-center gap-2.5 border-t border-white/10 pt-8"
          >
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-white/10 bg-white/4 px-4 text-[13px] font-bold text-white/78 transition-colors hover:border-white/26 hover:bg-white/10 hover:text-white"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="size-3.5 text-[#FF8A4C]" />
              </Link>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}
