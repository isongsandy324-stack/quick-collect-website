"use client";

import { useEffect, useMemo, useState } from "react";
import {
  KineticWheelModal,
  type KineticWheelOption,
  type KineticWheelTab,
} from "@/components/ui/KineticWheelModal";
import { CircularFlag } from "@/components/ui/CircularFlag";
import { useRegionI18n, type RegionPickerTab } from "@/context/RegionI18nContext";
import { REGION_LIST, REGIONS, type RegionCode } from "@/lib/regions";
import { LANGUAGE_LIST, LANGUAGES, type LocaleCode } from "@/lib/i18n";

/**
 * Global Region & Language Kinetic Scroll-Wheel Modal
 * Wired directly to RegionI18nContext — controls site-wide Country (5 regions)
 * and Language (9 locked locales) from any navbar or inline trigger.
 */
export function RegionLanguageModal() {
  const {
    countryCode,
    locale,
    isPickerOpen,
    pickerInitialTab,
    closeRegionPicker,
    setRegionAndLocale,
    t,
  } = useRegionI18n();

  const [activeTab, setActiveTab] = useState<RegionPickerTab>(pickerInitialTab);
  const [draftCountry, setDraftCountry] = useState<RegionCode>(countryCode);
  const [draftLocale, setDraftLocale] = useState<LocaleCode>(locale);

  // Sync draft state whenever modal opens
  useEffect(() => {
    if (isPickerOpen) {
      setActiveTab(pickerInitialTab);
      setDraftCountry(countryCode);
      setDraftLocale(locale);
    }
  }, [isPickerOpen, pickerInitialTab, countryCode, locale]);

  const activeDraftRegion = REGIONS[draftCountry];
  const activeDraftLanguage = LANGUAGES[draftLocale];

  const tabs = useMemo<KineticWheelTab[]>(
    () => [
      {
        id: "country",
        label: t("modal.countryTab"),
        badge: `(${activeDraftRegion.currency})`,
      },
      {
        id: "language",
        label: t("modal.languageTab"),
        badge: `(${activeDraftLanguage.badge})`,
      },
    ],
    [t, activeDraftRegion.currency, activeDraftLanguage.badge],
  );

  const countryOptions = useMemo<KineticWheelOption[]>(
    () =>
      REGION_LIST.map((r) => ({
        id: r.code,
        label: r.name,
        leading: (
          <CircularFlag src={r.flagSrc} alt={`${r.name} flag`} size={32} />
        ),
        keywords: [r.currency, r.currencySymbol, r.fundingRail, r.code],
      })),
    [],
  );

  const languageOptions = useMemo<KineticWheelOption[]>(
    () =>
      LANGUAGE_LIST.map((lang) => ({
        id: lang.code,
        label: lang.label,
        badge: lang.badge,
        keywords: [lang.code, lang.regionHint],
        useDiacriticFont: lang.needsDiacriticFont,
      })),
    [],
  );

  const summary = useMemo(() => {
    if (activeTab === "country") {
      return {
        key: `country-${draftCountry}-${draftLocale}`,
        leading: (
          <CircularFlag
            src={activeDraftRegion.flagSrc}
            alt={`${activeDraftRegion.name} flag`}
            size={28}
          />
        ),
        primary: `${activeDraftRegion.name} · ${activeDraftRegion.currency} (${activeDraftRegion.currencySymbol})`,
        secondary: `${t("modal.languagePrefix")} · ${activeDraftLanguage.label}`,
      };
    }

    return {
      key: `language-${draftLocale}-${draftCountry}`,
      leading: (
        <CircularFlag
          src={activeDraftRegion.flagSrc}
          alt={`${activeDraftRegion.name} flag`}
          size={28}
        />
      ),
      primary: `${activeDraftLanguage.label} · ${t("modal.siteLanguage")}`,
      secondary: `${t("modal.currencyPrefix")} · ${activeDraftRegion.name} (${activeDraftRegion.currency})`,
    };
  }, [activeTab, activeDraftRegion, activeDraftLanguage, draftCountry, draftLocale, t]);

  return (
    <KineticWheelModal
      open={isPickerOpen}
      onClose={closeRegionPicker}
      title={t("modal.regionAndLanguage")}
      tabs={tabs}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as RegionPickerTab)}
      options={activeTab === "country" ? countryOptions : languageOptions}
      value={activeTab === "country" ? draftCountry : draftLocale}
      onChange={(id) => {
        if (activeTab === "country") {
          setDraftCountry(id as RegionCode);
        } else {
          setDraftLocale(id as LocaleCode);
        }
      }}
      onApply={() => {
        setRegionAndLocale(draftCountry, draftLocale);
        closeRegionPicker();
      }}
      summary={summary}
      applyLabel={t("modal.apply")}
      searchPlaceholder={
        activeTab === "country"
          ? t("modal.searchCountries")
          : t("modal.searchLanguages")
      }
      noResultsLabel={t("modal.noResults")}
      closeAriaLabel={t("modal.close")}
      searchAriaLabel={t("modal.searchToggle")}
      itemSize={activeTab === "country" ? "lg" : "md"}
    />
  );
}
