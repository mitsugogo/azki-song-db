import { describe, expect, it } from "vitest";
import { createContentEtag, jsonWithEtag } from "../jsonWithEtag";

describe("jsonWithEtag", () => {
  it("本文から計算したETagとJSONを返し、渡したヘッダーを残す", async () => {
    const data = [{ id: 1, title: "曲" }];
    const response = jsonWithEtag(data, {
      headers: { "Cache-Control": "public, max-age=0" },
    });

    expect(await response.json()).toEqual(data);
    expect(response.headers.get("etag")).toBe(
      createContentEtag(JSON.stringify(data)),
    );
    expect(response.headers.get("content-type")).toBe("application/json");
    expect(response.headers.get("cache-control")).toBe("public, max-age=0");
  });

  it("内容が変わるとETagも変わる", () => {
    expect(jsonWithEtag([1]).headers.get("etag")).not.toBe(
      jsonWithEtag([2]).headers.get("etag"),
    );
  });
});
