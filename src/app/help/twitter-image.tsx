import { OG_SIZE, renderOg } from "@/components/og";

// X(트위터) 카드 그림 — opengraph-image와 같은 그림(글은 페이지 제목·소개에서 그대로 가져옴).
export const alt = "패로킷 도움말";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    brand: "패로킷",
    kicker: "도움말",
    title: "화면을 따라 해 보세요",
    summary: "단어·문장·클립 만들기, 쇼츠, 복습, 구독, 패롯, 백업, 회원탈퇴",
    art: { shot: "screens/home.jpg", focus: "top" },
  });
}
