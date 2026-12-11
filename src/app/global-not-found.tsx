import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { getMessagesForLocale } from "@/i18n/messages";
import { localeHintHeader } from "@/i18n/localeHint";
import NotFoundContent from "./components/NotFoundContent";
import GoogleFontsLinks from "./components/GoogleFontsLinks";
import { siteConfig } from "./config/siteConfig";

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
    <html lang={locale} className="antialiased">
      <head>
        <GoogleFontsLinks />
      </head>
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
