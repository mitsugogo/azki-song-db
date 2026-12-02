import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getMessagesForLocale } from "./messages";
import { routing } from "./routing";

const readRootLocale = async (): Promise<string | undefined> => {
  try {
    return await rootLocale();
  } catch {
    // Outside the `[locale]` root layout, for example in the global 404 page.
    return undefined;
  }
};

export default getRequestConfig(async ({ locale: requested }) => {
  const segmentLocale = hasLocale(routing.locales, requested)
    ? requested
    : await readRootLocale();

  const locale = hasLocale(routing.locales, segmentLocale)
    ? segmentLocale
    : routing.defaultLocale;

  return {
    locale,
    messages: getMessagesForLocale(locale),
  };
});
