import { ImageResponse } from "next/og";

export const alt =
  "Quick Collect — Cross-Border Money Transfers & Global Multi-Currency Accounts";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0A0B0F",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(252, 78, 4, 0.34) 0%, rgba(252, 78, 4, 0.08) 38%, rgba(10, 11, 15, 0) 70%), radial-gradient(circle at 18% 92%, rgba(252, 78, 4, 0.18) 0%, rgba(10, 11, 15, 0) 55%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "14px",
                backgroundColor: "#FC4E04",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 900,
                color: "#FFFFFF",
              }}
            >
              →
            </div>
            <div
              style={{
                fontSize: "30px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
              }}
            >
              Quick collect
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.16)",
              backgroundColor: "rgba(255,255,255,0.06)",
              fontSize: "17px",
              fontWeight: 600,
              color: "rgba(255,255,255,0.88)",
            }}
          >
            40+ Currencies · Zero Hidden Fees
          </div>
        </div>

        {/* Center editorial headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              maxWidth: "980px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Send globally.</span>
            <span style={{ color: "#FC4E04" }}>Collect like a local.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "rgba(255,255,255,0.72)",
              maxWidth: "820px",
            }}
          >
            Fast international money transfers and free multi-currency accounts
            for global senders, freelancers, and creators.
          </div>
        </div>

        {/* Bottom compliance & domain bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            fontSize: "18px",
            color: "rgba(255,255,255,0.58)",
          }}
        >
          <span>FINTRAC MSB M20573040 · Bank of Canada PSP (RPAA)</span>
          <span style={{ color: "#FFFFFF", fontWeight: 700 }}>
            quickcollects.com
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
