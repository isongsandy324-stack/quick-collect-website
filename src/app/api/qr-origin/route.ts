import os from "node:os";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getLanIpv4(): string | null {
  const nets = os.networkInterfaces();
  // Prefer Wi-Fi / primary interfaces (en0, en1) first
  const preferredOrder = Object.keys(nets).sort((a, b) => {
    const score = (name: string) =>
      name === "en0" ? 0 : name === "en1" ? 1 : name.startsWith("en") ? 2 : 3;
    return score(a) - score(b);
  });

  for (const name of preferredOrder) {
    for (const addr of nets[name] ?? []) {
      if (addr.family === "IPv4" && !addr.internal) {
        return addr.address;
      }
    }
  }
  return null;
}

/**
 * Returns the scannable QR origin:
 * - In development (`localhost`), resolves the machine's current LAN IP so phones
 *   on the same Wi-Fi can scan the QR code and test `/download` live.
 * - In production, always returns the canonical `https://quickcollects.com` origin.
 */
export function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { origin: "https://quickcollects.com" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const lanIp = getLanIpv4();
  const port = request.nextUrl.port || "3000";
  const origin = lanIp
    ? `http://${lanIp}:${port}`
    : "https://quickcollects.com";

  return NextResponse.json(
    { origin },
    { headers: { "Cache-Control": "no-store" } },
  );
}
