import type { NextConfig } from "next";
const createNextIntlPlugin = require("next-intl/plugin");
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const allowedDevOrigins = process.env.SERVER_ACTIONS_ALLOWED_ORIGINS?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  /* config options here */
  distDir: process.env.NEXT_PLW ? ".next-playwright" : ".next",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/**",
      },
    ],
    unoptimized: true,
  },
  ...(allowedDevOrigins?.length ? { allowedDevOrigins } : {}),
  experimental: {
    // Pages live under the `[locale]` root layout; this renders unmatched
    // routes outside it with the site's own 404 page.
    globalNotFound: true,
    optimizePackageImports: ["@mantine/core", "@mantine/hooks", "react-icons"],
    // Keep the Vercel Toolbar's SSE connection alive through Next's rewrite proxy.
    ...(process.env.NODE_ENV === "development"
      ? { proxyTimeout: 24 * 60 * 60 * 1000 }
      : {}),
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  redirects() {
    return [
      // Search Console verifies ownership of the old host by fetching
      // public/google*.html there, so those files are served without redirect.
      {
        source: "/:path((?!google[0-9a-f]+\\.html$).*)",
        has: [{ type: "host", value: "azki-song-db\\.vercel\\.app" }],
        destination: "https://azki-song-db.mitsugogo.tech/:path",
        permanent: true,
      },
      {
        source: "/summary/:path*",
        destination: "/activity/:path*",
        permanent: true,
      },
    ];
  },
  headers() {
    if (process.env.NODE_ENV !== "production") {
      return [];
    }
    return [
      {
        source: "/_next/static/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Public files default to `max-age=0`, so browsers revalidate them on
      // every page load. Files whose name does not change get a day; files
      // with a date in the name are replaced by new names and can stay longer.
      {
        source:
          "/:file(favicon\\.ico|icon512_rounded\\.png|icon512_maskable\\.png|azki-header-chibi\\.webp|azki-header-chibi\\.svg|manifest\\.webmanifest)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/:file(azki-header-chibi-\\d{8}-\\d+\\.(?:webp|svg))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000",
          },
        ],
      },
      {
        source: "/build-info.json",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=300",
          },
        ],
      },
    ];
  },
};

const withVercelToolbar = require("@vercel/toolbar/plugins/next")();

export default withVercelToolbar(withNextIntl(nextConfig));
