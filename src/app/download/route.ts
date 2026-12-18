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
  // 답이 기기(UA)마다 다르니 어디에도 담아 두지 말라고 적는다(12-16, 232번). 전엔 Cache-Control·Vary가 없어,
  // 중간 캐시나 앱 안 브라우저가 한 번 받은 넘김을 다른 기기에도 돌려줄 수 있었다(안드로이드에 App Store 등).
  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(target, request.url).toString(),
      "Cache-Control": "private, no-store",
      Vary: "User-Agent",
    },
  });
}
