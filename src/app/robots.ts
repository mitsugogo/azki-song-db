import type { MetadataRoute } from "next";

// GPTBot is denied by the firewall, yet keeps requesting pages while no
// robots.txt tells it not to. Other crawlers keep full access, including
// `/api/og` for link previews.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "GPTBot", disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
  };
}
