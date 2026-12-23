import { NextRequest, NextResponse } from "next/server";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/app-links";

export const dynamic = "force-dynamic";

const IOS_UA_REGEX = /iPhone|iPad|iPod|CriOS|FxiOS/i;
const ANDROID_UA_REGEX = /Android/i;

function buildFallbackHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Download Quick Collect App</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100svh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0A0B0F;
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 24px;
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #141720;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 28px;
      padding: 36px 28px;
      text-align: center;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #FF8B57;
      margin-bottom: 14px;
    }
    h1 {
      font-size: 26px;
      line-height: 1.2;
      font-weight: 800;
      letter-spacing: -0.5px;
      margin-bottom: 10px;
    }
    p {
      font-size: 15px;
      line-height: 1.5;
      color: #9CA3B4;
      margin-bottom: 24px;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    a.btn {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 52px;
      border-radius: 9999px;
      text-decoration: none;
      font-size: 15px;
      font-weight: 600;
      transition: opacity 0.15s ease;
    }
    a.btn:hover { opacity: 0.92; }
    a.primary {
      background: #FC4E04;
      color: #FFFFFF;
    }
    a.secondary {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #FFFFFF;
    }
    a.home {
      display: inline-block;
      margin-top: 20px;
      font-size: 13px;
      color: #9CA3B4;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  </style>
  <script>
    (function () {
      var ua = navigator.userAgent || "";
      var isIpadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
      if (/iPhone|iPad|iPod/i.test(ua) || isIpadOS) {
        window.location.replace(${JSON.stringify(APP_STORE_URL)});
      } else if (/Android/i.test(ua)) {
        window.location.replace(${JSON.stringify(GOOGLE_PLAY_URL)});
      }
    })();
  </script>
</head>
<body>
  <main class="card">
    <div class="badge">Quick Collect</div>
    <h1>Download the Quick Collect App</h1>
    <p>Choose your store to get Quick Collect on iOS or Android.</p>
    <div class="actions">
      <a class="btn primary" href="${APP_STORE_URL}">Download on the App Store</a>
      <a class="btn secondary" href="${GOOGLE_PLAY_URL}">Get it on Google Play</a>
    </div>
    <a class="home" href="/">Back to quickcollects.com</a>
  </main>
</body>
</html>`;
}

/**
 * Smart Mobile Store Redirect Endpoint (`/download`)
 * - iPhone / iPad / iPod -> instant 307 redirect to Apple App Store
 * - Android -> instant 307 redirect to Google Play Store
 * - Desktop / Unknown -> clean store chooser (with client-side iPadOS detection)
 */
export function GET(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  const secChPlatform = request.headers.get("sec-ch-ua-platform") ?? "";

  const isIOS = IOS_UA_REGEX.test(userAgent) || /iOS/i.test(secChPlatform);
  const isAndroid =
    ANDROID_UA_REGEX.test(userAgent) || /Android/i.test(secChPlatform);

  const headers = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Vary: "User-Agent, Sec-CH-UA-Platform",
  };

  if (isIOS) {
    return NextResponse.redirect(APP_STORE_URL, {
      status: 307,
      headers,
    });
  }

  if (isAndroid) {
    return NextResponse.redirect(GOOGLE_PLAY_URL, {
      status: 307,
      headers,
    });
  }

  return new NextResponse(buildFallbackHtml(), {
    status: 200,
    headers: {
      ...headers,
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
