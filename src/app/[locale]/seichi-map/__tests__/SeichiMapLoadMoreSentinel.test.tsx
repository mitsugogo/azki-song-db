import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SeichiMapLoadMoreSentinel } from "../SeichiMapLoadMoreSentinel";

type Callback = (entries: { isIntersecting: boolean }[]) => void;

const observers: {
  callback: Callback;
  disconnect: ReturnType<typeof vi.fn>;
}[] = [];

class FakeIntersectionObserver {
  disconnect = vi.fn();
  constructor(callback: Callback) {
    observers.push({ callback, disconnect: this.disconnect });
  }
  observe() {}
}

afterEach(() => {
  observers.length = 0;
  vi.unstubAllGlobals();
});

describe("SeichiMapLoadMoreSentinel", () => {
  it("末尾が近づいたら1回だけ読み足しを知らせる", () => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    const onVisible = vi.fn();
    render(<SeichiMapLoadMoreSentinel onVisible={onVisible} />);

    observers[0].callback([{ isIntersecting: false }]);
    expect(onVisible).not.toHaveBeenCalled();

    observers[0].callback([{ isIntersecting: true }]);
    expect(onVisible).toHaveBeenCalledTimes(1);
    expect(observers[0].disconnect).toHaveBeenCalled();
  });
});
