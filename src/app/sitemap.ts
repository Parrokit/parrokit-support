import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";
import { orderedDocs } from "./help/docs";

// 사이트를 크게 고친 날. 약관·방침은 시행일.
const UPDATED = new Date("2026-12-15");
const LEGAL = new Date("2026-12-01");

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/try", "/community", "/help", "/support"];
  return [
    ...pages.map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : 0.7,
    })),
    ...["/terms", "/privacy"].map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: LEGAL,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    // 도움말은 단계 캡처도 함께 알린다(이미지 검색).
    ...orderedDocs().map((d) => ({
      url: `${SITE_URL}/help/${d.slug}`,
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      images: d.steps.map((s) => `${SITE_URL}${s.image}`),
    })),
  ];
}
