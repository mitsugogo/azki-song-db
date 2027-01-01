/** 訪問記録に付けたリンク（主に X の投稿）を開くボタンの情報 */
export type SeichiMapVisitPostLink = {
  href: string;
  /** X（旧 Twitter）のリンクか。違えば X のロゴを出さない */
  isX: boolean;
};

const X_HOSTS = new Set([
  "x.com",
  "mobile.x.com",
  "twitter.com",
  "mobile.twitter.com",
]);

/** 記録にリンクが無いとき、http(s) 以外のときは null（ボタンを出さない） */
export const getSeichiMapVisitPostLink = (
  rawUrl: string | null | undefined,
): SeichiMapVisitPostLink | null => {
  const value = rawUrl?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return { href: url.toString(), isX: X_HOSTS.has(host) };
  } catch {
    return null;
  }
};

/** 地図のポップアップ用。ポップアップは DOM を直接組み立てるので、リンクも要素として作る */
export const createSeichiMapVisitPostLinkElement = (
  link: SeichiMapVisitPostLink,
  {
    text,
    accessibleLabel,
    icon,
  }: { text: string; accessibleLabel: string; icon?: Node },
): HTMLAnchorElement => {
  const anchor = document.createElement("a");
  anchor.href = link.href;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.className = "seichi-map-popup__visit-post";
  anchor.setAttribute("aria-label", accessibleLabel);
  if (icon) anchor.append(icon);
  anchor.append(text);
  return anchor;
};
