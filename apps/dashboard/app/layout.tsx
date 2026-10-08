import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Content Hub",
  description: "Review and approve drafts for the content hub. Private.",
  robots: { index: false, follow: false },
};

// Self-hosted by next/font (no runtime Google Fonts request). Each font's generated
// family name is assigned into our own token variables via inline style below, so
// the shared tokens.css (which defines a literal fallback for --font-display etc.)
// is overridden with the real, self-hosted font on this app.
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      style={
        {
          "--font-display": display.style.fontFamily,
          "--font-body": body.style.fontFamily,
          "--font-mono": mono.style.fontFamily,
        } as React.CSSProperties
      }
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
