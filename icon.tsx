// File: app/icon.tsx
// What it does: Automatically generates a custom brown-and-gold cross icon
//               for ViaGospel's browser tab (replaces the default Next.js 'N').

import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
          background: "linear-gradient(135deg, #92400e 0%, #451a03 100%)",
          color: "#fef3c7",
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        ✝
      </div>
    ),
    { ...size }
  );
}