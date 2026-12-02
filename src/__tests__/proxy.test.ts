import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "../proxy";

const run = (path: string) =>
  proxy(new NextRequest(`https://example.test${path}`));

describe("proxy", () => {
  it.each([
    ["/", "https://example.test/ja"],
    ["/watch?v=abc&t=10s", "https://example.test/ja/watch?v=abc&t=10s"],
    [
      "/discography/covers/song",
      "https://example.test/ja/discography/covers/song",
    ],
    ["/english-title", "https://example.test/ja/english-title"],
  ])("接頭辞のない %s は既定ロケールへ内部リライトする", (path, rewrite) => {
    const response = run(path);

    expect(response.headers.get("x-middleware-rewrite")).toBe(rewrite);
    expect(response.headers.get("location")).toBeNull();
  });

  it.each(["/en", "/en/watch?v=abc", "/ja", "/ja/search"])(
    "ロケール接頭辞付きの %s はそのまま通す",
    (path) => {
      const response = run(path);

      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBe("1");
    },
  );

  it.each([
    ["/no-such-page", "ja"],
    ["/en/no-such-page", "en"],
    ["/ja/terms", "ja"],
  ])("%s には 404 表示用のロケールヒント %s を付ける", (path, locale) => {
    expect(
      run(path).headers.get("x-middleware-request-x-azki-locale-hint"),
    ).toBe(locale);
  });

  it("ロケール Cookie を毎回発行しない", () => {
    expect(run("/en/watch").headers.get("set-cookie")).toBeNull();
    expect(run("/watch").headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["/?v=abc&t=90", "https://example.test/watch?v=abc&t=90s"],
    ["/?videoId=abc", "https://example.test/watch?v=abc"],
    ["/?playlist=xyz&q=foo", "https://example.test/watch?q=foo&playlist=xyz"],
    ["/?q=AZKi 歌", "https://example.test/search?q=AZKi%20%E6%AD%8C"],
    ["/ja?q=foo", "https://example.test/search?q=foo"],
    ["/en?v=abc", "https://example.test/en/watch?v=abc"],
    ["/en/?q=foo", "https://example.test/en/search?q=foo"],
  ])("トップの旧リンク %s を %s へリダイレクトする", (path, location) => {
    const response = run(path);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(location);
  });

  it.each(["/", "/?utm_source=x", "/watch?q=foo", "/search?q=foo"])(
    "%s はリダイレクトしない",
    (path) => {
      expect(run(path).headers.get("location")).toBeNull();
    },
  );
});
