import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/spotlight/styles.css";
import "../globals.css";
import { VercelToolbar } from "@vercel/toolbar/next";
import { MantineProvider } from "@mantine/core";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { theme } from "../theme";
import ClientProviders from "../components/ClientProviders";
import { siteConfig, baseUrl } from "../config/siteConfig";
import { routing } from "@/i18n/routing";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

const notoSans = Noto_Sans_JP({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  preload: true,
  adjustFontFallback: false,
});

const rootDescription =
  "ホロライブ所属のVirtual DiVA AZKiさんが歌枠・オリジナル曲・ライブ等で歌唱した楽曲とセットリストのデータベース";
const rootOgImagePath = `/api/og?title=${encodeURIComponent(siteConfig.siteName)}&subtitle=${encodeURIComponent(rootDescription)}&w=1200&h=630`;

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: `${siteConfig.siteName}`,
  description: rootDescription,
  keywords: ["AZKi", "歌", "歌枠", "オリ曲", "ライブ", "ホロライブ"],
  openGraph: {
    title: `${siteConfig.siteName}`,
    description: rootDescription,
    url: siteConfig.siteUrl,
    siteName: `${siteConfig.siteName}`,
    locale: "ja_JP",
    type: "website",
    images: [
      {
        url: rootOgImagePath,
        width: 1200,
        height: 630,
        alt: `${siteConfig.siteName} - ${rootDescription}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.siteName}`,
    description: rootDescription,
    images: [rootOgImagePath],
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
    other: [{ rel: "mask-icon", url: "/favicon.ico", color: "#b81e8a" }],
  },
  alternates: {
    canonical: siteConfig.siteUrl,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// Pages without request or song data are prerendered for each locale. Pages
// that depend on them opt into `dynamic = "force-dynamic"` individually.
// `dynamicParams` is left at its default: `false` here would be inherited by
// nested routes and turn their params outside `generateStaticParams` (such as
// `/activity/2027/01` after a deploy in 2026/12) into 404s.

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  // Unknown values such as `/favicon.txt` reach this segment because
  // `dynamicParams` stays enabled, so reject them explicitly.
  if (!hasLocale(routing.locales, (await params).locale)) {
    notFound();
  }

  const locale = await getLocale();
  const messages = await getMessages();
  const shouldInjectToolbar = process.env.NODE_ENV === "development";
  return (
    <html lang={locale} className={`${notoSans.variable} antialiased`}>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        <meta name="theme-color" content="#b81e8a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
      </head>
      <body
        className={`antialiased bg-white dark:bg-azki-gradient bg-fixed transition-colors duration-700`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <MantineProvider theme={theme}>
            <ClientProviders>
              {children}
              {shouldInjectToolbar && <VercelToolbar />}
            </ClientProviders>
          </MantineProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
