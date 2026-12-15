import { APP_STORE_URL, PLAY_STORE_URL } from "@/components/site";

// QR 코드가 가리키는 주소. 기기를 보고 맞는 스토어로 보낸다.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  let target = "/";
  // iPad Safari는 기본이 데스크톱형이라 'Macintosh'만 보내고 'Mobile'이 없다. 서버에선 맥과 못 가르니
  // Apple 기기는 모두 App Store로 보낸다(데스크톱 위 메뉴 '앱 받기'도 맥에서 App Store로 간다).
  if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) target = APP_STORE_URL;
  else if (/Android/i.test(ua)) target = PLAY_STORE_URL;
  return Response.redirect(new URL(target, request.url), 302);
}
