import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import ClientTop from "./client";
import { metadata } from "./layout";
import { siteConfig, baseUrl } from "@/app/config/siteConfig";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ namespace: "Metadata.home", locale });

  const description = t("description");
  const ogAlt = t("ogAlt", { siteName: siteConfig.siteName });
  const ogImagePath = "/top_ogp_az.png";
  const canonical = new URL("/", baseUrl).toString();

  return {
    ...metadata,
    title: siteConfig.siteName,
    description,
    openGraph: {
      ...metadata.openGraph,
      title: siteConfig.siteName,
      description,
      url: canonical,
      siteName: siteConfig.siteName,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      type: "website",
      images: [
        {
          url: ogImagePath,
          width: 1731,
          height: 909,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.siteName,
      description,
      images: [ogImagePath],
    },
    alternates: {
      canonical,
    },
  };
}

// Legacy `/?v=`, `/?playlist=` and `/?q=` links are redirected in the proxy
// (see `src/app/lib/homeRedirect.ts`), so the top page itself stays static.
export default function Home() {
  return <ClientTop />;
}
