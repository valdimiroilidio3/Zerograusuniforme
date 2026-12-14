import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/oswald/wght.css";
import "@fontsource-variable/archivo/wght.css";
import "../globals.css";
import { SITE, siteUrl } from "@/lib/site";
import StoreShell from "./store-shell";
import { EnquiryProvider } from "@/components/catalog/enquiry-provider";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE.shortName}® — ${SITE.tagline}`,
    template: `%s — ${SITE.shortName}®`,
  },
  description: SITE.description,
  keywords: [...SITE.keywords],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: `${SITE.shortName}® — ${SITE.tagline}`,
    description: SITE.description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.shortName}® — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
  applicationName: SITE.name,
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#eff7ff",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function StoreRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ" className={`${GeistMono.variable}`} suppressHydrationWarning>
      <body className="store-theme min-h-dvh antialiased">
        <a
          href="#conteudo"
          className="sr-only-focusable fixed left-4 top-4 z-[120] rounded-sm bg-bone px-4 py-2 text-sm font-medium text-ink"
        >
          Saltar para o conteúdo
        </a>
        <EnquiryProvider><StoreShell>{children}</StoreShell></EnquiryProvider>
      </body>
    </html>
  );
}
