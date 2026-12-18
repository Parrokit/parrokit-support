import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

// noindex는 Next가 404 쪽에 스스로 단다 — 여기서도 주면 <meta name="robots">가 두 번 붙었다(12-16, 242번).
export const metadata: Metadata = { title: "페이지를 찾을 수 없어요" };

// 앱 홈처럼 말풍선 아래 앵무새. 뒤에 흐린 404.
export default function NotFound() {
  return (
    <div className="page-container flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <div className="relative flex flex-col items-center">
        <p
          aria-hidden
          // body의 overflow-wrap:anywhere(글자 200% 대비) 때문에 칸보다 넓은 '404'가 '40'/'4'로 쪼개졌다 — 한 줄로 두고 가운데에.
          // 고대비(forced-colors)에선 옅은 색이 글자색 그대로(흰색)로 바뀌어 큰 '404'가 제목·앵무새와 겹쳤다 — 꾸밈이라 뺀다(242번).
          // 폰 폭에선 화면 폭의 42%를 넘지 않게 — 글자를 키우면 9rem '404'가 320 폭을 넘어 쪽이 옆으로 밀렸다(340).
          className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[min(9rem,42vw)] font-bold leading-none tracking-tighter text-primary/10 sm:text-[12rem] forced-colors:hidden"
        >
          404
        </p>
        <div className="relative rounded-2xl bg-background px-5 py-3 shadow-[0_8px_24px_-12px_rgba(17,20,24,0.3)] forced-colors:border print:shadow-none">
          <h1 className="text-lg font-bold sm:text-xl">페이지를 찾을 수 없어요</h1>
          <span aria-hidden className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-background" />
        </div>
        <Image src="/parrot.webp" alt="" width={170} height={178} sizes="170px" className="relative mt-5" loading="eager" />
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" data-print-color="" className="rounded-full bg-primary-fill px-5 py-2.5 font-semibold text-white hover:bg-primary-fill-pressed forced-colors:border">
          홈으로
        </Link>
        <Link href="/help" className="rounded-full bg-surface px-5 py-2.5 font-semibold transition-colors hover:bg-primary-soft hover:text-primary forced-colors:border">
          도움말
        </Link>
      </div>
    </div>
  );
}
