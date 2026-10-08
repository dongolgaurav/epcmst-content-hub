import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Industry.com",
  description: "Industry news, drafted with AI and approved by a person before it goes live.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
