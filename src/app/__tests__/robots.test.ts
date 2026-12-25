import { describe, expect, it } from "vitest";
import robots from "../robots";

describe("robots", () => {
  it("GPTBotだけを拒否し、ほかのクローラーには全体を許可する", () => {
    expect(robots().rules).toEqual([
      { userAgent: "GPTBot", disallow: "/" },
      { userAgent: "*", allow: "/" },
    ]);
  });
});
