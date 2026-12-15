import { OG_SIZE, renderOg } from "@/components/og";

// X(트위터) 카드 그림 — opengraph-image와 같은 그림(글은 페이지 제목·소개에서 그대로 가져옴).
export const alt = "패로킷 자주 묻는 질문";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    brand: "패로킷",
    kicker: "고객지원",
    title: "자주 묻는 질문",
    summary: "계정, 구독·환불, 패롯, 자동 자막, 학습, 백업, 커뮤니티",
    art: { parrot: true },
  });
}
