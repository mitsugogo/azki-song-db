import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import WatchPageClient from "./client";
import { metadata } from "../layout";
import { siteConfig, baseUrl } from "@/app/config/siteConfig";
import {
  buildWatchCanonicalUrl,
  normalizeWatchTimeParam,
} from "@/app/lib/watchUrl";
import { formatDate } from "@/app/lib/formatDate";
import {
  hasMembersOnlyAccess,
  membersOnlyAccessCookieName,
} from "@/app/lib/membersOnlyAccess";
import { fetchSongsFromApiCached } from "@/app/lib/server/fetchSongs";
import { fetchSongMetadataLookup } from "@/app/lib/server/songMetadataLookup";
import { hasMembersOnlyAccessFromCookies } from "@/app/lib/server/membersOnlyAccessCookie";
import {
  encodePlaylistOgPayload,
  tryDecodePlaylistUrlParam,
} from "@/app/lib/playlistUrl";
import { getSongModeMetadataKey } from "@/app/config/songModes";

// Renders from request data or live song data on every request.
export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const getParamValue = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
};

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const locale = await getLocale();
  const tMeta = await getTranslations({ namespace: "Metadata.watch", locale });
  const params = await searchParams;
  const q = getParamValue(params.q);
  const v = getParamValue(params.v) ?? getParamValue(params.videoId);
  const t = normalizeWatchTimeParam(getParamValue(params.t));
  const tSeconds = t ? Number(String(t).replace(/s$/i, "")) : null;
  const playlist = getParamValue(params.playlist);

  let title = `${siteConfig.siteName}`;
  let description = tMeta("description");

  let ogTitle = `${siteConfig.siteName}`;
  let ogSubtitle = description;

  let ogImageUrl = new URL("/api/og", baseUrl);
  ogImageUrl.searchParams.set("title", ogTitle);
  ogImageUrl.searchParams.set("subtitle", ogSubtitle);
  let ogImageWidth = 1200;
  let ogImageHeight = 630;
  let twitterCard: "summary" | "summary_large_image" = "summary_large_image";

  const fetchMetadataSongs = async (videoId: string, start?: number) => {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(membersOnlyAccessCookieName)?.value;

    if (accessToken && hasMembersOnlyAccess(accessToken)) {
      try {
        return await fetchSongsFromApiCached({
          locale,
          includeMembersOnly: true,
          cookie: `${membersOnlyAccessCookieName}=${accessToken}`,
        });
      } catch {
        console.warn("[watch] Failed to fetch members-only song metadata");
      }
    }

    try {
      return await fetchSongMetadataLookup({
        locale,
        videoId,
        start,
      });
    } catch {
      console.warn("[watch] Failed to fetch public song metadata");
      return null;
    }
  };

  if (q) {
    const songModeMetadataKey = getSongModeMetadataKey(q);

    const prefixMap: Record<string, { icon: string }> = {
      "unit:": { icon: "👥" },
      "artist:": { icon: "🎤" },
      "sing:": { icon: "🎤" },
      "tag:": { icon: "🏷️" },
      "title:": { icon: "🎵" },
      "milestone:": { icon: "⭐" },
      "year:": { icon: "📅" },
      "season:": { icon: "🌸" },
    };

    if (songModeMetadataKey) {
      title = tMeta(`mode.${songModeMetadataKey}.title`, {
        siteName: siteConfig.siteName,
      });
      ogTitle = tMeta(`mode.${songModeMetadataKey}.ogTitle`);
      ogSubtitle = tMeta(`mode.${songModeMetadataKey}.ogSubtitle`);
    } else {
      let matched = false;
      for (const [prefix, { icon }] of Object.entries(prefixMap)) {
        if (q.startsWith(prefix)) {
          const displayTerm = q.replace(prefix, "");
          title = tMeta("search.prefixTitle", {
            term: displayTerm,
            siteName: siteConfig.siteName,
          });
          ogTitle = tMeta("search.prefixOgTitle", { icon, term: displayTerm });
          ogSubtitle = `${siteConfig.siteName}`;
          matched = true;
          break;
        }
      }

      if (!matched) {
        title = tMeta("search.queryTitle", {
          q,
          siteName: siteConfig.siteName,
        });
        ogTitle = tMeta("search.queryOgTitle", { q });
        ogSubtitle = `${siteConfig.siteName}`;
      }
    }

    ogImageUrl.searchParams.set("title", ogTitle);
    ogImageUrl.searchParams.set("subtitle", ogSubtitle);
    ogImageUrl.searchParams.set("titlecolor", "b81e8a");
  }

  const songs = v ? await fetchMetadataSongs(v, tSeconds ?? undefined) : null;

  if (v && t && songs) {
    ogImageUrl = new URL("/api/og/thumb", baseUrl);
    ogImageUrl.searchParams.set("v", v);
    ogImageUrl.searchParams.set("t", t);
    ogImageUrl.searchParams.set("hl", locale);

    const song = songs.find(
      (s) =>
        s.video_id === v &&
        (tSeconds === null
          ? Number(s.start) === Number(t)
          : Number(s.start) === tSeconds),
    );

    if (song) {
      title = `${song.title} - ${song.artist} | ${siteConfig.siteName}`;
      const localizedDate = formatDate(song.broadcast_at, locale);
      description = tMeta("song.description", {
        videoTitle: song.video_title,
        date: localizedDate,
      });
      ogTitle = title;
      ogSubtitle = tMeta("song.ogSubtitle", {
        date: localizedDate,
        title: song.title,
        artist: song.artist,
        videoTitle: song.video_title,
      });
    }
  } else if (v && songs) {
    const filteredSongs = songs.filter((s) => s.video_id === v);
    if (filteredSongs.length > 0) {
      const song = filteredSongs[0];
      if (filteredSongs.length === 1) {
        title = `${song.title} - ${song.artist} | ${siteConfig.siteName}`;
        ogImageUrl = new URL("/api/og/thumb", baseUrl);
        ogImageUrl.searchParams.set("v", v);
        ogImageUrl.searchParams.set(
          "t",
          normalizeWatchTimeParam(song.start) ?? "",
        );
        ogImageUrl.searchParams.set("hl", locale);
        ogTitle = title;
        description = tMeta("song.description", {
          videoTitle: song.video_title,
          date: formatDate(song.broadcast_at, locale),
        });
        ogSubtitle = tMeta("song.ogSubtitle", {
          date: formatDate(song.broadcast_at, locale),
          title: song.title,
          artist: song.artist,
          videoTitle: song.video_title,
        });
      } else {
        title = `${song.video_title} | ${siteConfig.siteName}`;
        ogTitle = title;
        ogSubtitle = tMeta("song.ogSubtitle", {
          date: formatDate(song.broadcast_at, locale),
          title: song.title,
          artist: song.artist,
          videoTitle: song.video_title,
        });
        ogImageUrl = new URL("/api/og/videothumb", baseUrl);
        ogImageUrl.searchParams.set("v", v);
        ogImageUrl.searchParams.set("hl", locale);
        description = song.video_title;
      }
    }
  }

  if (playlist) {
    const decoded = tryDecodePlaylistUrlParam(playlist);
    if (decoded) {
      title = tMeta("playlist.title", {
        name: decoded.name,
        siteName: siteConfig.siteName,
      });
      ogTitle = tMeta("playlist.ogTitle", { name: decoded.name });
      ogSubtitle = tMeta("playlist.ogSubtitle", {
        count: decoded.songs.length,
      });
      ogImageUrl = new URL("/api/og/playlist", baseUrl);
      ogImageUrl.searchParams.set("p", encodePlaylistOgPayload(decoded));
      ogImageUrl.searchParams.set("hl", locale);
      ogImageWidth = 400;
      ogImageHeight = 400;
      twitterCard = "summary";
    }
  }

  description = ogSubtitle;
  ogImageUrl.searchParams.set("w", String(ogImageWidth));
  ogImageUrl.searchParams.set("h", String(ogImageHeight));

  const canonical = buildWatchCanonicalUrl({
    baseUrl,
    query: q,
    videoId: v,
    time: t,
    playlist,
  });

  return {
    ...metadata,
    title,
    description,
    keywords: (tMeta("keywords") || "AZKi").split(",").map((s) => s.trim()),
    openGraph: {
      ...metadata.openGraph,
      title,
      description,
      url: canonical,
      siteName: siteConfig.siteName,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      type: "website",
      images: [
        {
          url: `${ogImageUrl.pathname}${ogImageUrl.search}`,
          width: ogImageWidth,
          height: ogImageHeight,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: twitterCard,
      title,
      description,
      images: [`${ogImageUrl.pathname}${ogImageUrl.search}`],
    },
    alternates: {
      canonical,
    },
  };
}

export default async function WatchPage() {
  const includeMembersOnly = await hasMembersOnlyAccessFromCookies();
  return <WatchPageClient includeMembersOnly={includeMembersOnly} />;
}
