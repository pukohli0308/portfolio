import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon(): Promise<ImageResponse> {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#13141a",
          color: "#46b3f2",
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "-0.04em",
          fontFamily: '"Geist", "Inter", system-ui, sans-serif',
          borderRadius: 6,
          border: "1px solid rgba(70,179,242,0.35)",
        }}
      >
        P
      </div>
    ),
    { ...size },
  );
}
