/**
 * Request header the proxy sets with the locale taken from the URL. Pages read
 * the locale from the `[locale]` root param instead; this hint is only for
 * responses rendered outside that segment, such as the global 404 page.
 */
export const localeHintHeader = "x-azki-locale-hint";
