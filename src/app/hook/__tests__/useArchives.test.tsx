import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const archive = {
  sequence: 1,
  topic: "",
  title: "配信",
  video_id: "video-1",
  channel_id: "",
  video_url: "",
  video_duration: "",
  description: "",
  published_at: "2026-01-01T00:00:00.000Z",
  stream_started_at: "2026-01-01T00:00:00.000Z",
  timestamp_comment: "",
  is_shorts: true,
};

const loadHook = async () => (await import("../useArchives")).default;

describe("useArchives", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetModules();
    fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify([archive]), {
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("recentLimit では軽い形の最新N件を取り、ショート判定を残す", async () => {
    const useArchives = await loadHook();
    const { result } = renderHook(() => useArchives({ recentLimit: 160 }));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/archives?limit=160&fields=summary",
    );
    expect(result.current.items[0]?.is_shorts).toBe(true);
  });

  it("enabled が false のあいだは取りに行かない", async () => {
    const useArchives = await loadHook();
    const { result, rerender } = renderHook(
      ({ enabled }) => useArchives({ recentLimit: 160, enabled }),
      { initialProps: { enabled: false } },
    );

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(true);

    rerender({ enabled: true });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("全件を読み込み済みなら recentLimit でも取り直さない", async () => {
    const useArchives = await loadHook();
    const full = renderHook(() => useArchives());
    await waitFor(() => expect(full.result.current.isLoading).toBe(false));

    const recent = renderHook(() => useArchives({ recentLimit: 160 }));
    await waitFor(() => expect(recent.result.current.isLoading).toBe(false));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/archives");
    expect(recent.result.current.items).toHaveLength(1);
  });
});
