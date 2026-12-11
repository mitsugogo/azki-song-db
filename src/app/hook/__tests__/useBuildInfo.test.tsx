import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetBuildInfoForTests, useBuildInfo } from "../useBuildInfo";

afterEach(() => {
  resetBuildInfoForTests();
  vi.unstubAllGlobals();
});

describe("useBuildInfo", () => {
  it("複数のコンポーネントで使っても build-info.json を1回だけ取得する", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '{"version":"2.50.0","buildDate":"2026-12-12"}',
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = renderHook(() => useBuildInfo());
    const second = renderHook(() => useBuildInfo());

    await waitFor(() =>
      expect(first.result.current).toEqual({
        version: "2.50.0",
        buildDate: "2026-12-12",
      }),
    );
    await waitFor(() => expect(second.result.current.version).toBe("2.50.0"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/build-info.json");
  });

  it("取得に失敗したら次の呼び出しで取り直す", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => '{"version":"2.50.1","buildDate":"2026-12-13"}',
      });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const first = renderHook(() => useBuildInfo());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(first.result.current.version).toBe("N/A");

    const second = renderHook(() => useBuildInfo());
    await waitFor(() => expect(second.result.current.version).toBe("2.50.1"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
