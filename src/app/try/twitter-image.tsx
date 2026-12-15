import { OG_SIZE, renderOg } from "@/components/og";

// X(트위터) 카드 그림 — opengraph-image와 같은 그림(글은 페이지 제목·소개에서 그대로 가져옴).
export const alt = "패로킷 체험해 보기";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    brand: "패로킷",
    kicker: "체험",
    title: "앱 받기 전에 맛보기",
    summary: "단어 게임과 따라 말하기를 여기서 해 볼 수 있어요.",
    art: { shot: "screens/games.jpg", focus: "bottom" },
  });
}
