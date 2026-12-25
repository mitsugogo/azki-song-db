import { useEffect, useState } from "react";
import { fetchJsonDedup } from "../lib/fetchDedup";
import { normalizeActivityImportance } from "../lib/activityImportance";
import { ArchiveItem } from "../types/archiveItem";
import { parseArchiveParticipants } from "../lib/archiveParticipants";

const cachedArchives = new Map<string, ArchiveItem[]>();
const cachedFetchedAt = new Map<string, string>();
const archivesPromise = new Map<string, Promise<any>>();

const ALL_ARCHIVES_ENDPOINT = "/api/archives";

type UseArchivesOptions = {
  /**
   * Fetch only the newest N archives, without timestamp comments. The full
   * list is used instead when this page session already has it.
   */
  recentLimit?: number;
  /** When false, nothing is fetched and the hook stays loading. */
  enabled?: boolean;
};

const getEndpoint = (recentLimit?: number) =>
  recentLimit
    ? `${ALL_ARCHIVES_ENDPOINT}?limit=${recentLimit}&fields=summary`
    : ALL_ARCHIVES_ENDPOINT;

const useArchives = ({
  recentLimit,
  enabled = true,
}: UseArchivesOptions = {}) => {
  const endpoint = getEndpoint(recentLimit);
  const [items, setItems] = useState<ArchiveItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const cacheKey = cachedArchives.has(ALL_ARCHIVES_ENDPOINT)
      ? ALL_ARCHIVES_ENDPOINT
      : endpoint;
    const cached = cachedArchives.get(cacheKey);
    if (cached) {
      setItems(cached);
      const cachedDate = cachedFetchedAt.get(cacheKey);
      if (cachedDate) {
        setFetchedAt(cachedDate);
      }
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);

    if (!archivesPromise.has(cacheKey)) {
      archivesPromise.set(cacheKey, fetchJsonDedup<ArchiveItem[]>(cacheKey));
    }

    const promise = archivesPromise.get(cacheKey);
    if (!promise) {
      setIsLoading(false);
      return;
    }

    promise
      .then((res: any) => {
        if (!mounted) {
          return;
        }

        const data = Array.isArray(res?.data) ? res.data : [];
        const normalizedItems = data
          .map((item: Partial<ArchiveItem>) => ({
            sequence: Number(item?.sequence ?? 0),
            topic: item?.topic || "",
            title: item?.title || "",
            video_id: item?.video_id || "",
            channel_id: item?.channel_id || "",
            video_url: item?.video_url || "",
            video_duration: item?.video_duration || "",
            description: item?.description || "",
            published_at: item?.published_at || "",
            stream_started_at: item?.stream_started_at || "",
            timestamp_comment: item?.timestamp_comment || "",
            member_only: item?.member_only === true,
            participants: parseArchiveParticipants(item?.participants),
            importance: normalizeActivityImportance(item?.importance),
            ...(typeof item?.is_shorts === "boolean"
              ? { is_shorts: item.is_shorts }
              : {}),
          }))
          .filter((item: ArchiveItem) => item.title && item.video_id);

        cachedArchives.set(cacheKey, normalizedItems);
        setItems(normalizedItems);

        const headers = res?.headers ?? {};
        const maybeDate = headers["x-data-updated"] || headers["last-modified"];
        if (maybeDate) {
          const date = new Date(maybeDate);
          const resolved = Number.isNaN(date.getTime())
            ? maybeDate
            : date.toISOString();
          setFetchedAt(resolved);
          cachedFetchedAt.set(cacheKey, resolved);
        }
      })
      .catch((error: unknown) => {
        console.error(error);
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
        const current = archivesPromise.get(cacheKey);
        if (current === promise) {
          archivesPromise.delete(cacheKey);
        }
      });

    return () => {
      mounted = false;
    };
  }, [enabled, endpoint]);

  return { items, isLoading, fetchedAt };
};

export default useArchives;
