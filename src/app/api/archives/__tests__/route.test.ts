import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const { sheetsGetMock, sheetsMock } = vi.hoisted(() => {
  const sheetsGetMock = vi.fn();
  const sheetsMock = vi.fn(() => ({
    spreadsheets: {
      values: {
        get: sheetsGetMock,
      },
    },
  }));

  return {
    sheetsGetMock,
    sheetsMock,
  };
});

vi.mock("googleapis", () => ({
  google: {
    sheets: sheetsMock,
    auth: {
      GoogleAuth: vi.fn(),
    },
  },
}));

import { GET } from "../route";

const originalSpreadsheetId = process.env.SPREADSHEET_ID;
const originalArchivesSpreadsheetId = process.env.ARCHIVES_SPREADSHEET_ID;
const originalApiKey = process.env.GOOGLE_API_KEY;
const originalClientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const originalPrivateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

const restoreEnv = (key: string, value: string | undefined) => {
  if (value === undefined) {
    delete process.env[key];
    return;
  }

  process.env[key] = value;
};

describe("archives route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SPREADSHEET_ID = "test-spreadsheet";
    delete process.env.ARCHIVES_SPREADSHEET_ID;
    process.env.GOOGLE_API_KEY = "test-api-key";
    delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    delete process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  });

  it("reads multiple categories from 配信カテゴリ and preserves the topic string", async () => {
    sheetsGetMock.mockResolvedValue({
      data: {
        values: [
          ["配信カテゴリ", "配信タイトル", "動画ID"],
          [" 雑談、Minecraft,歌枠 ", "複数カテゴリ配信", "multi"],
        ],
      },
    });
    const response = await GET();
    expect(await response.json()).toEqual([
      expect.objectContaining({ topic: "雑談、Minecraft,歌枠" }),
    ]);
  });

  afterAll(() => {
    restoreEnv("SPREADSHEET_ID", originalSpreadsheetId);
    restoreEnv("ARCHIVES_SPREADSHEET_ID", originalArchivesSpreadsheetId);
    restoreEnv("GOOGLE_API_KEY", originalApiKey);
    restoreEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL", originalClientEmail);
    restoreEnv("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY", originalPrivateKey);
  });

  it("reads stream_started_at from the stream start column", async () => {
    sheetsGetMock.mockResolvedValue({
      data: {
        values: [
          [
            "連番",
            "カテゴリ",
            "配信タイトル",
            "動画ID",
            "チャンネルID",
            "動画URL",
            "動画時間",
            "概要欄",
            "公開日時",
            "配信開始日時",
            "タイムスタンプ",
            "重要度",
            "参加者",
            "メン限",
          ],
          [
            "1",
            "ゲーム",
            "Valid Archive",
            "video1",
            "UC1111111111111111111111",
            "",
            "2:00:00",
            "description",
            "2026-01-02T01:30:00.000Z",
            "2026-01-02T00:00:00.000Z",
            "",
            "2",
            "AZKi、鷹嶺ルイ",
            "TRUE",
          ],
          [
            "2",
            "雑談",
            "Earlier Stream Start",
            "video2",
            "UC2222222222222222222222",
            "",
            "invalid",
            "description",
            "2026-01-03T01:30:00.000Z",
            "2026-01-01T23:30:00.000Z",
            "",
            "",
            "名前だけのゲスト",
            "FALSE",
          ],
        ],
      },
    });

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual([
      expect.objectContaining({
        title: "Valid Archive",
        topic: "ゲーム",
        channel_id: "UC1111111111111111111111",
        stream_started_at: "2026-01-02T00:00:00.000Z",
        importance: "high",
        participants: ["AZKi", "鷹嶺ルイ"],
        member_only: true,
      }),
      expect.objectContaining({
        title: "Earlier Stream Start",
        topic: "雑談",
        channel_id: "UC2222222222222222222222",
        stream_started_at: "2026-01-01T23:30:00.000Z",
        importance: "normal",
        participants: ["名前だけのゲスト"],
        member_only: false,
      }),
    ]);
    expect(sheetsGetMock).toHaveBeenCalledWith(
      expect.objectContaining({
        spreadsheetId: "test-spreadsheet",
        range: "配信アーカイブ!A1:N",
      }),
    );
  });

  it("requires every participant when multiple participant filters are provided", async () => {
    sheetsGetMock.mockResolvedValue({
      data: {
        values: [
          ["配信タイトル", "動画ID", "参加者", "配信開始日時"],
          [
            "KoZMy配信",
            "kozmy",
            "AZKi、博衣こより、雪花ラミィ",
            "2026-08-03T10:00:00.000Z",
          ],
          [
            "こよあず配信",
            "azkoyo",
            "AZKi、博衣こより",
            "2026-08-02T10:00:00.000Z",
          ],
          [
            "ラミィ出演配信",
            "lamy",
            "AZKi、雪花ラミィ",
            "2026-08-01T10:00:00.000Z",
          ],
        ],
      },
    });
    const searchParams = new URLSearchParams();
    searchParams.append("participant", "博衣こより");
    searchParams.append("participant", "雪花ラミィ");

    const response = await GET(
      new Request(`http://localhost/api/archives?${searchParams.toString()}`),
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveLength(1);
    expect(data[0]).toEqual(
      expect.objectContaining({
        title: "KoZMy配信",
        participants: ["AZKi", "博衣こより", "雪花ラミィ"],
      }),
    );
  });

  describe("limit and summary view", () => {
    const sheetValues = [
      ["配信タイトル", "動画ID", "配信開始日時", "公開日時", "タイムスタンプ"],
      ["古い配信", "old", "2026-08-01T10:00:00.000Z", "", "00:01 歌"],
      ["日付なし", "nodate", "", "", ""],
      ["新しい配信", "new", "2026-08-03T10:00:00.000Z", "", "00:02 #shorts"],
      ["公開日だけ", "published", "", "2026-08-02T10:00:00.000Z", "00:03"],
    ];

    beforeEach(() => {
      sheetsGetMock.mockResolvedValue({ data: { values: sheetValues } });
    });

    it("limit で日付の新しい順に件数を絞り、日付のない行を外す", async () => {
      const response = await GET(
        new Request("http://localhost/api/archives?limit=2"),
      );
      const data = await response.json();

      expect(data.map((item: { video_id: string }) => item.video_id)).toEqual([
        "new",
        "published",
      ]);
      expect(data[0].timestamp_comment).toBe("00:02 #shorts");
      expect(data[0]).not.toHaveProperty("is_shorts");
    });

    it("fields=summary ではタイムスタンプコメントを省き、ショート判定を返す", async () => {
      const response = await GET(
        new Request("http://localhost/api/archives?limit=3&fields=summary"),
      );
      const data = await response.json();

      expect(
        data.map(
          (item: {
            video_id: string;
            timestamp_comment: string;
            is_shorts: boolean;
          }) => [item.video_id, item.timestamp_comment, item.is_shorts],
        ),
      ).toEqual([
        ["new", "", true],
        ["published", "", false],
        ["old", "", false],
      ]);
    });

    it("fields=video では動画のラベルに要る項目だけを返す", async () => {
      const response = await GET(
        new Request("http://localhost/api/archives?fields=video"),
      );
      const data = await response.json();

      expect(data).toHaveLength(4);
      expect(
        data.find((item: { video_id: string }) => item.video_id === "new"),
      ).toEqual({
        video_id: "new",
        title: "新しい配信",
        stream_started_at: "2026-08-03T10:00:00.000Z",
        published_at: "",
      });
    });

    it.each(["0", "-1", "abc", "501", "1.5"])(
      "不正な limit=%s は無視して全件を返す",
      async (limit) => {
        const response = await GET(
          new Request(`http://localhost/api/archives?limit=${limit}`),
        );
        expect(await response.json()).toHaveLength(4);
      },
    );
  });
});
