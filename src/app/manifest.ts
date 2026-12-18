import type { MetadataRoute } from "next";

// 폰 홈 화면에 '추가'할 때 쓰는 이름·아이콘·색. 지원 사이트라 앱처럼 따로 띄우지 않고 브라우저로 연다(display: browser).
// 아이콘은 사이트 아이콘(src/app/icon.png 512px)과 192px(안드로이드가 먼저 찾는 크기, 앱 적응형 아이콘 앞 그림에서 만듦),
// 그리고 안드로이드가 모양(원·둥근 네모)에 맞춰 자르는 maskable 둘 — 앱 적응형 아이콘(바탕 #F2F7FD + 앞 그림 16% 안쪽)에서
// 런처가 보여 주는 가운데 72/108을 그대로 옮겨, 홈 화면에서 설치한 앱 아이콘과 같아 보인다(282).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "패로킷",
    short_name: "패로킷",
    description: "영상에 AI 자막을 붙이고, 문장은 따라 말하며, 단어는 게임과 복습으로 익히는 외국어 학습 앱 패로킷의 소개와 도움말.",
    lang: "ko",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
