import type { Metadata, Viewport } from "next";
import brand from "@content-hub/design-tokens/brand.json";
import "./globals.css";

export const metadata: Metadata = {
  title: "Industry.com",
  description: "Industry news, drafted with AI and approved by a person before it goes live.",
  robots: { index: false, follow: false },
  applicationName: brand.wordmark,
  // Opens full screen, with the brand name under the icon, when added to an iPhone home screen.
  appleWebApp: { capable: true, title: brand.wordmark, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: brand.themeColor };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
