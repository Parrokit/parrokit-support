import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // 옛 판 약관·방침은 페이지의 noindex로 검색에서 뺀다. 여기서 막으면 검색엔진이 그 noindex를 읽지 못해,
      // 다른 곳에 걸린 주소가 설명 없이 검색에 남을 수 있다. /download는 스토어로 보내기만 하는 주소라 막는다.
      disallow: ["/download"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
