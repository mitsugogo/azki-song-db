import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const { getMock, sheetsMock } = vi.hoisted(() => {
  const getMock = vi.fn();
  const sheetsMock = vi.fn(() => ({
    spreadsheets: {
      get: getMock,
    },
  }));

  return {
    getMock,
    sheetsMock,
  };
});

vi.mock("googleapis", () => ({
  google: {
    sheets: sheetsMock,
  },
}));

import { GET, HEAD } from "../route";
import {
  createMembersOnlyAccessToken,
  isMembersOnlySongSheetTitle,
  membersOnlySongRanges,
} from "@/app/lib/membersOnlyAccess";
import { songsMembersOnlyQueryParamKey } from "@/app/lib/songsApi";

const originalSpreadsheetId = process.env.SPREADSHEET_ID;
const originalApiKey = process.env.GOOGLE_API_KEY;
const originalMembersPassword = process.env.MEMBERS_ONLY_SONGS_PASSWORD;
const originalCookieSecret = process.env.MEMBERS_ONLY_COOKIE_SECRET;

describe("songs route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SPREADSHEET_ID = "test-spreadsheet";
    process.env.GOOGLE_API_KEY = "test-api-key";
    process.env.MEMBERS_ONLY_SONGS_PASSWORD = "open-sesame";
    process.env.MEMBERS_ONLY_COOKIE_SECRET = "cookie-secret";
    getMock.mockResolvedValue({ data: { sheets: [] } });
  });

  afterAll(() => {
    process.env.SPREADSHEET_ID = originalSpreadsheetId;
    process.env.GOOGLE_API_KEY = originalApiKey;
    process.env.MEMBERS_ONLY_SONGS_PASSWORD = originalMembersPassword;
    process.env.MEMBERS_ONLY_COOKIE_SECRET = originalCookieSecret;
  });

  it("Cookieなしではメン限シートを取得しない", async () => {
    const response = await GET(new Request("http://localhost/api/songs?hl=ja"));

    expect(response.status).toBe(200);
    expect(getMock).toHaveBeenCalledTimes(1);

    const args = getMock.mock.calls[0]?.[0];
    expect(args?.ranges).toEqual(
      expect.arrayContaining(["artists!A:C", "song_titles!A:F"]),
    );
    expect(args?.ranges).not.toEqual(
      expect.arrayContaining([...membersOnlySongRanges]),
    );
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=0, must-revalidate, s-maxage=86400, stale-while-revalidate=300",
    );
    expect(response.headers.get("vary")).toBeNull();
    expect(response.headers.get("etag")).toMatch(/^"[A-Za-z0-9_-]+"$/);
    expect(response.headers.get("x-songs-version")).toBeTruthy();
  });

  it("公開HEADはGETと同じ世代・キャッシュヘッダーを本文なしで返す", async () => {
    const request = new Request("http://localhost/api/songs?hl=ja");
    const getResponse = await GET(request.clone());
    const headResponse = await HEAD(request.clone());

    expect(headResponse.status).toBe(200);
    expect(await headResponse.text()).toBe("");
    expect(headResponse.headers.get("etag")).toBe(
      getResponse.headers.get("etag"),
    );
    expect(headResponse.headers.get("x-songs-version")).toBe(
      getResponse.headers.get("x-songs-version"),
    );
    expect(headResponse.headers.get("cache-control")).toBe(
      getResponse.headers.get("cache-control"),
    );
  });

  it("正しいCookieがあるとメン限シートを取得する", async () => {
    const token = createMembersOnlyAccessToken();
    const response = await GET(
      new Request(
        `http://localhost/api/songs?hl=ja&${songsMembersOnlyQueryParamKey}=true`,
        {
          headers: {
            cookie: `azki_members_only_access=${encodeURIComponent(token ?? "")}`,
          },
        },
      ),
    );

    expect(response.status).toBe(200);
    expect(getMock).toHaveBeenCalledTimes(1);

    const args = getMock.mock.calls[0]?.[0];
    expect(args?.ranges).toEqual(
      expect.arrayContaining([...membersOnlySongRanges]),
    );
    expect(response.headers.get("cache-control")).toBe(
      "private, no-store, max-age=0, must-revalidate",
    );
    expect(response.headers.get("vary")).toBe("Cookie");
    expect(response.headers.get("etag")).toBeNull();
    expect(response.headers.get("x-songs-version")).toBeNull();
  });

  it("正しいCookieがあっても明示指定なしではメン限シートを取得しない", async () => {
    const token = createMembersOnlyAccessToken();
    const response = await GET(
      new Request("http://localhost/api/songs?hl=ja", {
        headers: {
          cookie: `azki_members_only_access=${encodeURIComponent(token ?? "")}`,
        },
      }),
    );

    expect(response.status).toBe(200);
    expect(getMock).toHaveBeenCalledTimes(1);

    const args = getMock.mock.calls[0]?.[0];
    expect(args?.ranges).not.toEqual(
      expect.arrayContaining([...membersOnlySongRanges]),
    );
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=0, must-revalidate, s-maxage=86400, stale-while-revalidate=300",
    );
    expect(response.headers.get("vary")).toBeNull();
  });

  it("旧クエリキーではメン限シートを取得しない", async () => {
    const token = createMembersOnlyAccessToken();
    const response = await GET(
      new Request("http://localhost/api/songs?hl=ja&includeMembersOnly=true", {
        headers: {
          cookie: `azki_members_only_access=${encodeURIComponent(token ?? "")}`,
        },
      }),
    );

    expect(response.status).toBe(200);
    expect(getMock).toHaveBeenCalledTimes(1);

    const args = getMock.mock.calls[0]?.[0];
    expect(args?.ranges).not.toEqual(
      expect.arrayContaining([...membersOnlySongRanges]),
    );
    expect(response.headers.get("cache-control")).toBe(
      "public, max-age=0, must-revalidate, s-maxage=86400, stale-while-revalidate=300",
    );
    expect(response.headers.get("vary")).toBeNull();
  });

  it("メン限クエリ指定時にCookieがなければ公開URLへリダイレクトする", async () => {
    const response = await GET(
      new Request(
        `https://tunnel.example/api/songs?hl=ja&${songsMembersOnlyQueryParamKey}=true`,
      ),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/api/songs?hl=ja");
    expect(response.headers.get("cache-control")).toBe(
      "private, no-store, max-age=0, must-revalidate",
    );
    expect(response.headers.get("vary")).toBe("Cookie");
    expect(getMock).not.toHaveBeenCalled();
  });

  it("メン限OFFではレスポンスに混ざったメン限シートも返さない", async () => {
    getMock.mockResolvedValue({
      data: {
        sheets: [
          {
            properties: { title: "歌枠【メン限】" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "ID" },
                      { formattedValue: "有効" },
                      { formattedValue: "曲名" },
                      { formattedValue: "アーティスト" },
                      { formattedValue: "動画" },
                      { formattedValue: "開始" },
                      { formattedValue: "配信日" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "1" },
                      { userEnteredValue: { boolValue: true } },
                      { formattedValue: "Member Song" },
                      { formattedValue: "AZKi" },
                      {
                        formattedValue: "https://youtu.be/abcdefghijk",
                        hyperlink: "https://youtu.be/abcdefghijk",
                      },
                      { userEnteredValue: { numberValue: 0 } },
                      { userEnteredValue: { numberValue: 45658 } },
                    ],
                  },
                ],
              },
            ],
          },
          {
            properties: { title: "歌枠2025" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "ID" },
                      { formattedValue: "有効" },
                      { formattedValue: "曲名" },
                      { formattedValue: "アーティスト" },
                      { formattedValue: "動画" },
                      { formattedValue: "開始" },
                      { formattedValue: "配信日" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "2" },
                      { userEnteredValue: { boolValue: true } },
                      { formattedValue: "Public Song" },
                      { formattedValue: "AZKi" },
                      {
                        formattedValue: "https://youtu.be/lmnopqrstuv",
                        hyperlink: "https://youtu.be/lmnopqrstuv",
                      },
                      { userEnteredValue: { numberValue: 0 } },
                      { userEnteredValue: { numberValue: 45657 } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const response = await GET(new Request("http://localhost/api/songs?hl=ja"));
    const songs = await response.json();

    expect(response.status).toBe(200);
    expect(songs).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Member Song",
        }),
      ]),
    );
    expect(songs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Public Song",
          is_members_only: false,
        }),
      ]),
    );
  });

  it("メン限シート由来の楽曲にフラグを付与する", async () => {
    getMock.mockResolvedValue({
      data: {
        sheets: [
          {
            properties: { title: "歌枠【メン限】" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "ID" },
                      { formattedValue: "有効" },
                      { formattedValue: "曲名" },
                      { formattedValue: "アーティスト" },
                      { formattedValue: "動画" },
                      { formattedValue: "開始" },
                      { formattedValue: "配信日" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "1" },
                      { userEnteredValue: { boolValue: true } },
                      { formattedValue: "Member Song" },
                      { formattedValue: "AZKi" },
                      {
                        formattedValue: "https://youtu.be/abcdefghijk",
                        hyperlink: "https://youtu.be/abcdefghijk",
                      },
                      { userEnteredValue: { numberValue: 0 } },
                      { userEnteredValue: { numberValue: 45658 } },
                    ],
                  },
                ],
              },
            ],
          },
          {
            properties: { title: "歌枠2025" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "ID" },
                      { formattedValue: "有効" },
                      { formattedValue: "曲名" },
                      { formattedValue: "アーティスト" },
                      { formattedValue: "動画" },
                      { formattedValue: "開始" },
                      { formattedValue: "配信日" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "2" },
                      { userEnteredValue: { boolValue: true } },
                      { formattedValue: "Public Song" },
                      { formattedValue: "AZKi" },
                      {
                        formattedValue: "https://youtu.be/lmnopqrstuv",
                        hyperlink: "https://youtu.be/lmnopqrstuv",
                      },
                      { userEnteredValue: { numberValue: 0 } },
                      { userEnteredValue: { numberValue: 45657 } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const token = createMembersOnlyAccessToken();
    const response = await GET(
      new Request(
        `http://localhost/api/songs?hl=ja&${songsMembersOnlyQueryParamKey}=true`,
        {
          headers: {
            cookie: `azki_members_only_access=${encodeURIComponent(token ?? "")}`,
          },
        },
      ),
    );
    const songs = await response.json();

    expect(response.status).toBe(200);
    expect(isMembersOnlySongSheetTitle("歌枠【メン限】")).toBe(true);
    expect(songs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Member Song",
          is_members_only: true,
        }),
        expect.objectContaining({
          title: "Public Song",
          is_members_only: false,
        }),
      ]),
    );
  });

  it("アーティスト・曲名の検索別名をレスポンスに含める", async () => {
    getMock.mockResolvedValue({
      data: {
        sheets: [
          {
            properties: { title: "artists" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "アーティスト" },
                      { formattedValue: "アーティスト_en" },
                      { formattedValue: "検索別名" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "AZKi" },
                      { formattedValue: "AZKi" },
                      { formattedValue: "あずき、あずき" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "星街すいせい" },
                      { formattedValue: "Hoshimachi Suisei" },
                      { formattedValue: "ほしまち,すいせい" },
                    ],
                  },
                ],
              },
            ],
          },
          {
            properties: { title: "song_titles" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "title" },
                      { formattedValue: "artist" },
                      { formattedValue: "title_en" },
                      { formattedValue: "検索別名" },
                      { formattedValue: "楽曲タグ" },
                      { formattedValue: "シーン" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "afterglow" },
                      { formattedValue: "AZKi" },
                      { formattedValue: "afterglow" },
                      { formattedValue: "あふたー,アフター、あふたー" },
                      {
                        formattedValue:
                          "ラブライブ！,アニソン、キャラソン,冬ソング",
                      },
                      { formattedValue: "ドライブ、チル,未定義のシーン" },
                    ],
                  },
                ],
              },
            ],
          },
          {
            properties: { title: "歌枠2025" },
            data: [
              {
                rowData: [
                  {
                    values: [
                      { formattedValue: "ID" },
                      { formattedValue: "有効" },
                      { formattedValue: "曲名" },
                      { formattedValue: "アーティスト" },
                      { formattedValue: "歌った人" },
                      { formattedValue: "動画" },
                      { formattedValue: "開始" },
                      { formattedValue: "配信日" },
                    ],
                  },
                  {
                    values: [
                      { formattedValue: "1" },
                      { userEnteredValue: { boolValue: true } },
                      { formattedValue: "afterglow" },
                      { formattedValue: "AZKi" },
                      { formattedValue: "AZKi、星街すいせい" },
                      {
                        formattedValue: "https://youtu.be/abcdefghijk",
                        hyperlink: "https://youtu.be/abcdefghijk",
                      },
                      { userEnteredValue: { numberValue: 0 } },
                      { userEnteredValue: { numberValue: 45658 } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const response = await GET(new Request("http://localhost/api/songs?hl=ja"));
    const songs = await response.json();

    expect(response.status).toBe(200);
    expect(songs[0]).toEqual(
      expect.objectContaining({
        title: "afterglow",
        title_aliases: ["あふたー", "アフター"],
        artist: "AZKi",
        artist_aliases: ["あずき"],
        sing: "AZKi、星街すいせい",
        sing_aliases: ["あずき", "ほしまち", "すいせい"],
        song_tags: ["ラブライブ！", "アニソン", "キャラソン", "冬ソング"],
        scenes: ["drive", "chill"],
      }),
    );
  });
});
