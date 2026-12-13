"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** 一覧の末尾が近づいたときに呼ぶ */
  onVisible: () => void;
  /** 末尾のどれだけ手前で読み足すか */
  rootMargin?: string;
};

/**
 * 一覧の末尾に置き、スクロールで近づいたら続きを描くよう知らせる。
 * 呼び出し元は件数が増えるたびに key を変えて置き直す（まだ見えていればすぐ次を読み足す）。
 */
export function SeichiMapLoadMoreSentinel({
  onVisible,
  rootMargin = "400px 0px",
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const onVisibleRef = useRef(onVisible);
  useEffect(() => {
    onVisibleRef.current = onVisible;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    // ScrollArea の中では、ページではなく一覧のスクロール領域を基準にする
    const root = element.closest<HTMLElement>(".mantine-ScrollArea-viewport");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          onVisibleRef.current();
        }
      },
      { root, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={ref} aria-hidden="true" style={{ height: 1 }} />;
}
