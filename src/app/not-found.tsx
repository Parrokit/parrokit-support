import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요", robots: { index: false } };

// 앱 홈처럼 말풍선 아래 앵무새. 뒤에 흐린 404.
export default function NotFound() {
  return (
    <div className="page-container flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <div className="relative flex flex-col items-center">
        <p
          aria-hidden
          className="pointer-events-none absolute -top-6 select-none text-[9rem] font-bold leading-none tracking-tighter text-primary/10 sm:text-[12rem]"
        >
          404
        </p>
        <div className="relative rounded-2xl bg-background px-5 py-3 shadow-[0_8px_24px_-12px_rgba(17,20,24,0.3)]">
          <h1 className="text-lg font-bold sm:text-xl">페이지를 찾을 수 없어요</h1>
          <span aria-hidden className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-background" />
        </div>
        <Image src="/parrot.webp" alt="" width={170} height={178} className="relative mt-5" loading="eager" />
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-primary-fill px-5 py-2.5 font-semibold text-white hover:bg-primary-fill-pressed">
          홈으로
        </Link>
        <Link href="/help" className="rounded-full bg-surface px-5 py-2.5 font-semibold transition-colors hover:bg-primary-soft hover:text-primary">
          도움말
        </Link>
      </div>
    </div>
  );
}
