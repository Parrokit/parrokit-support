// 사이트 여러 곳에서 같이 쓰는 값.
export const SITE_URL = "https://parrokit-support.vercel.app";
export const APP_STORE_URL = "https://apps.apple.com/kr/app/id6751800510";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.bull.parrokit";
export const CONTACT_EMAIL = "cnsqodla2056@gmail.com";

// 문의 메일 링크는 여기서만 만든다(12-16, 228번). 전엔 /support만 제목을 달고 바닥글·약관·방침·FAQ 글 속 주소는 빈 제목이라
// 받은 편지함에서 한데 모이지 않았고, 약관·방침은 주소를 손으로 적어 두었다.
export const CONTACT_SUBJECT = "[패로킷 문의]";
export function contactMailto(body?: string) {
  const query = [`subject=${encodeURIComponent(CONTACT_SUBJECT)}`, ...(body ? [`body=${encodeURIComponent(body)}`] : [])];
  return `mailto:${CONTACT_EMAIL}?${query.join("&")}`;
}

// /download(QR이 가리키는 주소)가 기기를 보고 고르는 곳(487 — route.ts에서 옮겨 단위 시험이 읽는다).
// iPad Safari는 기본이 데스크톱형이라 'Macintosh'만 보내고 'Mobile'이 없다. 서버에선 맥과 못 가르니
// Apple 기기는 모두 App Store로 보낸다(데스크톱 위 메뉴 '앱 받기'도 맥에서 App Store로 간다). 그 밖은 홈('/').
export function storeUrlFor(userAgent: string) {
  if (/iPhone|iPad|iPod|Macintosh/i.test(userAgent)) return APP_STORE_URL;
  if (/Android/i.test(userAgent)) return PLAY_STORE_URL;
  return "/";
}

export const NAV_LINKS = [
  { href: "/#features", label: "기능" },
  { href: "/help", label: "도움말" },
  { href: "/support", label: "자주 묻는 질문" },
] as const;
