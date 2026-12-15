import { OG_SIZE, renderOg } from "@/components/og";

// X(트위터) 카드 그림 — opengraph-image와 같은 그림(글은 페이지 제목·소개에서 그대로 가져옴).
export const alt = "패로킷 커뮤니티";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    brand: "패로킷",
    kicker: "커뮤니티",
    title: "같이 공부하는 사람들",
    summary: "앱의 커뮤니티 탭에서 문장을 나누고, 질문하고, 투표해요.",
    art: { shot: "screens/community.jpg", focus: "bottom" },
  });
}
