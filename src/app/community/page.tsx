import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StoreButtons from "@/components/StoreButtons";
import { COMMUNITY_TABS as tabs, TabIcon } from "@/components/communityTabs";

export const metadata: Metadata = {
  title: "커뮤니티",
  description: "패로킷 커뮤니티에서 문장을 나누고, 질문하고, 투표해요.",
  alternates: { canonical: "/community" },
};

// 실제 글은 앱에서만 보여 준다. 게시글 읽기는 로그인한 사용자에게만 열려 있고(firestore.rules),
// 개인정보처리방침도 '다른 이용자에게 노출'까지만 적고 있어서 웹에 그대로 내보내지 않는다.

export default function CommunityPage() {
  return (
    <div className="page-container py-14 sm:py-20 short:py-6">
      <div className="mx-auto max-w-5xl">
        <div className="grid items-center gap-12 md:grid-cols-[1fr_300px]">
          <div>
            <p className="text-sm font-bold text-primary">커뮤니티</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">같이 공부하는 사람들</h1>
            <p className="mt-4 text-lg text-text-2">앱의 커뮤니티 탭에서 문장을 나누고, 질문하고, 투표해요.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <StoreButtons />
              <Link href="/help/community-post" className="font-semibold text-primary hover:underline">
                글쓰기 안내 →
              </Link>
            </div>
          </div>
          <div className="relative mx-auto">
            {/* 빛은 위아래로만 넓힌다 — 옆으로 넓히면 좁은 폰(320px)에서 가로로 넘쳤다. 흐림이 옆으로도 번진다. */}
            <div aria-hidden className="absolute inset-x-0 -inset-y-[32px] rounded-full bg-primary-soft blur-3xl" />
            <div className="relative w-[250px] max-w-full rounded-[2.6rem] bg-[#0b0c0e] p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] md:w-[290px] short:w-[calc((100svh-5rem)*0.46)]">
              <div className="relative overflow-hidden rounded-[2.1rem]" style={{ aspectRatio: "660 / 1434" }}>
                <Image src="/screens/community.webp" alt="커뮤니티에 무엇을 올릴지 고르는 화면" fill sizes="(max-width: 639px) 240px, 290px" className="object-cover dark:brightness-[.85]" loading="eager" fetchPriority="high" />
              </div>
            </div>
          </div>
        </div>

        {/* 두 칸은 768부터 — 640~767은 카드가 좁고 아이콘이 옆을 차지해 글 칸이 156px, '질문' 카드가 일곱 줄로 꺾였다.
            한 줄에 하나면 글 칸 452px·두 줄 이내, 목록 높이는 493→526px로 비슷(394).
            360 아래(320 폰)는 아이콘(56px)과 사이(20px)가 옆을 먹어 글 칸이 다시 156px, '질문'이 일곱 줄 — 아이콘을 제목 위로 올려
            글 칸을 카드 폭(232px)만큼(472). 폰 폭(<640)은 아이콘 56→44px·사이 20→16px로 375 글 칸 211→227px — '질문' 5→4줄,
            '투표' 2→1줄, 목록 685→632px(477; 아이콘을 위로 올리면 줄은 더 줄지만 목록이 878px로 길어졌다). */}
        <ul className="mt-20 grid gap-4 md:grid-cols-2">
          {tabs.map((t) => (
            <li key={t.name} className="flex gap-4 sm:gap-5 max-[359px]:flex-col max-[359px]:gap-3 rounded-3xl bg-surface p-6 forced-colors:border">
              <TabIcon tab={t} className="h-11 w-11 sm:h-14 sm:w-14 max-sm:[&>svg]:size-[22px]" size={26} />
              <div>
                <h2 className="text-lg font-bold">{t.name}</h2>
                <p className="mt-1 text-text-2">{t.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 flex items-start gap-3 text-sm text-text-2">
          <svg className="mt-0.5 shrink-0 text-primary" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" />
          </svg>
          글은 앱에 로그인한 사용자끼리만 볼 수 있어요. 불쾌한 글이나 사용자는 앱에서 신고·차단할 수 있어요.
        </p>
      </div>
    </div>
  );
}
