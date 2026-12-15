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
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
