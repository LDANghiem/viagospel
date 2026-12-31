// File: app/manifest.ts
// What it does: Enables "Add to Home Screen" / PWA install metadata for iOS & Android.

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ViaGospel — Daily Mass & Prayer",
    short_name: "ViaGospel",
    description:
      "Bilingual (EN/VN) Catholic daily Mass reflections, Scripture Q&A, and prayer.",
    start_url: "/",
    display: "standalone",
    background_color: "#1c1917",
    theme_color: "#78350f",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}