// 커뮤니티 네 탭(게시판·문장·질문·투표). 커뮤니티 페이지와 홈 카드가 같이 쓴다.
// 아이콘 색은 앱의 '무엇을 올릴까요?' 시트와 같게.
export type CommunityTab = { name: string; body: string; tile: string; icon: React.ReactNode };

export const COMMUNITY_TABS: CommunityTab[] = [
  {
    name: "게시판",
    body: "자유·추천해요·꿀팁·일상·분석 주제로 학습 이야기를 나눠요.",
    tile: "bg-[#e8f1ff] text-[#0064ff] dark:bg-[#0064ff]/15",
    icon: <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />,
  },
  {
    name: "문장",
    body: "내 문장을 공유하고, 다른 사람의 문장을 내 보관함으로 가져와요. 하루 10개까지 나눌 수 있어요.",
    tile: "bg-[#e8f1ff] text-[#0064ff] dark:bg-[#0064ff]/15",
    icon: (
      <>
        <path d="M6 17c2-1 3-3 3-6V7H5v4h4" />
        <path d="M15 17c2-1 3-3 3-6V7h-4v4h4" />
      </>
    ),
  },
  {
    name: "질문",
    body: "크래커 100~5,000개를 현상금으로 걸고 물어봐요. 채택된 답에 현상금이 가고, 마감까지 채택이 없으면 돌려받아요.",
    tile: "bg-[#fff3e0] text-[#f57c00] dark:bg-[#f57c00]/15",
    icon: (
      <>
        <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6" />
        <path d="M12 17.5h.01" />
        <rect x="3" y="3" width="18" height="18" rx="5" />
      </>
    ),
  },
  {
    name: "투표",
    body: "여러 사람의 생각을 투표로 모아요.",
    tile: "bg-[#fff8e1] text-[#f9a825] dark:bg-[#f9a825]/15",
    icon: (
      <>
        <path d="M4 15h16v5H4z" />
        <path d="m8 11 4-6 4 4-3 4" />
      </>
    ),
  },
];

export function TabIcon({ tab, className = "", size = 24 }: { tab: CommunityTab; className?: string; size?: number }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-2xl ${tab.tile} ${className}`}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {tab.icon}
      </svg>
    </span>
  );
}
