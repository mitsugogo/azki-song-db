import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { metadata } from "../../layout";
import { baseUrl, siteConfig } from "@/app/config/siteConfig";
import { getRelayEvent, getRelayEventSlugs } from "@/app/lib/relays";
import RelayPlayerClient from "./client";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getRelayEventSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = getRelayEvent(slug);
  if (!event) return {};

  const locale = await getLocale();
  const tMeta = await getTranslations({ namespace: "Metadata.relay", locale });
  const title = event.title;
  const subtitle = tMeta("description", { hashtag: event.hashtag });
  const pageTitle = `${title} | ${siteConfig.siteName}`;

  const ogImageUrl = new URL("/api/og", baseUrl);
  ogImageUrl.searchParams.set("title", title);
  ogImageUrl.searchParams.set("subtitle", subtitle);
  ogImageUrl.searchParams.set("w", "1200");
  ogImageUrl.searchParams.set("h", "630");
  const ogImagePath = `${ogImageUrl.pathname}${ogImageUrl.search}`;
  const canonical = new URL(`/relay/${event.slug}`, baseUrl).toString();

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
    alternates: { canonical },
  };
}

export default async function RelayPage({ params }: Props) {
  const { slug } = await params;
  const event = getRelayEvent(slug);
  if (!event) notFound();
  return <RelayPlayerClient event={event} />;
}
