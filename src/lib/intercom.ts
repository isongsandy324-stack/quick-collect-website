"use client";

export type IntercomCommand =
  | "boot"
  | "shutdown"
  | "update"
  | "hide"
  | "show"
  | "showMessages"
  | "showNewMessage"
  | "onHide"
  | "onShow"
  | "onUnreadCountChange"
  | "trackEvent"
  | "getVisitorId"
  | "startTour"
  | "showArticle"
  | "showNews"
  | "reattach_activator";

export interface IntercomFn {
  (command: IntercomCommand, arg?: string | number | Record<string, unknown> | (() => void)): void;
  c?: (args: unknown[]) => void;
  q?: unknown[][];
}

declare global {
  interface Window {
    Intercom?: IntercomFn;
    intercomSettings?: Record<string, unknown>;
  }
}

export function getIntercomAppId(): string {
  return process.env.NEXT_PUBLIC_INTERCOM_APP_ID?.trim() ?? "";
}

export function getIntercomApiBase(): string {
  const region = (process.env.NEXT_PUBLIC_INTERCOM_REGION?.trim() || "us").toLowerCase();
  if (region === "eu") return "https://api-iam.eu.intercom.io";
  if (region === "au") return "https://api-iam.au.intercom.io";
  return "https://api-iam.intercom.io";
}

/**
 * Triggers Quick Collect's Intercom Live Support Messenger when installed.
 * Returns `true` if Intercom handled (or queued) the call, or `false` if
 * NEXT_PUBLIC_INTERCOM_APP_ID is not yet configured so callers can trigger
 * an immediate graceful fallback.
 */
export function openIntercomChat(prefillMessage?: string): boolean {
  if (typeof window === "undefined") return false;
  if (!getIntercomAppId()) return false;

  // Wake up deferred Intercom loader immediately on explicit chat/report click
  window.dispatchEvent(new Event("qc:intercom-load"));

  if (typeof window.Intercom === "function") {
    if (prefillMessage) {
      window.Intercom("showNewMessage", prefillMessage);
    } else {
      window.Intercom("show");
    }
    return true;
  }
  return false;
}

export function hideIntercomChat(): void {
  if (typeof window === "undefined") return;
  if (typeof window.Intercom === "function") {
    window.Intercom("hide");
  }
}

export function updateIntercomContext(data: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  if (!getIntercomAppId()) return;
  if (typeof window.Intercom === "function") {
    window.Intercom("update", data);
  }
}
