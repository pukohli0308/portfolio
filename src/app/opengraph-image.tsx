import { ImageResponse } from "next/og";
import { personal } from "@/lib/content";

export const runtime = "edge";
export const alt = `${personal.name} · ${personal.shortTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage(): Promise<ImageResponse> {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background:
            "radial-gradient(ellipse at 80% 110%, rgba(70, 179, 242, 0.20), transparent 60%), #13141a",
          color: "#f3f4f6",
          fontFamily: '"Geist", "Inter", system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: 18,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#46b3f2",
            fontFamily: '"Geist Mono", ui-monospace, monospace',
          }}
        >
          <span
            style={{
              display: "inline-block",
              width: 12,
              height: 12,
              borderRadius: 999,
              background: "#5cb47a",
            }}
          />
          {"// "}
          {personal.name} · {personal.shortTitle}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "28px",
          }}
        >
          <div
            style={{
              fontSize: 88,
              fontWeight: 500,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              maxWidth: 1040,
            }}
          >
            {personal.headline}
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#a8a8b0",
              maxWidth: 920,
              lineHeight: 1.4,
            }}
          >
            {personal.subheadline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 18,
            color: "#a8a8b0",
            fontFamily: '"Geist Mono", ui-monospace, monospace',
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span>{personal.location}</span>
          <span>Open to FDE · Staff AI</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
