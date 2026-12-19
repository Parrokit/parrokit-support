import { storeUrlFor } from "@/components/site";

// QR 코드가 가리키는 주소. 기기를 보고 맞는 스토어로 보낸다.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  // 고르는 법은 site.ts storeUrlFor(487에 옮김 — 아이패드 데스크톱형 UA 얘기도 거기).
  const target = storeUrlFor(request.headers.get("user-agent") ?? "");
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
