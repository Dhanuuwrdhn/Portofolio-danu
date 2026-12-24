import { ImageResponse } from "next/og";
import { LOGO_PATHS } from "@/components/brand/Logo";

export const alt = "Syahrial Danu — Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Everything sits in the middle 630px: chat apps such as WhatsApp crop this image to a centred square.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0b",
          backgroundImage: "radial-gradient(circle at 50% 42%, #2a2a2c, #0a0a0b 62%)",
        }}
      >
        <svg width="270" height="270" viewBox="0 0 24 24">
          <path d={LOGO_PATHS.top} fill="#FFFFFF" />
          <path d={LOGO_PATHS.bottom} fill="#FFFFFF" />
        </svg>
        <div style={{ display: "flex", marginTop: 52, color: "#FFFFFF", fontSize: 78, letterSpacing: -1.5 }}>
          Syahrial Danu
        </div>
        <div style={{ display: "flex", marginTop: 10, color: "#A1A1AA", fontSize: 38 }}>Software Engineer</div>
      </div>
    ),
    { ...size }
  );
}
