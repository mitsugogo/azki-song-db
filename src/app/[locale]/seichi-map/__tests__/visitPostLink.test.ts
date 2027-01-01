import { describe, expect, it } from "vitest";
import {
  createSeichiMapVisitPostLinkElement,
  getSeichiMapVisitPostLink,
} from "../visitPostLink";

describe("getSeichiMapVisitPostLink", () => {
  it.each([
    "https://x.com/AZKi_VDiVA/status/1234567890123456789",
    "https://www.x.com/AZKi_VDiVA",
    "https://twitter.com/AZKi_VDiVA/status/1234567890123456789",
    "https://mobile.twitter.com/AZKi_VDiVA/status/1234567890123456789",
  ])("X のリンクと判定する: %s", (url) => {
    expect(getSeichiMapVisitPostLink(url)).toEqual({ href: url, isX: true });
  });

  it("X 以外のリンクも開けるようにし、X とは区別する", () => {
    expect(
      getSeichiMapVisitPostLink(" https://www.instagram.com/p/abc/ "),
    ).toEqual({ href: "https://www.instagram.com/p/abc/", isX: false });
    expect(getSeichiMapVisitPostLink("https://notx.com/a")?.isX).toBe(false);
    expect(getSeichiMapVisitPostLink("https://x.com.example.com/a")?.isX).toBe(
      false,
    );
  });

  it.each([null, undefined, "", "  ", "x.com/abc", "javascript:alert(1)"])(
    "リンクが無い・開けない値ではボタンを出さない: %s",
    (url) => {
      expect(getSeichiMapVisitPostLink(url)).toBeNull();
    },
  );
});

describe("createSeichiMapVisitPostLinkElement", () => {
  it("別タブで投稿を開くリンクを、アイコンと文字で作る", () => {
    const icon = document.createElement("svg");
    const element = createSeichiMapVisitPostLinkElement(
      { href: "https://x.com/a/status/1234567890123456789", isX: true },
      { text: "投稿を見る", accessibleLabel: "Xの投稿を見る", icon },
    );

    expect(element).toHaveAttribute(
      "href",
      "https://x.com/a/status/1234567890123456789",
    );
    expect(element).toHaveAttribute("target", "_blank");
    expect(element).toHaveAttribute("rel", "noopener noreferrer");
    expect(element).toHaveAccessibleName("Xの投稿を見る");
    expect(element).toHaveTextContent("投稿を見る");
    expect(element.firstChild).toBe(icon);
  });
});
