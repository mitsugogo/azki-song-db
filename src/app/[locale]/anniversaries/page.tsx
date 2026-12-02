import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { metadata } from "../layout";
import { baseUrl, siteConfig } from "@/app/config/siteConfig";
import AnniversariesPageClient from "./client";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const tMeta = await getTranslations({
    namespace: "Metadata.anniversaries",
    locale,
  });
  const messages = (await import(`../../../messages/${locale}.json`)).default;

  const title = messages.Anniversaries?.title ?? "Anniversaries";
  const subtitle = tMeta("description");
  const pageTitle = `${title} | ${siteConfig.siteName}`;

  const ogImageUrl = new URL("/api/og", baseUrl);
  ogImageUrl.searchParams.set("title", title);
  ogImageUrl.searchParams.set("subtitle", subtitle);
  ogImageUrl.searchParams.set("w", "1200");
  ogImageUrl.searchParams.set("h", "630");

  const canonical = new URL("/anniversaries", baseUrl).toString();
  const ogImagePath = `${ogImageUrl.pathname}${ogImageUrl.search}`;

  return {
    ...metadata,
    title: pageTitle,
    description: subtitle,
    openGraph: {
      ...metadata.openGraph,
      title: pageTitle,
      description: subtitle,
      url: canonical,
      siteName: siteConfig.siteName,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      type: "website",
      images: [{ url: ogImagePath, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: subtitle,
      images: [ogImagePath],
    },
    alternates: {
      canonical,
    },
  };
}

export default function AnniversariesPage() {
  return <AnniversariesPageClient />;
}
