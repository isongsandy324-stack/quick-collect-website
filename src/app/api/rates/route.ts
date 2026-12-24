import { NextResponse, type NextRequest } from "next/server";
import { CURRENCIES, CURRENCY_LIST, getExchangeRate } from "@/lib/fx";
import type { CurrencyCode } from "@/lib/regions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_UPSTREAM_URL =
  "https://api.quickcollects.co/api/landing-pages/exchange";
const CACHE_TTL_MS = 45_000;
const PROBE_AMOUNT = 10_000;
const UPSTREAM_TIMEOUT_MS = 6_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_MAX_BUCKETS = 2_000;

export interface LiveQuotePayload {
  from: CurrencyCode;
  to: CurrencyCode;
  /** Exact multiplier: 1 `from` = `rate` `to` */
  rate: number;
  baseCurrency?: string;
  apiFrom?: string;
  apiTo?: string;
  source: "live" | "fallback";
  updatedAt: string;
}

interface UpstreamExchangeResponse {
  success?: boolean;
  code?: number;
  message?: string;
  data?: {
    baseCurrency?: string;
    from?: string | number;
    to?: string | number;
    total?: string | number;
    rate?: string | number;
  };
}

// Per-instance in-memory cache so bursts of visitors hit the upstream API at most once per 45s per pair
const quoteCache = new Map<
  string,
  { payload: LiveQuotePayload; expiresAt: number }
>();
const inFlightRequests = new Map<string, Promise<LiveQuotePayload>>();
const ipRateLimits = new Map<string, { count: number; resetAt: number }>();

function isCurrencyCode(value: string | null): value is CurrencyCode {
  return Boolean(
    value && Object.prototype.hasOwnProperty.call(CURRENCIES, value),
  );
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  // Prevent unbounded memory growth under spoofed-IP floods
  if (ipRateLimits.size > RATE_LIMIT_MAX_BUCKETS) {
    for (const [key, bucket] of ipRateLimits) {
      if (bucket.resetAt <= now) {
        ipRateLimits.delete(key);
      }
    }
    if (ipRateLimits.size > RATE_LIMIT_MAX_BUCKETS) {
      ipRateLimits.clear();
    }
  }

  const bucket = ipRateLimits.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    ipRateLimits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  bucket.count += 1;
  return bucket.count > RATE_LIMIT_MAX_REQUESTS;
}

/**
 * Resolves the exact unit exchange rate (1 `from` -> N `to`) from Quick Collect's
 * `/api/landing-pages/exchange` response:
 *
 * Example response for { amount: 10, fromCurrencyCode: "NGN", toCurrencyCode: "CAD" }:
 *   { data: { baseCurrency: "CAD", from: "1020", to: "1", total: 0.01 } }
 *
 * Because we probe with `PROBE_AMOUNT = 10_000`, `impliedRate = total / 10_000` has high precision
 * and lets us verify whether `to / from` or `from / to` matches the actual conversion direction
 * across every currency pair without risk of an inverted quote.
 */
function parseUpstreamRate(
  json: UpstreamExchangeResponse,
  probeAmount: number,
): number | null {
  const data = json.data;
  if (!data) return null;

  const directRate = Number(data.rate);
  if (Number.isFinite(directRate) && directRate > 0) {
    return directRate;
  }

  const fromNum = Number(data.from);
  const toNum = Number(data.to);
  const totalNum = Number(data.total);
  const impliedRate =
    Number.isFinite(totalNum) && totalNum > 0 && probeAmount > 0
      ? totalNum / probeAmount
      : null;

  if (Number.isFinite(fromNum) && fromNum > 0 && Number.isFinite(toNum) && toNum > 0) {
    const forward = toNum / fromNum;
    const inverse = fromNum / toNum;

    if (impliedRate !== null) {
      const forwardErr = Math.abs(forward - impliedRate) / impliedRate;
      const inverseErr = Math.abs(inverse - impliedRate) / impliedRate;
      if (forwardErr <= 0.15 && forwardErr <= inverseErr) {
        return forward;
      }
      if (inverseErr <= 0.15 && inverseErr < forwardErr) {
        return inverse;
      }
      return impliedRate;
    }

    return forward;
  }

  return impliedRate;
}

function makeFallbackQuote(
  from: CurrencyCode,
  to: CurrencyCode,
): LiveQuotePayload {
  return {
    from,
    to,
    rate: getExchangeRate(from, to, "standard"),
    source: "fallback",
    updatedAt: new Date().toISOString(),
  };
}

async function fetchSinglePairQuote(
  from: CurrencyCode,
  to: CurrencyCode,
): Promise<LiveQuotePayload> {
  if (from === to) {
    return {
      from,
      to,
      rate: 1,
      source: "live",
      updatedAt: new Date().toISOString(),
    };
  }

  const cacheKey = `${from}->${to}`;
  const now = Date.now();
  const cached = quoteCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.payload;
  }

  const existing = inFlightRequests.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async (): Promise<LiveQuotePayload> => {
    const rawUpstreamUrl =
      process.env.QC_EXCHANGE_API_URL?.trim() || DEFAULT_UPSTREAM_URL;
    const upstreamUrl = rawUpstreamUrl.endsWith("/api") || rawUpstreamUrl.endsWith("/api/")
      ? `${rawUpstreamUrl.replace(/\/+$/, "")}/landing-pages/exchange`
      : rawUpstreamUrl;
    const token = process.env.QC_EXCHANGE_API_TOKEN?.trim();

    if (!token) {
      return makeFallbackQuote(from, to);
    }

    try {
      const response = await fetch(upstreamUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: PROBE_AMOUNT,
          fromCurrencyCode: from,
          toCurrencyCode: to,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (!response.ok) {
        return makeFallbackQuote(from, to);
      }

      const json = (await response.json()) as UpstreamExchangeResponse;
      if (json.success === false) {
        return makeFallbackQuote(from, to);
      }

      const rate = parseUpstreamRate(json, PROBE_AMOUNT);
      if (rate === null || !Number.isFinite(rate) || rate <= 0) {
        return makeFallbackQuote(from, to);
      }

      const payload: LiveQuotePayload = {
        from,
        to,
        rate,
        baseCurrency: json.data?.baseCurrency,
        apiFrom:
          json.data?.from !== undefined ? String(json.data.from) : undefined,
        apiTo: json.data?.to !== undefined ? String(json.data.to) : undefined,
        source: "live",
        updatedAt: new Date().toISOString(),
      };

      quoteCache.set(cacheKey, {
        payload,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });

      return payload;
    } catch {
      return makeFallbackQuote(from, to);
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, promise);
  return promise;
}

export async function GET(request: NextRequest) {
  if (isRateLimited(getClientIp(request))) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": "60",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  const { searchParams } = request.nextUrl;
  const fromParam = searchParams.get("from")?.trim().toUpperCase() ?? null;
  const toParam = searchParams.get("to")?.trim().toUpperCase() ?? null;

  if (!isCurrencyCode(fromParam)) {
    return NextResponse.json(
      { error: "Invalid or missing 'from' currency code." },
      { status: 400, headers: { "X-Content-Type-Options": "nosniff" } },
    );
  }

  // Single pair quote: GET /api/rates?from=CAD&to=NGN
  if (toParam !== null) {
    if (!isCurrencyCode(toParam)) {
      return NextResponse.json(
        { error: "Invalid 'to' currency code." },
        { status: 400, headers: { "X-Content-Type-Options": "nosniff" } },
      );
    }

    const quote = await fetchSinglePairQuote(fromParam, toParam);
    return NextResponse.json(quote, {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // Batch quotes for all destination corridors from `fromParam`: GET /api/rates?from=CAD
  const destinations = CURRENCY_LIST.filter((c) => c.code !== fromParam);
  const settled = await Promise.allSettled(
    destinations.map((dest) => fetchSinglePairQuote(fromParam, dest.code)),
  );

  const quotes: LiveQuotePayload[] = settled.map((result, idx) =>
    result.status === "fulfilled"
      ? result.value
      : makeFallbackQuote(fromParam, destinations[idx].code),
  );

  return NextResponse.json(
    {
      from: fromParam,
      quotes,
      updatedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
