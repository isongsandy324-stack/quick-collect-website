"use client";

import dynamic from "next/dynamic";

const SanityStudioInner = dynamic(
  async () => {
    const [{ NextStudio }, { default: config }] = await Promise.all([
      import("next-sanity/studio"),
      import("../../../../sanity.config"),
    ]);
    return function LoadedStudio() {
      return <NextStudio config={config} />;
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-dvh items-center justify-center bg-[#0A0B0F] text-[14px] font-medium text-white/70">
        Loading Quick Collect Journal Studio…
      </div>
    ),
  },
);

export function StudioClient() {
  return <SanityStudioInner />;
}
