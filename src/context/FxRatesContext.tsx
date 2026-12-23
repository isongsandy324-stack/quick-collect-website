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
import { usePathname } from "next/navigation";
import { useRegionI18n } from "@/context/RegionI18nContext";
import { getExchangeRate, type RateMode } from "@/lib/fx";
import type { CurrencyCode } from "@/lib/regions";

// No separate promo rate from API yet — Standard and Promo use the exact same live rate
const PROMO_BOOST_MULTIPLIER = 1;
const CLIENT_STALE_MS = 45_000;
const AUTO_REFRESH_MS = 60_000;

export interface LivePairQuote {
  from: CurrencyCode;
  to: CurrencyCode;
  rate: number;
  baseCurrency?: string;
  apiFrom?: string;
  apiTo?: string;
  source: "live" | "fallback";
  updatedAt: string;
  fetchedAt: number;
}

export interface FxRatesContextValue {
  /** Exact multiplier (1 `from` = N `to`), preferring live API quote with graceful reference fallback */
  getRate: (from: CurrencyCode, to: CurrencyCode, mode?: RateMode) => number;
  /** Converts `amount` from `from` to `to` using live API quote if available */
  convert: (
    amount: number,
    from: CurrencyCode,
    to: CurrencyCode,
    mode?: RateMode,
  ) => number;
  /** Fetches (or reuses fresh cached) live rate for a specific pair */
  fetchPair: (
    from: CurrencyCode,
    to: CurrencyCode,
    options?: { force?: boolean },
  ) => Promise<LivePairQuote | null>;
  /** Batch-fetches live rates for all destinations from a sending currency */
  fetchCorridorsFor: (
    from: CurrencyCode,
    options?: { force?: boolean },
  ) => Promise<void>;
  /** True when the cached rate for this pair came directly from api.quickcollects.com */
  isPairLive: (from: CurrencyCode, to: CurrencyCode) => boolean;
  /** True while a live fetch for this pair is currently in flight */
  isPairLoading: (from: CurrencyCode, to: CurrencyCode) => boolean;
  /** Raw quote metadata for a pair if fetched */
  getPairQuote: (from: CurrencyCode, to: CurrencyCode) => LivePairQuote | null;
}

const FxRatesContext = createContext<FxRatesContextValue | null>(null);

function pairKey(from: CurrencyCode, to: CurrencyCode): string {
  return `${from}->${to}`;
}

export function FxRatesProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { region } = useRegionI18n();
  const [quotes, setQuotes] = useState<Record<string, LivePairQuote>>({});
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({});

  const quotesRef = useRef<Record<string, LivePairQuote>>({});
  quotesRef.current = quotes;

  const inFlightPairsRef = useRef<Map<string, Promise<LivePairQuote | null>>>(
    new Map(),
  );
  const inFlightBatchesRef = useRef<Map<string, Promise<void>>>(new Map());
  const batchFetchedAtRef = useRef<Record<string, number>>({});

  const fetchPair = useCallback(
    async (
      from: CurrencyCode,
      to: CurrencyCode,
      options?: { force?: boolean },
    ): Promise<LivePairQuote | null> => {
      if (from === to) {
        return {
          from,
          to,
          rate: 1,
          source: "live",
          updatedAt: new Date().toISOString(),
          fetchedAt: Date.now(),
        };
      }

      const key = pairKey(from, to);
      const existing = quotesRef.current[key];
      if (
        !options?.force &&
        existing &&
        Date.now() - existing.fetchedAt < CLIENT_STALE_MS
      ) {
        return existing;
      }

      const pending = inFlightPairsRef.current.get(key);
      if (pending) return pending;

      setLoadingKeys((prev) => ({ ...prev, [key]: true }));

      const request = (async (): Promise<LivePairQuote | null> => {
        try {
          const res = await fetch(
            `/api/rates?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
            { cache: "no-store" },
          );
          if (!res.ok) return null;
          const data = (await res.json()) as Omit<LivePairQuote, "fetchedAt">;
          if (!Number.isFinite(data.rate) || data.rate <= 0) return null;

          const record: LivePairQuote = {
            ...data,
            fetchedAt: Date.now(),
          };

          setQuotes((prev) => ({
            ...prev,
            [key]: record,
          }));

          return record;
        } catch {
          return null;
        } finally {
          inFlightPairsRef.current.delete(key);
          setLoadingKeys((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }
      })();

      inFlightPairsRef.current.set(key, request);
      return request;
    },
    [],
  );

  const fetchCorridorsFor = useCallback(
    async (
      from: CurrencyCode,
      options?: { force?: boolean },
    ): Promise<void> => {
      const lastBatch = batchFetchedAtRef.current[from] ?? 0;
      if (!options?.force && Date.now() - lastBatch < CLIENT_STALE_MS) {
        return;
      }

      const pending = inFlightBatchesRef.current.get(from);
      if (pending) return pending;

      const request = (async () => {
        try {
          const res = await fetch(
            `/api/rates?from=${encodeURIComponent(from)}`,
            { cache: "no-store" },
          );
          if (!res.ok) return;
          const payload = (await res.json()) as {
            quotes?: Array<Omit<LivePairQuote, "fetchedAt">>;
          };
          if (!Array.isArray(payload.quotes)) return;

          const now = Date.now();
          batchFetchedAtRef.current[from] = now;

          setQuotes((prev) => {
            const next = { ...prev };
            for (const q of payload.quotes ?? []) {
              if (Number.isFinite(q.rate) && q.rate > 0) {
                next[pairKey(q.from, q.to)] = {
                  ...q,
                  fetchedAt: now,
                };
              }
            }
            return next;
          });
        } catch {
          // Silently keep reference rates on offline / transient errors
        } finally {
          inFlightBatchesRef.current.delete(from);
        }
      })();

      inFlightBatchesRef.current.set(from, request);
      return request;
    },
    [],
  );

  // Prefetch the active region's default corridor ONLY on routes with an on-page
  // converter (/ and /international-transfers). Other routes fetch on demand when
  // the user opens the Rate Calculator modal.
  const hasVisibleConverter =
    pathname === "/" || pathname === "/international-transfers";

  useEffect(() => {
    if (!hasVisibleConverter) return;

    const from = region.currency;
    const to = region.defaultReceiveCurrency;
    void fetchPair(from, to);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchPair(from, to, { force: true });
      }
    }, AUTO_REFRESH_MS);

    return () => window.clearInterval(interval);
  }, [
    hasVisibleConverter,
    region.currency,
    region.defaultReceiveCurrency,
    fetchPair,
  ]);

  const getRate = useCallback(
    (
      from: CurrencyCode,
      to: CurrencyCode,
      mode: RateMode = "standard",
    ): number => {
      if (from === to) return 1;
      const live = quotes[pairKey(from, to)];
      if (live && Number.isFinite(live.rate) && live.rate > 0) {
        return mode === "promo" ? live.rate * PROMO_BOOST_MULTIPLIER : live.rate;
      }
      return getExchangeRate(from, to, mode);
    },
    [quotes],
  );

  const convert = useCallback(
    (
      amount: number,
      from: CurrencyCode,
      to: CurrencyCode,
      mode: RateMode = "standard",
    ): number => {
      if (!Number.isFinite(amount) || amount <= 0) return 0;
      return amount * getRate(from, to, mode);
    },
    [getRate],
  );

  const isPairLive = useCallback(
    (from: CurrencyCode, to: CurrencyCode): boolean => {
      if (from === to) return true;
      return quotes[pairKey(from, to)]?.source === "live";
    },
    [quotes],
  );

  const isPairLoading = useCallback(
    (from: CurrencyCode, to: CurrencyCode): boolean =>
      Boolean(loadingKeys[pairKey(from, to)]),
    [loadingKeys],
  );

  const getPairQuote = useCallback(
    (from: CurrencyCode, to: CurrencyCode): LivePairQuote | null =>
      quotes[pairKey(from, to)] ?? null,
    [quotes],
  );

  const value = useMemo<FxRatesContextValue>(
    () => ({
      getRate,
      convert,
      fetchPair,
      fetchCorridorsFor,
      isPairLive,
      isPairLoading,
      getPairQuote,
    }),
    [
      getRate,
      convert,
      fetchPair,
      fetchCorridorsFor,
      isPairLive,
      isPairLoading,
      getPairQuote,
    ],
  );

  return (
    <FxRatesContext.Provider value={value}>
      {children}
    </FxRatesContext.Provider>
  );
}

export function useFxRates(): FxRatesContextValue {
  const ctx = useContext(FxRatesContext);
  if (!ctx) {
    throw new Error("useFxRates must be used within an <FxRatesProvider />");
  }
  return ctx;
}
