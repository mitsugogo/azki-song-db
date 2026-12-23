import { describe, expect, it, vi } from "vitest";
import ja from "@/messages/ja.json";

vi.mock("next-intl/server", () => ({
  getLocale: vi.fn(async () => "ja"),
  getTranslations: vi.fn(
    async () =>
      (key: string, values: Record<string, string> = {}) => {
        const text = key
          .split(".")
          .reduce((value: any, part) => value?.[part], ja.Scenes) as string;
        return (text ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name]);
      },
  ),
}));

const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);
vi.mock("next/navigation", () => ({ notFound }));

import { generateMetadata as generateIndexMetadata } from "../page";
import ScenePage, { generateMetadata } from "../[slug]/page";

const firstImage = (metadata: Awaited<ReturnType<typeof generateMetadata>>) =>
  (
    metadata.openGraph?.images as Array<{
      url: string;
      width: number;
      height: number;
      alt: string;
    }>
  )[0];

describe("scenes metadata", () => {
  it("一覧ページのcanonicalとOG画像を返す", async () => {
    const metadata = await generateIndexMetadata();
    expect(metadata.title).toBe("シーンで聴く | AZKi Song Database");
    expect(metadata.alternates?.canonical?.toString()).toMatch(/\/scenes$/);
    expect(firstImage(metadata)).toMatchObject({ width: 1200, height: 630 });
  });

  it("シーンごとのページはシーン名でcanonicalとOG画像を返す", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "drive" }),
    });
    const image = firstImage(metadata);
    const imageUrl = new URL(image.url, "https://example.com");

    expect(metadata.title).toBe("ドライブ | AZKi Song Database");
    expect(metadata.alternates?.canonical?.toString()).toMatch(
      /\/scenes\/drive$/,
    );
    expect(metadata.description).toContain("ドライブ");
    expect(imageUrl.searchParams.get("title")).toBe("ドライブ");
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("知らないシーンはメタデータを返さず、ページは404にする", async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ slug: "unknown" }) }),
    ).resolves.toEqual({});
    await expect(
      ScenePage({ params: Promise.resolve({ slug: "unknown" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });
});
