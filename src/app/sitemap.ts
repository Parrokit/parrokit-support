import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";
import { orderedDocs } from "./help/docs";

// 사이트를 크게 고친 날(이번 배포 묶음 — 홈·체험·FAQ·도움말 글이 12-16에 바뀜, 225번). 약관·방침은 시행일.
const UPDATED = new Date("2026-12-16");
const LEGAL = new Date("2026-12-01");
// 그 뒤 보이는 글이 바뀐 쪽만 따로(12-17, 266번). /try는 게임 고르기 칸 그림·OX 보기 등 체험이 12-17에 바뀌었다.
// FAQ는 검색 낱말만(보이는 글 그대로), 홈은 인쇄 규칙만이라 그대로 둔다 — 모두 올리면 lastmod가 '안 바뀐 쪽도 바뀜'을 말하게 된다.
// 12-18: 도움말 커뮤니티 글쓰기 팁 끝 줄이 앱 2.0 '커뮤니티 약속' 동의로 바뀜(314). 그 밖의 12-17~18 손질(구독 표·640 짜임·
// 인쇄·대비·글자 rem 등)은 같은 글의 모양만 바뀌어 날짜를 안 올린다(342).
const CHANGED: Record<string, Date> = { "/try": new Date("2026-12-17"), "/help/community-post": new Date("2026-12-18") };

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/try", "/community", "/help", "/support"];
  return [
    ...pages.map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: CHANGED[p] ?? UPDATED,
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
      lastModified: CHANGED[`/help/${d.slug}`] ?? UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      images: d.steps.map((s) => `${SITE_URL}${s.image}`),
    })),
  ];
}
