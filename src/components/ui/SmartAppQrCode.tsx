"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { PRODUCTION_SMART_DOWNLOAD_URL } from "@/lib/app-links";
import { cn } from "@/lib/utils";

interface SmartAppQrCodeProps {
  size: number;
  className?: string;
  alt?: string;
}

let cachedDevOriginPromise: Promise<string> | null = null;

function resolveDevOrigin(): Promise<string> {
  if (!cachedDevOriginPromise) {
    cachedDevOriginPromise = fetch("/api/qr-origin", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { origin?: string } | null) =>
        data?.origin ? `${data.origin}/download` : PRODUCTION_SMART_DOWNLOAD_URL,
      )
      .catch(() => PRODUCTION_SMART_DOWNLOAD_URL);
  }
  return cachedDevOriginPromise;
}

/**
 * Smart App Download QR Code
 * - Production (`quickcollects.com`) & staging previews: encodes `${origin}/download`
 * - Local development (`localhost`): resolves the machine's Wi-Fi LAN IP via `/api/qr-origin`
 *   so scanning right from `localhost:3000` works on any iPhone or Android on the same Wi-Fi
 * - Renders a crisp 440x440 high-contrast PNG data URL for instant camera recognition
 */
export function SmartAppQrCode({
  size,
  className,
  alt = "Scan to download Quick Collect on Apple App Store or Google Play",
}: SmartAppQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const buildQr = async () => {
      const hostname = window.location.hostname;
      const isLoopback =
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "::1" ||
        hostname === "[::1]";

      const targetUrl = isLoopback
        ? await resolveDevOrigin()
        : `${window.location.origin}/download`;

      const pngDataUrl = await QRCode.toDataURL(targetUrl, {
        width: 440,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: "#141414",
          light: "#FFFFFF",
        },
      });

      if (!cancelled) {
        setDataUrl(pngDataUrl);
      }
    };

    buildQr().catch(() => {
      if (!cancelled) setDataUrl(null);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (dataUrl) {
    return (
      <img
        src={dataUrl}
        alt={alt}
        width={size}
        height={size}
        className={cn("block", className)}
      />
    );
  }

  return (
    <Image
      src="/images/quick-collect-qr.svg"
      alt={alt}
      width={size}
      height={size}
      className={cn("block", className)}
      unoptimized
    />
  );
}
