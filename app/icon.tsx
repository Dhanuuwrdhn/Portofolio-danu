import { ImageResponse } from "next/og";
import { LOGO_PATHS } from "@/components/brand/Logo";

export const size = { width: 256, height: 256 };
export const contentType = "image/png";

// App icon: the monogram on a zinc tile, as drawn in the logo board (48px grid, 11px radius)
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#18181B",
          borderRadius: 59,
        }}
      >
        <svg width="152" height="152" viewBox="0 0 24 24">
          <path d={LOGO_PATHS.top} fill="#FFFFFF" />
          <path d={LOGO_PATHS.bottom} fill="#FFFFFF" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
