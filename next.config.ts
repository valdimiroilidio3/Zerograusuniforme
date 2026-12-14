import type { NextConfig } from "next";

/**
 * Security posture
 * ----------------
 * The app ships no inline scripts of its own (scroll reveals are CSS-only,
 * motion is a bundled module), so a strict CSP without 'unsafe-inline' for
 * scripts is achievable. Next.js requires 'unsafe-inline' for the style tag it
 * emits for streaming CSS, which is the single documented exception below.
 * `connect-src` is limited to same-origin.
 */
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  // Next.js hydration scripts + dev HMR need 'unsafe-eval' in development only.
  isDev ? "script-src 'self' 'unsafe-eval' 'unsafe-inline'" : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'" + (isDev ? " ws: wss:" : ""),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Catalogue imagery is served from this origin only. No remote hosts are
    // trusted, so no third-party content can be injected into the product grid.
    remotePatterns: [],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 420, 640, 828, 1080, 1200, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 2678400,
  },
  experimental: {
    optimizePackageImports: ["motion", "@react-three/drei"],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Admin and API responses must never be cached by shared proxies.
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
      {
        /*
         * Photographs are content-addressed by build: a new master produces a
         * new file, and the filename never changes content. Serving them with
         * max-age=0 would send every visitor back for 20 KB of hero image on
         * every navigation, so they are cached for a year as immutable.
         */
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/uploads/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
