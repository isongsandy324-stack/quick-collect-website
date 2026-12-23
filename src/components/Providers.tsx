"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { SoundProvider } from "@/context/SoundContext";
import { RegionI18nProvider } from "@/context/RegionI18nContext";
import { FxRatesProvider } from "@/context/FxRatesContext";
import { NavbarThemeProvider } from "@/context/NavbarThemeContext";
import { NavFeaturedPostsProvider } from "@/context/NavFeaturedPostsContext";
import { ModalProvider } from "@/context/ModalContext";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { RegionLanguageModal } from "@/components/RegionLanguageModal";
import { DownloadAppModal } from "@/components/modals/DownloadAppModal";
import { RateCalculatorModal } from "@/components/modals/RateCalculatorModal";
import { CookieConsent } from "@/components/modals/CookieConsent";
import { IntercomMessenger } from "@/components/IntercomMessenger";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import type { RegionCode } from "@/lib/regions";
import type { Dictionary, LocaleCode } from "@/lib/i18n";
import type { NavFeaturedPostsMap } from "@/lib/blog-types";

export interface ProvidersProps {
  children: ReactNode;
  initialCountry: RegionCode;
  initialLocale: LocaleCode;
  initialDictionary: Dictionary;
  navFeaturedPosts?: NavFeaturedPostsMap;
}

export function Providers({
  children,
  initialCountry,
  initialLocale,
  initialDictionary,
  navFeaturedPosts = {},
}: ProvidersProps) {
  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <RegionI18nProvider
          initialCountry={initialCountry}
          initialLocale={initialLocale}
          initialDictionary={initialDictionary}
        >
          <FxRatesProvider>
            <NavbarThemeProvider defaultTheme="dark">
              <NavFeaturedPostsProvider posts={navFeaturedPosts}>
                <ModalProvider>
                  <CookieConsentProvider>
                    <SmoothScroll />
                    {children}
                    <RegionLanguageModal />
                    <DownloadAppModal />
                    <RateCalculatorModal />
                    <CookieConsent />
                    <IntercomMessenger />
                  </CookieConsentProvider>
                </ModalProvider>
              </NavFeaturedPostsProvider>
            </NavbarThemeProvider>
          </FxRatesProvider>
        </RegionI18nProvider>
      </SoundProvider>
    </MotionConfig>
  );
}
