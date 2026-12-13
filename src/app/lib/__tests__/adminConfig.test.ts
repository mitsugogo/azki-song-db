import { afterEach, describe, expect, it } from "vitest";
import {
  isAdminGoogleAccountId,
  isSeichiMapAdminGoogleAccountId,
} from "../adminConfig";

const originalAdminAccountId = process.env.ADMIN_GOOGLE_ACCOUNT_ID;
const originalSeichiMapAdminAccountId =
  process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID;

const restoreEnv = (name: string, value: string | undefined) => {
  if (value === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = value;
  }
};

afterEach(() => {
  restoreEnv("ADMIN_GOOGLE_ACCOUNT_ID", originalAdminAccountId);
  restoreEnv(
    "SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID",
    originalSeichiMapAdminAccountId,
  );
});

describe("isAdminGoogleAccountId", () => {
  it("設定したGoogleアカウントIDだけを管理者として扱う", () => {
    process.env.ADMIN_GOOGLE_ACCOUNT_ID = "1234567890";

    expect(isAdminGoogleAccountId("1234567890")).toBe(true);
    expect(isAdminGoogleAccountId("0987654321")).toBe(false);
    expect(isAdminGoogleAccountId(null)).toBe(false);
  });

  it("カンマ区切りで複数のGoogleアカウントIDを管理者として扱う", () => {
    process.env.ADMIN_GOOGLE_ACCOUNT_ID = " 1234567890 , 1111111111,,";

    expect(isAdminGoogleAccountId("1234567890")).toBe(true);
    expect(isAdminGoogleAccountId(" 1111111111 ")).toBe(true);
    expect(isAdminGoogleAccountId("0987654321")).toBe(false);
    expect(isAdminGoogleAccountId("")).toBe(false);
    expect(isAdminGoogleAccountId("1234567890,1111111111")).toBe(false);
  });

  it("設定がない場合は管理者を作らない", () => {
    delete process.env.ADMIN_GOOGLE_ACCOUNT_ID;

    expect(isAdminGoogleAccountId("1234567890")).toBe(false);
  });

  it("カンマや空白だけの設定では管理者を作らない", () => {
    process.env.ADMIN_GOOGLE_ACCOUNT_ID = " , ,";

    expect(isAdminGoogleAccountId("1234567890")).toBe(false);
    expect(isAdminGoogleAccountId("")).toBe(false);
  });

  it("聖地マップの管理者はサイト全体の管理者にならない", () => {
    delete process.env.ADMIN_GOOGLE_ACCOUNT_ID;
    process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID = "2222222222";

    expect(isAdminGoogleAccountId("2222222222")).toBe(false);
  });
});

describe("isSeichiMapAdminGoogleAccountId", () => {
  it("カンマ区切りで登録した聖地マップの管理者を扱う", () => {
    delete process.env.ADMIN_GOOGLE_ACCOUNT_ID;
    process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID = "2222222222, 3333333333";

    expect(isSeichiMapAdminGoogleAccountId("2222222222")).toBe(true);
    expect(isSeichiMapAdminGoogleAccountId("3333333333")).toBe(true);
    expect(isSeichiMapAdminGoogleAccountId("0987654321")).toBe(false);
    expect(isSeichiMapAdminGoogleAccountId(null)).toBe(false);
  });

  it("サイト全体の管理者も聖地マップの管理者として扱う", () => {
    process.env.ADMIN_GOOGLE_ACCOUNT_ID = "1234567890";
    delete process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID;

    expect(isSeichiMapAdminGoogleAccountId("1234567890")).toBe(true);
  });

  it("どちらも設定がない場合は管理者を作らない", () => {
    delete process.env.ADMIN_GOOGLE_ACCOUNT_ID;
    delete process.env.SEICHI_MAP_ADMIN_GOOGLE_ACCOUNT_ID;

    expect(isSeichiMapAdminGoogleAccountId("1234567890")).toBe(false);
  });
});
