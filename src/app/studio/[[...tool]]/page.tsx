import Link from "next/link";
import type { Metadata } from "next";
import { isSanityConfigured, sanityDataset } from "@/sanity/env";
import { StudioClient } from "./StudioClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sanity Studio | Quick Collect Journal",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioPage() {
  if (isSanityConfigured) {
    return <StudioClient />;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0A0B0F] px-6 py-16 text-white">
      <div className="w-full max-w-[680px] rounded-[28px] border border-white/10 bg-[#131620] p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FC4E04]/30 bg-[#FC4E04]/12 px-3.5 py-1.5 text-[12px] font-bold tracking-[0.08em] text-[#FF8A4C] uppercase">
          <span className="size-1.5 rounded-full bg-[#FC4E04]" />
          Quick Collect Journal · Sanity Studio
        </div>

        <h1 className="mt-5 text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-white sm:text-[36px] sm:leading-[40px]">
          Connect your Sanity project to unlock live publishing.
        </h1>

        <p className="mt-3 text-[15px] leading-[24px] text-white/68">
          Your <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">/blog</code>{" "}
          is already live with your migrated Quick Collect articles. Add your
          free Sanity Project ID whenever you are ready to manage posts,
          authors, and categories directly from this dashboard.
        </p>

        <ol className="mt-7 flex flex-col gap-4 border-t border-white/10 pt-6 text-[14.5px] leading-[22px] text-white/80">
          <li className="flex gap-3">
            <span className="qc-numeric flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FC4E04] text-[12px] font-bold text-black">
              1
            </span>
            <span>
              Create a free project at{" "}
              <a
                href="https://www.sanity.io/manage"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#FF8A4C] underline underline-offset-4"
              >
                sanity.io/manage
              </a>{" "}
              and copy your <strong>Project ID</strong> (dataset:{" "}
              <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">
                {sanityDataset}
              </code>
              ).
            </span>
          </li>
          <li className="flex gap-3">
            <span className="qc-numeric flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FC4E04] text-[12px] font-bold text-black">
              2
            </span>
            <span>
              Add{" "}
              <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">
                NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
              </code>{" "}
              to <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">.env.local</code>{" "}
              and restart the dev server.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="qc-numeric flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FC4E04] text-[12px] font-bold text-black">
              3
            </span>
            <span>
              In Sanity → <strong>API → CORS Origins</strong>, add{" "}
              <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">
                http://localhost:3000
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/8 px-1.5 py-0.5 text-white">
                https://quickcollects.com
              </code>{" "}
              with <strong>Allow credentials</strong> enabled.
            </span>
          </li>
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/blog"
            className="inline-flex h-[46px] items-center justify-center rounded-full bg-[#FC4E04] px-6 text-[14px] font-bold text-white transition-colors hover:bg-[#E04300]"
          >
            View Quick Collect Journal →
          </Link>
          <Link
            href="/"
            className="inline-flex h-[46px] items-center justify-center rounded-full border border-white/14 bg-white/6 px-6 text-[14px] font-bold text-white transition-colors hover:bg-white/12"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
