import type en from "@/locales/en.json";

export type LocaleCode = "en" | "fr" | "pcm" | "tw" | "yo" | "sw" | "ig" | "ha" | "zu";

export interface LanguageConfig {
  code: LocaleCode;
  label: string;
  badge: string;
  regionHint: string;
  needsDiacriticFont?: boolean;
}

/**
 * Locked 9-language lineup matching PROJECT_CONTEXT.md & Figma 474:1391
 */
export const LANGUAGES: Record<LocaleCode, LanguageConfig> = {
  tw: {
    code: "tw",
    label: "Twi",
    badge: "TW",
    regionHint: "Ghana & Global Ghanaian Diaspora",
  },
  yo: {
    code: "yo",
    label: "Yorùbá",
    badge: "YO",
    regionHint: "Nigeria & Diaspora",
    needsDiacriticFont: true,
  },
  fr: {
    code: "fr",
    label: "Français",
    badge: "FR",
    regionHint: "Canada (Quebec) & Francophone Africa",
  },
  en: {
    code: "en",
    label: "English",
    badge: "EN",
    regionHint: "Global / Canada / UK / US",
  },
  pcm: {
    code: "pcm",
    label: "Nigerian Pidgin",
    badge: "PCM",
    regionHint: "Nigeria & Global Nigerian Diaspora",
  },
  sw: {
    code: "sw",
    label: "Kiswahili",
    badge: "SW",
    regionHint: "Kenya, Tanzania & East Africa",
  },
  ig: {
    code: "ig",
    label: "Igbo",
    badge: "IG",
    regionHint: "Nigeria & Diaspora",
    needsDiacriticFont: true,
  },
  ha: {
    code: "ha",
    label: "Hausa",
    badge: "HA",
    regionHint: "Nigeria & West Africa",
  },
  zu: {
    code: "zu",
    label: "isiZulu",
    badge: "ZU",
    regionHint: "South Africa",
  },
};

/**
 * Wheel order matching Figma 474:1391 (English sits naturally centered with Français above & Pidgin below)
 */
export const LANGUAGE_LIST: LanguageConfig[] = [
  LANGUAGES.tw,
  LANGUAGES.yo,
  LANGUAGES.fr,
  LANGUAGES.en,
  LANGUAGES.pcm,
  LANGUAGES.sw,
  LANGUAGES.ig,
  LANGUAGES.ha,
  LANGUAGES.zu,
];

export const DEFAULT_LOCALE: LocaleCode = "en";

export type Dictionary = typeof en;

/**
 * Lazily loads a single locale JSON chunk on demand so visitors only download
 * their active language instead of bundling all 9 locales (~448 KB) into every route.
 */
export async function loadLocaleDictionary(
  locale: LocaleCode,
): Promise<Dictionary> {
  switch (locale) {
    case "fr":
      return (await import("@/locales/fr.json")).default;
    case "pcm":
      return (await import("@/locales/pcm.json")).default;
    case "tw":
      return (await import("@/locales/tw.json")).default;
    case "yo":
      return (await import("@/locales/yo.json")).default;
    case "sw":
      return (await import("@/locales/sw.json")).default;
    case "ig":
      return (await import("@/locales/ig.json")).default;
    case "ha":
      return (await import("@/locales/ha.json")).default;
    case "zu":
      return (await import("@/locales/zu.json")).default;
    case "en":
    default:
      return (await import("@/locales/en.json")).default;
  }
}

export function isLocaleCode(value: string | undefined | null): value is LocaleCode {
  return Boolean(value && value in LANGUAGES);
}

/**
 * Regulatory Compliance Guardrail (Locked):
 * Official FINTRAC MSB M20573040 & Bank of Canada RPAA disclosures remain
 * strictly in English or French for legal accuracy.
 */
export function getComplianceDisclosure(locale: LocaleCode): {
  fintrac: string;
  bankOfCanada: string;
} {
  if (locale === "fr") {
    return {
      fintrac:
        "Quick Collect est une entreprise de services monétaires (ESM) enregistrée auprès de CANAFE (FINTRAC) pour le transfert de fonds — Numéro d’enregistrement : M20573040.",
      bankOfCanada:
        "Enregistrée auprès de la Banque du Canada en tant que fournisseur de services de paiement (FSP) en vertu de la Loi sur les activités associées aux paiements de détail (LAAPD / RPAA).",
    };
  }
  return {
    fintrac:
      "Quick Collect is a registered Money Services Business (MSB) under the category of transfer of funds with FINTRAC — Registration Number: M20573040.",
    bankOfCanada:
      "Registered with the Bank of Canada as a Payment Service Provider (PSP) under Canada’s Retail Payment Activities Act (RPAA).",
  };
}

type DotNestedKeys<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object
        ? `${K}.${DotNestedKeys<T[K]>}`
        : K;
    }[keyof T & string]
  : never;

export type TranslationKey = DotNestedKeys<Dictionary>;

function lookupKey(source: unknown, path: string): string | undefined {
  if (!source || typeof source !== "object") return undefined;
  const parts = path.split(".");
  let cur: unknown = source;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translateFromDictionary(
  dict: Dictionary | null | undefined,
  fallbackDict: Dictionary | null | undefined,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  let text = lookupKey(dict, key) ?? lookupKey(fallbackDict, key) ?? key;

  if (vars) {
    for (const [varName, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${varName}}`, String(value));
    }
  }

  return text;
}
