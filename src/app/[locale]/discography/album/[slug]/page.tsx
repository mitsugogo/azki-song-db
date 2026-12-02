import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Song } from "../../../../types/song";
import slugify from "../../../../lib/slugify";
import { siteConfig, baseUrl } from "@/app/config/siteConfig";
import { fetchSongsFromApiCached } from "@/app/lib/server/fetchSongs";
import AlbumClient from "../../[category]/AlbumClient";
import { groupReleaseVariants } from "../../utils/releaseVariants";

// Renders from request data or live song data on every request.
export const dynamic = "force-dynamic";

type AlbumEntry = {
  album: string;
  slug: string;
  songs: Song[];
  representativeSong: Song;
  releaseGroupKey?: string;
};

function buildAlbumEntries(songs: Song[]): AlbumEntry[] {
  const grouped = new Map<string, Song[]>();

  for (const song of songs) {
    const album = song.album?.trim();
    if (!album) continue;
    const list = grouped.get(album) ?? [];
    list.push(song);
    grouped.set(album, list);
  }

  const slugCounts = new Map<string, number>();
  const entries: AlbumEntry[] = [];

  for (const album of Array.from(grouped.keys()).sort((a, b) =>
    a.localeCompare(b, "ja"),
  )) {
    const baseSlug = slugify(album) || "album";
    const count = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, count + 1);
    const resolvedSlug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
    const albumSongs = grouped.get(album) ?? [];
    if (albumSongs.length === 0) continue;
    const releaseGroups = groupReleaseVariants(albumSongs);
    const representativeSong =
      releaseGroups[0]?.representative ?? albumSongs[0];

    entries.push({
      album,
      slug: resolvedSlug,
      songs: releaseGroups.map((group) => group.representative),
      representativeSong,
    });
  }

  const standaloneReleaseGroups = groupReleaseVariants(songs).filter(
    (group) =>
      group.variants.length > 1 &&
      group.variants.some((song) => !song.album?.trim()),
  );

  for (const group of standaloneReleaseGroups.sort((a, b) =>
    a.representative.title.localeCompare(b.representative.title, "ja"),
  )) {
    const title = group.representative.title?.trim();
    if (!title) continue;

    const baseSlug = slugify(title) || "album";
    const count = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, count + 1);
    const resolvedSlug = count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;

    entries.push({
      album: title,
      slug: resolvedSlug,
      songs: [group.representative],
      representativeSong: group.representative,
      releaseGroupKey: group.key,
    });
  }

  return entries;
}

export async function generateStaticParams() {
  let songs: Song[] = [];

  try {
    songs = await fetchSongsFromApiCached();
  } catch (error) {
    console.warn(
      "Skipping static param generation for discography album pages during build.",
      error,
    );
    return [];
  }

  return buildAlbumEntries(songs).map((entry) => ({
    slug: entry.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const locale = await getLocale();
  const messages = (await import(`../../../../../messages/${locale}.json`))
    .default;
  const resolved = await params;
  const albumSlug = decodeURIComponent(resolved.slug);
  const songs: Song[] = await fetchSongsFromApiCached({ locale });
  const matched = buildAlbumEntries(songs).find(
    (entry) => entry.slug === albumSlug,
  );

  if (!matched) {
    const title =
      messages.DiscographyAlbum?.notFoundTitle?.replace(
        "{site}",
        siteConfig.siteName,
      ) ?? `Album not found | ${siteConfig.siteName}`;
    const desc =
      messages.DiscographyAlbum?.notFoundDescription ??
      "The specified album does not exist.";
    return {
      title,
      description: desc,
      openGraph: {
        title,
        description: desc,
        url: new URL(`/discography/album/${albumSlug}`, baseUrl).toString(),
        siteName: siteConfig.siteName,
        locale: locale === "ja" ? "ja_JP" : "en_US",
        type: "website",
      },
      alternates: {
        canonical: new URL(
          `/discography/album/${albumSlug}`,
          baseUrl,
        ).toString(),
      },
    };
  }

  const title = `${matched.album} | Discography | ${siteConfig.siteName}`;
  const description = messages.DiscographyAlbum?.descriptionPattern
    ? messages.DiscographyAlbum.descriptionPattern
        .replace("{album}", matched.album)
        .replace("{count}", String(matched.songs.length))
    : `${matched.album}`;

  const ogImageUrl = new URL("/api/og", baseUrl);
  ogImageUrl.searchParams.set(
    "title",
    `${matched.album} / ${matched.representativeSong.artist}`,
  );
  ogImageUrl.searchParams.set("subtitle", description);
  ogImageUrl.searchParams.set("titlecolor", "b81e8a");
  ogImageUrl.searchParams.set("w", "1200");
  ogImageUrl.searchParams.set("h", "630");
  const canonical = new URL(
    `/discography/album/${albumSlug}`,
    baseUrl,
  ).toString();
  const ogImagePath = `${ogImageUrl.pathname}${ogImageUrl.search}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteConfig.siteName,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      type: "website",
      images: [{ url: ogImagePath, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImagePath],
    },
    alternates: {
      canonical,
    },
  };
}

export default async function DiscographyAlbumPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const locale = await getLocale();
  const resolved = await params;
  const albumSlug = decodeURIComponent(resolved.slug);
  const songs = await fetchSongsFromApiCached({ locale });
  const matched = buildAlbumEntries(songs).find(
    (entry) => entry.slug === albumSlug,
  );

  if (!matched) {
    notFound();
  }

  return (
    <AlbumClient
      albumName={matched.album}
      coverVideoId={matched.representativeSong.video_id}
      releaseGroupKey={matched.releaseGroupKey}
    />
  );
}
