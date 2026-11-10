// The home-screen shortcut. When someone chooses "Add to Home Screen" on a
// phone, this tells it the name, colors and icons to use. Values come from the
// workspace brand file, not from this code. There is no service worker, so
// this is a shortcut that opens full screen, not an installed or store app.
import type { MetadataRoute } from "next";
import brand from "@content-hub/design-tokens/brand.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.wordmark,
    short_name: brand.wordmark,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: brand.backgroundColor,
    theme_color: brand.themeColor,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
