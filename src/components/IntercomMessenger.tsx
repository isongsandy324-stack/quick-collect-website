"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useRegionI18n } from "@/context/RegionI18nContext";
import {
  getIntercomApiBase,
  getIntercomAppId,
  type IntercomFn,
} from "@/lib/intercom";

const INTERCOM_SCRIPT_ID = "qc-intercom-widget-script";

/**
 * Site-wide Intercom Live Support Messenger
 * - Installs the lightweight `window.Intercom` command queue immediately so
 *   clicking "Open live chat" or "Report now" works from millisecond 0.
 * - Defers injecting the 233 KB external widget script until the first user
 *   interaction, explicit chat trigger (`qc:intercom-load`), or idle fallback
 *   so initial page paint & LCP stay fast.
 * - Automatically stays hidden on /studio so it never covers Sanity Studio controls.
 */
export function IntercomMessenger() {
  const pathname = usePathname();
  const { region, language } = useRegionI18n();
  const bootedRef = useRef(false);

  const appId = getIntercomAppId();
  const isStudioRoute = pathname?.startsWith("/studio") ?? false;

  // Boot / deferred script injection / shutdown lifecycle
  useEffect(() => {
    if (!appId || typeof window === "undefined") return;

    if (isStudioRoute) {
      if (bootedRef.current && typeof window.Intercom === "function") {
        window.Intercom("shutdown");
        bootedRef.current = false;
      }
      return;
    }

    const apiBase = getIntercomApiBase();
    const settings: Record<string, unknown> = {
      api_base: apiBase,
      app_id: appId,
      alignment: "right",
      horizontal_padding: 20,
      vertical_padding: 20,
      qc_country: region.name,
      qc_currency: region.currency,
      qc_language: language,
    };

    window.intercomSettings = settings;

    // Install official Intercom pre-load command queue synchronously
    if (typeof window.Intercom !== "function") {
      const stub: IntercomFn = function (...args: unknown[]) {
        stub.c?.(args);
      };
      stub.q = [];
      stub.c = function (args: unknown[]) {
        stub.q?.push(args);
      };
      window.Intercom = stub;
    }

    const injectAndBoot = () => {
      if (!document.getElementById(INTERCOM_SCRIPT_ID)) {
        const script = document.createElement("script");
        script.id = INTERCOM_SCRIPT_ID;
        script.type = "text/javascript";
        script.async = true;
        script.src = `https://widget.intercom.io/widget/${encodeURIComponent(appId)}`;
        const firstScript = document.getElementsByTagName("script")[0];
        if (firstScript?.parentNode) {
          firstScript.parentNode.insertBefore(script, firstScript);
        } else {
          document.head.appendChild(script);
        }
      }

      if (!bootedRef.current && typeof window.Intercom === "function") {
        window.Intercom("boot", settings);
        bootedRef.current = true;
      }
    };

    // If script was already loaded earlier in this session, boot right away
    if (document.getElementById(INTERCOM_SCRIPT_ID)) {
      injectAndBoot();
      return;
    }

    let triggered = false;
    let timeoutId: number | null = null;
    let idleId: number | null = null;

    const triggerOnce = () => {
      if (triggered) return;
      triggered = true;
      cleanup();
      injectAndBoot();
    };

    const cleanup = () => {
      window.removeEventListener("qc:intercom-load", triggerOnce);
      window.removeEventListener("pointerdown", triggerOnce);
      window.removeEventListener("keydown", triggerOnce);
      window.removeEventListener("touchstart", triggerOnce);
      window.removeEventListener("scroll", triggerOnce);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (
        idleId !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleId);
      }
    };

    window.addEventListener("qc:intercom-load", triggerOnce, { once: true });
    window.addEventListener("pointerdown", triggerOnce, {
      once: true,
      passive: true,
    });
    window.addEventListener("keydown", triggerOnce, { once: true });
    window.addEventListener("touchstart", triggerOnce, {
      once: true,
      passive: true,
    });
    window.addEventListener("scroll", triggerOnce, {
      once: true,
      passive: true,
    });

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(
        () => {
          timeoutId = window.setTimeout(triggerOnce, 2200);
        },
        { timeout: 3500 },
      );
    } else {
      timeoutId = window.setTimeout(triggerOnce, 3500);
    }

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, isStudioRoute]);

  // Sync route, country, currency, and language changes with Intercom
  useEffect(() => {
    if (!appId || isStudioRoute || !bootedRef.current) return;
    if (typeof window === "undefined" || typeof window.Intercom !== "function") {
      return;
    }

    window.Intercom("update", {
      last_request_at: Math.floor(Date.now() / 1000),
      qc_country: region.name,
      qc_currency: region.currency,
      qc_language: language,
      qc_path: pathname || "/",
    });
  }, [appId, isStudioRoute, pathname, region.name, region.currency, language]);

  return null;
}
