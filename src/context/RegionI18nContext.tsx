"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_REGION_CODE,
  REGIONS,
  getOrderedOffices,
  isRegionCode,
  type OfficeLocation,
  type RegionCode,
  type RegionConfig,
} from "@/lib/regions";
import {
  DEFAULT_LOCALE,
  LANGUAGES,
  getComplianceDisclosure,
  isLocaleCode,
  loadLocaleDictionary,
  translateFromDictionary,
  type Dictionary,
  type LanguageConfig,
  type LocaleCode,
  type TranslationKey,
} from "@/lib/i18n";

const COUNTRY_STORAGE_KEY = "qc_country";
const LOCALE_STORAGE_KEY = "qc_locale";

export type RegionPickerTab = "country" | "language";

export interface RegionI18nContextValue {
  countryCode: RegionCode;
  region: RegionConfig;
  orderedOffices: OfficeLocation[];
  locale: LocaleCode;
  language: LanguageConfig;
  complianceNotice: {
    fintrac: string;
    bankOfCanada: string;
  };
  setCountry: (code: RegionCode) => void;
  setLocale: (code: LocaleCode) => void;
  setRegionAndLocale: (country: RegionCode, locale: LocaleCode) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  isPickerOpen: boolean;
  pickerInitialTab: RegionPickerTab;
  openRegionPicker: (tab?: RegionPickerTab) => void;
  closeRegionPicker: () => void;
}

const RegionI18nContext = createContext<RegionI18nContextValue | null>(null);

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export interface RegionI18nProviderProps {
  children: ReactNode;
  initialCountry?: RegionCode;
  initialLocale?: LocaleCode;
  initialDictionary: Dictionary;
}

export function RegionI18nProvider({
  children,
  initialCountry = DEFAULT_REGION_CODE,
  initialLocale = DEFAULT_LOCALE,
  initialDictionary,
}: RegionI18nProviderProps) {
  const [countryCode, setCountryCodeState] = useState<RegionCode>(initialCountry);
  const [locale, setLocaleState] = useState<LocaleCode>(initialLocale);
  const [dictionaries, setDictionaries] = useState<Partial<Record<LocaleCode, Dictionary>>>(() => ({
    [initialLocale]: initialDictionary,
  }));
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerInitialTab, setPickerInitialTab] =
    useState<RegionPickerTab>("country");

  const loadedLocalesRef = useRef<Set<LocaleCode>>(new Set([initialLocale]));
  const lastValidDictRef = useRef<Dictionary>(initialDictionary);

  const ensureDictionaryLoaded = useCallback(async (targetLocale: LocaleCode) => {
    if (loadedLocalesRef.current.has(targetLocale)) return;
    loadedLocalesRef.current.add(targetLocale);
    try {
      const dict = await loadLocaleDictionary(targetLocale);
      setDictionaries((prev) => ({
        ...prev,
        [targetLocale]: dict,
      }));
    } catch {
      loadedLocalesRef.current.delete(targetLocale);
    }
  }, []);

  // Hydrate manual overrides saved in localStorage if server cookies were absent
  useEffect(() => {
    try {
      const storedCountry = window.localStorage.getItem(COUNTRY_STORAGE_KEY);
      if (isRegionCode(storedCountry) && storedCountry !== countryCode) {
        setCountryCodeState(storedCountry);
        writeCookie(COUNTRY_STORAGE_KEY, storedCountry);
      }
      const storedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocaleCode(storedLocale) && storedLocale !== locale) {
        void ensureDictionaryLoaded(storedLocale);
        setLocaleState(storedLocale);
        writeCookie(LOCALE_STORAGE_KEY, storedLocale);
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts
    }
    // Run once on mount to reconcile localStorage with SSR defaults
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync HTML lang attribute + diacritic font hint on locale changes
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    document.documentElement.dataset.qcLocale = locale;
    document.documentElement.dataset.qcRegion = countryCode;
  }, [locale, countryCode]);

  const setCountry = useCallback((code: RegionCode) => {
    setCountryCodeState(code);
    writeCookie(COUNTRY_STORAGE_KEY, code);
    try {
      window.localStorage.setItem(COUNTRY_STORAGE_KEY, code);
    } catch {
      // no-op
    }
  }, []);

  const setLocale = useCallback(
    (code: LocaleCode) => {
      void ensureDictionaryLoaded(code);
      setLocaleState(code);
      writeCookie(LOCALE_STORAGE_KEY, code);
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, code);
      } catch {
        // no-op
      }
    },
    [ensureDictionaryLoaded],
  );

  const setRegionAndLocale = useCallback(
    (country: RegionCode, nextLocale: LocaleCode) => {
      setCountry(country);
      setLocale(nextLocale);
    },
    [setCountry, setLocale],
  );

  const openRegionPicker = useCallback((tab: RegionPickerTab = "country") => {
    setPickerInitialTab(tab);
    setIsPickerOpen(true);
  }, []);

  const closeRegionPicker = useCallback(() => {
    setIsPickerOpen(false);
  }, []);

  const activeDict = dictionaries[locale];
  if (activeDict) {
    lastValidDictRef.current = activeDict;
  }
  const resolvedDict = activeDict ?? lastValidDictRef.current;

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      translateFromDictionary(resolvedDict, initialDictionary, key, vars),
    [resolvedDict, initialDictionary],
  );

  const region = REGIONS[countryCode];
  const language = LANGUAGES[locale];

  const value = useMemo<RegionI18nContextValue>(
    () => ({
      countryCode,
      region,
      orderedOffices: getOrderedOffices(region),
      locale,
      language,
      complianceNotice: getComplianceDisclosure(locale),
      setCountry,
      setLocale,
      setRegionAndLocale,
      t,
      isPickerOpen,
      pickerInitialTab,
      openRegionPicker,
      closeRegionPicker,
    }),
    [
      countryCode,
      region,
      locale,
      language,
      setCountry,
      setLocale,
      setRegionAndLocale,
      t,
      isPickerOpen,
      pickerInitialTab,
      openRegionPicker,
      closeRegionPicker,
    ],
  );

  return (
    <RegionI18nContext.Provider value={value}>
      {children}
    </RegionI18nContext.Provider>
  );
}

export function useRegionI18n(): RegionI18nContextValue {
  const ctx = useContext(RegionI18nContext);
  if (!ctx) {
    throw new Error("useRegionI18n must be used within a <RegionI18nProvider />");
  }
  return ctx;
}
