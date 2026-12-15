import { OG_SIZE, renderOg } from "@/components/og";
import { coverOf, findDoc } from "../docs";

// 도움말 문서별 공유 그림: 왼쪽 제목, 오른쪽 폰 속 대표 캡처. 그리는 틀은 components/og.tsx와 같다.
export { OG_SIZE };

export async function renderHelpOg(slug: string) {
  const doc = findDoc(slug);
  if (!doc) return new Response("Not found", { status: 404 });
  const cover = coverOf(doc);
  return renderOg({
    brand: "패로킷 도움말",
    kicker: doc.group,
    title: doc.title,
    summary: doc.summary,
    art: { shot: cover.image.replace(/^\//, "").replace(/\.webp$/, ".jpg"), focus: cover.focus },
  });
}
