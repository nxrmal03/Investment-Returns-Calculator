import type { MetadataRoute } from "next";

/** Lets phones add the site to the home screen as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Arise: Investment Returns Calculator",
    short_name: "Arise",
    description: "See what a lump sum or monthly SIP could grow to, and plan your capital across trades.",
    start_url: "/",
    display: "standalone",
    background_color: "#e0f2ef",
    theme_color: "#e0f2ef",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
