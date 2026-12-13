import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/archivo/wght.css";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "Administração — ZERO GRAUS",
    template: "%s — Admin ZERO GRAUS",
  },
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  themeColor: "#060607",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/**
 * Admin root layout.
 *
 * The admin owns a separate document: no storefront nav, no cart provider, no
 * footer. It only shares the design tokens and the fonts, so the panel looks
 * like the brand while behaving like a tool.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ" className={GeistMono.variable}>
      <body className="admin-surface min-h-dvh antialiased">{children}</body>
    </html>
  );
}
