import { describe, expect, it } from "vitest";
import {
  acquireAutoAdvanceLock,
  isAutoAdvanceLocked,
} from "../autoAdvanceLock";

describe("autoAdvanceLock", () => {
  it("取ったロックがすべて解除されるまでロック中になる", () => {
    expect(isAutoAdvanceLocked()).toBe(false);
    const releaseA = acquireAutoAdvanceLock();
    const releaseB = acquireAutoAdvanceLock();
    expect(isAutoAdvanceLocked()).toBe(true);
    releaseA();
    expect(isAutoAdvanceLocked()).toBe(true);
    releaseB();
    expect(isAutoAdvanceLocked()).toBe(false);
  });

  it("同じロックを2回解除しても他のロックに影響しない", () => {
    const releaseA = acquireAutoAdvanceLock();
    const releaseB = acquireAutoAdvanceLock();
    releaseA();
    releaseA();
    expect(isAutoAdvanceLocked()).toBe(true);
    releaseB();
    expect(isAutoAdvanceLocked()).toBe(false);
  });
});
