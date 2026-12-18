import type { NextConfig } from "next";

// 모든 응답에 붙이는 보안 헤더.
// - 다른 사이트가 이 페이지를 iframe에 담지 못하게(클릭 가로채기 막기). 같은 사이트 안은 허용.
// - 체험의 '따라 말하기'가 브라우저 음성 인식(마이크)을 쓰므로 microphone은 이 사이트에만 열어 둔다.
// HSTS는 Vercel이 기본으로 붙인다. browsing-topics는 모르는 브라우저가 많아 콘솔 경고만 내서 뺐다(이 사이트엔 광고가 없다).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=(), usb=(), microphone=(self)" },
  // 다른 사이트가 window.open으로 이 쪽을 열어 손대지 못하게(12-16, 234번). 사이트는 새 창을 열지 않으니(230번) 깨지는 것이 없다.
  // HSTS는 Vercel이 vercel.app에 이미 붙인다(max-age 2년·preload, 라이브에서 확인).
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    // 도움말 캡처는 240px 자리에 놓여 2배 화면에서 480px이 필요한데, 기본 크기표엔 384 다음이 640이라 원본(600px)을
    // 통째로 받았다. 480을 끼워 두면 같은 선명도로 무게가 줄어, 글꼴 조각과 대역을 나누는 첫 그림이 먼저 끝난다.
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 480],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
