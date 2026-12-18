import { ImageResponse } from "next/og";
import { authorUrl, siteName } from "@/lib/site";

export const alt = `${siteName} – Free online tool in INR`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          padding: "64px 72px",
          color: "#fafafa",
        }}
      >
        {/* Top row: logo mark + eyebrow */}
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 8,
              width: 88,
              height: 88,
              padding: "16px 14px",
              background: "#0a0a0a",
              border: "1px solid #262626",
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 16, height: 16, background: "#047857" }} />
            <div style={{ width: 16, height: 32, background: "#059669" }} />
            <div style={{ width: 16, height: 50, background: "#10b981" }} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            <div
              style={{
                fontSize: 22,
                letterSpacing: 3,
                color: "#d4d4d4",
                textTransform: "uppercase",
              }}
            >
              {siteName}
            </div>
            <div style={{ fontSize: 22, color: "#10b981" }}>
              Free · No sign-up · Works offline in your browser
            </div>
          </div>
          <div
            style={{
              marginLeft: "auto",
              fontSize: 24,
              color: "#a3a3a3",
            }}
          >
            {authorUrl.replace(/^https?:\/\//, "")}
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -1.5,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Compound Interest</span>
            <span>Calculator</span>
          </div>
          <div style={{ fontSize: 28, color: "#a3a3a3", lineHeight: 1.4 }}>
            Total interest, final amount, daily &amp; monthly earnings and your
            growth curve — in Indian rupees (INR).
          </div>
        </div>

        {/* Bottom pills */}
        <div style={{ display: "flex", gap: 16, fontSize: 24, color: "#d4d4d4" }}>
          {[
            "₹ INR",
            "Daily to yearly compounding",
            "Effective annual yield",
          ].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "12px 24px",
                border: "1px solid #262626",
                background: "#171717",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
