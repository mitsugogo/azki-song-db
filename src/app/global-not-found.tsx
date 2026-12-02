import type { Metadata } from "next";
import { headers } from "next/headers";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { getMessagesForLocale } from "@/i18n/messages";
import { localeHintHeader } from "@/i18n/localeHint";
import NotFoundContent from "./components/NotFoundContent";
import { siteConfig } from "./config/siteConfig";

const notoSans = Noto_Sans_JP({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "700"],
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: siteConfig.siteName,
  robots: { index: false, follow: false },
};

// URLs that match no route skip the localized `[locale]` root layout, so this
// page renders its own document. The proxy forwards the URL's locale as a hint.
export default async function GlobalNotFound() {
  const hint = (await headers()).get(localeHintHeader);
  const locale = hasLocale(routing.locales, hint)
    ? hint
    : routing.defaultLocale;

  return (
    <html lang={locale} className={`${notoSans.variable} antialiased`}>
      <body className="antialiased bg-white dark:bg-azki-gradient bg-fixed">
        <NextIntlClientProvider
          locale={locale}
          messages={getMessagesForLocale(locale)}
        >
          <NotFoundContent locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
