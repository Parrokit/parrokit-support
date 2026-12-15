import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // 옛 판 약관·방침은 남겨 두되 검색에는 내지 않는다(페이지에도 noindex).
      disallow: ["/terms/2026-03-21", "/privacy/2026-03-21", "/download"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
