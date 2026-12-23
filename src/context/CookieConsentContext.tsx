"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CookieConsentState {
  version: 1;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export interface CookieConsentContextValue {
  consent: CookieConsentState | null;
  hasDecided: boolean;
  isHydrated: boolean;
  isPreferencesOpen: boolean;
  openPreferences: () => void;
  closePreferences: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (prefs: { analytics: boolean; marketing: boolean }) => void;
}

const COOKIE_NAME = "qc_cookie_consent";
const STORAGE_KEY = "qc_cookie_consent_v1";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null,
);

function parseConsent(raw: string | null | undefined): CookieConsentState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (
      parsed &&
      parsed.version === 1 &&
      typeof parsed.analytics === "boolean" &&
      typeof parsed.marketing === "boolean"
    ) {
      return {
        version: 1,
        necessary: true,
        analytics: parsed.analytics,
        marketing: parsed.marketing,
        updatedAt:
          typeof parsed.updatedAt === "string"
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
  } catch {
    // Ignore malformed cookie/storage entries
  }
  return null;
}

function readConsentFromBrowser(): CookieConsentState | null {
  if (typeof window === "undefined") return null;

  try {
    const fromStorage = parseConsent(window.localStorage.getItem(STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore storage access restrictions
  }

  try {
    const match = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${COOKIE_NAME}=`));
    if (match) {
      const value = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
      return parseConsent(value);
    }
  } catch {
    // Ignore cookie read restrictions
  }

  return null;
}

function persistConsent(state: CookieConsentState) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(state);

  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota/privacy restrictions
  }

  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(serialized)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

/**
 * Syncs Google Consent Mode v2 (defaulting analytics & marketing to 'denied' until opt-in)
 * and broadcasts a custom DOM event so future analytics/marketing loaders can react cleanly.
 */
function syncConsentMode(
  mode: "default" | "update",
  state: Pick<CookieConsentState, "analytics" | "marketing">,
) {
  if (typeof window === "undefined") return;

  if (typeof window.gtag === "function") {
    window.gtag("consent", mode, {
      functionality_storage: "granted",
      security_storage: "granted",
      analytics_storage: state.analytics ? "granted" : "denied",
      ad_storage: state.marketing ? "granted" : "denied",
      ad_user_data: state.marketing ? "granted" : "denied",
      ad_personalization: state.marketing ? "granted" : "denied",
    });
  }

  window.dispatchEvent(
    new CustomEvent("qc:cookie-consent-change", {
      detail: {
        necessary: true,
        analytics: state.analytics,
        marketing: state.marketing,
      },
    }),
  );
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  useEffect(() => {
    const existing = readConsentFromBrowser();
    if (existing) {
      setConsent(existing);
      syncConsentMode("update", existing);
    } else {
      syncConsentMode("default", { analytics: false, marketing: false });
    }
    setIsHydrated(true);
  }, []);

  const commit = useCallback(
    (prefs: { analytics: boolean; marketing: boolean }) => {
      const next: CookieConsentState = {
        version: 1,
        necessary: true,
        analytics: prefs.analytics,
        marketing: prefs.marketing,
        updatedAt: new Date().toISOString(),
      };
      setConsent(next);
      persistConsent(next);
      syncConsentMode("update", next);
      setIsPreferencesOpen(false);
    },
    [],
  );

  const acceptAll = useCallback(() => {
    commit({ analytics: true, marketing: true });
  }, [commit]);

  const rejectNonEssential = useCallback(() => {
    commit({ analytics: false, marketing: false });
  }, [commit]);

  const savePreferences = useCallback(
    (prefs: { analytics: boolean; marketing: boolean }) => {
      commit(prefs);
    },
    [commit],
  );

  const openPreferences = useCallback(() => {
    setIsPreferencesOpen(true);
  }, []);

  const closePreferences = useCallback(() => {
    setIsPreferencesOpen(false);
  }, []);

  const value = useMemo<CookieConsentContextValue>(
    () => ({
      consent,
      hasDecided: consent !== null,
      isHydrated,
      isPreferencesOpen,
      openPreferences,
      closePreferences,
      acceptAll,
      rejectNonEssential,
      savePreferences,
    }),
    [
      consent,
      isHydrated,
      isPreferencesOpen,
      openPreferences,
      closePreferences,
      acceptAll,
      rejectNonEssential,
      savePreferences,
    ],
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error(
      "useCookieConsent must be used within a CookieConsentProvider",
    );
  }
  return ctx;
}
